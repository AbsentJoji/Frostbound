// Shop: cosmetics bought with chips (card backs and table felts for Blackjack and Poker), owning and equipping them.
const { pool } = require('./db');
const chips = require('./chips');

// kind: back (your face-down cards, seen by everyone at the table), felt (your table, when you host)
const ITEMS = [
  { id: 'back_classic', kind: 'back', name: 'Classic Gold', price: 0, blurb: 'The house card back.' },
  { id: 'back_planet', kind: 'back', name: 'Night Sky', price: 150, blurb: 'The gold planet chip, stars and all.' },
  { id: 'back_ice', kind: 'back', name: 'Frostbound Ice', price: 250, blurb: 'Cracked blue ice from the frozen planet.' },
  { id: 'back_trooper', kind: 'back', name: 'Trooper', price: 400, blurb: 'A pixel trooper helmet on every card.' },
  { id: 'back_royal', kind: 'back', name: 'Royal Purple', price: 600, blurb: 'Deep purple with a gold crest.' },
  { id: 'felt_navy', kind: 'felt', name: 'Navy', price: 0, blurb: 'The Clubhouse blue.' },
  { id: 'felt_emerald', kind: 'felt', name: 'Emerald', price: 200, blurb: 'Old-school casino green.' },
  { id: 'felt_crimson', kind: 'felt', name: 'Crimson', price: 300, blurb: 'High-roller red.' },
  { id: 'felt_galaxy', kind: 'felt', name: 'Galaxy', price: 400, blurb: 'Purple space with a sprinkle of stars.' },
  { id: 'felt_gold', kind: 'felt', name: 'Gold Rush', price: 750, blurb: 'Black and gold. Everyone will know.' },
];
const BY = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const DEFAULT = { back: 'back_classic', felt: 'felt_navy' };

async function init() {
  await pool.query(`CREATE TABLE IF NOT EXISTS club_owned (player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    item TEXT NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (player, item))`);
  await pool.query(`ALTER TABLE club_players ADD COLUMN IF NOT EXISTS equip JSONB`);
}
async function owned(player) {
  return new Set([...ITEMS.filter(i => !i.price).map(i => i.id), ...(await pool.query('SELECT item FROM club_owned WHERE player=$1', [player])).rows.map(r => r.item)]);
}
async function equipped(player) {
  const e = (await pool.query('SELECT equip FROM club_players WHERE id=$1', [player])).rows[0];
  return { ...DEFAULT, ...((e && e.equip) || {}) };
}
async function buy(player, id) {
  const it = BY[id];
  if (!it) return 'No such item.';
  if ((await owned(player)).has(id)) return 'You already own that.';
  if (await chips.move(player, -it.price, 'shop', id, it.name) == null) return `You need ${it.price} chips for ${it.name}.`;
  await pool.query('INSERT INTO club_owned(player, item) VALUES($1,$2) ON CONFLICT DO NOTHING', [player, id]);
  await equip(player, id);
  return null;
}
async function equip(player, id) {
  const it = BY[id];
  if (!it || !(await owned(player)).has(id)) return 'You don\'t own that yet.';
  const e = await equipped(player); e[it.kind] = id;
  await pool.query('UPDATE club_players SET equip=$2 WHERE id=$1', [player, JSON.stringify(e)]);
  return null;
}

module.exports = { ITEMS, DEFAULT, init, owned, equipped, buy, equip };
