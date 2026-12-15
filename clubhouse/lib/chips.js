// Chips: wallet, ledger (history), weekly allowance, daily bailout, weekly chips leaderboard and payout. Amounts are in C.
const { pool } = require('./db');
// Every change to a balance goes through move(), which writes one ledger row in the same transaction.
const TZ = process.env.CLUB_TZ || 'America/Phoenix';

const C = {
  START: 250,          // new wallet
  ALLOWANCE: 250,      // every Monday
  SAVE_CAP: 2500,      // allowance tops up to this at most
  BAILOUT: 50,         // once a day when broke
  BROKE: 10,           // "broke" means under this
  BOT_WIN: { Easy: 10, Normal: 15, Hard: 20 },
  BOT_DAY_CAP: 150,
  LIVE_ENTRY: 10,
  LIVE_PRIZE: 30,      // pot of 20 plus 10 bonus
  FROST_DAY: 10, FROST_DAY_CAP: 75, FROST_ACH: 25,
  BADGE: 25, BADGE_RARE: 60,
  CHALLENGE: 50,
  WEEKLY: [500, 300, 150],
};
// Kinds that count as "won this week" on the leaderboard (game profit and loss).
const PLAY_KINDS = ['refund', 'bot_win', 'entry', 'prize', 'frost', 'badge', 'challenge', 'bj_bet', 'bj_pay', 'poker_in', 'poker_out'];
const LABEL = {
  start: 'Welcome chips', allowance: 'Weekly allowance', bailout: 'Daily bailout', bot_win: 'Win vs bot',
  entry: 'Live match entry', prize: 'Live match win', refund: 'Refund', frost: 'Frostbound progress',
  badge: 'Badge', challenge: 'Challenge beaten', weekly: 'Weekly leaderboard prize', bj_bet: 'Blackjack bet',
  bj_pay: 'Blackjack win', poker_in: 'Poker buy-in', poker_out: 'Poker cash-out', shop: 'Bought in the shop',
};

async function init() {
  await pool.query(`ALTER TABLE club_players ADD COLUMN IF NOT EXISTS chips INT NOT NULL DEFAULT ${C.START}`);
  await pool.query(`ALTER TABLE club_players ADD COLUMN IF NOT EXISTS chips_earned BIGINT NOT NULL DEFAULT 0`);
  await pool.query(`ALTER TABLE club_players ADD COLUMN IF NOT EXISTS allowance_week DATE`);
  await pool.query(`ALTER TABLE club_players ADD COLUMN IF NOT EXISTS bailout_day DATE`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_chips (
    id BIGSERIAL PRIMARY KEY, player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE, amount INT NOT NULL, balance INT NOT NULL,
    kind TEXT NOT NULL, ref TEXT, note TEXT, at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_chips_player ON club_chips(player, at DESC)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS club_chips_at ON club_chips(at, kind)`);
  // Chips on a casino table (bets, poker stacks) live in memory; this keeps a copy so a restart can refund them.
  await pool.query(`CREATE TABLE IF NOT EXISTS club_escrow (ref TEXT NOT NULL, player INT NOT NULL, amount INT NOT NULL, note TEXT, at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  for (const r of (await pool.query('DELETE FROM club_escrow RETURNING player, amount, ref')).rows)
    await move(r.player, r.amount, 'refund', r.ref, 'Table closed by a site restart');
  await pool.query(`CREATE TABLE IF NOT EXISTS club_weekly (week DATE PRIMARY KEY, paid_at TIMESTAMPTZ NOT NULL DEFAULT now(), winners JSONB)`);
  // Live matches live in memory, so any entry fee without a prize or refund was lost to a restart: give it back.
  const lost = (await pool.query(`SELECT e.player, e.ref FROM club_chips e WHERE e.kind='entry' AND e.ref IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM club_chips s WHERE s.ref=e.ref AND s.kind IN ('prize','refund'))`)).rows;
  for (const r of lost) await move(r.player, C.LIVE_ENTRY, 'refund', r.ref, 'Match ended by a site restart');
}

// Add (or take, if amount < 0) chips. Returns the new balance, or null if they can't afford it.
async function move(player, amount, kind, ref = null, note = null, earned = Math.max(0, amount)) {
  amount = Math.round(amount);
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const r = await db.query(`UPDATE club_players SET chips = chips + $2, chips_earned = chips_earned + $3
      WHERE id=$1 AND chips + $2 >= 0 RETURNING chips`, [player, amount, kind === 'refund' ? 0 : earned]);
    if (!r.rows.length) { await db.query('ROLLBACK'); return null; }
    await db.query('INSERT INTO club_chips(player, amount, balance, kind, ref, note) VALUES($1,$2,$3,$4,$5,$6)',
      [player, amount, r.rows[0].chips, kind, ref, note ? String(note).slice(0, 120) : null]);
    await db.query('COMMIT');
    return r.rows[0].chips;
  } catch (e) { await db.query('ROLLBACK').catch(() => {}); throw e; } finally { db.release(); }
}

// Called whenever a signed-in player loads the site: hands out this week's allowance and today's bailout.
async function checkIn(player) {
  const out = [];
  const a = await pool.query(`UPDATE club_players n SET allowance_week = date_trunc('week', now() AT TIME ZONE $2)::date
    FROM club_players o WHERE n.id=$1 AND o.id=n.id AND (n.allowance_week IS NULL OR n.allowance_week < date_trunc('week', now() AT TIME ZONE $2)::date)
    RETURNING n.chips, o.allowance_week IS NULL AS fresh`, [player, TZ]);
  if (a.rows.length && a.rows[0].fresh) { // first visit: the welcome chips count as this week's allowance
    await pool.query(`UPDATE club_players SET chips_earned = chips_earned + $2 WHERE id=$1`, [player, C.START]);
    await pool.query(`INSERT INTO club_chips(player, amount, balance, kind) VALUES($1,$2,$3,'start')`, [player, C.START, a.rows[0].chips]);
    out.push({ kind: 'start', amount: C.START });
  } else if (a.rows.length) {
    const amt = Math.max(0, Math.min(C.ALLOWANCE, C.SAVE_CAP - a.rows[0].chips));
    if (amt > 0) { await move(player, amt, 'allowance'); out.push({ kind: 'allowance', amount: amt }); }
  }
  const b = await pool.query(`UPDATE club_players SET bailout_day = (now() AT TIME ZONE $2)::date
    WHERE id=$1 AND chips < $3 AND (bailout_day IS NULL OR bailout_day < (now() AT TIME ZONE $2)::date) RETURNING id`, [player, TZ, C.BROKE]);
  if (b.rows.length) { await move(player, C.BAILOUT, 'bailout'); out.push({ kind: 'bailout', amount: C.BAILOUT }); }
  return out;
}

async function wallet(player) {
  const p = (await pool.query('SELECT chips, chips_earned FROM club_players WHERE id=$1', [player])).rows[0];
  const wk = (await pool.query(`SELECT coalesce(sum(amount),0)::int n FROM club_chips WHERE player=$1 AND kind = ANY($2)
    AND at >= date_trunc('week', now() AT TIME ZONE $3) AT TIME ZONE $3`, [player, PLAY_KINDS, TZ])).rows[0].n;
  return { chips: p.chips, earned: Number(p.chips_earned), week: wk };
}

async function history(player, limit = 50) {
  const r = await pool.query('SELECT amount, balance, kind, note, at FROM club_chips WHERE player=$1 ORDER BY id DESC LIMIT $2', [player, limit]);
  return r.rows.map(x => ({ ...x, label: LABEL[x.kind] || x.kind }));
}

// This week's leaderboard: chips won from playing, allowance not counted.
async function weekly(offsetWeeks = 0) {
  const r = await pool.query(`WITH w AS (SELECT (date_trunc('week', now() AT TIME ZONE $1) - ($2 || ' weeks')::interval) AT TIME ZONE $1 AS s)
    SELECT p.id, p.name, p.hero, sum(c.amount)::int won FROM club_chips c JOIN club_players p ON p.id=c.player, w
    WHERE c.kind = ANY($3) AND c.at >= w.s AND c.at < w.s + interval '7 days'
    GROUP BY p.id ORDER BY won DESC, max(c.at) ASC LIMIT 20`, [TZ, offsetWeeks, PLAY_KINDS]);
  const ends = (await pool.query(`SELECT (date_trunc('week', now() AT TIME ZONE $1) + interval '7 days') AT TIME ZONE $1 AS t`, [TZ])).rows[0].t;
  return { rows: r.rows, prizes: C.WEEKLY, ends };
}

// Pays last week's top 3 once. Safe to call as often as you like.
async function payWeekly(notify, giveBadge) {
  const wk = (await pool.query(`SELECT (date_trunc('week', now() AT TIME ZONE $1) - interval '7 days')::date AS d`, [TZ])).rows[0].d;
  const claim = await pool.query('INSERT INTO club_weekly(week) VALUES($1) ON CONFLICT DO NOTHING RETURNING week', [wk]);
  if (!claim.rows.length) return;
  const top = (await weekly(1)).rows.filter(r => r.won > 0).slice(0, C.WEEKLY.length);
  for (let i = 0; i < top.length; i++) {
    await move(top[i].id, C.WEEKLY[i], 'weekly', 'week-' + wk, `#${i + 1} last week`);
    if (notify) await notify(top[i].id, 'chips', `You finished #${i + 1} on last week's chips leaderboard: +${C.WEEKLY[i]} chips`, '#chips');
    if (i === 0 && giveBadge) await giveBadge(top[i].id);
  }
  await pool.query('UPDATE club_weekly SET winners=$2 WHERE week=$1', [wk, JSON.stringify(top.map((t, i) => ({ id: t.id, name: t.name, won: t.won, prize: C.WEEKLY[i] })))]);
}

// Bot win, capped per day. Returns chips given (0 if capped).
// Put chips on a table. Returns the new balance, or null if they can't afford it.
async function hold(player, amount, kind, ref, note) {
  const bal = await move(player, -amount, kind, ref, note);
  if (bal != null) await pool.query('INSERT INTO club_escrow(ref, player, amount) VALUES($1,$2,$3)', [ref, player, amount]);
  return bal;
}
// Take chips off a table: clears what was held under ref for this player, then pays `pay` (may be 0).
// `earned` is what counts toward lifetime chips earned (the profit, not the stake coming back).
async function release(player, ref, pay, kind, note, earned = 0) {
  await pool.query('DELETE FROM club_escrow WHERE ref=$1 AND player=$2', [ref, player]);
  if (pay > 0) return move(player, pay, kind, ref, note, Math.max(0, earned));
  return null;
}

// Chips already given today for one kind (and note prefix), in the club's time zone.
async function givenToday(player, kind, prefix = '') {
  return (await pool.query(`SELECT coalesce(sum(amount),0)::int n FROM club_chips WHERE player=$1 AND kind=$2 AND coalesce(note,'') LIKE $3
    AND at >= date_trunc('day', now() AT TIME ZONE $4) AT TIME ZONE $4`, [player, kind, prefix + '%', TZ])).rows[0].n;
}
// Give up to `amount`, never more than `cap` a day for this kind. Returns what was given.
async function capped(player, amount, cap, kind, note, prefix = '') {
  const amt = Math.max(0, Math.min(amount, cap - await givenToday(player, kind, prefix)));
  if (amt) await move(player, amt, kind, null, note);
  return amt;
}
// A win against computer players. Results come from the browser, so these have a daily cap.
const botWin = (player, diff, gameName) => capped(player, C.BOT_WIN[diff] || C.BOT_WIN.Normal, C.BOT_DAY_CAP, 'bot_win', `${gameName}${diff ? ' (' + diff + ')' : ''}`);
// Frostbound: new best days survived, and new in-game achievements.
const frostDays = (player, gained) => gained > 0 ? capped(player, gained * C.FROST_DAY, C.FROST_DAY_CAP, 'frost',
  `New best: +${gained} day${gained > 1 ? 's' : ''} survived`, 'New best') : 0;
const frostAch = (player, gained) => gained > 0 ? capped(player, gained * C.FROST_ACH, C.FROST_ACH * 4, 'frost',
  `${gained} Frostbound achievement${gained > 1 ? 's' : ''}`, '%achievement') : 0;
const RARE = ['wins25', 'lvl10', 'bs_hard', 'golf_low', 'fr_20', 'fr_deep', 'week_top'];
const badge = (player, id, name) => move(player, RARE.includes(id) ? C.BADGE_RARE : C.BADGE, 'badge', null, name).then(() => RARE.includes(id) ? C.BADGE_RARE : C.BADGE);
const challenge = (player, from) => move(player, C.CHALLENGE, 'challenge', null, `Beat ${from}`).then(() => C.CHALLENGE);

module.exports = { C, TZ, LABEL, PLAY_KINDS, init, move, hold, release, checkIn, wallet, history, weekly, payWeekly, botWin, frostDays, frostAch, badge, challenge };
