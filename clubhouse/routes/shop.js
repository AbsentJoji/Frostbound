// Routes: the shop (catalog, buying and equipping cosmetics with chips).
const { send, readBody } = require('../lib/http');
const shop = require('../lib/shop');
const chips = require('../lib/chips');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/shop' && m === 'GET') {
    if (!me) return send(res, 200, { items: shop.ITEMS, owned: [], equipped: shop.DEFAULT, wallet: null });
    return send(res, 200, { items: shop.ITEMS, owned: [...(await shop.owned(me))], equipped: await shop.equipped(me), wallet: await chips.wallet(me) });
  }
  if ((p === '/api/shop/buy' || p === '/api/shop/equip') && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in to use the shop.' });
    const b = await readBody(req);
    const err = p.endsWith('buy') ? await shop.buy(me, String(b.id || '')) : await shop.equip(me, String(b.id || ''));
    if (err) return send(res, 400, { error: err });
    return send(res, 200, { ok: true, owned: [...(await shop.owned(me))], equipped: await shop.equipped(me), wallet: await chips.wallet(me) });
  }
};
