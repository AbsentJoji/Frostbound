// Texas Hold'em table rules (pure game logic, no chips or database): no-limit, blinds, side pots. Used by routes/poker.js.
// Players buy in with wallet chips (the route takes them) and cash out their stack when they leave.
const crypto = require('crypto');
const PK = { SEATS: 6, SB: 2, BB: 5, MIN_BUY: 100, MAX_BUY: 500, TURN_MS: 30000, SHOW_MS: 7000 };
const R = '23456789TJQKA';

function deck() {
  const d = []; for (const r of R) for (const s of 'shdc') d.push(r + s);
  for (let i = d.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
// Best 5 of 7. Returns a comparable array [category, ...kickers] and a name.
const NAMES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
function rank5(cs) {
  const v = cs.map(c => R.indexOf(c[0])).sort((a, b) => b - a);
  const flush = cs.every(c => c[1] === cs[0][1]);
  let straight = -1;
  const u = [...new Set(v)];
  if (u.length === 5 && u[0] - u[4] === 4) straight = u[0];
  if (u.join() === '12,3,2,1,0') straight = 3;
  const cnt = {}; for (const x of v) cnt[x] = (cnt[x] || 0) + 1;
  const g = Object.entries(cnt).map(([k, n]) => [n, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const ks = g.map(x => x[1]);
  if (straight >= 0 && flush) return [8, straight];
  if (g[0][0] === 4) return [7, ...ks];
  if (g[0][0] === 3 && g[1][0] === 2) return [6, ...ks];
  if (flush) return [5, ...v];
  if (straight >= 0) return [4, straight];
  if (g[0][0] === 3) return [3, ...ks];
  if (g[0][0] === 2 && g[1][0] === 2) return [2, ...ks];
  if (g[0][0] === 2) return [1, ...ks];
  return [0, ...v];
}
const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? -1) !== (b[i] ?? -1)) return (a[i] ?? -1) - (b[i] ?? -1); return 0; };
function best(cards) {
  let top = null;
  for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) {
    const five = cards.filter((_, i) => i !== a && i !== b);
    const r = rank5(five); if (!top || cmp(r, top) > 0) top = r;
  }
  return { score: top, name: NAMES[top[0]] };
}

function newTable(id, host, buyIn) {
  return { id, host, buyIn, seats: [], button: -1, phase: 'waiting', board: [], deck: [], pot: 0, bet: 0, minRaise: PK.BB,
    turn: -1, deadline: 0, hand: 0, results: null, last: null };
}
const active = (t) => t.seats.filter(s => s.inHand && !s.folded);
function sit(t, p, stack) {
  if (t.seats.some(s => s.pid === p.id)) return 'You are already at this table.';
  if (t.seats.length >= PK.SEATS) return 'The table is full.';
  t.seats.push({ pid: p.id, name: p.name, hero: p.hero, back: p.back, stack, inHand: false, folded: false, cards: [], put: 0, total: 0, acted: false, allIn: false });
  return null;
}
// Returns chips to cash out. Mid-hand, the player folds and is removed when the hand ends.
function leave(t, pid, now = Date.now()) {
  const i = t.seats.findIndex(s => s.pid === pid); if (i < 0) return 0;
  const s = t.seats[i];
  if (s.inHand && t.phase !== 'waiting' && t.phase !== 'showdown') {
    s.leaving = true;
    if (!s.folded) { s.folded = true; if (t.turn === i) next(t, now); else if (active(t).length === 1) next(t, now); }
    const out = s.stack; s.stack = 0; return out;
  }
  t.seats.splice(i, 1);
  if (t.button >= i) t.button--;
  return s.stack;
}
function start(t, now = Date.now()) {
  t.seats = t.seats.filter(s => !s.leaving);
  for (const s of t.seats) if (s.stack <= 0) s.out = true;
  const ready = t.seats.filter(s => s.stack > 0);
  if (ready.length < 2) { t.phase = 'waiting'; return 'Need at least 2 players with chips.'; }
  t.hand++; t.deck = deck(); t.board = []; t.pot = 0; t.results = null; t.last = null;
  for (const s of t.seats) Object.assign(s, { inHand: s.stack > 0, folded: false, cards: [], put: 0, total: 0, acted: false, allIn: false, show: false });
  const n = t.seats.length, nextIn = (i) => { do i = (i + 1) % n; while (!t.seats[i].inHand); return i; };
  t.button = nextIn(t.button < 0 ? n - 1 : t.button);
  const heads = ready.length === 2;
  const sb = heads ? t.button : nextIn(t.button), bb = nextIn(sb);
  for (let k = 0; k < 2; k++) for (const s of t.seats) if (s.inHand) s.cards.push(t.deck.pop());
  post(t, sb, PK.SB); post(t, bb, PK.BB);
  t.bet = PK.BB; t.minRaise = PK.BB; t.phase = 'preflop';
  t.turn = bb; next(t, now);
  return null;
}
function post(t, i, amt) {
  const s = t.seats[i], a = Math.min(amt, s.stack);
  s.stack -= a; s.put += a; s.total += a; t.pot += a; if (!s.stack) s.allIn = true;
}
function canBet(s) { return s.inHand && !s.folded && !s.allIn; }
function next(t, now) {
  const n = t.seats.length;
  if (active(t).length === 1) return finish(t, now);
  const roundOver = t.seats.every(s => !canBet(s) || (s.acted && s.put === t.bet));
  if (roundOver) return street(t, now);
  let i = t.turn;
  for (let k = 0; k < n; k++) { i = (i + 1) % n; const s = t.seats[i]; if (canBet(s) && (!s.acted || s.put < t.bet)) { t.turn = i; t.deadline = now + PK.TURN_MS; return; } }
  street(t, now);
}
function street(t, now) {
  for (const s of t.seats) { s.put = 0; s.acted = false; }
  t.bet = 0; t.minRaise = PK.BB;
  const order = ['preflop', 'flop', 'turn', 'river'];
  const k = order.indexOf(t.phase);
  if (k === 3) return finish(t, now);
  t.phase = order[k + 1];
  if (t.phase === 'flop') t.board.push(t.deck.pop(), t.deck.pop(), t.deck.pop()); else t.board.push(t.deck.pop());
  if (t.seats.filter(canBet).length < 2) return street(t, now); // everyone all-in: run it out
  t.turn = t.button; next(t, now);
}
function finish(t, now) {
  const live = active(t);
  t.results = [];
  if (live.length === 1) {
    live[0].stack += t.pot; t.results.push({ pid: live[0].pid, won: t.pot, hand: null });
  } else {
    while (t.board.length < 5) t.board.push(t.deck.pop());
    for (const s of live) { s.best = best([...s.cards, ...t.board]); s.show = true; }
    // side pots by contribution level
    const levels = [...new Set(t.seats.filter(s => s.total > 0).map(s => s.total))].sort((a, b) => a - b);
    let prev = 0; const won = {};
    for (const L of levels) {
      const pot = t.seats.reduce((a, s) => a + Math.max(0, Math.min(s.total, L) - prev), 0);
      const elig = live.filter(s => s.total >= L);
      if (pot && elig.length) {
        let top = []; for (const s of elig) { const c = top.length ? cmp(s.best.score, top[0].best.score) : 1; if (c > 0) top = [s]; else if (c === 0) top.push(s); }
        const share = Math.floor(pot / top.length); let odd = pot - share * top.length;
        for (const s of top) { const w = share + (odd-- > 0 ? 1 : 0); s.stack += w; won[s.pid] = (won[s.pid] || 0) + w; }
      } else if (pot) { // nobody live at this level (folded over-bets): return to the biggest live contributor
        const s = live.sort((a, b) => b.total - a.total)[0]; s.stack += pot; won[s.pid] = (won[s.pid] || 0) + pot;
      }
      prev = L;
    }
    for (const s of live) t.results.push({ pid: s.pid, won: won[s.pid] || 0, hand: s.best.name });
  }
  t.pot = 0; t.phase = 'showdown'; t.turn = -1; t.deadline = now + PK.SHOW_MS;
}
function act(t, pid, a, amount, now = Date.now()) {
  const s = t.seats[t.turn];
  if (!s || s.pid !== pid || ['waiting', 'showdown'].includes(t.phase)) return 'Not your turn.';
  const owe = t.bet - s.put;
  if (a === 'fold') s.folded = true;
  else if (a === 'check') { if (owe > 0) return 'You have to call or fold.'; }
  else if (a === 'call') { if (owe <= 0) return 'Nothing to call. Check instead.'; post(t, t.turn, owe); }
  else if (a === 'raise') { // amount = total you want in front of you this street
    amount = Math.floor(+amount || 0);
    const maxTo = s.put + s.stack;
    if (amount >= maxTo) { amount = maxTo; if (amount <= t.bet) { post(t, t.turn, s.stack); s.acted = true; t.last = { pid, a: 'call' }; next(t, now); return null; } }
    else if (amount < t.bet + t.minRaise) return `Raise to at least ${t.bet + t.minRaise}.`;
    if (amount <= t.bet) return 'That is not a raise.';
    const by = amount - t.bet;
    if (by >= t.minRaise) { t.minRaise = by; for (const o of t.seats) if (o !== s) o.acted = false; }
    post(t, t.turn, amount - s.put); t.bet = amount;
  } else return 'bad action';
  s.acted = true; t.last = { pid, a, amount: a === 'raise' ? t.bet : undefined };
  next(t, now);
  return null;
}
function tick(t, now = Date.now()) {
  if (!t.deadline || now < t.deadline) return false;
  if (t.phase === 'showdown') { t.phase = 'waiting'; t.deadline = 0; start(t, now); return true; }
  if (t.turn >= 0) { const s = t.seats[t.turn]; act(t, s.pid, s.put >= t.bet ? 'check' : 'fold', 0, now); }
  return false;
}
function view(t, pid) {
  return { id: t.id, host: t.host, buyIn: t.buyIn, phase: t.phase, board: t.board, pot: t.pot, bet: t.bet, minRaise: t.minRaise,
    turn: t.turn, deadline: t.deadline, button: t.button, hand: t.hand, results: t.results, last: t.last, sb: PK.SB, bb: PK.BB,
    seats: t.seats.map(s => ({ pid: s.pid, name: s.name, hero: s.hero, back: s.back, stack: s.stack, put: s.put, folded: s.folded, allIn: s.allIn, inHand: s.inHand, me: s.pid === pid,
      cards: (s.pid === pid || s.show) ? s.cards : s.cards.map(() => '??'), best: s.show ? s.best.name : null })) };
}
module.exports = { PK, newTable, sit, leave, start, act, tick, view, best, cmp };
