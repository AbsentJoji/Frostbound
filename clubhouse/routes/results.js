// Routes: saving game results (Golf, Battleships) and Frostbound progress.
const { pool } = require('../lib/db');
const { send, readBody, int } = require('../lib/http');
const { statsFor, checkAch } = require('../lib/progress');
const { checkChallenges } = require('../lib/challenges');
const chips = require('../lib/chips');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/result' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req);
    if (!['golf', 'broadside', 'tetris'].includes(b.game)) return send(res, 400, { error: 'bad game' });
    const last = await pool.query(`SELECT 1 FROM club_results WHERE player=$1 AND at > now() - interval '20 seconds'`, [me]);
    if (last.rows.length) return send(res, 429, { error: 'Slow down' });
    const diff = ['Easy', 'Normal', 'Hard'].includes(b.diff) ? b.diff : null;
    const xpBefore = (await statsFor(me)).xp;
    await pool.query('INSERT INTO club_results(player, game, win, score, acc, diff) VALUES($1,$2,$3,$4,$5,$6)',
      [me, b.game, !!b.win, int(b.score, -200, 999), int(b.acc, 0, 100), diff]);
    const val = b.game === 'golf' ? int(b.score, -200, 999) : b.game === 'tetris' ? int(b.score, 0, 999) : (b.win ? int(b.acc, 0, 100) : null);
    const beaten = await checkChallenges(me, b.game, val);
    // live matches pay through their entry fees and prize instead (see lib/live/matches.js)
    const won = b.win && !b.live && b.diff !== 'Live' ? await chips.botWin(me, diff, b.game === 'golf' ? 'Golf' : b.game === 'tetris' ? 'Block Battle' : 'Battleships') : 0;
    return send(res, 200, { ...(await checkAch(me, xpBefore)), beaten, chips: won, wallet: await chips.wallet(me) });
  }

  if (p === '/api/frost' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), s = b.progress || {};
    const xpBefore = (await statsFor(me)).xp;
    const old = (await pool.query('SELECT days, achievements FROM club_frost WHERE player=$1', [me])).rows[0] || { days: 0, achievements: 0 };
    const v = [int(s.days, 0, 100000) || 0, int(s.deepest, 0, 100000) || 0, int(s.kills, 0, 1e7) || 0, int(s.achievements, 0, 500) || 0, int(s.playMin, 0, 1e7) || 0];
    await pool.query(`INSERT INTO club_frost(player, days, deepest, kills, achievements, play_min) VALUES($1,$2,$3,$4,$5,$6)
      ON CONFLICT (player) DO UPDATE SET days=GREATEST(club_frost.days,$2), deepest=GREATEST(club_frost.deepest,$3),
      kills=GREATEST(club_frost.kills,$4), achievements=GREATEST(club_frost.achievements,$5), play_min=GREATEST(club_frost.play_min,$6), updated=now()`, [me, ...v]);
    const beaten = await checkChallenges(me, 'frostbound', v[0] || null);
    const got = await chips.frostDays(me, v[0] - old.days) + await chips.frostAch(me, v[3] - old.achievements);
    return send(res, 200, { ...(await checkAch(me, xpBefore)), beaten, chips: got, wallet: await chips.wallet(me) });
  }

  /* ----- friends ----- */
};

