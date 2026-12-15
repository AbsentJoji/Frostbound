// Gun Range marker screen: tap the bullseye, tap the target edge, tap each hole. Works out accuracy in the browser (free).
// openMarker(dataUrl) resolves {acc, holes, closest} (closest = nearest hole, % of target radius) or null if cancelled.
function openMarker(src) {
  return new Promise(done => {
    const o = document.createElement('div'); o.className = 'mkr';
    o.innerHTML = `<div class="bar"><div class="msg"></div><button class="btn" data-a="in">＋ Zoom</button><button class="btn" data-a="out">－ Zoom</button><button class="btn" data-a="undo">↩ Undo</button><button class="btn pri" data-a="done">Done</button><button class="btn" data-a="x">Cancel</button></div><div class="view"><div class="stage"><img alt="Target"></div></div>`;
    document.body.append(o);
    const img = o.querySelector('img'), stage = o.querySelector('.stage'), msg = o.querySelector('.msg'), view = o.querySelector('.view');
    let zoom = 1, c = null, e = null, holes = []; // points are fractions of the photo (0..1)
    img.src = src;
    const fit = () => { img.style.width = Math.round(view.clientWidth * zoom) + 'px'; };
    img.onload = fit;
    const calc = () => {
      if (!c || !e || !holes.length) return null;
      const w = img.naturalWidth, h = img.naturalHeight, d = (p, q) => Math.hypot((p[0] - q[0]) * w, (p[1] - q[1]) * h);
      const R = d(c, e) || 1, ds = holes.map(p => d(p, c) / R), avg = ds.reduce((a, b) => a + b, 0) / ds.length;
      return { acc: Math.max(0, Math.min(100, Math.round(100 - avg * 100))), holes: holes.length, closest: Math.round(Math.min(...ds) * 100) };
    };
    const draw = () => {
      stage.querySelectorAll('.dot').forEach(n => n.remove());
      const add = (p, k) => { const d = document.createElement('div'); d.className = 'dot ' + k; d.style.left = p[0] * 100 + '%'; d.style.top = p[1] * 100 + '%'; stage.append(d); };
      if (c) add(c, 'c'); if (e) add(e, 'e'); holes.forEach(p => add(p, 'h'));
      const r = calc();
      msg.textContent = !c ? '1. Tap the exact center (bullseye)' : !e ? '2. Tap the outer edge of the target' : `3. Tap each bullet hole (${holes.length} so far)${r ? ` · accuracy ${r.acc}` : ''}`;
    };
    img.onclick = ev => {
      const b = img.getBoundingClientRect(), p = [(ev.clientX - b.left) / b.width, (ev.clientY - b.top) / b.height];
      if (!c) c = p; else if (!e) e = p; else holes.push(p);
      draw();
    };
    o.onclick = ev => {
      const a = ev.target.closest('[data-a]'); if (!a) return; a.blur();
      if (a.dataset.a === 'in') { zoom = Math.min(5, zoom * 1.5); fit(); }
      else if (a.dataset.a === 'out') { zoom = Math.max(1, zoom / 1.5); fit(); }
      else if (a.dataset.a === 'undo') { if (holes.length) holes.pop(); else if (e) e = null; else c = null; draw(); }
      else if (a.dataset.a === 'x') { o.remove(); done(null); }
      else if (a.dataset.a === 'done') {
        const r = calc(); if (!r) { msg.textContent = 'Mark the center, the edge, then at least one hole.'; return; }
        o.remove(); done(r);
      }
    };
    draw();
  });
}
