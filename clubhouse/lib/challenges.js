// Challenges: beat a friend's best score within 7 days.
const { pool } = require('./db');
const { notify } = require('./notify');
const chips = require('./chips');

/* ---------- challenges: beat a friend's best ---------- */
const CH = {
  golf: { name: 'Golf', what: 'total', best: s => s.games.golf && s.games.golf.best, beats: (v, t) => v != null && v < t },
  broadside: { name: 'Battleships', what: '% accuracy win', best: s => s.games.broadside && s.games.broadside.best_acc, beats: (v, t) => v != null && v > t },
  tetris: { name: 'Block Battle', what: 'lines cleared', best: s => s.games.tetris && s.games.tetris.best_lines, beats: (v, t) => v != null && v > t },
  frostbound: { name: 'Frostbound', what: 'days survived', best: s => s.frost && s.frost.days, beats: (v, t) => v != null && v > t },
};
const CH_DAYS = 7;
const isFriend = async (x, y) => (await pool.query(`SELECT 1 FROM club_friends WHERE status='accepted' AND ((a=$1 AND b=$2) OR (a=$2 AND b=$1))`, [x, y])).rows.length > 0;
const nameOf = async (id) => (await pool.query('SELECT name FROM club_players WHERE id=$1', [id])).rows[0].name;
// After a result, close any open challenge this player just beat. value is the new score for that game.
async function checkChallenges(me, game, value) {
  if (value == null) return [];
  const open = (await pool.query(`SELECT c.id, c.a, c.target, p.name FROM club_challenges c JOIN club_players p ON p.id=c.a
    WHERE c.b=$1 AND c.game=$2 AND c.status='open' AND c.at > now() - interval '${CH_DAYS} days'`, [me, game])).rows;
  const out = [], myName = open.length ? await nameOf(me) : '';
  for (const c of open) {
    if (!CH[game].beats(value, c.target)) continue;
    await pool.query(`UPDATE club_challenges SET status='beaten', result=$2, done=now() WHERE id=$1`, [c.id, value]);
    await notify(c.a, 'challenge', `${myName} beat your ${CH[game].name} challenge (${value} vs your ${c.target})`, '#friends-challenges');
    out.push({ id: c.id, from: c.name, game, target: c.target, result: value, chips: await chips.challenge(me, c.name) });
  }
  return out;
}

module.exports = { CH, CH_DAYS, isFriend, nameOf, checkChallenges };
