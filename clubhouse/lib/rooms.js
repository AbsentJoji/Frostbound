// Block Battle friend rooms: each player's board is kept in memory for a short time (a restart clears them).
const ROOMS = new Map();  // room code -> Map(player id -> doc)
const NAMES = new Map();  // player id -> { n: name, t: time }
const STALE_MS = 30000;   // a board nobody has refreshed for this long is hidden from the room

const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));
const num = (v) => n(v, 0, 1e15);

// Keep only the fields the game uses, and check them. `name` comes from the server, never the browser.
function put(room, me, name, d) {
  const code = String(d.code || '');
  const r = ROOMS.get(room) || new Map(); ROOMS.set(room, r);
  if (!r.has(String(me)) && r.size >= 4) return false;
  r.set(String(me), { code, uid: String(me), name, host: !!d.host, round: n(d.round, 0, 1e6), startAt: num(d.startAt),
    status: d.status === 'playing' ? 'playing' : 'lobby', t: num(d.t), at: Date.now(),
    board: typeof d.board === 'string' && /^[.IOTSZJLG]{0,200}$/.test(d.board) ? d.board : '', lines: n(d.lines, 0, 9999), dead: !!d.dead,
    sent: (Array.isArray(d.sent) ? d.sent : []).slice(-12).map(x => ({ id: String(x.id || '').slice(0, 60), to: String(x.to || '').slice(0, 12), n: n(x.n, 0, 8), ts: num(x.ts) })) });
  return true;
}
function docs(room) { const now = Date.now(), r = ROOMS.get(room); return r ? [...r.values()].filter(d => now - d.at < STALE_MS) : []; }

setInterval(() => { const now = Date.now(); for (const [k, r] of ROOMS) { for (const [u, d] of r) if (now - d.at > 120e3) r.delete(u); if (!r.size) ROOMS.delete(k); } }, 60e3).unref();

module.exports = { NAMES, put, docs };
