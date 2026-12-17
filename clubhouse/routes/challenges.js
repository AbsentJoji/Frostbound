// Routes: send, list and decline challenges.
const { pool } = require('../lib/db');
const { send, readBody } = require('../lib/http');
const { statsFor, notify, challengesFor } = require('../lib/progress');
const { CH, CH_DAYS, isFriend, nameOf } = require('../lib/challenges');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/challenges' && m === 'GET') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    return send(res, 200, { challenges: await challengesFor(me) });
  }
  if (p === '/api/challenges' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), game = b.game, to = +b.to;
    if (!CH[game]) return send(res, 400, { error: 'bad game' });
    if (!to || to === me || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only challenge friends.' });
    const target = CH[game].best(await statsFor(me));
    if (target == null) return send(res, 400, { error: game === 'broadside' ? 'Win a game of Battleships first to set a score.' : `Play ${CH[game].name} first to set a score.` });
    const dup = await pool.query(`SELECT 1 FROM club_challenges WHERE a=$1 AND b=$2 AND game=$3 AND status='open' AND at > now() - interval '${CH_DAYS} days'`, [me, to, game]);
    if (dup.rows.length) return send(res, 409, { error: 'You already have an open challenge with them for this game.' });
    await pool.query('INSERT INTO club_challenges(a, b, game, target) VALUES($1,$2,$3,$4)', [me, to, game, target]);
    const myName = await nameOf(me), friend = await nameOf(to);
    const goal = game === 'golf' ? `finish Golf under ${target}` : game === 'broadside' ? `win Battleships with more than ${target}% accuracy` : game === 'tetris' ? `clear more than ${target} lines in one Block Battle game` : `survive more than ${target} days in Frostbound`;
    await notify(to, 'challenge', `${myName} challenged you to ${goal}`, '#' + game);
    return send(res, 200, { ok: true, target, name: friend });
  }
  const cd = /^\/api\/challenges\/(\d+)\/decline$/.exec(p);
  if (cd && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const r = await pool.query(`UPDATE club_challenges SET status='declined', done=now() WHERE id=$1 AND (a=$2 OR b=$2) AND status='open' RETURNING 1`, [+cd[1], me]);
    return r.rows.length ? send(res, 200, { ok: true }) : send(res, 404, { error: 'No such challenge.' });
  }

  /* ----- live matches ----- */
};

