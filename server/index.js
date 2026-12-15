// Frostbound friends + stats API. Plain Node http + pg.
const http = require('http');
const crypto = require('crypto');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: /@[^/:]+\.[^/:]+[:/]/.test(process.env.DATABASE_URL || '') ? { rejectUnauthorized: false } : false,
  max: 5,
});

const STAT_KEYS = ['days', 'deepest', 'kills', 'fish', 'mined', 'crafted', 'deaths', 'achievements', 'hearts', 'playMin', 'bestTool'];

async function init() {
  await pool.query(`CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
    token TEXT UNIQUE NOT NULL,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    stats JSONB NOT NULL DEFAULT '{}'::jsonb,
    created TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS friends (
    a INT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    b INT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    PRIMARY KEY (a, b))`);
}

const hits = new Map();
function limited(ip) {
  const now = Date.now(), w = hits.get(ip) || [];
  const recent = w.filter(t => now - t < 60000); recent.push(now); hits.set(ip, recent);
  return recent.length > 90;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 60000)) hits.delete(k); }, 60000).unref();

const cleanName = n => String(n || '').replace(/[^\p{L}\p{N} _.\-']/gu, '').trim().slice(0, 16) || 'Explorer';
function cleanStats(s) {
  const out = {};
  if (s && typeof s === 'object') for (const k of STAT_KEYS) {
    const v = s[k];
    if (typeof v === 'number' && isFinite(v)) out[k] = Math.max(0, Math.min(1e9, Math.round(v)));
    else if (k === 'bestTool' && typeof v === 'string') out[k] = v.slice(0, 24);
  }
  return out;
}
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = '';
  const b = crypto.randomBytes(6); for (let i = 0; i < 6; i++) c += A[b[i] % A.length];
  return c;
}

function send(res, code, body) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((ok, bad) => {
    let d = ''; req.on('data', c => { d += c; if (d.length > 8000) { bad(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch { bad(new Error('bad json')); } });
  });
}
async function auth(req) {
  const m = /^Bearer ([a-f0-9]{48})$/.exec(req.headers.authorization || '');
  if (!m) return null;
  const r = await pool.query('SELECT id, code, name FROM players WHERE token=$1', [m[1]]);
  return r.rows[0] || null;
}

http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') return send(res, 204);
    const url = new URL(req.url, 'http://x'), p = url.pathname;
    if (p === '/healthz' || p === '/') return send(res, 200, { ok: true, game: 'frostbound' });
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    if (limited(ip)) return send(res, 429, { error: 'Slow down a little.' });

    if (p === '/api/register' && req.method === 'POST') {
      const b = await readBody(req), token = crypto.randomBytes(24).toString('hex');
      for (let i = 0; i < 6; i++) {
        try {
          const r = await pool.query('INSERT INTO players(token, code, name) VALUES($1,$2,$3) RETURNING code, name', [token, newCode(), cleanName(b.name)]);
          return send(res, 200, { token, code: r.rows[0].code, name: r.rows[0].name });
        } catch (e) { if (e.code !== '23505') throw e; }
      }
      return send(res, 500, { error: 'Could not make a code.' });
    }

    const me = await auth(req);
    if (!me) return send(res, 401, { error: 'Not signed in.' });

    if (p === '/api/me' && req.method === 'POST') {
      const b = await readBody(req);
      const r = await pool.query('UPDATE players SET name=$2, stats=$3, updated=now() WHERE id=$1 RETURNING code, name', [me.id, cleanName(b.name), cleanStats(b.stats)]);
      return send(res, 200, r.rows[0]);
    }
    if (p === '/api/friends' && req.method === 'GET') {
      const r = await pool.query(`SELECT p.code, p.name, p.stats, p.updated FROM friends f JOIN players p ON p.id=f.b WHERE f.a=$1 ORDER BY p.updated DESC LIMIT 100`, [me.id]);
      return send(res, 200, { me: { code: me.code, name: me.name }, friends: r.rows });
    }
    if (p === '/api/friends' && req.method === 'POST') {
      const b = await readBody(req), code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (code === me.code) return send(res, 400, { error: "That's your own code." });
      const r = await pool.query('SELECT id, name FROM players WHERE code=$1', [code]);
      if (!r.rows[0]) return send(res, 404, { error: 'No player has that code.' });
      const n = await pool.query('SELECT count(*)::int AS n FROM friends WHERE a=$1', [me.id]);
      if (n.rows[0].n >= 100) return send(res, 400, { error: 'Friends list is full.' });
      await pool.query('INSERT INTO friends(a,b) VALUES($1,$2),($2,$1) ON CONFLICT DO NOTHING', [me.id, r.rows[0].id]);
      return send(res, 200, { added: r.rows[0].name });
    }
    const del = /^\/api\/friends\/([A-Z0-9]{6})$/.exec(p);
    if (del && req.method === 'DELETE') {
      const r = await pool.query('SELECT id FROM players WHERE code=$1', [del[1]]);
      if (r.rows[0]) await pool.query('DELETE FROM friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)', [me.id, r.rows[0].id]);
      return send(res, 200, { removed: true });
    }
    send(res, 404, { error: 'Not found.' });
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Server error.' });
  }
}).listen(process.env.PORT || 10000, () => console.log('frostbound api up'));

init().then(() => console.log('db ready')).catch(e => console.error('db init failed', e));
