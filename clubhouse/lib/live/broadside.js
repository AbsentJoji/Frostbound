// Live Battleships rules: the server holds both fleets and decides every shot.
const { finishMatch } = require('./matches');

/* Battleships: the server holds both fleets and decides every shot. */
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
const broadside = {
    name: 'Battleships',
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
      return [200, broadside.view(e, side, mt.ev.length - 1)];
    },
};
module.exports = broadside;
