// Routes: scoreboard and player profile pages.
const { pool } = require('../lib/db');
const { send } = require('../lib/http');
const { statsFor } = require('../lib/progress');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/board' && m === 'GET') {
    const ps = await pool.query('SELECT id, name, picture, hero FROM club_players ORDER BY seen DESC LIMIT 200');
    const rows = [];
    for (const pl of ps.rows) {
      const s = await statsFor(pl.id);
      if (!Object.keys(s.games).length && !s.frost) continue;
      const wins = Object.values(s.games).reduce((a, v) => a + v.wins, 0);
      const played = Object.values(s.games).reduce((a, v) => a + v.played, 0);
      rows.push({ id: pl.id, name: pl.name, picture: pl.picture, hero: pl.hero, xp: s.xp, level: s.level, wins, played });
    }
    rows.sort((a, b) => b.xp - a.xp);
    const feed = (await pool.query(`SELECT r.game, r.win, r.at, p.id, p.name, p.hero FROM club_results r JOIN club_players p ON p.id=r.player
      ORDER BY r.at DESC LIMIT 8`)).rows;
    const n = (await pool.query('SELECT count(*)::int n FROM club_results')).rows[0].n;
    const week = (await pool.query(`SELECT at FROM club_results WHERE at > now() - interval '8 days' ORDER BY at DESC LIMIT 2000`)).rows.map(r => r.at);
    const humanWins = (await pool.query('SELECT count(*) FILTER (WHERE win)::int w, count(*)::int n FROM club_results')).rows[0];
    return send(res, 200, { top: rows.slice(0, 20), feed, games: n, players: rows.length, week, humanWins });
  }

  const pm = /^\/api\/player\/(\d+)$/.exec(p);
  if (pm && m === 'GET') {
    const id = +pm[1];
    const r = await pool.query('SELECT id, name, picture, hero, created, chips, chips_earned::int AS chips_earned FROM club_players WHERE id=$1', [id]);
    if (!r.rows[0]) return send(res, 404, { error: 'No such player' });
    const s = await statsFor(id);
    const ach = (await pool.query('SELECT ach, at FROM club_ach WHERE player=$1', [id])).rows;
    const recent = (await pool.query('SELECT game, win, score, acc, diff, at FROM club_results WHERE player=$1 ORDER BY at DESC LIMIT 12', [id])).rows;
    let friend = null;
    if (me && me !== id) {
      const f = (await pool.query('SELECT a, status FROM club_friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)', [me, id])).rows[0];
      friend = !f ? 'none' : f.status === 'accepted' ? 'friends' : f.a === me ? 'sent' : 'incoming';
    }
    const nf = (await pool.query(`SELECT count(*)::int n FROM club_friends WHERE (a=$1 OR b=$1) AND status='accepted'`, [id])).rows[0].n;
    return send(res, 200, { player: r.rows[0], ...s, ach, recent, friend, friends: nf, me: me === id });
  }

};

