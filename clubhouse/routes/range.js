// Routes: Gun Range (sessions, target photos, scanning, delete).
const { send } = require('../lib/http');
const range = require('../lib/range');

// Like readBody, but allows a shrunken photo (a few hundred KB).
function readBig(req) {
  return new Promise((ok, no) => {
    let d = '';
    req.on('data', c => { d += c; if (d.length > range.MAX_IMG * 1.4 + 5000) { no(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch (e) { no(e); } });
    req.on('error', no);
  });
}

module.exports = async function (req, res, url, p, m, me) {
  if (!p.startsWith('/api/range')) return;
  if (p === '/api/range' && m === 'GET') return send(res, 200, { me: me || null, sessions: await range.list() });
  const im = /^\/api\/range\/img\/(\d+)$/.exec(p);
  if (im && m === 'GET') {
    const buf = await range.image(+im[1]);
    if (!buf) return send(res, 404, { error: 'not found' });
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'Content-Length': buf.length });
    return res.end(buf);
  }
  if (m !== 'POST') return;
  if (!me) return send(res, 401, { error: 'Sign in to use the Gun Range.' });
  let b; try { b = await readBig(req); } catch { return send(res, 413, { error: 'Photo is too big.' }); }
  const idOrErr = (r) => typeof r === 'string' ? send(res, 400, { error: r }) : send(res, 200, { ok: true, id: r });
  if (p === '/api/range/session') return idOrErr(await range.addSession(me, b));
  if (p === '/api/range/shot') return idOrErr(await range.addShot(me, b));
  if (p === '/api/range/scan') return send(res, 200, await range.scan(b.img));
  if (p === '/api/range/delete') return send(res, 200, { ok: b.session ? await range.removeSession(me, +b.id | 0) : await range.removeShot(me, +b.id | 0) });
};
