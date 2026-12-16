// Routes: Blackjack tables with friends against the dealer (tables live in memory; bets are refunded after a restart).
const { pool } = require('../lib/db');
const { send, readBody } = require('../lib/http');
const { notify } = require('../lib/notify');
const { isFriend } = require('../lib/challenges');
const chips = require('../lib/chips');
const BJ = require('../lib/casino/blackjack');

const TABLES = new Map(); // id -> table (engine state plus host, invites)
let nextId = Math.floor(Date.now() / 1000) % 90000 + 10000;
const GONE_MS = 60e3;
const shop = require('../lib/shop');
const who = async (id) => { const p = (await pool.query('SELECT id, name, hero FROM club_players WHERE id=$1', [id])).rows[0]; const e = await shop.equipped(id); return { ...p, back: e.back, felt: e.felt }; };
const ref = (t, round) => `bj-${t.id}-${round}`;
const balance = async (id) => (await pool.query('SELECT chips FROM club_players WHERE id=$1', [id])).rows[0].chips;

// Pay out a finished round once.
async function settle(t) {
  if (t.phase !== 'done' || t.paid === t.round) return;
  t.paid = t.round;
  const by = {};
  for (const r of t.results) { const x = by[r.pid] || (by[r.pid] = { bet: 0, pay: 0, outs: [] }); x.bet += r.bet; x.pay += r.pay; x.outs.push(r.out); }
  for (const [pid, x] of Object.entries(by)) {
    const note = x.outs.join(', ');
    await chips.release(+pid, ref(t, t.round), x.pay, 'bj_pay', note, x.pay - x.bet).catch(e => console.error('bj pay', e.message));
  }
}
async function step(t, now = Date.now()) {
  // players who closed the page leave (their bet comes back if no cards were dealt yet)
  for (const s of [...t.seats]) if (!s.left && now - s.seen > GONE_MS) await leave(t, s.pid);
  BJ.tick(t, now);
  await settle(t);
}
async function leave(t, pid) {
  const back = BJ.leave(t, pid);
  if (back) await chips.release(pid, ref(t, t.round + 1), back, 'refund', 'Left the table before the deal');
}
setInterval(async () => {
  for (const [id, t] of TABLES) {
    try { await step(t); } catch (e) { console.error('bj tick', e.message); }
    if (!t.seats.length) TABLES.delete(id);
  }
}, 1000).unref();

function view(t, me) {
  const v = BJ.view(t, me);
  return { ...v, host: t.host, mine: t.host.id === me, seated: !!t.seats.find(s => s.pid === me && !s.left), now: Date.now() };
}

module.exports = async function (req, res, url, p, m, me) {
  if (!p.startsWith('/api/bj')) return;
  if (!me) return send(res, 401, { error: 'Sign in to play Blackjack with chips.' });

  if (p === '/api/bj' && m === 'GET') { // tables I can join: mine and my friends'
    const out = [];
    for (const t of TABLES.values()) if (t.host.id === me || t.seats.some(s => s.pid === me) || await isFriend(me, t.host.id))
      out.push({ id: t.id, host: t.host, players: t.seats.filter(s => !s.left).map(s => ({ id: s.pid, name: s.name, hero: s.hero })), full: t.seats.length >= BJ.BJ.SEATS, here: t.seats.some(s => s.pid === me) });
    return send(res, 200, { me, tables: out, rules: BJ.BJ, wallet: await chips.wallet(me) });
  }
  if (p === '/api/bj' && m === 'POST') { // open my table (or go back to it)
    for (const t of TABLES.values()) if (t.host.id === me) { BJ.sit(t, t.host); return send(res, 200, { id: t.id }); }
    const host = await who(me);
    const t = Object.assign(BJ.newTable(++nextId), { host, paid: 0 });
    BJ.sit(t, host); t.seats[0].seen = Date.now();
    TABLES.set(t.id, t);
    return send(res, 200, { id: t.id });
  }

  const tm = /^\/api\/bj\/(\d+)(?:\/(sit|bet|act|leave|invite))?$/.exec(p);
  if (!tm) return;
  const t = TABLES.get(+tm[1]);
  if (!t) return send(res, 404, { error: 'That table has closed.' });
  const act = tm[2], seat = t.seats.find(s => s.pid === me);
  if (seat) seat.seen = Date.now();

  if (!act && m === 'GET') { await step(t); return send(res, 200, { ...view(t, me), bal: await balance(me) }); }
  if (m !== 'POST') return send(res, 405, { error: 'method' });
  const b = await readBody(req);

  if (act === 'sit') {
    if (seat && !seat.left) return send(res, 200, { ...view(t, me), bal: await balance(me) });
    if (t.host.id !== me && !(await isFriend(me, t.host.id))) return send(res, 403, { error: 'Only friends of the host can sit here.' });
    if (seat && seat.left) return send(res, 409, { error: 'Wait for this hand to finish, then sit again.' });
    const err = BJ.sit(t, await who(me));
    if (err) return send(res, 409, { error: err });
    t.seats.find(s => s.pid === me).seen = Date.now();
    return send(res, 200, { ...view(t, me), bal: await balance(me) });
  }
  if (!seat) return send(res, 403, { error: 'Take a seat first.' });

  if (act === 'bet') {
    const amount = Math.floor(+b.amount || 0);
    if (t.phase !== 'betting' || seat.bet) return send(res, 409, { error: 'Wait for the next hand.' });
    if (!(amount >= BJ.BJ.MIN && amount <= BJ.BJ.MAX)) return send(res, 400, { error: `Bets are ${BJ.BJ.MIN} to ${BJ.BJ.MAX} chips.` });
    const side = Math.floor(+b.side || 0);
    if (side && !BJ.BJ.SIDES.includes(side)) return send(res, 400, { error: 'Tie bets are 5, 10 or 25 chips.' });
    const r = ref(t, t.round + 1);
    if (await chips.hold(me, amount + side, 'bj_bet', r, `Bet at ${t.host.name}'s table${side ? ' (+ tie bet)' : ''}`) == null) return send(res, 402, { error: "You don't have enough chips for that bet." });
    const err = BJ.bet(t, me, amount, Date.now(), side);
    if (err) { await chips.release(me, r, amount + side, 'refund', 'Bet not placed'); return send(res, 409, { error: err }); }
    return send(res, 200, { ...view(t, me), bal: await balance(me) });
  }
  if (act === 'act') {
    const a = String(b.a || '');
    const err0 = BJ.canAct(t, me, a);
    if (err0) return send(res, 409, { error: err0 });
    const cost = BJ.cost(t, me, a), r = ref(t, t.round);
    if (cost && await chips.hold(me, cost, 'bj_bet', r, a === 'double' ? 'Double down' : 'Split') == null)
      return send(res, 402, { error: `You need ${cost} more chips to ${a}.` });
    const err = BJ.act(t, me, a);
    if (err) { if (cost) await chips.move(me, cost, 'refund', r, 'Move not made'); return send(res, 409, { error: err }); }
    await settle(t);
    return send(res, 200, { ...view(t, me), bal: await balance(me) });
  }
  if (act === 'leave') {
    await leave(t, me);
    return send(res, 200, { ok: true });
  }
  if (act === 'invite') {
    const to = +b.to;
    if (!to || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only invite friends.' });
    const from = await who(me);
    await notify(to, 'match', `${from.name} invited you to their Blackjack table`, '#bj-' + t.id);
    return send(res, 200, { ok: true });
  }
};
