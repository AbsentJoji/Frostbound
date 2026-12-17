// Routes: Block Battle friend rooms (a board per player, polled by the others in the room).
const { send, readBody } = require('../lib/http');
const { nameOf } = require('../lib/challenges');
const rooms = require('../lib/rooms');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/rooms' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const d = (await readBody(req)).data || {};
    if (!/^[A-Z]{4}$/.test(String(d.code || ''))) return send(res, 400, { error: 'bad room' });
    let name = rooms.NAMES.get(me);
    if (!name || Date.now() - name.t > 600e3) { name = { n: await nameOf(me), t: Date.now() }; rooms.NAMES.set(me, name); }
    if (!rooms.put(d.code, me, name.n, d)) return send(res, 409, { error: 'That room is full.' });
    return send(res, 200, { ok: true, now: Date.now() });
  }
  const g = /^\/api\/rooms\/([A-Z]{4})$/.exec(p);
  if (g && m === 'GET') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    return send(res, 200, { now: Date.now(), docs: rooms.docs(g[1]) });
  }
};
