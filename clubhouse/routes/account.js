// Routes: config, Google sign-in, sign-out, my profile (name and trooper).
const { CLIENT_ID } = require('../lib/config');
const { pool } = require('../lib/db');
const { makeCookie, verifyGoogle, verifyGoogleAccess } = require('../lib/auth');
const { send, readBody, cleanHero, cleanName, uniqueName } = require('../lib/http');
const { ACH, statsFor } = require('../lib/progress');
const chips = require('../lib/chips');
const shop = require('../lib/shop');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/config') return send(res, 200, { clientId: CLIENT_ID, ach: ACH, chips: chips.C });

  if (p === '/api/auth/google' && m === 'POST') {
    if (!CLIENT_ID) return send(res, 503, { error: 'Google sign-in is not set up yet' });
    const b = await readBody(req);
    let t;
    try { t = b.access_token ? await verifyGoogleAccess(String(b.access_token)) : await verifyGoogle(String(b.credential || '')); }
    catch { return send(res, 401, { error: 'Sign-in failed. Try again.' }); }
    const pic = /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(t.picture || '') ? t.picture : null;
    let r = await pool.query('UPDATE club_players SET picture=$2, seen=now() WHERE google_sub=$1 RETURNING id', [t.sub, pic]);
    if (!r.rows.length) {
      const name = await uniqueName(t.given_name || t.name);
      r = await pool.query('INSERT INTO club_players(google_sub, name, picture) VALUES($1,$2,$3) RETURNING id', [t.sub, name, pic]);
    }
    return send(res, 200, { ok: true }, { 'Set-Cookie': makeCookie(r.rows[0].id) });
  }
  if (p === '/api/logout' && m === 'POST') return send(res, 200, { ok: true }, { 'Set-Cookie': 'club=; Path=/; Max-Age=0' });



  if (p === '/api/me' && m === 'GET') {
    if (!me) return send(res, 200, { me: null });
    const r = await pool.query('UPDATE club_players SET seen=now() WHERE id=$1 RETURNING id, name, picture, hero', [me]);
    if (!r.rows[0]) return send(res, 200, { me: null });
    const gifts = await chips.checkIn(me); // weekly allowance, daily bailout, welcome chips
    return send(res, 200, { me: { ...r.rows[0], ...(await statsFor(me)), wallet: await chips.wallet(me) }, gifts });
  }
  if (p === '/api/me' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req);
    if (b.name !== undefined) {
      const n = cleanName(b.name);
      const t = await pool.query('SELECT 1 FROM club_players WHERE lower(name)=lower($1) AND id<>$2', [n, me]);
      if (t.rows.length) return send(res, 409, { error: 'That name is taken. Try another.' });
      await pool.query('UPDATE club_players SET name=$2 WHERE id=$1', [me, n]);
    }
    if (b.hero !== undefined) { const h = cleanHero(b.hero); if (h) { await pool.query('UPDATE club_players SET hero=$2 WHERE id=$1', [me, h]); await shop.syncHero(me); } }
    return send(res, 200, { ok: true });
  }

};

