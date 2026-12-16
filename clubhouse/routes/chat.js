// Routes: game chat. One in-memory room per game (or per table/match). Messages are short-lived, not saved.
const { pool } = require('../lib/db');
const { send, readBody, cleanName } = require('../lib/http');

const rooms = new Map();            // room -> { msgs: [], seq: 0, at: ms }
const lastSent = new Map();         // sender key -> ms, one message per 0.8s
const KEEP = 100, CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
const okRoom = r => typeof r === 'string' && /^[a-z0-9:_-]{1,40}$/i.test(r);
setInterval(() => { const now = Date.now(); for (const [k, v] of rooms) if (now - v.at > 3600e3) rooms.delete(k); for (const [k, t] of lastSent) if (now - t > 60e3) lastSent.delete(k); }, 600e3).unref();

module.exports = async function (req, res, url, p, m, me) {
  if (p !== '/api/chat') return;
  if (m === 'OPTIONS') return send(res, 204, undefined, CORS);
  if (m === 'GET') {
    const room = url.searchParams.get('room'), after = +url.searchParams.get('after') || 0;
    if (!okRoom(room)) return send(res, 400, { error: 'room' }, CORS);
    const r = rooms.get(room);
    return send(res, 200, { msgs: r ? r.msgs.filter(x => x.id > after) : [], last: r ? r.seq : 0 }, CORS);
  }
  if (m === 'POST') {
    const b = await readBody(req).catch(() => null);
    if (!b || !okRoom(b.room)) return send(res, 400, { error: 'room' }, CORS);
    const text = String(b.text || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, 200);
    if (!text) return send(res, 400, { error: 'empty' }, CORS);
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    const key = me ? 'u' + me : 'g' + ip, now = Date.now();
    if (now - (lastSent.get(key) || 0) < 800) return send(res, 429, { error: 'Slow down' }, CORS);
    lastSent.set(key, now);
    let name = null;
    if (me) { try { name = (await pool.query('SELECT name FROM club_players WHERE id=$1', [me])).rows[0]?.name; } catch (_) {} }
    if (!name) name = cleanName(b.name || 'Guest').slice(0, 16) + ' (guest)';
    let r = rooms.get(b.room);
    if (!r) rooms.set(b.room, r = { msgs: [], seq: 0, at: now });
    const msg = { id: ++r.seq, n: name, t: text, at: now, u: me || 0 };
    r.msgs.push(msg); if (r.msgs.length > KEEP) r.msgs.shift(); r.at = now;
    return send(res, 200, { ok: true, msg }, CORS);
  }
};
