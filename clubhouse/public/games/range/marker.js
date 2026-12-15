// Gun Range marker screen: tap the bullseye, tap the target edge, tap each hole. Live in-depth stats, all in the browser (free).
// openMarker(dataUrl) resolves {acc, holes, closest, raw} (acc = average score 0-100) or null if cancelled. Needs stats.js.
function openMarker(src) {
  return new Promise(done => {
    const o = document.createElement('div'); o.className = 'mkr';
    o.innerHTML = `<div class="bar"><div class="msg"></div><label class="sz">Target width (in)<input type="number" inputmode="decimal" min="1" step="0.5"></label><button class="btn" data-a="in">＋ Zoom</button><button class="btn" data-a="out">－ Zoom</button><button class="btn" data-a="undo">↩ Undo</button><button class="btn pri" data-a="done">Done</button><button class="btn" data-a="x">Cancel</button></div><div class="live"></div><div class="view"><div class="stage"><img alt="Target"></div></div>`;
    document.body.append(o);
    const img = o.querySelector('img'), stage = o.querySelector('.stage'), msg = o.querySelector('.msg'), view = o.querySelector('.view'), live = o.querySelector('.live'), size = o.querySelector('.sz input');
    size.value = localStorage.getItem('rangeSize') || '12'; // edge-to-edge width of the scoring area, in inches
    let zoom = 1, c = null, e = null, holes = [];
    img.src = src;
    const fit = () => { img.style.width = Math.round(view.clientWidth * zoom) + 'px'; };
    img.onload = fit;
    const raw = () => ({ ar: img.naturalWidth / img.naturalHeight, c, e, holes, size: +size.value > 0 ? +size.value : null });
    const calc = () => (c && e && holes.length) ? rangeStats(raw()) : null;
    const draw = () => {
      stage.querySelectorAll('.dot').forEach(n => n.remove());
      const add = (p, k, t) => { const d = document.createElement('div'); d.className = 'dot ' + k; d.style.left = p[0] * 100 + '%'; d.style.top = p[1] * 100 + '%'; d.textContent = t || ''; stage.append(d); };
      if (c) add(c, 'c'); if (e) add(e, 'e'); holes.forEach((p, i) => add(p, 'h', i + 1));
      const st = calc();
      msg.textContent = !c ? '1. Tap the exact center (bullseye)' : !e ? '2. Tap the outer edge of the target' : `3. Tap each bullet hole (${holes.length} so far)`;
      live.textContent = st ? `Avg score ${Math.round(st.avg)} · best ${st.best.score} · worst ${st.worst.score} · group ${pctR(st.spread)}${inTxt(st.spreadIn)} · off-center ${pctR(st.bias)} ${st.biasDir}${inTxt(st.biasIn)} · consistency ${st.consistency}%` : '';
    };
    size.oninput = draw;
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
        const st = calc(); if (!st) { msg.textContent = 'Mark the center, the edge, then at least one hole.'; return; }
        if (+size.value > 0) localStorage.setItem('rangeSize', size.value);
        o.remove(); done({ acc: Math.round(st.avg), holes: st.n, closest: pctR(st.best.d).replace('%', ''), raw: raw() });
      }
    };
    draw();
  });
}
