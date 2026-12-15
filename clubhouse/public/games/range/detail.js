// Gun Range detail screen: hit map with numbered shots, per-target stats, per-shot table. openDetail(shot, session). Needs stats.js.
function openDetail(shot, sess) {
  const o = document.createElement('div'); o.className = 'mkr det';
  const raw = shot.raw, st = raw && rangeStats(raw);
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  let h = `<div class="bar"><div class="msg">${esc(shot.shooter)} · ${esc(sess.gun)}</div><button class="btn" data-x>Close</button></div><div class="view"><div class="pad">`;
  if (!st || !st.n) h += `<img src="/api/range/img/${shot.id}" alt="Target" style="width:100%;border-radius:8px"><p class="hint">Accuracy ${shot.acc}/100 (typed in, no hole map for this one).</p>`;
  else {
    h += `<canvas></canvas><div class="legend"><span style="color:#35d07f">● 90+</span> <span style="color:#ffd23f">● 70-89</span> <span style="color:#ff9f43">● 50-69</span> <span style="color:#ff5a5a">● under 50</span> <span style="color:#5cc8ff">- - group</span></div>
    <div class="big">${Math.round(st.avg)}<small>/100 average score</small></div>
    <table class="kv">${[
      ['Shots counted', st.n + (sess.rounds ? ` of ${sess.rounds} rounds fired in the session` : '')],
      sess.distance ? ['Distance', esc(sess.distance)] : null,
      ['Best shot', `#${st.best.n}: ${st.best.score} (${st.best.dir}${inTxt(st.best.inch)})`],
      ['Worst shot', `#${st.worst.n}: ${st.worst.score} (${st.worst.dir}${inTxt(st.worst.inch)})`],
      ['Average distance from center', pctR(st.meanD) + ' of radius' + inTxt(st.meanDin)],
      ['Group size (widest two shots)', pctR(st.spread) + ' of radius' + inTxt(st.spreadIn)],
      ['Group center vs bullseye', st.bias < 0.03 ? 'right on the bullseye' : `${pctR(st.bias)} ${st.biasDir}${inTxt(st.biasIn)}`],
      ['Consistency', st.consistency + '%'],
      ['On the paper', st.onTarget + '%'],
    ].filter(Boolean).map(r => row(...r)).join('')}</table>
    <h3>Shots inside each zone</h3>${st.inside.map(z => `<div class="bar2"><span>${z.cut === 1 ? 'on target' : 'within ' + pctR(z.cut)}</span><i style="width:${z.pct}%"></i><b>${z.pct}%</b></div>`).join('')}
    <h3>Every shot</h3><div class="tw"><table class="kv"><tr><td><b>#</b></td><td><b>Score</b></td><td><b>Ring</b></td><td><b>Dist</b></td><td><b>Where</b></td></tr>${st.shots.map(s => `<tr><td>${s.n}</td><td style="color:${scoreColor(s.score)}"><b>${s.score}</b></td><td>${s.ring || 'miss'}</td><td>${pctR(s.d)}${s.inch != null ? ' · ' + s.inch.toFixed(1) + ' in' : ''}</td><td>${s.dir}${s.clock ? ` · ${s.clock} o'clock` : ''}</td></tr>`).join('')}</table></div>`;
  }
  o.innerHTML = h + '</div></div>'; document.body.append(o);
  o.onclick = e => { if (e.target.closest('[data-x]')) o.remove(); };
  if (st && st.n) { const im = new Image(); im.onload = () => drawHitMap(o.querySelector('canvas'), im, raw, st); im.src = `/api/range/img/${shot.id}`; }
}
