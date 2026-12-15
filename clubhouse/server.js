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
  await pool.query(`CREATE INDEX IF NOT EXISTS club_results_player ON club_results(player, at DESC)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_frost (
    player INT PRIMARY KEY REFERENCES club_players(id) ON DELETE CASCADE,
    days INT NOT NULL DEFAULT 0, deepest INT NOT NULL DEFAULT 0, kills INT NOT NULL DEFAULT 0,
    achievements INT NOT NULL DEFAULT 0, play_min INT NOT NULL DEFAULT 0,
    updated TIMESTAMPTZ NOT NULL DEFAULT now())`);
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

async function checkAch(id) {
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
  for (const a of fresh) await pool.query('INSERT INTO club_ach(player, ach) VALUES($1,$2) ON CONFLICT DO NOTHING', [id, a[0]]);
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
  return w.length > 120;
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
    const name = cleanName(t.given_name || t.name);
    const pic = /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(t.picture || '') ? t.picture : null;
    const r = await pool.query(`INSERT INTO club_players(google_sub, name, picture) VALUES($1,$2,$3)
      ON CONFLICT (google_sub) DO UPDATE SET picture=EXCLUDED.picture, seen=now() RETURNING id`, [t.sub, name, pic]);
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
    if (b.name !== undefined) await pool.query('UPDATE club_players SET name=$2 WHERE id=$1', [me, cleanName(b.name)]);
    if (b.hero !== undefined && HEROES.includes(b.hero)) await pool.query('UPDATE club_players SET hero=$2 WHERE id=$1', [me, b.hero]);
    return send(res, 200, { ok: true });
  }

  if (p === '/api/result' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req);
    if (!['golf', 'broadside'].includes(b.game)) return send(res, 400, { error: 'bad game' });
    const last = await pool.query(`SELECT 1 FROM club_results WHERE player=$1 AND at > now() - interval '20 seconds'`, [me]);
    if (last.rows.length) return send(res, 429, { error: 'Slow down' });
    const diff = ['Easy', 'Normal', 'Hard'].includes(b.diff) ? b.diff : null;
    await pool.query('INSERT INTO club_results(player, game, win, score, acc, diff) VALUES($1,$2,$3,$4,$5,$6)',
      [me, b.game, !!b.win, int(b.score, -200, 999), int(b.acc, 0, 100), diff]);
    return send(res, 200, await checkAch(me));
  }

  if (p === '/api/frost' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), s = b.progress || {};
    const v = [int(s.days, 0, 100000) || 0, int(s.deepest, 0, 100000) || 0, int(s.kills, 0, 1e7) || 0, int(s.achievements, 0, 500) || 0, int(s.playMin, 0, 1e7) || 0];
    await pool.query(`INSERT INTO club_frost(player, days, deepest, kills, achievements, play_min) VALUES($1,$2,$3,$4,$5,$6)
      ON CONFLICT (player) DO UPDATE SET days=GREATEST(club_frost.days,$2), deepest=GREATEST(club_frost.deepest,$3),
      kills=GREATEST(club_frost.kills,$4), achievements=GREATEST(club_frost.achievements,$5), play_min=GREATEST(club_frost.play_min,$6), updated=now()`, [me, ...v]);
    return send(res, 200, await checkAch(me));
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
    return send(res, 200, { player: r.rows[0], ...s, ach, recent });
  }

  return send(res, 404, { error: 'not found' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') return send(res, 200, { ok: true });
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (url.pathname.startsWith('/api/')) {
    if (limited(ip)) return send(res, 429, { error: 'Too many requests' });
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
