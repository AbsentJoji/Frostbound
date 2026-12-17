// Live matches with friends: shared match bookkeeping (kept in memory; a restart ends them).
// Each game's rules live in its own file: broadside.js, golf.js.

const chips = require('../chips');

/* ---------- live matches (kept in memory; a restart ends them) ---------- */
const MATCHES = new Map(), COOPS = new Map();
const COOP_MS = 30 * 60 * 1000;
let matchId = Math.floor(Date.now() / 1000) % 900000 + 1000;
const nextId = () => ++matchId;
const LIVE = {}; // filled in at the bottom: one entry per game
const INVITE_MS = 10 * 60 * 1000, GONE_MS = 50 * 1000;
function newMatch(game, pa, pb) {
  const mt = { id: nextId(), game, a: pa.id, b: pb.id, pa, pb, status: 'invited', created: Date.now(), done: 0,
    seen: { a: Date.now(), b: 0 }, ev: [], winner: null, reason: null, ...LIVE[game].init() };
  MATCHES.set(mt.id, mt);
  return mt;
}
function finishMatch(mt, winner, reason) {
  if (mt.status === 'over') return;
  mt.status = 'over'; mt.winner = winner; mt.reason = reason; mt.done = Date.now();
  settleFees(mt);
}
// Chips: both players paid the entry fee when the match started. Winner takes the prize; a tie or an
// unfinished match gives the fees back. A site restart is refunded by chips.init().
async function chargeFees(mt) {
  const ref = 'match-' + mt.id, fee = chips.C.LIVE_ENTRY, what = `${LIVE[mt.game].name} vs `;
  if (await chips.move(mt.b, -fee, 'entry', ref, what + mt.pa.name) == null) return `You need ${fee} chips to play a live match.`;
  if (await chips.move(mt.a, -fee, 'entry', ref, what + mt.pb.name) == null) {
    await chips.move(mt.b, fee, 'refund', ref, `${mt.pa.name} was out of chips`);
    return `${mt.pa.name} is out of chips for this match.`;
  }
  mt.fee = fee; return null;
}
function settleFees(mt) {
  if (!mt.fee || mt.paid) return;
  mt.paid = true;
  const ref = 'match-' + mt.id, won = mt.winner === 'a' ? mt.a : mt.winner === 'b' ? mt.b : null;
  const job = won ? chips.move(won, chips.C.LIVE_PRIZE, 'prize', ref, `${LIVE[mt.game].name} vs ${won === mt.a ? mt.pb.name : mt.pa.name}`)
    : Promise.all([mt.a, mt.b].map(id => chips.move(id, mt.fee, 'refund', ref, 'Match ended without a winner')));
  job.catch(e => console.error('match chips', e.message));
}
function tickMatch(mt) {
  const now = Date.now();
  if (mt.status === 'invited' && now - mt.created > INVITE_MS) { mt.status = 'expired'; mt.done = now; }
  if (mt.status === 'placing' || mt.status === 'battle') {
    for (const [x, y] of [['a', 'b'], ['b', 'a']]) if (mt.seen[x] && now - mt.seen[x] > GONE_MS && now - mt.seen[y] < GONE_MS) finishMatch(mt, y, 'left');
  }
  if (mt.status === 'battle' && LIVE[mt.game].tick) LIVE[mt.game].tick(mt, now);
}
setInterval(() => { const now = Date.now(); for (const [id, c] of COOPS) if (now - c.created > COOP_MS) COOPS.delete(id); for (const [id, mt] of MATCHES) if ((mt.done && now - mt.done > 30 * 60e3) || now - mt.created > 6 * 3600e3) { settleFees(mt); MATCHES.delete(id); } }, 60e3).unref();
function matchView(mt, side, since) {
  const opp = side === 'a' ? 'b' : 'a';
  return { id: mt.id, game: mt.game, status: mt.status, you: side, opp: side === 'a' ? mt.pb : mt.pa,
    winner: mt.winner ? (mt.winner === side ? 'you' : 'foe') : null, reason: mt.reason,
    total: mt.ev.length, events: mt.ev.slice(since).map((e, k) => LIVE[mt.game].view(e, side, since + k)),
    ...LIVE[mt.game].state(mt, side, opp) };
}

module.exports = { MATCHES, COOPS, COOP_MS, LIVE, nextId, newMatch, finishMatch, tickMatch, matchView, chargeFees };
// each game's live rules (loaded after the exports above, because they use them)
LIVE.broadside = require('./broadside');
LIVE.golf = require('./golf');
LIVE.tetris = require('./tetris');
