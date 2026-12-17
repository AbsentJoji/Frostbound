// Live Block Battle rules: the server relays each player's board, line count and garbage; whoever tops out loses.
const { finishMatch } = require('./matches');

const BOARD = /^[.IOTSZJLG]{200}$/;
const tetris = {
  name: 'Block Battle',
  init: () => ({ rdy: { a: false, b: false }, st: { a: { board: '', lines: 0, dead: false }, b: { board: '', lines: 0, dead: false } }, startAt: 0 }),
  state: (mt, side, opp) => ({ youReady: mt.rdy[side], oppReady: mt.rdy[opp], oppBoard: mt.st[opp].board, oppLines: mt.st[opp].lines, oppDead: mt.st[opp].dead,
    startIn: mt.status === 'battle' ? Math.max(0, mt.startAt - Date.now()) : null }),
  view: (e, side, n) => ({ n, by: e.by === side ? 'you' : 'foe', kind: e.kind, g: e.g }),
  act: (mt, side, opp, act, b) => {
    if (act === 'ready') {
      if (mt.status !== 'placing') return [200, { ok: true }];
      mt.rdy[side] = true;
      if (mt.rdy.a && mt.rdy.b) { mt.status = 'battle'; mt.startAt = Date.now() + 4000; }
      return [200, { ok: true }];
    }
    if (act !== 'sync') return [404, { error: 'not found' }];
    if (mt.status !== 'battle') return [409, { error: 'The match is not on.' }];
    const s = mt.st[side];
    if (typeof b.board === 'string' && BOARD.test(b.board)) s.board = b.board;
    if (Number.isInteger(b.lines) && b.lines >= s.lines && b.lines < 1000) s.lines = b.lines;
    const sent = Number.isInteger(b.sent) ? Math.min(Math.max(b.sent, 0), 8) : 0;
    if (sent) mt.ev.push({ kind: 'garb', by: side, g: sent });
    if (b.dead === true) { s.dead = true; finishMatch(mt, opp, 'topped'); }
    return [200, { ok: true }];
  },
};
module.exports = tetris;
