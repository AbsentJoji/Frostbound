// Routes: friends list, requests, username search, per-game friends scoreboard.
const { pool } = require('../lib/db');
const { send, readBody, cleanName } = require('../lib/http');
const { statsFor, notify, challengesFor } = require('../lib/progress');
const { CH } = require('../lib/challenges');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/friends' && m === 'GET') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const r = await pool.query(`SELECT f.a, f.b, f.status, f.at, p.id, p.name, p.hero, p.seen FROM club_friends f
      JOIN club_players p ON p.id = CASE WHEN f.a=$1 THEN f.b ELSE f.a END WHERE f.a=$1 OR f.b=$1 ORDER BY p.seen DESC`, [me]);
    const out = { friends: [], incoming: [], outgoing: [] };
    for (const x of r.rows) {
      const s = await statsFor(x.id);
      const o = { id: x.id, name: x.name, hero: x.hero, seen: x.seen, since: x.at, xp: s.xp, level: s.level,
        played: Object.values(s.games).reduce((t, v) => t + v.played, 0), wins: Object.values(s.games).reduce((t, v) => t + v.wins, 0) };
      if (x.status === 'accepted') out.friends.push(o);
      else (x.a === me ? out.outgoing : out.incoming).push(o);
    }
    return send(res, 200, out);
  }
  if (p === '/api/friends' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req);
    const t = b.id ? await pool.query('SELECT id, name FROM club_players WHERE id=$1', [+b.id])
      : await pool.query('SELECT id, name FROM club_players WHERE lower(name)=lower($1)', [cleanName(b.name)]);
    const them = t.rows[0];
    if (!them) return send(res, 404, { error: 'No player with that username.' });
    if (them.id === me) return send(res, 400, { error: "That's you!" });
    const myName = (await pool.query('SELECT name FROM club_players WHERE id=$1', [me])).rows[0].name;
    const ex = (await pool.query('SELECT a, b, status FROM club_friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)', [me, them.id])).rows[0];
    if (ex && ex.status === 'accepted') return send(res, 200, { ok: true, status: 'friends', name: them.name });
    if (ex && ex.a === me) return send(res, 200, { ok: true, status: 'sent', name: them.name });
    if (ex) { // they already asked me: accept
      await pool.query(`UPDATE club_friends SET status='accepted', at=now() WHERE a=$1 AND b=$2`, [them.id, me]);
      await notify(them.id, 'friend', `${myName} accepted your friend request`, '#player-' + me);
      return send(res, 200, { ok: true, status: 'friends', name: them.name });
    }
    const pending = (await pool.query(`SELECT count(*)::int n FROM club_friends WHERE a=$1 AND status='pending'`, [me])).rows[0].n;
    if (pending >= 50) return send(res, 429, { error: 'Too many pending requests.' });
    await pool.query('INSERT INTO club_friends(a, b) VALUES($1,$2)', [me, them.id]);
    await notify(them.id, 'request', `${myName} sent you a friend request`, '#friends-requests');
    return send(res, 200, { ok: true, status: 'sent', name: them.name });
  }
  const fa = /^\/api\/friends\/(\d+)\/accept$/.exec(p);
  if (fa && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const r = await pool.query(`UPDATE club_friends SET status='accepted', at=now() WHERE a=$1 AND b=$2 AND status='pending' RETURNING 1`, [+fa[1], me]);
    if (!r.rows.length) return send(res, 404, { error: 'No such request.' });
    const myName = (await pool.query('SELECT name FROM club_players WHERE id=$1', [me])).rows[0].name;
    await notify(+fa[1], 'friend', `${myName} accepted your friend request`, '#player-' + me);
    return send(res, 200, { ok: true });
  }
  const fd = /^\/api\/friends\/(\d+)$/.exec(p);
  if (fd && m === 'DELETE') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    await pool.query('DELETE FROM club_friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)', [me, +fd[1]]);
    return send(res, 200, { ok: true });
  }
  if (p === '/api/users' && m === 'GET') { // username search for the add box
    const q = cleanName(url.searchParams.get('q') || '');
    if (q.length < 2) return send(res, 200, { users: [] });
    const r = await pool.query(`SELECT id, name, hero FROM club_players WHERE lower(name) LIKE lower($1) || '%' ORDER BY length(name) LIMIT 6`, [q.replace(/[%_]/g, '')]);
    return send(res, 200, { users: r.rows.filter(x => x.id !== me) });
  }

  /* ----- friends in each game ----- */
  const fg = /^\/api\/friends\/game\/(golf|broadside|tetris|frostbound)$/.exec(p);
  if (fg && m === 'GET') {
    if (!me) return send(res, 200, { rows: [], challenges: [] });
    const game = fg[1];
    const ids = [me, ...(await pool.query(`SELECT CASE WHEN a=$1 THEN b ELSE a END id FROM club_friends WHERE (a=$1 OR b=$1) AND status='accepted'`, [me])).rows.map(r => r.id)];
    const ps = (await pool.query('SELECT id, name, hero, seen FROM club_players WHERE id = ANY($1)', [ids])).rows;
    const rows = [];
    for (const pl of ps) {
      const s = await statsFor(pl.id), g = s.games[game], f = s.frost;
      const last = game === 'frostbound' ? (f && f.updated) : (g && g.last);
      rows.push({ id: pl.id, name: pl.name, hero: pl.hero, seen: pl.seen, me: pl.id === me, best: CH[game].best(s) ?? null,
        played: game === 'frostbound' ? (f ? 1 : 0) : (g ? g.played : 0), wins: g ? g.wins : 0, last: last || null,
        extra: game === 'tetris' ? null : game === 'golf' ? (g && g.avg) : game === 'broadside' ? (g && g.hard_wins) : (f && f.deepest) });
    }
    const rank = (x) => x.best == null ? Infinity : game === 'golf' ? x.best : -x.best;
    rows.sort((x, y) => rank(x) - rank(y) || y.wins - x.wins);
    const recent = (await pool.query(`SELECT r.win, r.score, r.acc, r.diff, r.at, p.id, p.name, p.hero FROM club_results r JOIN club_players p ON p.id=r.player
      WHERE r.game=$1 AND r.player = ANY($2) AND r.player<>$3 ORDER BY r.at DESC LIMIT 6`, [game, ids, me])).rows;
    const challenges = (await challengesFor(me)).filter(c => c.game === game && c.status === 'open');
    return send(res, 200, { rows, recent, challenges });
  }

  /* ----- challenges ----- */
};

