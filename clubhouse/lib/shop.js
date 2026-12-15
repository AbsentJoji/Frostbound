// Shop: cosmetics bought with chips (card backs and felts for Blackjack and Poker, plus rarity-bordered trooper gear), owning and equipping them.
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
  // trooper gear: kind 'gear', one item per slot, drawn on your trooper everywhere (art lives in public/heroes.js)
  { id: 'g_blaster', kind: 'gear', slot: 'hand', rarity: 'common', name: 'Blaster Pistol', price: 150, blurb: 'A trusty sidearm.' },
  { id: 'g_baton', kind: 'gear', slot: 'hand', rarity: 'common', name: 'Laser Baton', price: 150, blurb: 'A glowing beam on a handle.' },
  { id: 'g_flash', kind: 'gear', slot: 'hand', rarity: 'common', name: 'Flashlight', price: 100, blurb: 'Light the way.' },
  { id: 'g_visor_orange', kind: 'gear', slot: 'visor', rarity: 'common', name: 'Orange Visor', price: 100, blurb: 'A hot orange visor glow.' },
  { id: 'g_visor_green', kind: 'gear', slot: 'visor', rarity: 'common', name: 'Green Visor', price: 100, blurb: 'A toxic green visor glow.' },
  { id: 'g_visor_pink', kind: 'gear', slot: 'visor', rarity: 'common', name: 'Pink Visor', price: 100, blurb: 'A bright pink visor glow.' },
  { id: 'g_plasma', kind: 'gear', slot: 'hand', rarity: 'rare', name: 'Plasma Rifle', price: 600, blurb: 'A long rifle with a humming cell.' },
  { id: 'g_ray', kind: 'gear', slot: 'hand', rarity: 'rare', name: 'Ray Gun', price: 750, blurb: 'Retro blaster that fires glowing shots.' },
  { id: 'g_jetpack', kind: 'gear', slot: 'back', rarity: 'rare', name: 'Jetpack', price: 900, blurb: 'Twin tanks with a flame trail.' },
  { id: 'g_sword_blue', kind: 'gear', slot: 'hand', rarity: 'epic', family: 'sword', name: 'Energy Sword: Blue', price: 1500, blurb: 'A blade of pure energy. First color 1500, each recolor 300.' },
  { id: 'g_sword_red', kind: 'gear', slot: 'hand', rarity: 'epic', family: 'sword', name: 'Energy Sword: Red', price: 1500, blurb: 'A blade of pure energy. First color 1500, each recolor 300.' },
  { id: 'g_sword_green', kind: 'gear', slot: 'hand', rarity: 'epic', family: 'sword', name: 'Energy Sword: Green', price: 1500, blurb: 'A blade of pure energy. First color 1500, each recolor 300.' },
  { id: 'g_sword_purple', kind: 'gear', slot: 'hand', rarity: 'epic', family: 'sword', name: 'Energy Sword: Purple', price: 1500, blurb: 'A blade of pure energy. First color 1500, each recolor 300.' },
  { id: 'g_sword_gold', kind: 'gear', slot: 'hand', rarity: 'epic', family: 'sword', name: 'Energy Sword: Gold', price: 1500, blurb: 'A blade of pure energy. First color 1500, each recolor 300.' },
  { id: 'g_goldarmor', kind: 'gear', slot: 'body', rarity: 'epic', name: 'Gold Armor', price: 2000, blurb: 'Gleaming gold plate with a fluttering cape.' },
  { id: 'g_drone', kind: 'gear', slot: 'drone', rarity: 'epic', name: 'Mini Drone', price: 1800, blurb: 'A little drone that orbits you.' },
  { id: 'g_gravity', kind: 'gear', slot: 'hand', rarity: 'legendary', name: 'Gravity Cannon', price: 5000, blurb: 'Fires a swirling black hole.' },
  { id: 'g_wings', kind: 'gear', slot: 'back', rarity: 'legendary', name: 'Dragon Wings', price: 6000, blurb: 'Huge wings that beat slowly.' },
  { id: 'g_aura', kind: 'gear', slot: 'aura', rarity: 'legendary', name: 'Star Aura', price: 4000, blurb: 'A glowing halo of twinkling stars.' },
];
const RECOLOR = 300; // a sword in a new color costs this once you own any sword
const SLOTS = [...new Set(ITEMS.filter(i => i.slot).map(i => i.slot))];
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
// the price this player pays: a sword recolor is cheap once you own any sword
function priceFor(it, own) { return it.family && ITEMS.some(i => i.family === it.family && own.has(i.id)) ? RECOLOR : it.price; }
async function catalog(player) {
  const own = player ? await owned(player) : new Set();
  return ITEMS.map(i => ({ ...i, price: priceFor(i, own) }));
}
async function buy(player, id) {
  const it = BY[id];
  if (!it) return 'No such item.';
  const own = await owned(player);
  if (own.has(id)) return 'You already own that.';
  const price = priceFor(it, own);
  if (await chips.move(player, -price, 'shop', id, it.name) == null) return `You need ${price} chips for ${it.name}.`;
  await pool.query('INSERT INTO club_owned(player, item) VALUES($1,$2) ON CONFLICT DO NOTHING', [player, id]);
  await equip(player, id);
  return null;
}
async function equip(player, id) {
  const it = BY[id];
  if (!it || !(await owned(player)).has(id)) return 'You don\'t own that yet.';
  const e = await equipped(player); e[it.slot || it.kind] = id;
  await pool.query('UPDATE club_players SET equip=$2 WHERE id=$1', [player, JSON.stringify(e)]);
  await syncHero(player);
  return null;
}
async function unequip(player, id) {
  const it = BY[id];
  if (!it || !it.slot) return 'That can\'t be taken off.';
  const e = await equipped(player);
  if (e[it.slot] === id) delete e[it.slot];
  await pool.query('UPDATE club_players SET equip=$2 WHERE id=$1', [player, JSON.stringify(e)]);
  await syncHero(player);
  return null;
}
// Worn gear is stored in the player's hero JSON as x: [item ids], so every page that draws a trooper shows it.
async function syncHero(player) {
  const r = (await pool.query('SELECT hero FROM club_players WHERE id=$1', [player])).rows[0];
  if (!r) return;
  let o = null;
  try { o = JSON.parse(r.hero); } catch { o = null; }
  if (!o || typeof o !== 'object') o = { c: r.hero || 'trooper' };
  const e = await equipped(player);
  const x = SLOTS.map(s => e[s]).filter(id => BY[id]);
  if (x.length) o.x = x; else delete o.x;
  await pool.query('UPDATE club_players SET hero=$2 WHERE id=$1', [player, JSON.stringify(o)]);
}

module.exports = { ITEMS, DEFAULT, init, owned, equipped, buy, equip, unequip, catalog, syncHero };
