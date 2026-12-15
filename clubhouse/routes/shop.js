// Routes: the shop (catalog, buying and equipping cosmetics with chips).
const { send, readBody } = require('../lib/http');
const shop = require('../lib/shop');
const chips = require('../lib/chips');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/shop' && m === 'GET') {
    if (!me) return send(res, 200, { items: await shop.catalog(0), owned: [], equipped: shop.DEFAULT, wallet: null });
    return send(res, 200, { items: await shop.catalog(me), owned: [...(await shop.owned(me))], equipped: await shop.equipped(me), wallet: await chips.wallet(me) });
  }
  if ((p === '/api/shop/buy' || p === '/api/shop/equip' || p === '/api/shop/unequip') && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in to use the shop.' });
    const b = await readBody(req);
    const id = String(b.id || '');
    const err = p.endsWith('buy') ? await shop.buy(me, id) : p.endsWith('unequip') ? await shop.unequip(me, id) : await shop.equip(me, id);
    if (err) return send(res, 400, { error: err });
    return send(res, 200, { ok: true, owned: [...(await shop.owned(me))], equipped: await shop.equipped(me), wallet: await chips.wallet(me) });
  }
};
