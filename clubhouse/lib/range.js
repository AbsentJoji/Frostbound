// Gun Range: database tables, sessions (gun + date) with a photo per shooter, scan with Claude vision.
const { pool } = require('./db');

const MAX_IMG = 700 * 1024; // bytes, after the browser has shrunk the photo

async function init() {
  await pool.query(`DROP TABLE IF EXISTS club_range`); // first draft of this feature, never used
  await pool.query(`CREATE TABLE IF NOT EXISTS club_range_sess (
    id SERIAL PRIMARY KEY,
    host INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    gun TEXT NOT NULL, day DATE NOT NULL DEFAULT CURRENT_DATE, note TEXT,
    at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS club_range_shot (
    id SERIAL PRIMARY KEY,
    sess INT NOT NULL REFERENCES club_range_sess(id) ON DELETE CASCADE,
    player INT NOT NULL REFERENCES club_players(id) ON DELETE CASCADE,
    shooter TEXT NOT NULL, acc INT NOT NULL, holes INT, scanned BOOLEAN NOT NULL DEFAULT false,
    img BYTEA NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now())`);
}

const clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
const intIn = (v, lo, hi) => { v = Math.round(+v); return Number.isFinite(v) && v >= lo && v <= hi ? v : null; };
function jpeg(dataUrl) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  const buf = m && Buffer.from(m[1], 'base64');
  return buf && buf.length > 100 && buf.length <= MAX_IMG && buf[0] === 0xff && buf[1] === 0xd8 ? { buf, b64: m[1] } : null;
}

async function addSession(me, b) {
  const gun = clean(b.gun, 80);
  if (!gun) return 'Type which gun you are using.';
  const day = /^\d{4}-\d{2}-\d{2}$/.test(b.day || '') ? b.day : null;
  try {
    const r = await pool.query(`INSERT INTO club_range_sess(host,gun,day,note) VALUES($1,$2,COALESCE($3::date,CURRENT_DATE),$4) RETURNING id`, [me, gun, day, clean(b.note, 80) || null]);
    return r.rows[0].id;
  } catch (e) { return 'Could not save that date.'; }
}
async function addShot(me, b) {
  const sess = intIn(b.sess, 1, 1e9), acc = intIn(b.acc, 0, 100), im = jpeg(b.img);
  if (sess == null || !(await pool.query('SELECT 1 FROM club_range_sess WHERE id=$1', [sess])).rows.length) return 'Session not found.';
  if (acc == null) return 'Enter the accuracy (0 to 100) or scan the target.';
  if (!im) return 'Add a photo of the target.';
  const shooter = clean(b.shooter, 24) || (await pool.query('SELECT name FROM club_players WHERE id=$1', [me])).rows[0].name;
  const r = await pool.query(`INSERT INTO club_range_shot(sess,player,shooter,acc,holes,scanned,img) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id`, [sess, me, shooter, acc, intIn(b.holes, 0, 500), !!b.scanned, im.buf]);
  return r.rows[0].id;
}
async function list() {
  const s = await pool.query(`SELECT s.id, s.host, s.gun, s.note, to_char(s.day,'YYYY-MM-DD') AS day, p.name AS host_name FROM club_range_sess s JOIN club_players p ON p.id=s.host ORDER BY s.day DESC, s.id DESC LIMIT 40`);
  const ids = s.rows.map(r => r.id);
  const t = ids.length ? await pool.query(`SELECT id, sess, player, shooter, acc, holes, scanned FROM club_range_shot WHERE sess = ANY($1) ORDER BY acc DESC, id`, [ids]) : { rows: [] };
  return s.rows.map(r => ({ ...r, shots: t.rows.filter(x => x.sess === r.id) }));
}
async function image(id) { const r = await pool.query('SELECT img FROM club_range_shot WHERE id=$1', [id]); return r.rows[0] && r.rows[0].img; }
async function removeShot(me, id) { return (await pool.query('DELETE FROM club_range_shot WHERE id=$1 AND player=$2', [id, me])).rowCount > 0; }
async function removeSession(me, id) { return (await pool.query('DELETE FROM club_range_sess WHERE id=$1 AND host=$2', [id, me])).rowCount > 0; }

// Ask Claude to look at the target. Needs ANTHROPIC_API_KEY on the server; without it the player types the score.
async function scan(dataUrl) {
  const key = process.env.ANTHROPIC_API_KEY, im = jpeg(dataUrl);
  if (!im) return { error: 'Photo could not be read.' };
  if (!key) return { error: 'Scanning is not switched on yet. Type the accuracy by hand.' };
  const prompt = 'This is a photo of a shooting target with bullet holes. Find the bullseye (center) and the target\'s outer radius. Count the bullet holes and estimate the AVERAGE distance of the holes from the bullseye as a percentage of the target radius (0 = dead center, 100 = at the outer edge, can be more if off the paper). Reply with ONLY JSON: {"holes": <int>, "avg_dist_pct": <number>, "note": "<one short sentence>"}. If you cannot see a target, reply {"holes":0,"avg_dist_pct":null,"note":"..."}';
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.RANGE_MODEL || 'claude-sonnet-5-5', max_tokens: 300, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: im.b64 } }, { type: 'text', text: prompt }] }] }),
      signal: AbortSignal.timeout(45000),
    });
    const j = await r.json();
    if (!r.ok) return { error: 'Scan failed. Type the accuracy by hand.' };
    const o = JSON.parse(((j.content || []).find(c => c.type === 'text') || {}).text.match(/\{[\s\S]*\}/)[0]);
    if (o.avg_dist_pct == null) return { error: o.note || 'Could not find a target in the photo.' };
    return { holes: intIn(o.holes, 0, 500), acc: Math.max(0, Math.min(100, Math.round(100 - +o.avg_dist_pct))), note: clean(o.note, 120) };
  } catch (e) { return { error: 'Scan failed. Type the accuracy by hand.' }; }
}
module.exports = { init, addSession, addShot, list, image, removeShot, removeSession, scan, MAX_IMG };
