// Notifications: add one to a player's bell.
const { pool } = require('./db');

async function notify(player, kind, text, link) {
  await pool.query('INSERT INTO club_notes(player, kind, text, link) VALUES($1,$2,$3,$4)', [player, kind, text.slice(0, 200), link || null]);
}

module.exports = { notify };
