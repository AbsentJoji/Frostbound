// Routes: notifications bell.
const { pool } = require('../lib/db');
const { send } = require('../lib/http');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/notifications' && m === 'GET') {
    if (!me) return send(res, 200, { notes: [], unread: 0 });
    const r = await pool.query('SELECT id, kind, text, link, read, at FROM club_notes WHERE player=$1 ORDER BY at DESC LIMIT 30', [me]);
    return send(res, 200, { notes: r.rows, unread: r.rows.filter(x => !x.read).length });
  }
  if (p === '/api/notifications/read' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    await pool.query('UPDATE club_notes SET read=true WHERE player=$1 AND NOT read', [me]);
    return send(res, 200, { ok: true });
  }

};

