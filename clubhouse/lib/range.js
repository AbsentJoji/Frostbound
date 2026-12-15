// Gun Range: database tables, sessions (gun + date) with a photo per shooter.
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
  // in-depth scoring: where the holes are (raw), plus distance down range and rounds fired for the session
  await pool.query(`ALTER TABLE club_range_shot ADD COLUMN IF NOT EXISTS raw JSONB`);
  await pool.query(`ALTER TABLE club_range_sess ADD COLUMN IF NOT EXISTS distance TEXT`);
  await pool.query(`ALTER TABLE club_range_sess ADD COLUMN IF NOT EXISTS rounds INT`);
}
// raw = {ar, c:[x,y], e:[x,y], holes:[[x,y]..], size} with x,y as 0..1 fractions of the photo. Returns clean copy or null.
function cleanRaw(r) {
  const pt = p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number' && v >= -0.5 && v <= 1.5) ? [+p[0].toFixed(4), +p[1].toFixed(4)] : null;
  if (!r || typeof r !== 'object' || !Array.isArray(r.holes) || r.holes.length > 200) return null;
  const c = pt(r.c), e = pt(r.e), holes = r.holes.map(pt), ar = +r.ar, size = +r.size;
  if (!c || !e || holes.some(h => !h) || !(ar > 0.1 && ar < 10)) return null;
  return { ar: +ar.toFixed(4), c, e, holes, size: size > 0 && size < 1000 ? +size.toFixed(2) : null };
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
    const r = await pool.query(`INSERT INTO club_range_sess(host,gun,day,note,distance,rounds) VALUES($1,$2,COALESCE($3::date,CURRENT_DATE),$4,$5,$6) RETURNING id`, [me, gun, day, clean(b.note, 80) || null, clean(b.distance, 24) || null, intIn(b.rounds, 1, 10000)]);
    return r.rows[0].id;
  } catch (e) { return 'Could not save that date.'; }
}
async function addShot(me, b) {
  const sess = intIn(b.sess, 1, 1e9), acc = intIn(b.acc, 0, 100), im = jpeg(b.img);
  if (sess == null || !(await pool.query('SELECT 1 FROM club_range_sess WHERE id=$1', [sess])).rows.length) return 'Session not found.';
  if (acc == null) return 'Mark the holes on the photo or enter the accuracy (0 to 100).';
  if (!im) return 'Add a photo of the target.';
  const raw = b.raw ? cleanRaw(b.raw) : null;
  const shooter = clean(b.shooter, 24) || (await pool.query('SELECT name FROM club_players WHERE id=$1', [me])).rows[0].name;
  const r = await pool.query(`INSERT INTO club_range_shot(sess,player,shooter,acc,holes,scanned,img,raw) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`, [sess, me, shooter, acc, intIn(b.holes, 0, 500), !!b.scanned, im.buf, raw]);
  return r.rows[0].id;
}
async function list() {
  const s = await pool.query(`SELECT s.id, s.host, s.gun, s.note, s.distance, s.rounds, to_char(s.day,'YYYY-MM-DD') AS day, p.name AS host_name FROM club_range_sess s JOIN club_players p ON p.id=s.host ORDER BY s.day DESC, s.id DESC LIMIT 40`);
  const ids = s.rows.map(r => r.id);
  const t = ids.length ? await pool.query(`SELECT id, sess, player, shooter, acc, holes, scanned, raw FROM club_range_shot WHERE sess = ANY($1) ORDER BY acc DESC, id`, [ids]) : { rows: [] };
  return s.rows.map(r => ({ ...r, shots: t.rows.filter(x => x.sess === r.id) }));
}
async function image(id) { const r = await pool.query('SELECT img FROM club_range_shot WHERE id=$1', [id]); return r.rows[0] && r.rows[0].img; }
async function removeShot(me, id) { return (await pool.query('DELETE FROM club_range_shot WHERE id=$1 AND player=$2', [id, me])).rowCount > 0; }
async function removeSession(me, id) { return (await pool.query('DELETE FROM club_range_sess WHERE id=$1 AND host=$2', [id, me])).rowCount > 0; }

module.exports = { init, addSession, addShot, list, image, removeShot, removeSession, MAX_IMG };
