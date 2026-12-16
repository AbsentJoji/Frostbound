// Blackjack table rules (pure game logic, no chips or database). Used by routes/blackjack.js.
// The route takes the bet chips before bet()/act(), and pays out t.results when a round ends.
// Rules: 6-deck shoe, dealer stands on all 17s, blackjack pays 3:2, double on any first two cards,
// one split per hand (split aces get one card each), dealer peeks for blackjack.
// Side bet "Tie" (SIDES chips, placed with the main bet): pays 10 to 1 if your first hand ends on the same total as the dealer (neither bust).
const crypto = require('crypto');
const BJ = { MIN: 5, MAX: 125, SEATS: 5, SIDES: [5, 10, 25], DECKS: 6, BET_MS: 15000, TURN_MS: 30000, SHOW_MS: 6000 };
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUITS = ['s', 'h', 'd', 'c'];

function shoe() {
  const s = [];
  for (let d = 0; d < BJ.DECKS; d++) for (const r of RANKS) for (const u of SUITS) s.push(r + u);
  for (let i = s.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [s[i], s[j]] = [s[j], s[i]]; }
  return s;
}
const val = (c) => { const r = c.slice(0, -1); return r === 'A' ? 11 : 'JQK'.includes(r) ? 10 : +r; };
function total(cards) {
  let t = 0, aces = 0;
  for (const c of cards) { t += val(c); if (c[0] === 'A') aces++; }
  while (t > 21 && aces) { t -= 10; aces--; }
  return { t, soft: aces > 0 };
}
const isBJ = (cards, split) => !split && cards.length === 2 && total(cards).t === 21;

function newTable(id) {
  return { id, seats: [], phase: 'betting', shoe: shoe(), dealer: [], turn: null, deadline: 0, round: 0, log: [], results: null };
}
function draw(t) { if (t.shoe.length < 52) t.shoe = shoe(); return t.shoe.pop(); }
const seat = (t, pid) => t.seats.find(s => s.pid === pid);

function sit(t, p) {
  if (seat(t, p.id)) return null;
  if (t.seats.length >= BJ.SEATS) return 'The table is full.';
  t.seats.push({ pid: p.id, name: p.name, hero: p.hero, back: p.back, bet: 0, hands: [], seen: Date.now() });
  return null;
}
// Returns chips to hand back (an unplayed bet), or 0.
function leave(t, pid) {
  const s = seat(t, pid); if (!s) return 0;
  let back = 0;
  if (t.phase === 'betting') back = s.bet + (s.side || 0);
  else if (t.phase === 'playing') for (const h of s.hands) if (!h.done) h.done = true; // stands on everything
  if (t.phase === 'betting') t.seats = t.seats.filter(x => x !== s); else s.left = true;
  if (t.phase === 'playing' && t.turn && t.turn.pid === pid) advance(t);
  return back;
}
function bet(t, pid, amount, now = Date.now(), side = 0) {
  const s = seat(t, pid);
  if (!s || t.phase !== 'betting') return 'Wait for the next hand.';
  if (s.bet) return 'You already bet this hand.';
  if (!(amount >= BJ.MIN && amount <= BJ.MAX)) return `Bets are ${BJ.MIN} to ${BJ.MAX}.`;
  if (side && !BJ.SIDES.includes(side)) return 'Tie bets are 5, 10 or 25.';
  s.bet = Math.floor(amount); s.side = side || 0; s.sidePay = 0;
  if (!t.deadline) t.deadline = now + BJ.BET_MS;
  if (t.seats.every(x => x.bet)) deal(t, now);
  return null;
}
function deal(t, now = Date.now()) {
  const playing = t.seats.filter(s => s.bet);
  if (!playing.length) return;
  t.round++; t.phase = 'playing'; t.dealer = []; t.results = null;
  for (const s of t.seats) s.hands = s.bet ? [{ cards: [], bet: s.bet, done: false }] : [];
  for (let k = 0; k < 2; k++) { for (const s of playing) s.hands[0].cards.push(draw(t)); t.dealer.push(draw(t)); }
  for (const s of playing) if (isBJ(s.hands[0].cards)) s.hands[0].done = true;
  if ('A10JQK'.includes(t.dealer[0].slice(0, -1)) && total(t.dealer).t === 21) { for (const s of playing) s.hands[0].done = true; } // dealer peeks
  t.turn = null; advance(t, now);
}
function advance(t, now = Date.now()) {
  for (const s of t.seats) for (let h = 0; h < s.hands.length; h++) if (!s.hands[h].done) {
    t.turn = { pid: s.pid, hand: h }; t.deadline = now + BJ.TURN_MS; return;
  }
  t.turn = null; dealerPlay(t, now);
}
function dealerPlay(t, now) {
  t.phase = 'done';
  const live = t.seats.some(s => s.hands.some(h => total(h.cards).t <= 21 && !isBJ(h.cards, h.split)));
  if (live) while (total(t.dealer).t < 17) t.dealer.push(draw(t));
  const d = total(t.dealer).t, dBJ = isBJ(t.dealer);
  t.results = [];
  for (const s of t.seats) if (s.side && s.hands[0]) {
    const p = total(s.hands[0].cards).t;
    s.sidePay = (p <= 21 && d <= 21 && p === d) ? s.side * 11 : 0;
    t.results.push({ pid: s.pid, bet: s.side, pay: s.sidePay, out: s.sidePay ? 'tie bet' : 'tie bet lost' });
  }
  for (const s of t.seats) for (const h of s.hands) {
    const p = total(h.cards).t, pBJ = isBJ(h.cards, h.split);
    let pay = 0, out;
    if (pBJ && !dBJ) { pay = h.bet + Math.floor(h.bet * 1.5); out = 'blackjack'; }
    else if (dBJ && !pBJ) out = 'lose';
    else if (p > 21) out = 'bust';
    else if (d > 21 || p > d) { pay = h.bet * 2; out = 'win'; }
    else if (p === d) { pay = h.bet; out = 'push'; }
    else out = 'lose';
    h.result = out; h.pay = pay;
    t.results.push({ pid: s.pid, bet: h.bet, pay, out });
  }
  t.deadline = now + BJ.SHOW_MS;
}
// What the player must pay before calling act(): the bet again for double or split, else 0.
function cost(t, pid, a) {
  const tn = t.turn; if (!tn || tn.pid !== pid) return 0;
  const h = seat(t, pid).hands[tn.hand];
  return (a === 'double' || a === 'split') ? h.bet : 0;
}
function canAct(t, pid, a) {
  const tn = t.turn;
  if (t.phase !== 'playing' || !tn || tn.pid !== pid) return 'Not your turn.';
  const s = seat(t, pid), h = s.hands[tn.hand];
  if (a === 'double' && h.cards.length !== 2) return 'You can only double on your first two cards.';
  if (a === 'split' && (s.hands.length > 1 || h.cards.length !== 2 || val(h.cards[0]) !== val(h.cards[1]))) return 'You can only split a pair, once.';
  if (!['hit', 'stand', 'double', 'split'].includes(a)) return 'bad action';
  return null;
}
function act(t, pid, a, now = Date.now()) {
  const err = canAct(t, pid, a); if (err) return err;
  const s = seat(t, pid), h = s.hands[t.turn.hand];
  if (a === 'hit') { h.cards.push(draw(t)); if (total(h.cards).t >= 21) h.done = true; }
  else if (a === 'stand') h.done = true;
  else if (a === 'double') { h.bet *= 2; h.doubled = true; h.cards.push(draw(t)); h.done = true; }
  else if (a === 'split') {
    const aces = h.cards[0][0] === 'A';
    const h2 = { cards: [h.cards.pop(), draw(t)], bet: h.bet, done: aces, split: true };
    h.cards.push(draw(t)); h.split = true; h.done = aces;
    s.hands.push(h2);
  }
  if (h.done || s.hands.every(x => x.done)) advance(t, now); else t.deadline = now + BJ.TURN_MS;
  return null;
}
// Move the clock along. Returns true when a new betting round started (caller can clear old results).
function tick(t, now = Date.now()) {
  if (!t.deadline || now < t.deadline) return false;
  if (t.phase === 'betting') { if (t.seats.some(s => s.bet)) deal(t, now); else t.deadline = 0; return false; }
  if (t.phase === 'playing' && t.turn) { act(t, t.turn.pid, 'stand', now); return false; }
  if (t.phase === 'done') {
    t.seats = t.seats.filter(s => !s.left);
    for (const s of t.seats) { s.bet = 0; s.side = 0; s.sidePay = 0; s.hands = []; }
    t.phase = 'betting'; t.dealer = []; t.turn = null; t.deadline = 0;
    return true;
  }
  return false;
}
function view(t, pid) {
  const hide = t.phase === 'playing';
  return {
    id: t.id, phase: t.phase, round: t.round, deadline: t.deadline, min: BJ.MIN, max: BJ.MAX, sides: BJ.SIDES, turn: t.turn,
    dealer: { cards: hide ? [t.dealer[0], '??'].filter(Boolean) : t.dealer, total: hide ? (t.dealer[0] ? total([t.dealer[0]]).t : 0) : total(t.dealer).t },
    seats: t.seats.map(s => ({ pid: s.pid, name: s.name, hero: s.hero, back: s.back, bet: s.bet, side: s.side || 0, sidePay: s.sidePay || 0, me: s.pid === pid, left: !!s.left,
      hands: s.hands.map(h => ({ cards: h.cards, bet: h.bet, total: total(h.cards).t, soft: total(h.cards).soft, done: h.done, result: h.result, pay: h.pay, bj: isBJ(h.cards, h.split) })) })),
  };
}
module.exports = { BJ, newTable, sit, leave, bet, deal, act, cost, canAct, tick, view, total, isBJ };
