// Small helpers: JSON replies, request bodies, rate limit, input cleaning, static files.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PUB } = require('./config');
const { pool } = require('./db');

/* ---------- helpers ---------- */
const hits = new Map();
function limited(ip) {
  const now = Date.now(), w = (hits.get(ip) || []).filter(t => now - t < 60000);
  w.push(now); hits.set(ip, w);
  return w.length > (+process.env.RATE_LIMIT || 120);
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 60000)) hits.delete(k); }, 60000).unref();

function send(res, code, body, extra = {}) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((ok, no) => {
    let d = '';
    req.on('data', c => { d += c; if (d.length > 20000) { no(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch (e) { no(e); } });
  });
}
const HEROES = ['trooper', 'pilot', 'medic', 'engineer', 'scout', 'android', 'commander', 'phantom'];
// a hero is either a class id, or a JSON look: {c: class, a/v/g/b: palette indexes}
function cleanHero(h) {
  if (typeof h === 'string' && HEROES.includes(h)) return h;
  let o = h;
  if (typeof h === 'string') { try { o = JSON.parse(h); } catch { return null; } }
  if (!o || typeof o !== 'object' || !HEROES.includes(o.c)) return null;
  const out = { c: o.c };
  for (const k of ['a', 'v', 'g', 'b']) { const n = o[k]; if (Number.isInteger(n) && n >= 0 && n < 12) out[k] = n; }
  return JSON.stringify(out);
}
async function uniqueName(base, except) {
  base = cleanName(base);
  for (let i = 0; i < 50; i++) {
    const n = i ? `${base.slice(0, 20)}${i + 1}` : base;
    const r = await pool.query('SELECT id FROM club_players WHERE lower(name)=lower($1) AND id<>$2', [n, except || 0]);
    if (!r.rows.length) return n;
  }
  return base.slice(0, 16) + '-' + crypto.randomBytes(3).toString('hex');
}
const pairKey = (x, y) => (x < y ? [x, y] : [y, x]);
const cleanName = n => String(n || '').replace(/[^\p{L}\p{N} _.\-']/gu, '').trim().slice(0, 24) || 'Player';
const int = (v, lo, hi) => (typeof v === 'number' && isFinite(v)) ? Math.max(lo, Math.min(hi, Math.round(v))) : null;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
function serveStatic(req, res, p) {
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) return send(res, 404, { error: 'not found' });
  fs.readFile(file, (err, buf) => {
    if (err) {
      // pretty game URLs: /golf -> /golf.html
      if (!path.extname(p)) return serveStatic(req, res, p + '.html');
      return send(res, 404, { error: 'not found' });
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

module.exports = { limited, send, readBody, HEROES, cleanHero, uniqueName, pairKey, cleanName, int, serveStatic };
