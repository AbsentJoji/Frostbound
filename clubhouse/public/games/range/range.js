// Gun Range page code: sessions list, closest-to-center leaderboard, new session / add shooter form, photo shrink + marker.
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let ME = null, SESS = [], ADD_TO = 0, SLOTS = [];
const dayTxt = d => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

async function api(path, body) {
  const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}
async function load() {
  const j = await api('/api/range');
  ME = j.me; SESS = j.sessions;
  $('who').textContent = ME ? 'Pick the gun, snap each target, and see who landed closest to center.' : 'Sign in on the Clubhouse (top right) to add targets, then tap the button. You can still look around.';
  $('addBtn').textContent = ME ? '+ New session' : '↻ I signed in';
  render();
}
const f1 = v => v == null ? '' : v.toFixed(1);
function sumRow(name, sts) { // one row of numbers for a shooter from a list of stats objects
  const all = sts.flatMap(x => x.shots), n = all.length; if (!n) return null;
  const sc = all.map(x => x.score), avg = sc.reduce((a, b) => a + b, 0) / n, hasIn = sts[0].spreadIn != null;
  const tight = sts.filter(x => x.n > 1).sort((a, b) => a.spread - b.spread)[0], bestSpread = tight ? tight.spread : Infinity;
  const bias = sts.reduce((a, x) => a + x.bias, 0) / sts.length, cons = Math.round(sts.reduce((a, x) => a + x.consistency, 0) / sts.length);
  return { name, n, avg, best: Math.max(...sc), worst: Math.min(...sc), spread: isFinite(bestSpread) ? bestSpread : null, spreadIn: hasIn && tight ? tight.spreadIn : null, bias, cons, on: Math.round(all.filter(x => x.d < 1).length / n * 100), t10: Math.round(all.filter(x => x.d <= 0.1).length / n * 100), t30: Math.round(all.filter(x => x.d <= 0.3).length / n * 100) };
}
function cmpTable(rows) {
  rows = rows.filter(Boolean).sort((a, b) => b.avg - a.avg);
  return `<table><tr><th>Shooter</th><th>Shots</th><th>Avg</th><th>Best</th><th>Worst</th><th>Tightest group</th><th>Off-center</th><th>Consistency</th><th>10-zone</th><th>Inside 30%</th><th>On paper</th></tr>${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${r.n}</td><td><b>${r.avg.toFixed(1)}</b></td><td>${r.best}</td><td>${r.worst}</td><td>${r.spread == null ? '-' : pctR(r.spread) + (r.spreadIn != null ? ' (' + f1(r.spreadIn) + ' in)' : '')}</td><td>${pctR(r.bias)}</td><td>${r.cons}%</td><td>${r.t10}%</td><td>${r.t30}%</td><td>${r.on}%</td></tr>`).join('')}</table>`;
}
function byShooter(shots) { // shooter name -> list of stats objects (only shots with marked holes)
  const m = new Map();
  for (const t of shots) if (t.raw) { const st = rangeStats(t.raw); if (st.n) { const k = t.shooter.toLowerCase(); if (!m.has(k)) m.set(k, { name: t.shooter, sts: [] }); m.get(k).sts.push(st); } }
  return [...m.values()];
}
function summary(s) {
  const g = byShooter(s.shots); if (!g.length) return '';
  return `<h3 style="margin:12px 0 0;font-size:15px">Session summary</h3><div class="cmp">${cmpTable(g.map(x => sumRow(x.name, x.sts)))}</div>`;
}
const medal = i => ['🥇', '🥈', '🥉'][i] || i + 1;
function render() {
  const best = new Map();
  for (const s of SESS) for (const t of s.shots) { const k = t.shooter.toLowerCase(), b = best.get(k); if (!b || t.acc > b.t.acc) best.set(k, { t, s }); }
  const rows = [...best.values()].sort((a, b) => b.t.acc - a.t.acc).slice(0, 10);
  $('best').innerHTML = rows.length ? rows.map(({ t, s }, i) => `<li><span class="rk">${medal(i)}</span><img class="th" src="/api/range/img/${t.id}" data-i="${t.id}" alt=""><span class="nm">${esc(t.shooter)}<br><small>${esc(s.gun)}</small></span><b>${t.acc}</b></li>`).join('') : '<li class="empty">No targets yet. Be the first!</li>';
  const tot = byShooter(SESS.flatMap(x => x.shots)); $('totalsCard').hidden = !tot.length;
  if (tot.length) $('totals').innerHTML = cmpTable(tot.map(x => sumRow(x.name, x.sts)));
  $('sessions').innerHTML = SESS.length ? SESS.map(s => `<div class="card sess"><h2>${esc(s.gun)}</h2><div class="meta">${dayTxt(s.day)} · started by ${esc(s.host_name)}${s.distance ? ' · ' + esc(s.distance) : ''}${s.rounds ? ' · ' + s.rounds + ' rounds fired' : ''}${s.note ? ' · ' + esc(s.note) : ''}</div>
    <ol class="lb">${s.shots.map((t, i) => `<li><span class="rk">${medal(i)}</span><img class="th" src="/api/range/img/${t.id}" data-i="${t.id}" loading="lazy" alt="Target by ${esc(t.shooter)}"><span class="nm">${esc(t.shooter)}<br><small class="sc">${t.holes != null ? t.holes + ' holes' : ''}${t.scanned ? ' · marked' : ''}</small></span><span><b>${t.acc}</b>${t.raw ? `<br><button class="del more" data-det="${t.id}" style="color:#7cc4ff">Details</button>` : ''}${ME === t.player ? `<br><button class="del" data-del="${t.id}">Delete</button>` : ''}</span></li>`).join('') || '<li class="empty">No photos yet.</li>'}</ol>
    ${summary(s)}<div class="acts">${ME ? `<button class="btn" data-add="${s.id}">+ Add a shooter</button>` : ''}${ME === s.host ? `<button class="btn" data-delsess="${s.id}">Delete session</button>` : ''}</div></div>`).join('') : '';
}

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-del],[data-delsess],[data-add],[data-det],[data-i],#lb');
  if (!t) return;
  try {
    if (t.dataset.del) { if (confirm('Delete this target?')) { await api('/api/range/delete', { id: +t.dataset.del }); await load(); } }
    else if (t.dataset.delsess) { if (confirm('Delete this whole session and its photos?')) { await api('/api/range/delete', { id: +t.dataset.delsess, session: 1 }); await load(); } }
    else if (t.dataset.det) { const sh = SESS.flatMap(x => x.shots.map(y => [x, y])).find(([, y]) => y.id == t.dataset.det); openDetail(sh[1], sh[0]); }
    else if (t.dataset.add) openForm(+t.dataset.add);
    else if (t.dataset.i) { const id = t.dataset.i; $('lbImg').src = `/api/range/img/${id}`; const s = SESS.find(s => s.shots.some(x => x.id == id)), x = s.shots.find(x => x.id == id); $('lbTxt').textContent = `${x.shooter}: ${x.acc} · ${s.gun} · ${dayTxt(s.day)}`; $('lb').hidden = false; }
    else if (t.id === 'lb') $('lb').hidden = true;
  } catch (x) { alert(x.message); }
});

/* ---------- form ---------- */
function addSlot(name) {
  const i = SLOTS.length, el = document.createElement('div'); el.className = 'slot';
  el.innerHTML = `<div class="row"><label class="grow">Shooter ${i + 1}<input class="nm" maxlength="24" value="${esc(name || '')}" placeholder="Name"></label><label>Accuracy<input class="acc" type="number" inputmode="numeric" min="0" max="100" placeholder="0-100"></label></div>
    <label class="pick"><input type="file" accept="image/*"><span class="pt">📷 Take or choose a photo</span><img hidden alt=""></label><button type="button" class="btn mk" hidden>🎯 Mark holes</button><div class="st"></div>`;
  $('slots').append(el);
  const s = { el, img: null, holes: null, scanned: false, busy: null, mark: el.querySelector('.mk') };
  SLOTS.push(s);
  el.querySelector('input[type=file]').onchange = ev => { const f = ev.target.files[0]; if (f) s.busy = pickPhoto(s, f); };
  s.mark.onclick = async () => {
    const r = await openMarker(s.img); if (!r) return;
    el.querySelector('.acc').value = r.acc; s.holes = r.holes; s.scanned = true; s.raw = r.raw;
    el.querySelector('.st').textContent = `${r.holes} holes marked. Average score ${r.acc}/100. You can mark again to redo it.`;
  };
  el.querySelector('.acc').oninput = () => { s.scanned = false; s.raw = null; };
}
async function pickPhoto(s, file) {
  const st = s.el.querySelector('.st'), pt = s.el.querySelector('.pt'), img = s.el.querySelector('img'), acc = s.el.querySelector('.acc');
  st.textContent = 'Preparing photo…';
  try { s.img = await shrink(file); } catch { s.img = null; st.textContent = 'Could not read that photo, try another.'; return; }
  img.src = s.img; img.hidden = false; pt.textContent = 'Tap to change photo'; s.holes = null; s.scanned = false; s.raw = null;
  st.textContent = 'Now tap Mark holes to score it, or type the accuracy.'; s.mark.hidden = false;
}
function openForm(addTo) {
  if (!ME) return;
  ADD_TO = addTo || 0; SLOTS = []; $('slots').innerHTML = ''; $('err').textContent = '';
  const s = SESS.find(s => s.id === ADD_TO);
  $('formTitle').textContent = s ? `Add shooters: ${s.gun}` : 'New session';
  $('sessRow').hidden = !!s; $('sessRow2').hidden = !!s; $('dist').value = ''; $('rounds').value = ''; $('gun').value = ''; $('day').value = today();
  addSlot(''); addSlot(''); if (!s) addSlot('');
  $('form').hidden = false; $('form').scrollIntoView({ behavior: 'smooth' });
}
$('addBtn').onclick = async () => { if (!ME) { await load(); if (!ME) return; } openForm(0); };
$('moreSlot').onclick = () => addSlot('');
$('cancel').onclick = () => { $('form').hidden = true; };

// Shrink the photo: longest side 1100px, JPEG, roughly 100-250 KB.
async function shrink(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { bmp = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); }); }
  const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight, k = Math.min(1, 1100 / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.78, 0.65, 0.5]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 600 * 1024 * 1.33 || q === 0.5) return u; }
}

$('form').onsubmit = async e => {
  e.preventDefault(); $('err').textContent = '';
  await Promise.all(SLOTS.map(s => s.busy));
  const used = SLOTS.filter(s => s.img);
  if (!ADD_TO && !$('gun').value.trim()) { $('err').textContent = 'Type which gun you are using.'; return; }
  if (!used.length) { $('err').textContent = 'Add at least one target photo.'; return; }
  for (const s of used) if (s.el.querySelector('.acc').value === '') { $('err').textContent = 'Type an accuracy for every photo (or mark the holes).'; return; }
  $('save').disabled = true; $('save').textContent = 'Uploading…';
  try {
    let sess = ADD_TO;
    if (!sess) sess = (await api('/api/range/session', { gun: $('gun').value, day: $('day').value, distance: $('dist').value, rounds: $('rounds').value })).id;
    for (const s of used) await api('/api/range/shot', { sess, img: s.img, shooter: s.el.querySelector('.nm').value, acc: +s.el.querySelector('.acc').value, holes: s.holes, scanned: s.scanned, raw: s.raw });
    $('form').hidden = true; await load();
  } catch (x) { $('err').textContent = x.message; }
  $('save').disabled = false; $('save').textContent = 'Upload all';
};
load().catch(() => { $('who').textContent = 'Could not load. Try again in a moment.'; });
