// Live Golf rules: the server deals, keeps the deck hidden and enforces every move.
const { finishMatch, matchView } = require('./matches');

/* Two players, 5 holes, columns match. */
const golf = {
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
module.exports = golf;
