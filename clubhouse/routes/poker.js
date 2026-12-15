// Routes: Texas Hold'em tables with friends (tables live in memory; buy-ins are refunded after a restart).
const { pool } = require('../lib/db');
const { send, readBody } = require('../lib/http');
const { notify } = require('../lib/notify');
const { isFriend } = require('../lib/challenges');
const chips = require('../lib/chips');
const P = require('../lib/casino/poker');
const { PK } = P;

const TABLES = new Map();
let nextId = Math.floor(Date.now() / 1000) % 90000 + 50000;
const GONE_MS = 60e3;
const shop = require('../lib/shop');
const who = async (id) => { const p = (await pool.query('SELECT id, name, hero FROM club_players WHERE id=$1', [id])).rows[0]; const e = await shop.equipped(id); return { ...p, back: e.back, felt: e.felt }; };
const balance = async (id) => (await pool.query('SELECT chips FROM club_players WHERE id=$1', [id])).rows[0].chips;
const ref = (t, pid) => `pk-${t.id}-${pid}`;

// Cash a player out: their stack goes back to their wallet, profit counts as earned.
async function cashOut(t, pid) {
  const s = t.seats.find(x => x.pid === pid);
  const bought = (t.bought[pid] || 0);
  const stack = P.leave(t, pid);
  delete t.bought[pid];
  await chips.release(pid, ref(t, pid), stack, 'poker_out', `Left ${t.host.name}'s table`, stack - bought);
  return stack;
}
async function step(t, now = Date.now()) {
  for (const s of [...t.seats]) if (!s.leaving && now - (t.seen[s.pid] || 0) > GONE_MS) await cashOut(t, s.pid);
  P.tick(t, now);
  // keep dealing once the host has started, as long as two players have chips
  if (t.started && t.phase === 'waiting' && t.seats.filter(s => s.stack > 0 && !s.leaving).length >= 2 && now - (t.waitSince || 0) > 3000) P.start(t, now);
  if (t.phase === 'waiting' && !t.waitSince) t.waitSince = now; else if (t.phase !== 'waiting') t.waitSince = 0;
}
setInterval(async () => {
  for (const [id, t] of TABLES) {
    try { await step(t); } catch (e) { console.error('poker tick', e.message); }
    // close a table once everyone has left (an unused new table gets 10 minutes)
    if (!t.seats.some(s => !s.leaving) && (t.hadPlayers || Date.now() - t.created > 10 * 60e3)) TABLES.delete(id);
  }
}, 1000).unref();

function view(t, me, bal) {
  const v = P.view(t, me);
  v.seats.forEach((s, i) => { s.left = !!t.seats[i].leaving; }); // keep order: turn and button are seat indexes
  return { ...v, host: t.host, mine: t.host.id === me, started: !!t.started, seated: t.seats.some(s => s.pid === me && !s.leaving),
    bought: t.bought[me] || 0, bal, now: Date.now(), rules: { MIN_BUY: PK.MIN_BUY, MAX_BUY: PK.MAX_BUY, SB: PK.SB, BB: PK.BB, SEATS: PK.SEATS, TURN_MS: PK.TURN_MS, SHOW_MS: PK.SHOW_MS } };
}
const reply = async (res, t, me) => send(res, 200, view(t, me, await balance(me)));

module.exports = async function (req, res, url, p, m, me) {
  if (!p.startsWith('/api/poker')) return;
  if (!me) return send(res, 401, { error: 'Sign in to play poker with chips.' });

  if (p === '/api/poker' && m === 'GET') {
    const out = [];
    for (const t of TABLES.values()) {
      const here = t.seats.some(s => s.pid === me && !s.leaving);
      if (t.host.id === me || here || await isFriend(me, t.host.id))
        out.push({ id: t.id, host: t.host, here, playing: !!t.started, full: t.seats.length >= PK.SEATS,
          players: t.seats.filter(s => !s.leaving).map(s => ({ id: s.pid, name: s.name, hero: s.hero, stack: s.stack })) });
    }
    return send(res, 200, { me, tables: out, rules: PK, wallet: await chips.wallet(me) });
  }
  if (p === '/api/poker' && m === 'POST') { // open my table (I sit when I buy in)
    for (const t of TABLES.values()) if (t.host.id === me) return send(res, 200, { id: t.id });
    const host = await who(me);
    const t = Object.assign(P.newTable(++nextId, host.id, 0), { host, bought: {}, seen: { [me]: Date.now() }, started: false, created: Date.now() });
    TABLES.set(t.id, t);
    return send(res, 200, { id: t.id });
  }

  const tm = /^\/api\/poker\/(\d+)(?:\/(buyin|start|act|leave|invite))?$/.exec(p);
  if (!tm) return;
  const t = TABLES.get(+tm[1]);
  if (!t) return send(res, 404, { error: 'That table has closed.' });
  if (t.host.id !== me && !t.seats.some(s => s.pid === me) && !(await isFriend(me, t.host.id))) return send(res, 403, { error: 'Only friends of the host can join this table.' });
  t.seen[me] = Date.now();
  const act = tm[2], seat = t.seats.find(s => s.pid === me && !s.leaving);

  if (!act && m === 'GET') { await step(t); return reply(res, t, me); }
  if (m !== 'POST') return send(res, 405, { error: 'method' });
  const b = await readBody(req);

  if (act === 'buyin') { // sit down, or top up between hands
    const amount = Math.floor(+b.amount || 0);
    if (t.seats.some(s => s.pid === me && s.leaving)) return send(res, 409, { error: 'Wait for this hand to finish, then sit again.' });
    const have = seat ? seat.stack : 0;
    if (seat && seat.inHand && !['waiting', 'showdown'].includes(t.phase)) return send(res, 409, { error: 'Add chips between hands.' });
    if (amount < 1 || have + amount > PK.MAX_BUY || (!seat && amount < PK.MIN_BUY)) return send(res, 400, { error: `Buy in for ${PK.MIN_BUY} to ${PK.MAX_BUY} chips (your stack can't go over ${PK.MAX_BUY}).` });
    if (!seat && t.seats.length >= PK.SEATS) return send(res, 409, { error: 'The table is full.' });
    if (await chips.hold(me, amount, 'poker_in', ref(t, me), `${t.host.name}'s table`) == null) return send(res, 402, { error: "You don't have that many chips." });
    if (seat) seat.stack += amount; else { const err = P.sit(t, await who(me), amount); if (err) { await chips.release(me, ref(t, me), amount, 'refund', 'Could not sit'); return send(res, 409, { error: err }); } }
    t.bought[me] = (t.bought[me] || 0) + amount; t.hadPlayers = true;
    return reply(res, t, me);
  }
  if (!seat && act !== 'invite') return send(res, 403, { error: 'Buy in first.' });
  if (act === 'start') {
    if (t.host.id !== me) return send(res, 403, { error: 'Only the host can start the game.' });
    const err = P.start(t);
    if (err) return send(res, 409, { error: err });
    t.started = true;
    return reply(res, t, me);
  }
  if (act === 'act') {
    const err = P.act(t, me, String(b.a || ''), +b.amount || 0);
    if (err) return send(res, 409, { error: err });
    return reply(res, t, me);
  }
  if (act === 'leave') { const got = await cashOut(t, me); return send(res, 200, { ok: true, cashed: got }); }
  if (act === 'invite') {
    const to = +b.to;
    if (!to || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only invite friends.' });
    const from = await who(me);
    await notify(to, 'match', `${from.name} invited you to their poker table`, '#pk-' + t.id);
    return send(res, 200, { ok: true });
  }
};
