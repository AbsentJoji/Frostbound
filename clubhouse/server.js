// Carter's Clubhouse: static game hub + Google sign-in + scoreboard API.
// Plain Node http + pg, no framework. See CLAUDE.md for where each feature lives.
const http = require('http');
const { PORT } = require('./lib/config');
const { init } = require('./lib/db');
const { send, limited, serveStatic } = require('./lib/http');
const { who } = require('./lib/auth');
const chips = require('./lib/chips');
const shop = require('./lib/shop');
const { notify } = require('./lib/notify');
const { pool } = require('./lib/db');

// Each route file answers the requests it knows and ignores the rest. Order matters only for "not found".
const ROUTES = [
  require('./routes/account'),       // config, sign-in, sign-out, my profile
  require('./routes/results'),       // game results, Frostbound progress
  require('./routes/friends'),       // friends, requests, search, per-game friends board
  require('./routes/challenges'),    // challenges
  require('./routes/live'),          // live matches and Frostbound / Block Battle invites
  require('./routes/rooms'),         // Block Battle friend rooms
  require('./routes/notifications'), // the bell
  require('./routes/players'),       // scoreboard, player pages
  require('./routes/chips'),         // chips wallet, history, weekly chips leaderboard
  require('./routes/blackjack'),     // Blackjack tables
  require('./routes/poker'),         // Texas Hold'em tables
  require('./routes/shop'),          // cosmetics shop
  require('./routes/chat'),          // game chat
];

async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  const me = who(req);
  for (const route of ROUTES) {
    await route(req, res, url, p, m, me);
    if (res.headersSent) return;
  }
  return send(res, 404, { error: 'not found' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') return send(res, 200, { ok: true });
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (url.pathname.startsWith('/api/')) {
    const poll = req.method === 'GET' && (/^\/api\/(match|bj|poker)\/\d+$/.test(url.pathname) || /^\/api\/rooms\/[A-Z]{4}$/.test(url.pathname) || url.pathname === '/api/chat')
      || (req.method === 'POST' && url.pathname === '/api/rooms'); // live-match and table polling is cheap
    if (!poll && limited(ip)) return send(res, 429, { error: 'Too many requests' });
    try { await api(req, res, url); } catch (e) { console.error(e); if (!res.headersSent) send(res, 500, { error: 'Server error' }); }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method' });
  serveStatic(req, res, decodeURIComponent(url.pathname));
});

// Start serving games even if the database is not connected yet (guest play still works).
server.listen(PORT, () => console.log('Clubhouse on', PORT));
if (process.env.DATABASE_URL) init().then(chips.init).then(shop.init).then(() => {
  console.log('DB ready');
  // Pay last week's chips leaderboard once, soon after Monday starts (checked every 10 minutes).
  const topBadge = (id) => pool.query(`INSERT INTO club_ach(player, ach) VALUES($1,'week_top') ON CONFLICT DO NOTHING`, [id]);
  const pay = () => chips.payWeekly(notify, topBadge).catch(e => console.error('weekly payout', e.message));
  pay(); setInterval(pay, 10 * 60e3).unref();
}).catch(e => console.error('DB init failed', e.message));
else console.warn('DATABASE_URL is not set: running in guest-only mode');
