// Carter's Clubhouse: static game hub + Google sign-in + scoreboard API.
// Plain Node http + pg, no framework.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const PUB = path.join(__dirname, 'public');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: /@[^/:]+\.[^/:]+[:/]/.test(process.env.DATABASE_URL || '') ? { rejectUnauthorized: false } : false,
  max: 5,
});

async function init() {
  await pool.query(`CREATE TABLE IF NOT EXISTS club_players (
    id SERIAL PRIMARY KEY,
    google_sub TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    picture TEXT,
    created TIMESTAMPTZ NOT NULL DEFAULT now(),
    seen TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_results (
    id SERIAL PRIMARY KEY,
    player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    game TEXT NOT NULL,
    win BOOLEAN NOT NULL,
    score INT,
    acc INT,
    diff TEXT,
    at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`ALTER TABLE club_players ADD COLUMN IF NOT EXISTS hero TEXT`);
  // usernames are unique (case-insensitive): rename any older duplicates first
  await pool.query(`UPDATE club_players p SET name = left(p.name, 18) || '-' || p.id
    WHERE EXISTS (SELECT 1 FROM club_players q WHERE lower(q.name)=lower(p.name) AND q.id < p.id)`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS club_players_name ON club_players (lower(name))`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_friends (
    a INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    b INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending',
    at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (a, b))`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_notes (
    id SERIAL PRIMARY KEY,
    player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    kind TEXT NOT NULL, text TEXT NOT NULL, link TEXT,
    read BOOLEAN NOT NULL DEFAULT false,
    at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_notes_player ON club_notes(player, at DESC)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_results_player ON club_results(player, at DESC)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_frost (
    player INT PRIMARY KEY REFERENCES club_players(id) ON DELETE CASCADE,
    days INT NOT NULL DEFAULT 0, deepest INT NOT NULL DEFAULT 0, kills INT NOT NULL DEFAULT 0,
    achievements INT NOT NULL DEFAULT 0, play_min INT NOT NULL DEFAULT 0,
    updated TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_challenges (
    id SERIAL PRIMARY KEY,
    a INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    b INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    game TEXT NOT NULL, target INT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open', result INT,
    at TIMESTAMPTZ NOT NULL DEFAULT now(), done TIMESTAMPTZ)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_challenges_b ON club_challenges(b, status)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_ach (
    player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    ach TEXT NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (player, ach))`);
}

/* ---------- achievements ---------- */
const ACH = [
  ['first_game', 'Pull up a chair', 'Finish your first game'],
  ['first_win', 'On the board', 'Win any game'],
  ['triple', 'Triple threat', 'Play all three games'],
  ['streak3', 'Hot streak', 'Win 3 games in a row'],
  ['wins25', 'Club champion', 'Win 25 games'],
  ['lvl5', 'Regular', 'Reach level 5'],
  ['lvl10', 'Shark', 'Reach level 10'],
  ['golf_win', 'Under par', 'Win a game of Golf'],
  ['golf_low', 'Birdie', 'Finish Golf with a total of 10 or less'],
  ['golf_10', 'Course regular', 'Finish 10 games of Golf'],
  ['bs_win', 'Admiral', 'Win a game of Broadside'],
  ['bs_sharp', 'Sharpshooter', 'Win Broadside with 60% accuracy or better'],
  ['bs_hard', 'Ironclad', 'Beat the Hard admiral in Broadside'],
  ['fr_5', 'Frostbitten', 'Survive 5 days in Frostbound'],
  ['fr_20', 'Ice veteran', 'Survive 20 days in Frostbound'],
  ['fr_deep', 'Deep diver', 'Dig 100 m deep in Frostbound'],
];
const xpOf = (s) => {
  let x = 0;
  for (const g of ['golf', 'broadside']) { const v = s.games[g]; if (v) x += v.played * 10 + v.wins * 25; }
  const f = s.frost; if (f) x += f.days * 10 + f.achievements * 15;
  return x;
};
const level = (xp) => Math.floor(xp / 100) + 1;

/* ---------- challenges: beat a friend's best ---------- */
const CH = {
  golf: { name: 'Golf', what: 'total', best: s => s.games.golf && s.games.golf.best, beats: (v, t) => v != null && v < t },
  broadside: { name: 'Broadside', what: '% accuracy win', best: s => s.games.broadside && s.games.broadside.best_acc, beats: (v, t) => v != null && v > t },
  frostbound: { name: 'Frostbound', what: 'days survived', best: s => s.frost && s.frost.days, beats: (v, t) => v != null && v > t },
};
const CH_DAYS = 7;
const isFriend = async (x, y) => (await pool.query(`SELECT 1 FROM club_friends WHERE status='accepted' AND ((a=$1 AND b=$2) OR (a=$2 AND b=$1))`, [x, y])).rows.length > 0;
const nameOf = async (id) => (await pool.query('SELECT name FROM club_players WHERE id=$1', [id])).rows[0].name;
// After a result, close any open challenge this player just beat. value is the new score for that game.
async function checkChallenges(me, game, value) {
  if (value == null) return [];
  const open = (await pool.query(`SELECT c.id, c.a, c.target, p.name FROM club_challenges c JOIN club_players p ON p.id=c.a
    WHERE c.b=$1 AND c.game=$2 AND c.status='open' AND c.at > now() - interval '${CH_DAYS} days'`, [me, game])).rows;
  const out = [], myName = open.length ? await nameOf(me) : '';
  for (const c of open) {
    if (!CH[game].beats(value, c.target)) continue;
    await pool.query(`UPDATE club_challenges SET status='beaten', result=$2, done=now() WHERE id=$1`, [c.id, value]);
    await notify(c.a, 'challenge', `${myName} beat your ${CH[game].name} challenge (${value} vs your ${c.target})`, '#friends-challenges');
    out.push({ id: c.id, from: c.name, game, target: c.target, result: value });
  }
  return out;
}

/* ---------- live matches (kept in memory; a restart ends them) ---------- */
const MATCHES = new Map(), COOPS = new Map();
const COOP_MS = 30 * 60 * 1000;
let matchId = Math.floor(Date.now() / 1000) % 900000 + 1000;
const INVITE_MS = 10 * 60 * 1000, GONE_MS = 50 * 1000;
function newMatch(game, pa, pb) {
  const mt = { id: ++matchId, game, a: pa.id, b: pb.id, pa, pb, status: 'invited', created: Date.now(), done: 0,
    seen: { a: Date.now(), b: 0 }, ev: [], winner: null, reason: null, ...LIVE[game].init() };
  MATCHES.set(mt.id, mt);
  return mt;
}
function finishMatch(mt, winner, reason) {
  if (mt.status === 'over') return;
  mt.status = 'over'; mt.winner = winner; mt.reason = reason; mt.done = Date.now();
}
function tickMatch(mt) {
  const now = Date.now();
  if (mt.status === 'invited' && now - mt.created > INVITE_MS) { mt.status = 'expired'; mt.done = now; }
  if (mt.status === 'placing' || mt.status === 'battle') {
    for (const [x, y] of [['a', 'b'], ['b', 'a']]) if (mt.seen[x] && now - mt.seen[x] > GONE_MS && now - mt.seen[y] < GONE_MS) finishMatch(mt, y, 'left');
  }
  if (mt.status === 'battle' && LIVE[mt.game].tick) LIVE[mt.game].tick(mt, now);
}
setInterval(() => { const now = Date.now(); for (const [id, c] of COOPS) if (now - c.created > COOP_MS) COOPS.delete(id); for (const [id, mt] of MATCHES) if ((mt.done && now - mt.done > 30 * 60e3) || now - mt.created > 6 * 3600e3) MATCHES.delete(id); }, 60e3).unref();
function matchView(mt, side, since) {
  const opp = side === 'a' ? 'b' : 'a';
  return { id: mt.id, game: mt.game, status: mt.status, you: side, opp: side === 'a' ? mt.pb : mt.pa,
    winner: mt.winner ? (mt.winner === side ? 'you' : 'foe') : null, reason: mt.reason,
    total: mt.ev.length, events: mt.ev.slice(since).map((e, k) => LIVE[mt.game].view(e, side, since + k)),
    ...LIVE[mt.game].state(mt, side, opp) };
}

/* Broadside: the server holds both fleets and decides every shot. */
const SHIP_LENS = [5, 4, 3, 3, 2];
function validFleet(o) {
  if (!Array.isArray(o) || o.length !== 100) return false;
  for (const v of o) if (!Number.isInteger(v) || v < -1 || v > 4) return false;
  return SHIP_LENS.every((len, k) => {
    const c = []; o.forEach((v, i) => { if (v === k) c.push(i); });
    if (c.length !== len) return false;
    const h = c.every(i => Math.floor(i / 10) === Math.floor(c[0] / 10)) && c.every((i, j) => i === c[0] + j);
    const v = c.every((i, j) => i === c[0] + j * 10);
    return h || v;
  });
}
const BS_SECS = 25;
const LIVE = {
  broadside: {
    name: 'Broadside',
    init: () => ({ fleet: { a: null, b: null }, shot: { a: new Uint8Array(100), b: new Uint8Array(100) }, hits: { a: [0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0] }, turn: 'a', turnAt: 0 }),
    state: (mt, side, opp) => ({ youReady: !!mt.fleet[side], oppReady: !!mt.fleet[opp], turn: mt.turn === side ? 'you' : 'foe', secs: BS_SECS,
      left: mt.status === 'battle' ? Math.max(0, BS_SECS * 1000 - (Date.now() - mt.turnAt)) : null }),
    view: (e, side, n) => {
      const mine = e.by === side, o = { n, by: mine ? 'you' : 'foe', kind: e.kind };
      if (e.kind === 'shot') { o.i = e.i; o.res = e.res; if (mine || e.res !== 'miss') o.ship = e.ship; if (e.res === 'sunk') o.cells = e.cells; }
      return o;
    },
    tick: (mt, now) => { // a player who runs out of time loses the shot
      if (now - mt.turnAt > (BS_SECS + 4) * 1000) { mt.ev.push({ kind: 'pass', by: mt.turn }); mt.turn = mt.turn === 'a' ? 'b' : 'a'; mt.turnAt = now; }
    },
    act: (mt, side, opp, act, b) => {
      if (act === 'fleet') {
        if (mt.status !== 'placing' && mt.status !== 'invited') return [409, { error: 'Fleets are already set.' }];
        if (!validFleet(b.owner)) return [400, { error: 'That fleet layout is not valid.' }];
        mt.fleet[side] = b.owner.slice();
        if (mt.fleet.a && mt.fleet.b) { mt.status = 'battle'; mt.turn = Math.random() < 0.5 ? 'a' : 'b'; mt.turnAt = Date.now(); }
        return [200, { ok: true }];
      }
      if (mt.status !== 'battle') return [409, { error: 'The battle is not on.' }];
      if (mt.turn !== side) return [409, { error: 'Not your turn.' }];
      if (act === 'pass') { mt.ev.push({ kind: 'pass', by: side }); mt.turn = opp; mt.turnAt = Date.now(); return [200, { ok: true }]; }
      if (act !== 'fire') return [404, { error: 'not found' }];
      const i = +b.i;
      if (!Number.isInteger(i) || i < 0 || i > 99 || mt.shot[opp][i]) return [400, { error: 'Pick a fresh target.' }];
      const f = mt.fleet[opp], k = f[i];
      let e;
      if (k < 0) { mt.shot[opp][i] = 1; e = { kind: 'shot', by: side, i, res: 'miss' }; mt.turn = opp; }
      else {
        mt.shot[opp][i] = 2; mt.hits[opp][k]++;
        const sunk = mt.hits[opp][k] >= SHIP_LENS[k];
        e = { kind: 'shot', by: side, i, res: sunk ? 'sunk' : 'hit', ship: k };
        if (sunk) e.cells = f.map((v, x) => v === k ? x : -1).filter(x => x >= 0);
      }
      mt.turnAt = Date.now();
      mt.ev.push(e);
      if (mt.hits[opp].every((h, x) => h >= SHIP_LENS[x])) finishMatch(mt, side, 'sunk');
      return [200, LIVE.broadside.view(e, side, mt.ev.length - 1)];
    },
  },

  /* Golf: the server deals, keeps the deck hidden and enforces every move. Two players, 5 holes, columns match. */
  golf: {
    name: 'Golf',
    init: () => ({ holes: 5, hole: 1, dealer: 'b', tot: { a: [], b: [] }, phase: 'wait', turn: 'a', turnAt: 0, flips: { a: 2, b: 2 },
      grid: { a: [], b: [] }, deck: [], discard: [], held: null, src: null, closer: null, ready: { a: false, b: false }, last: null }),
    join: (mt) => { mt.status = 'battle'; golfDeal(mt); },
    state: (mt, side, opp) => {
      const show = (g) => g.map(x => x.up ? { c: x.c, up: true } : { c: null, up: false });
      return { phase: mt.phase, turn: mt.turn === side ? 'you' : 'foe', hole: mt.hole, holes: mt.holes,
        me: { grid: show(mt.grid[side]), holes: mt.tot[side], flips: mt.flips[side], ready: mt.ready[side] },
        foe: { grid: show(mt.grid[opp]), holes: mt.tot[opp], flips: mt.flips[opp], ready: mt.ready[opp] },
        deck: mt.deck.length, top: mt.discard[mt.discard.length - 1] || null, held: mt.held, src: mt.src,
        closer: mt.closer ? (mt.closer === side ? 'you' : 'foe') : null, last: mt.last ? { by: mt.last.by === side ? 'you' : 'foe', i: mt.last.i } : null,
        left: ['draw', 'hold', 'flip'].includes(mt.phase) ? Math.max(0, GOLF_SECS * 1000 - (Date.now() - mt.turnAt)) : null };
    },
    view: (e, side, n) => ({ n, by: e.by === side ? 'you' : e.by ? 'foe' : null, kind: 'log', t: e.t }),
    tick: (mt, now) => {
      if (['draw', 'hold', 'flip'].includes(mt.phase) && now - mt.turnAt > (GOLF_SECS + 3) * 1000) golfAuto(mt);
      if (mt.phase === 'over' && now - mt.turnAt > 25000) golfNext(mt);
    },
    act: (mt, side, opp, act, b) => {
      if (mt.status !== 'battle') return [409, { error: 'The match is not on.' }];
      if (act !== 'move') return [404, { error: 'not found' }];
      const err = golfMove(mt, side, b.a, b.i);
      if (err) return [409, { error: err }];
      return [200, matchView(mt, side, +b.since || 0)];
    },
  },
};
const GOLF_SECS = 40;
const G_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const gval = (c) => ({ A: 1, J: 10, Q: -2, K: 0 })[c.r] ?? +c.r;
const gname = (c) => c.r + { h: '♥', d: '♦', c: '♣', s: '♠' }[c.s];
function gscore(g) {
  let t = 0; const z = new Set();
  for (const L of [[0, 3, 6], [1, 4, 7], [2, 5, 8]]) if (L.every(i => g[i].c.r === g[L[0]].c.r)) { L.forEach(i => z.add(i)); if (g[L[0]].c.r === 'K') t -= 10; }
  g.forEach((x, i) => { if (!z.has(i)) t += gval(x.c); });
  return t;
}
function golfDeal(mt) {
  const d = []; for (const s of 'hdcs') for (const r of G_RANKS) d.push({ r, s });
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  mt.deck = d;
  for (const x of ['a', 'b']) mt.grid[x] = Array.from({ length: 9 }, () => ({ c: d.pop(), up: false }));
  mt.discard = [d.pop()];
  Object.assign(mt, { held: null, src: null, closer: null, phase: 'flip2', flips: { a: 2, b: 2 }, ready: { a: false, b: false }, turnAt: Date.now(), last: null });
  mt.turn = mt.dealer === 'a' ? 'b' : 'a';
  mt.ev.push({ t: `Hole ${mt.hole} dealt. Everyone flips 2 cards.` });
}
function golfDraw(mt) {
  if (!mt.deck.length) { const top = mt.discard.pop(); mt.deck = mt.discard.sort(() => Math.random() - 0.5); mt.discard = [top]; mt.ev.push({ t: 'Deck reshuffled from the discard pile.' }); }
  return mt.deck.pop();
}
function golfEndTurn(mt) {
  const side = mt.turn, other = side === 'a' ? 'b' : 'a';
  mt.held = null; mt.src = null;
  if (!mt.closer && mt.grid[side].every(x => x.up)) { mt.closer = side; mt.ev.push({ by: side, t: 'flipped their last card. One more turn for the other player!' }); }
  if (mt.closer && other === mt.closer) return golfEndHole(mt);
  mt.turn = other; mt.phase = 'draw'; mt.turnAt = Date.now();
}
function golfEndHole(mt) {
  for (const x of ['a', 'b']) { mt.grid[x].forEach(c => c.up = true); mt.tot[x].push(gscore(mt.grid[x])); }
  mt.phase = 'over'; mt.turnAt = Date.now();
  mt.ev.push({ t: `Hole ${mt.hole} scored.` });
  if (mt.hole >= mt.holes) {
    const ta = mt.tot.a.reduce((p, q) => p + q, 0), tb = mt.tot.b.reduce((p, q) => p + q, 0);
    finishMatch(mt, ta < tb ? 'a' : tb < ta ? 'b' : null, ta === tb ? 'tie' : 'score');
  }
}
function golfNext(mt) {
  if (mt.phase !== 'over' || mt.status !== 'battle') return;
  mt.hole++; mt.dealer = mt.dealer === 'a' ? 'b' : 'a'; golfDeal(mt);
}
function golfAuto(mt) { // the player on the clock ran out of time: finish their turn for them
  const side = mt.turn, g = mt.grid[side];
  if (mt.phase === 'hold') { mt.discard.push(mt.held); mt.held = null; }
  const downs = g.map((x, i) => x.up ? -1 : i).filter(i => i >= 0);
  if (mt.phase !== 'flip' || downs.length) {
    if (downs.length && mt.phase !== 'draw') { const i = downs[Math.floor(Math.random() * downs.length)]; g[i].up = true; mt.last = { by: side, i }; }
  }
  mt.ev.push({ by: side, t: 'ran out of time.' });
  golfEndTurn(mt);
}
function golfMove(mt, side, a, i) {
  const g = mt.grid[side], cell = Number.isInteger(i) && i >= 0 && i < 9 ? g[i] : null;
  if (a === 'next') { if (mt.phase !== 'over') return 'The hole is still going.'; mt.ready[side] = true; if (mt.ready.a && mt.ready.b) golfNext(mt); return null; }
  if (a === 'flip2') {
    if (mt.phase !== 'flip2' || !mt.flips[side] || !cell || cell.up) return 'Pick a face-down card.';
    cell.up = true; mt.flips[side]--; mt.last = { by: side, i };
    if (!mt.flips.a && !mt.flips.b) { mt.phase = 'draw'; mt.turnAt = Date.now(); }
    return null;
  }
  if (mt.turn !== side) return 'Not your turn.';
  if (a === 'deck' && mt.phase === 'draw') { mt.held = golfDraw(mt); mt.src = 'deck'; mt.phase = 'hold'; mt.ev.push({ by: side, t: 'drew from the deck' }); return null; }
  if (a === 'pile' && mt.phase === 'draw' && mt.discard.length) { mt.held = mt.discard.pop(); mt.src = 'pile'; mt.phase = 'hold'; mt.ev.push({ by: side, t: `took the ${gname(mt.held)} from the discard` }); return null; }
  if (a === 'unpile' && mt.phase === 'hold' && mt.src === 'pile') { mt.discard.push(mt.held); mt.held = null; mt.src = null; mt.phase = 'draw'; mt.ev.push({ by: side, t: 'put it back' }); return null; }
  if (a === 'discard' && mt.phase === 'hold' && mt.src === 'deck') {
    mt.ev.push({ by: side, t: `discarded the ${gname(mt.held)}` }); mt.discard.push(mt.held); mt.held = null;
    if (g.some(x => !x.up)) { mt.phase = 'flip'; return null; }
    golfEndTurn(mt); return null;
  }
  if (a === 'swap' && mt.phase === 'hold' && cell) {
    const old = cell.c; mt.ev.push({ by: side, t: `swapped in the ${gname(mt.held)} for ${cell.up ? 'a' : 'a face-down'} ${gname(old)}` });
    g[i] = { c: mt.held, up: true }; mt.discard.push(old); mt.held = null; mt.last = { by: side, i };
    golfEndTurn(mt); return null;
  }
  if (a === 'flip' && mt.phase === 'flip' && cell && !cell.up) { cell.up = true; mt.last = { by: side, i }; mt.ev.push({ by: side, t: `flipped a ${gname(cell.c)}` }); golfEndTurn(mt); return null; }
  return "You can't do that right now.";
}

async function challengesFor(me) {
  const r = await pool.query(`SELECT c.id, c.a, c.b, c.game, c.target, c.result, c.at, c.done,
      CASE WHEN c.status='open' AND c.at <= now() - interval '${CH_DAYS} days' THEN 'expired' ELSE c.status END status,
      p.id pid, p.name, p.hero FROM club_challenges c JOIN club_players p ON p.id = CASE WHEN c.a=$1 THEN c.b ELSE c.a END
      WHERE c.a=$1 OR c.b=$1 ORDER BY (c.status='open') DESC, c.at DESC LIMIT 40`, [me]);
  return r.rows.map(c => ({ id: c.id, game: c.game, target: c.target, result: c.result, at: c.at, done: c.done, status: c.status,
    mine: c.a === me, expires: new Date(new Date(c.at).getTime() + CH_DAYS * 864e5), who: { id: c.pid, name: c.name, hero: c.hero } }));
}

async function statsFor(id) {
  const g = await pool.query(`SELECT game, count(*)::int played, count(*) FILTER (WHERE win)::int wins,
      min(score) FILTER (WHERE game='golf') best, round(avg(score) FILTER (WHERE game='golf'),1)::float avg,
      max(acc) FILTER (WHERE win) best_acc, count(*) FILTER (WHERE win AND diff='Hard')::int hard_wins,
      max(at) last FROM club_results WHERE player=$1 GROUP BY game`, [id]);
  const games = {};
  for (const r of g.rows) games[r.game] = r;
  const f = await pool.query('SELECT days, deepest, kills, achievements, play_min, updated FROM club_frost WHERE player=$1', [id]);
  const s = { games, frost: f.rows[0] || null };
  s.xp = xpOf(s);
  s.level = level(s.xp);
  return s;
}

async function notify(player, kind, text, link) {
  await pool.query('INSERT INTO club_notes(player, kind, text, link) VALUES($1,$2,$3,$4)', [player, kind, text.slice(0, 200), link || null]);
}

async function checkAch(id, xpBefore) {
  const s = await statsFor(id);
  const got = new Set((await pool.query('SELECT ach FROM club_ach WHERE player=$1', [id])).rows.map(r => r.ach));
  const recent = (await pool.query('SELECT win FROM club_results WHERE player=$1 ORDER BY at DESC LIMIT 3', [id])).rows;
  const G = s.games, gl = G.golf, bs = G.broadside, fr = s.frost;
  const played = Object.values(G).reduce((a, v) => a + v.played, 0) + (fr ? 1 : 0);
  const wins = Object.values(G).reduce((a, v) => a + v.wins, 0);
  const ok = {
    first_game: played > 0,
    first_win: wins > 0,
    triple: !!(gl && bs && fr),
    streak3: recent.length === 3 && recent.every(r => r.win),
    wins25: wins >= 25,
    lvl5: s.level >= 5,
    lvl10: s.level >= 10,
    golf_win: !!(gl && gl.wins),
    golf_low: !!(gl && gl.best != null && gl.best <= 10),
    golf_10: !!(gl && gl.played >= 10),
    bs_win: !!(bs && bs.wins),
    bs_sharp: !!(bs && bs.best_acc >= 60),
    bs_hard: !!(bs && bs.hard_wins),
    fr_5: !!(fr && fr.days >= 5),
    fr_20: !!(fr && fr.days >= 20),
    fr_deep: !!(fr && fr.deepest >= 100),
  };
  const fresh = ACH.filter(a => ok[a[0]] && !got.has(a[0]));
  for (const a of fresh) {
    const r = await pool.query('INSERT INTO club_ach(player, ach) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING 1', [id, a[0]]);
    if (r.rows.length) await notify(id, 'badge', `Badge unlocked: ${a[1]}`, '#achievements');
  }
  if (xpBefore != null && level(s.xp) > level(xpBefore)) await notify(id, 'level', `You reached level ${level(s.xp)}`, '#player-' + id);
  return { stats: s, fresh: fresh.map(a => ({ id: a[0], name: a[1] })) };
}

/* ---------- sessions ---------- */
const sign = (v) => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
function makeCookie(id) {
  const v = `${id}.${Date.now() + 90 * 864e5}`;
  return `club=${v}.${sign(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${90 * 86400}${process.env.RENDER ? '; Secure' : ''}`;
}
function who(req) {
  const m = /(?:^|;\s*)club=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const [id, exp, sig] = m[1].split('.');
  const v = `${id}.${exp}`;
  if (!sig || sig.length !== 43) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(sign(v)))) return null;
  if (Date.now() > +exp) return null;
  return +id;
}

async function verifyGoogle(cred) {
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
  if (!r.ok) throw new Error('bad token');
  const t = await r.json();
  if (t.aud !== CLIENT_ID) throw new Error('wrong audience');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(t.iss)) throw new Error('wrong issuer');
  if (+t.exp * 1000 < Date.now()) throw new Error('expired');
  return t;
}

// Custom-styled button flow: Google gives the page an access token; we check it was issued
// to this site's client and then read the profile with it.
async function verifyGoogleAccess(tok) {
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(tok));
  if (!r.ok) throw new Error('bad token');
  const info = await r.json();
  if (info.aud !== CLIENT_ID && info.azp !== CLIENT_ID) throw new Error('wrong audience');
  const u = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + tok } });
  if (!u.ok) throw new Error('no profile');
  const p = await u.json();
  if (!p.sub || (info.sub && info.sub !== p.sub)) throw new Error('mismatch');
  return p;
}

/* ---------- helpers ---------- */
const hits = new Map();
function limited(ip) {
  const now = Date.now(), w = (hits.get(ip) || []).filter(t => now - t < 60000);
  w.push(now); hits.set(ip, w);
  return w.length > (+process.env.RATE_LIMIT || 120);
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 60000)) hits.delete(k); }, 60000).unref();

function send(res, code, body, extra = {}) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((ok, no) => {
    let d = '';
    req.on('data', c => { d += c; if (d.length > 20000) { no(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch (e) { no(e); } });
  });
}
const HEROES = ['trooper', 'pilot', 'medic', 'engineer', 'scout', 'android', 'commander', 'phantom'];
// a hero is either a class id, or a JSON look: {c: class, a/v/g/b: palette indexes}
function cleanHero(h) {
  if (typeof h === 'string' && HEROES.includes(h)) return h;
  let o = h;
  if (typeof h === 'string') { try { o = JSON.parse(h); } catch { return null; } }
  if (!o || typeof o !== 'object' || !HEROES.includes(o.c)) return null;
  const out = { c: o.c };
  for (const k of ['a', 'v', 'g', 'b']) { const n = o[k]; if (Number.isInteger(n) && n >= 0 && n < 12) out[k] = n; }
  return JSON.stringify(out);
}
async function uniqueName(base, except) {
  base = cleanName(base);
  for (let i = 0; i < 50; i++) {
    const n = i ? `${base.slice(0, 20)}${i + 1}` : base;
    const r = await pool.query('SELECT id FROM club_players WHERE lower(name)=lower($1) AND id<>$2', [n, except || 0]);
    if (!r.rows.length) return n;
  }
  return base.slice(0, 16) + '-' + crypto.randomBytes(3).toString('hex');
}
const pairKey = (x, y) => (x < y ? [x, y] : [y, x]);
const cleanName = n => String(n || '').replace(/[^\p{L}\p{N} _.\-']/gu, '').trim().slice(0, 24) || 'Player';
const int = (v, lo, hi) => (typeof v === 'number' && isFinite(v)) ? Math.max(lo, Math.min(hi, Math.round(v))) : null;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
function serveStatic(req, res, p) {
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) return send(res, 404, { error: 'not found' });
  fs.readFile(file, (err, buf) => {
    if (err) {
      // pretty game URLs: /golf -> /golf.html
      if (!path.extname(p)) return serveStatic(req, res, p + '.html');
      return send(res, 404, { error: 'not found' });
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

/* ---------- routes ---------- */
async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  if (p === '/api/config') return send(res, 200, { clientId: CLIENT_ID, ach: ACH });

  if (p === '/api/auth/google' && m === 'POST') {
    if (!CLIENT_ID) return send(res, 503, { error: 'Google sign-in is not set up yet' });
    const b = await readBody(req);
    let t;
    try { t = b.access_token ? await verifyGoogleAccess(String(b.access_token)) : await verifyGoogle(String(b.credential || '')); }
    catch { return send(res, 401, { error: 'Sign-in failed. Try again.' }); }
    const pic = /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(t.picture || '') ? t.picture : null;
    let r = await pool.query('UPDATE club_players SET picture=$2, seen=now() WHERE google_sub=$1 RETURNING id', [t.sub, pic]);
    if (!r.rows.length) {
      const name = await uniqueName(t.given_name || t.name);
      r = await pool.query('INSERT INTO club_players(google_sub, name, picture) VALUES($1,$2,$3) RETURNING id', [t.sub, name, pic]);
    }
    return send(res, 200, { ok: true }, { 'Set-Cookie': makeCookie(r.rows[0].id) });
  }
  if (p === '/api/logout' && m === 'POST') return send(res, 200, { ok: true }, { 'Set-Cookie': 'club=; Path=/; Max-Age=0' });

  const me = who(req);

  if (p === '/api/me' && m === 'GET') {
    if (!me) return send(res, 200, { me: null });
    const r = await pool.query('UPDATE club_players SET seen=now() WHERE id=$1 RETURNING id, name, picture, hero', [me]);
    if (!r.rows[0]) return send(res, 200, { me: null });
    return send(res, 200, { me: { ...r.rows[0], ...(await statsFor(me)) } });
  }
  if (p === '/api/me' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req);
    if (b.name !== undefined) {
      const n = cleanName(b.name);
      const t = await pool.query('SELECT 1 FROM club_players WHERE lower(name)=lower($1) AND id<>$2', [n, me]);
      if (t.rows.length) return send(res, 409, { error: 'That name is taken. Try another.' });
      await pool.query('UPDATE club_players SET name=$2 WHERE id=$1', [me, n]);
    }
    if (b.hero !== undefined) { const h = cleanHero(b.hero); if (h) await pool.query('UPDATE club_players SET hero=$2 WHERE id=$1', [me, h]); }
    return send(res, 200, { ok: true });
  }

  if (p === '/api/result' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req);
    if (!['golf', 'broadside'].includes(b.game)) return send(res, 400, { error: 'bad game' });
    const last = await pool.query(`SELECT 1 FROM club_results WHERE player=$1 AND at > now() - interval '20 seconds'`, [me]);
    if (last.rows.length) return send(res, 429, { error: 'Slow down' });
    const diff = ['Easy', 'Normal', 'Hard'].includes(b.diff) ? b.diff : null;
    const xpBefore = (await statsFor(me)).xp;
    await pool.query('INSERT INTO club_results(player, game, win, score, acc, diff) VALUES($1,$2,$3,$4,$5,$6)',
      [me, b.game, !!b.win, int(b.score, -200, 999), int(b.acc, 0, 100), diff]);
    const val = b.game === 'golf' ? int(b.score, -200, 999) : (b.win ? int(b.acc, 0, 100) : null);
    const beaten = await checkChallenges(me, b.game, val);
    return send(res, 200, { ...(await checkAch(me, xpBefore)), beaten });
  }

  if (p === '/api/frost' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), s = b.progress || {};
    const xpBefore = (await statsFor(me)).xp;
    const v = [int(s.days, 0, 100000) || 0, int(s.deepest, 0, 100000) || 0, int(s.kills, 0, 1e7) || 0, int(s.achievements, 0, 500) || 0, int(s.playMin, 0, 1e7) || 0];
    await pool.query(`INSERT INTO club_frost(player, days, deepest, kills, achievements, play_min) VALUES($1,$2,$3,$4,$5,$6)
      ON CONFLICT (player) DO UPDATE SET days=GREATEST(club_frost.days,$2), deepest=GREATEST(club_frost.deepest,$3),
      kills=GREATEST(club_frost.kills,$4), achievements=GREATEST(club_frost.achievements,$5), play_min=GREATEST(club_frost.play_min,$6), updated=now()`, [me, ...v]);
    const beaten = await checkChallenges(me, 'frostbound', v[0] || null);
    return send(res, 200, { ...(await checkAch(me, xpBefore)), beaten });
  }

  /* ----- friends ----- */
  if (p === '/api/friends' && m === 'GET') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const r = await pool.query(`SELECT f.a, f.b, f.status, f.at, p.id, p.name, p.hero, p.seen FROM club_friends f
      JOIN club_players p ON p.id = CASE WHEN f.a=$1 THEN f.b ELSE f.a END WHERE f.a=$1 OR f.b=$1 ORDER BY p.seen DESC`, [me]);
    const out = { friends: [], incoming: [], outgoing: [] };
    for (const x of r.rows) {
      const s = await statsFor(x.id);
      const o = { id: x.id, name: x.name, hero: x.hero, seen: x.seen, since: x.at, xp: s.xp, level: s.level,
        played: Object.values(s.games).reduce((t, v) => t + v.played, 0), wins: Object.values(s.games).reduce((t, v) => t + v.wins, 0) };
      if (x.status === 'accepted') out.friends.push(o);
      else (x.a === me ? out.outgoing : out.incoming).push(o);
    }
    return send(res, 200, out);
  }
  if (p === '/api/friends' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req);
    const t = b.id ? await pool.query('SELECT id, name FROM club_players WHERE id=$1', [+b.id])
      : await pool.query('SELECT id, name FROM club_players WHERE lower(name)=lower($1)', [cleanName(b.name)]);
    const them = t.rows[0];
    if (!them) return send(res, 404, { error: 'No player with that username.' });
    if (them.id === me) return send(res, 400, { error: "That's you!" });
    const myName = (await pool.query('SELECT name FROM club_players WHERE id=$1', [me])).rows[0].name;
    const ex = (await pool.query('SELECT a, b, status FROM club_friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)', [me, them.id])).rows[0];
    if (ex && ex.status === 'accepted') return send(res, 200, { ok: true, status: 'friends', name: them.name });
    if (ex && ex.a === me) return send(res, 200, { ok: true, status: 'sent', name: them.name });
    if (ex) { // they already asked me: accept
      await pool.query(`UPDATE club_friends SET status='accepted', at=now() WHERE a=$1 AND b=$2`, [them.id, me]);
      await notify(them.id, 'friend', `${myName} accepted your friend request`, '#player-' + me);
      return send(res, 200, { ok: true, status: 'friends', name: them.name });
    }
    const pending = (await pool.query(`SELECT count(*)::int n FROM club_friends WHERE a=$1 AND status='pending'`, [me])).rows[0].n;
    if (pending >= 50) return send(res, 429, { error: 'Too many pending requests.' });
    await pool.query('INSERT INTO club_friends(a, b) VALUES($1,$2)', [me, them.id]);
    await notify(them.id, 'request', `${myName} sent you a friend request`, '#friends-requests');
    return send(res, 200, { ok: true, status: 'sent', name: them.name });
  }
  const fa = /^\/api\/friends\/(\d+)\/accept$/.exec(p);
  if (fa && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const r = await pool.query(`UPDATE club_friends SET status='accepted', at=now() WHERE a=$1 AND b=$2 AND status='pending' RETURNING 1`, [+fa[1], me]);
    if (!r.rows.length) return send(res, 404, { error: 'No such request.' });
    const myName = (await pool.query('SELECT name FROM club_players WHERE id=$1', [me])).rows[0].name;
    await notify(+fa[1], 'friend', `${myName} accepted your friend request`, '#player-' + me);
    return send(res, 200, { ok: true });
  }
  const fd = /^\/api\/friends\/(\d+)$/.exec(p);
  if (fd && m === 'DELETE') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    await pool.query('DELETE FROM club_friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)', [me, +fd[1]]);
    return send(res, 200, { ok: true });
  }
  if (p === '/api/users' && m === 'GET') { // username search for the add box
    const q = cleanName(url.searchParams.get('q') || '');
    if (q.length < 2) return send(res, 200, { users: [] });
    const r = await pool.query(`SELECT id, name, hero FROM club_players WHERE lower(name) LIKE lower($1) || '%' ORDER BY length(name) LIMIT 6`, [q.replace(/[%_]/g, '')]);
    return send(res, 200, { users: r.rows.filter(x => x.id !== me) });
  }

  /* ----- friends in each game ----- */
  const fg = /^\/api\/friends\/game\/(golf|broadside|frostbound)$/.exec(p);
  if (fg && m === 'GET') {
    if (!me) return send(res, 200, { rows: [], challenges: [] });
    const game = fg[1];
    const ids = [me, ...(await pool.query(`SELECT CASE WHEN a=$1 THEN b ELSE a END id FROM club_friends WHERE (a=$1 OR b=$1) AND status='accepted'`, [me])).rows.map(r => r.id)];
    const ps = (await pool.query('SELECT id, name, hero, seen FROM club_players WHERE id = ANY($1)', [ids])).rows;
    const rows = [];
    for (const pl of ps) {
      const s = await statsFor(pl.id), g = s.games[game], f = s.frost;
      const last = game === 'frostbound' ? (f && f.updated) : (g && g.last);
      rows.push({ id: pl.id, name: pl.name, hero: pl.hero, seen: pl.seen, me: pl.id === me, best: CH[game].best(s) ?? null,
        played: game === 'frostbound' ? (f ? 1 : 0) : (g ? g.played : 0), wins: g ? g.wins : 0, last: last || null,
        extra: game === 'golf' ? (g && g.avg) : game === 'broadside' ? (g && g.hard_wins) : (f && f.deepest) });
    }
    const rank = (x) => x.best == null ? Infinity : game === 'golf' ? x.best : -x.best;
    rows.sort((x, y) => rank(x) - rank(y) || y.wins - x.wins);
    const recent = (await pool.query(`SELECT r.win, r.score, r.acc, r.diff, r.at, p.id, p.name, p.hero FROM club_results r JOIN club_players p ON p.id=r.player
      WHERE r.game=$1 AND r.player = ANY($2) AND r.player<>$3 ORDER BY r.at DESC LIMIT 6`, [game, ids, me])).rows;
    const challenges = (await challengesFor(me)).filter(c => c.game === game && c.status === 'open');
    return send(res, 200, { rows, recent, challenges });
  }

  /* ----- challenges ----- */
  if (p === '/api/challenges' && m === 'GET') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    return send(res, 200, { challenges: await challengesFor(me) });
  }
  if (p === '/api/challenges' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), game = b.game, to = +b.to;
    if (!CH[game]) return send(res, 400, { error: 'bad game' });
    if (!to || to === me || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only challenge friends.' });
    const target = CH[game].best(await statsFor(me));
    if (target == null) return send(res, 400, { error: game === 'broadside' ? 'Win a game of Broadside first to set a score.' : `Play ${CH[game].name} first to set a score.` });
    const dup = await pool.query(`SELECT 1 FROM club_challenges WHERE a=$1 AND b=$2 AND game=$3 AND status='open' AND at > now() - interval '${CH_DAYS} days'`, [me, to, game]);
    if (dup.rows.length) return send(res, 409, { error: 'You already have an open challenge with them for this game.' });
    await pool.query('INSERT INTO club_challenges(a, b, game, target) VALUES($1,$2,$3,$4)', [me, to, game, target]);
    const myName = await nameOf(me), friend = await nameOf(to);
    const goal = game === 'golf' ? `finish Golf under ${target}` : game === 'broadside' ? `win Broadside with more than ${target}% accuracy` : `survive more than ${target} days in Frostbound`;
    await notify(to, 'challenge', `${myName} challenged you to ${goal}`, '#' + game);
    return send(res, 200, { ok: true, target, name: friend });
  }
  const cd = /^\/api\/challenges\/(\d+)\/decline$/.exec(p);
  if (cd && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const r = await pool.query(`UPDATE club_challenges SET status='declined', done=now() WHERE id=$1 AND (a=$2 OR b=$2) AND status='open' RETURNING 1`, [+cd[1], me]);
    return r.rows.length ? send(res, 200, { ok: true }) : send(res, 404, { error: 'No such challenge.' });
  }

  /* ----- live matches ----- */
  if (p === '/api/match' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), to = +b.to;
    if (!LIVE[b.game]) return send(res, 400, { error: 'That game has no live matches yet.' });
    if (!to || to === me || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only invite friends.' });
    const ps = (await pool.query('SELECT id, name, hero FROM club_players WHERE id = ANY($1)', [[me, to]])).rows;
    const P = (id) => { const x = ps.find(q => q.id === id); return { id, name: x.name, hero: x.hero }; };
    const mt = newMatch(b.game, P(me), P(to));
    await notify(to, 'match', `${mt.pa.name} invited you to a live ${LIVE[b.game].name} match`, '#match-' + mt.id);
    return send(res, 200, { id: mt.id });
  }
  if (p === '/api/coop' && m === 'POST') { // Frostbound: invite a friend into my open world
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), to = +b.to, code = String(b.code || '');
    if (!/^[A-Z0-9]{6}$/.test(code)) return send(res, 400, { error: 'bad code' });
    if (!to || to === me || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only invite friends.' });
    const from = (await pool.query('SELECT id, name, hero FROM club_players WHERE id=$1', [me])).rows[0];
    for (const [k, c] of COOPS) if (c.a === me && c.b === to) COOPS.delete(k);
    const c = { id: ++matchId, a: me, b: to, from, code, created: Date.now() };
    COOPS.set(c.id, c);
    await notify(to, 'match', `${from.name} invited you to their Frostbound world`, '#fjoin-' + c.id);
    return send(res, 200, { id: c.id });
  }
  const cj = /^\/api\/coop\/(\d+)(\/decline)?$/.exec(p);
  if (cj) {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const c = COOPS.get(+cj[1]);
    if (!c || c.b !== me || Date.now() - c.created > COOP_MS) return send(res, 404, { error: 'That invite has run out. Ask your friend to invite you again.' });
    if (cj[2] && m === 'POST') { COOPS.delete(c.id); return send(res, 200, { ok: true }); }
    return send(res, 200, { code: c.code, from: c.from });
  }
  if (p === '/api/matches' && m === 'GET') {
    if (!me) return send(res, 200, { invites: [] });
    const out = [];
    for (const c of COOPS.values()) if (c.b === me && Date.now() - c.created < COOP_MS) out.push({ id: c.id, game: 'frostbound', coop: true, from: c.from, at: c.created });
    for (const mt of MATCHES.values()) { tickMatch(mt); if (mt.status === 'invited' && mt.b === me) out.push({ id: mt.id, game: mt.game, from: mt.pa, at: mt.created }); }
    return send(res, 200, { invites: out });
  }
  const mm = /^\/api\/match\/(\d+)(?:\/(fleet|fire|pass|leave|decline|move))?$/.exec(p);
  if (mm) {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const mt = MATCHES.get(+mm[1]);
    if (!mt || (mt.a !== me && mt.b !== me)) return send(res, 404, { error: 'That match is over or does not exist.' });
    const side = mt.a === me ? 'a' : 'b', opp = side === 'a' ? 'b' : 'a';
    mt.seen[side] = Date.now();
    tickMatch(mt);
    const act = mm[2];
    if (!act && m === 'GET') {
      if (mt.status === 'invited' && side === 'b') { mt.status = 'placing'; mt.seen.a = Math.max(mt.seen.a, Date.now() - 20000); if (LIVE[mt.game].join) LIVE[mt.game].join(mt); }
      return send(res, 200, matchView(mt, side, +url.searchParams.get('since') || 0));
    }
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    const b = await readBody(req);
    if (act === 'decline') { if (mt.status === 'invited') { mt.status = 'declined'; mt.done = Date.now(); } return send(res, 200, { ok: true }); }
    if (act === 'leave') {
      if (mt.status === 'invited') { mt.status = 'declined'; mt.done = Date.now(); }
      else if (mt.status === 'placing' || mt.status === 'battle') finishMatch(mt, opp, 'left');
      return send(res, 200, { ok: true });
    }
    return send(res, ...LIVE[mt.game].act(mt, side, opp, act, b));
  }

  /* ----- notifications ----- */
  if (p === '/api/notifications' && m === 'GET') {
    if (!me) return send(res, 200, { notes: [], unread: 0 });
    const r = await pool.query('SELECT id, kind, text, link, read, at FROM club_notes WHERE player=$1 ORDER BY at DESC LIMIT 30', [me]);
    return send(res, 200, { notes: r.rows, unread: r.rows.filter(x => !x.read).length });
  }
  if (p === '/api/notifications/read' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    await pool.query('UPDATE club_notes SET read=true WHERE player=$1 AND NOT read', [me]);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/board' && m === 'GET') {
    const ps = await pool.query('SELECT id, name, picture, hero FROM club_players ORDER BY seen DESC LIMIT 200');
    const rows = [];
    for (const pl of ps.rows) {
      const s = await statsFor(pl.id);
      if (!Object.keys(s.games).length && !s.frost) continue;
      const wins = Object.values(s.games).reduce((a, v) => a + v.wins, 0);
      const played = Object.values(s.games).reduce((a, v) => a + v.played, 0);
      rows.push({ id: pl.id, name: pl.name, picture: pl.picture, hero: pl.hero, xp: s.xp, level: s.level, wins, played });
    }
    rows.sort((a, b) => b.xp - a.xp);
    const feed = (await pool.query(`SELECT r.game, r.win, r.at, p.id, p.name, p.hero FROM club_results r JOIN club_players p ON p.id=r.player
      ORDER BY r.at DESC LIMIT 8`)).rows;
    const n = (await pool.query('SELECT count(*)::int n FROM club_results')).rows[0].n;
    const week = (await pool.query(`SELECT at FROM club_results WHERE at > now() - interval '8 days' ORDER BY at DESC LIMIT 2000`)).rows.map(r => r.at);
    const humanWins = (await pool.query('SELECT count(*) FILTER (WHERE win)::int w, count(*)::int n FROM club_results')).rows[0];
    return send(res, 200, { top: rows.slice(0, 20), feed, games: n, players: rows.length, week, humanWins });
  }

  const pm = /^\/api\/player\/(\d+)$/.exec(p);
  if (pm && m === 'GET') {
    const id = +pm[1];
    const r = await pool.query('SELECT id, name, picture, hero, created FROM club_players WHERE id=$1', [id]);
    if (!r.rows[0]) return send(res, 404, { error: 'No such player' });
    const s = await statsFor(id);
    const ach = (await pool.query('SELECT ach, at FROM club_ach WHERE player=$1', [id])).rows;
    const recent = (await pool.query('SELECT game, win, score, acc, diff, at FROM club_results WHERE player=$1 ORDER BY at DESC LIMIT 12', [id])).rows;
    let friend = null;
    if (me && me !== id) {
      const f = (await pool.query('SELECT a, status FROM club_friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)', [me, id])).rows[0];
      friend = !f ? 'none' : f.status === 'accepted' ? 'friends' : f.a === me ? 'sent' : 'incoming';
    }
    const nf = (await pool.query(`SELECT count(*)::int n FROM club_friends WHERE (a=$1 OR b=$1) AND status='accepted'`, [id])).rows[0].n;
    return send(res, 200, { player: r.rows[0], ...s, ach, recent, friend, friends: nf, me: me === id });
  }

  return send(res, 404, { error: 'not found' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') return send(res, 200, { ok: true });
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (url.pathname.startsWith('/api/')) {
    const poll = req.method === 'GET' && /^\/api\/match\/\d+$/.test(url.pathname); // live-match polling is cheap
    if (!poll && limited(ip)) return send(res, 429, { error: 'Too many requests' });
    try { await api(req, res, url); } catch (e) { console.error(e); if (!res.headersSent) send(res, 500, { error: 'Server error' }); }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method' });
  serveStatic(req, res, decodeURIComponent(url.pathname));
});

// Start serving games even if the database is not connected yet (guest play still works).
server.listen(PORT, () => console.log('Clubhouse on', PORT));
if (process.env.DATABASE_URL) init().then(() => console.log('DB ready')).catch(e => console.error('DB init failed', e.message));
else console.warn('DATABASE_URL is not set: running in guest-only mode');
