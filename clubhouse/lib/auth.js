// Sign-in: session cookies and Google token checks.
const crypto = require('crypto');
const { CLIENT_ID, SECRET } = require('./config');

/* ---------- sessions ---------- */
const sign = (v) => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
function makeCookie(id) {
  const v = `${id}.${Date.now() + 90 * 864e5}`;
  return `club=${v}.${sign(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${90 * 86400}${process.env.RENDER ? '; Secure' : ''}`;
}
function who(req) {
  const m = /(?:^|;\s*)club=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const [id, exp, sig] = m[1].split('.');
  const v = `${id}.${exp}`;
  if (!sig || sig.length !== 43) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(sign(v)))) return null;
  if (Date.now() > +exp) return null;
  return +id;
}

async function verifyGoogle(cred) {
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
  if (!r.ok) throw new Error('bad token');
  const t = await r.json();
  if (t.aud !== CLIENT_ID) throw new Error('wrong audience');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(t.iss)) throw new Error('wrong issuer');
  if (+t.exp * 1000 < Date.now()) throw new Error('expired');
  return t;
}

// Custom-styled button flow: Google gives the page an access token; we check it was issued
// to this site's client and then read the profile with it.
async function verifyGoogleAccess(tok) {
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(tok));
  if (!r.ok) throw new Error('bad token');
  const info = await r.json();
  if (info.aud !== CLIENT_ID && info.azp !== CLIENT_ID) throw new Error('wrong audience');
  const u = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + tok } });
  if (!u.ok) throw new Error('no profile');
  const p = await u.json();
  if (!p.sub || (info.sub && info.sub !== p.sub)) throw new Error('mismatch');
  return p;
}

module.exports = { makeCookie, who, verifyGoogle, verifyGoogleAccess };
