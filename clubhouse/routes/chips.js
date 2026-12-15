// Routes: chips wallet and history (mine), weekly chips leaderboard (everyone).
const { send } = require('../lib/http');
const chips = require('../lib/chips');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/chips' && m === 'GET') { // my wallet and history
    if (!me) return send(res, 401, { error: 'Sign in first' });
    return send(res, 200, { wallet: await chips.wallet(me), history: await chips.history(me, 60) });
  }
  if (p === '/api/chips/week' && m === 'GET') { // this week's chips leaderboard and prizes
    const w = await chips.weekly(0);
    return send(res, 200, { ...w, me: me ? await chips.wallet(me) : null });
  }
};
