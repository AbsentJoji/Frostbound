// Player progress: badges (achievements), XP, levels and stats.
const { pool } = require('./db');
const { CH_DAYS } = require('./challenges');
const { notify } = require('./notify');
const chips = require('./chips');

/* ---------- achievements ---------- */
const ACH = [
  ['first_game', 'Pull up a chair', 'Finish your first game'],
  ['first_win', 'On the board', 'Win any game'],
  ['triple', 'Triple threat', 'Play all three games'],
  ['streak3', 'Hot streak', 'Win 3 games in a row'],
  ['wins25', 'Club champion', 'Win 25 games'],
  ['lvl5', 'Regular', 'Reach level 5'],
  ['lvl10', 'Shark', 'Reach level 10'],
  ['golf_win', 'Under par', 'Win a game of Golf'],
  ['golf_low', 'Birdie', 'Finish Golf with a total of 10 or less'],
  ['golf_10', 'Course regular', 'Finish 10 games of Golf'],
  ['bs_win', 'Admiral', 'Win a game of Battleships'],
  ['bs_sharp', 'Sharpshooter', 'Win Battleships with 60% accuracy or better'],
  ['bs_hard', 'Ironclad', 'Beat the Hard admiral in Battleships'],
  ['bb_win', 'Last grid standing', 'Win a game of Block Battle'],
  ['fr_5', 'Frostbitten', 'Survive 5 days in Frostbound'],
  ['fr_20', 'Ice veteran', 'Survive 20 days in Frostbound'],
  ['fr_deep', 'Deep diver', 'Dig 100 m deep in Frostbound'],
  ['week_top', 'Top of the week', 'Finish #1 on the weekly chips leaderboard'],
];
const xpOf = (s) => {
  let x = 0;
  for (const g of ['golf', 'broadside', 'tetris']) { const v = s.games[g]; if (v) x += v.played * 10 + v.wins * 25; }
  const f = s.frost; if (f) x += f.days * 10 + f.achievements * 15;
  return x;
};
const level = (xp) => Math.floor(xp / 100) + 1;


async function challengesFor(me) {
  const r = await pool.query(`SELECT c.id, c.a, c.b, c.game, c.target, c.result, c.at, c.done,
      CASE WHEN c.status='open' AND c.at <= now() - interval '${CH_DAYS} days' THEN 'expired' ELSE c.status END status,
      p.id pid, p.name, p.hero FROM club_challenges c JOIN club_players p ON p.id = CASE WHEN c.a=$1 THEN c.b ELSE c.a END
      WHERE c.a=$1 OR c.b=$1 ORDER BY (c.status='open') DESC, c.at DESC LIMIT 40`, [me]);
  return r.rows.map(c => ({ id: c.id, game: c.game, target: c.target, result: c.result, at: c.at, done: c.done, status: c.status,
    mine: c.a === me, expires: new Date(new Date(c.at).getTime() + CH_DAYS * 864e5), who: { id: c.pid, name: c.name, hero: c.hero } }));
}

async function statsFor(id) {
  const g = await pool.query(`SELECT game, count(*)::int played, count(*) FILTER (WHERE win)::int wins,
      min(score) FILTER (WHERE game='golf') best, round(avg(score) FILTER (WHERE game='golf'),1)::float avg,
      max(score) FILTER (WHERE game='tetris') best_lines, max(acc) FILTER (WHERE win) best_acc, count(*) FILTER (WHERE win AND diff='Hard')::int hard_wins,
      max(at) last FROM club_results WHERE player=$1 GROUP BY game`, [id]);
  const games = {};
  for (const r of g.rows) games[r.game] = r;
  const f = await pool.query('SELECT days, deepest, kills, achievements, play_min, updated FROM club_frost WHERE player=$1', [id]);
  const s = { games, frost: f.rows[0] || null };
  s.xp = xpOf(s);
  s.level = level(s.xp);
  return s;
}

async function checkAch(id, xpBefore) {
  const s = await statsFor(id);
  const got = new Set((await pool.query('SELECT ach FROM club_ach WHERE player=$1', [id])).rows.map(r => r.ach));
  const recent = (await pool.query('SELECT win FROM club_results WHERE player=$1 ORDER BY at DESC LIMIT 3', [id])).rows;
  const G = s.games, gl = G.golf, bs = G.broadside, fr = s.frost;
  const played = Object.values(G).reduce((a, v) => a + v.played, 0) + (fr ? 1 : 0);
  const wins = Object.values(G).reduce((a, v) => a + v.wins, 0);
  const ok = {
    first_game: played > 0,
    first_win: wins > 0,
    triple: !!(gl && bs && fr),
    streak3: recent.length === 3 && recent.every(r => r.win),
    wins25: wins >= 25,
    lvl5: s.level >= 5,
    lvl10: s.level >= 10,
    golf_win: !!(gl && gl.wins),
    golf_low: !!(gl && gl.best != null && gl.best <= 10),
    golf_10: !!(gl && gl.played >= 10),
    bs_win: !!(bs && bs.wins),
    bs_sharp: !!(bs && bs.best_acc >= 60),
    bs_hard: !!(bs && bs.hard_wins),
    bb_win: !!(G.tetris && G.tetris.wins),
    fr_5: !!(fr && fr.days >= 5),
    fr_20: !!(fr && fr.days >= 20),
    fr_deep: !!(fr && fr.deepest >= 100),
  };
  const fresh = ACH.filter(a => ok[a[0]] && !got.has(a[0])), paid = {};
  for (const a of fresh) {
    const r = await pool.query('INSERT INTO club_ach(player, ach) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING 1', [id, a[0]]);
    if (r.rows.length) { const c = await chips.badge(id, a[0], a[1]); paid[a[0]] = c; await notify(id, 'badge', `Badge unlocked: ${a[1]} (+${c} chips)`, '#achievements'); }
  }
  if (xpBefore != null && level(s.xp) > level(xpBefore)) await notify(id, 'level', `You reached level ${level(s.xp)}`, '#player-' + id);
  return { stats: s, fresh: fresh.map(a => ({ id: a[0], name: a[1], chips: paid[a[0]] || 0 })) };
}

module.exports = { ACH, xpOf, level, challengesFor, statsFor, notify, checkAch };
