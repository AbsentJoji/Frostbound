// Gun Range maths + hit-map drawing, all in the browser. rangeStats(raw) -> per-shot and per-target numbers.
// raw = {ar (photo width/height), c (bullseye), e (a point on the target's outer edge), holes, size (target diameter in inches or null)}; points are 0..1 fractions of the photo.
// Score per shot = 100 - distance from center as % of target radius (0 = at or past the edge). Ring 10 = inner tenth, 1 = outer tenth, 0 = off the target.
const RING_CUTS = [0.1, 0.2, 0.3, 0.5, 1];
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function dirWords(dx, dy, d, tol) { // dy is down-positive (screen); returns e.g. "high-left"
  if (d < (tol || 0.05)) return 'dead center';
  const v = Math.abs(dy) / d > 0.38 ? (dy < 0 ? 'high' : 'low') : '', h = Math.abs(dx) / d > 0.38 ? (dx < 0 ? 'left' : 'right') : '';
  return [v, h].filter(Boolean).join('-');
}
function rangeStats(raw) {
  const P = p => [p[0] * raw.ar, p[1]], c = P(raw.c), e = P(raw.e), R = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1e-6;
  const inch = raw.size ? raw.size / 2 : null; // inches per unit of R
  const IN = v => inch == null ? null : v * inch;
  const shots = raw.holes.map((h, i) => {
    const p = P(h), dx = (p[0] - c[0]) / R, dy = (p[1] - c[1]) / R, d = Math.hypot(dx, dy);
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    return { n: i + 1, p, dx, dy, d, score: clampN(Math.round(100 - d * 100), 0, 100), ring: d >= 1 ? 0 : 10 - Math.floor(d * 10), clock: d < 0.05 ? null : (Math.round(deg / 30) % 12) || 12, dir: dirWords(dx, dy, d), inch: IN(d) };
  });
  const n = shots.length; if (!n) return { shots, n: 0 };
  const sc = shots.map(s => s.score), avg = sc.reduce((a, b) => a + b, 0) / n;
  const best = shots.reduce((a, b) => b.score > a.score ? b : a), worst = shots.reduce((a, b) => b.score < a.score ? b : a);
  let spread = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) spread = Math.max(spread, Math.hypot(shots[i].p[0] - shots[j].p[0], shots[i].p[1] - shots[j].p[1]) / R);
  const gx = shots.reduce((a, s) => a + s.dx, 0) / n, gy = shots.reduce((a, s) => a + s.dy, 0) / n, bias = Math.hypot(gx, gy);
  const mr = shots.reduce((a, s) => a + Math.hypot(s.dx - gx, s.dy - gy), 0) / n; // mean distance from the group's own center
  const meanD = shots.reduce((a, s) => a + s.d, 0) / n;
  return {
    shots, n, R, avg, best, worst, meanD, meanDin: IN(meanD), spread, spreadIn: IN(spread), gx, gy, bias, biasIn: IN(bias), biasDir: dirWords(gx, gy, bias, 0.03),
    mr, mrIn: IN(mr), consistency: clampN(Math.round(100 - 200 * mr), 0, 100), onTarget: Math.round(shots.filter(s => s.d < 1).length / n * 100),
    inside: RING_CUTS.map(t => ({ cut: t, pct: Math.round(shots.filter(s => s.d <= t).length / n * 100) })),
  };
}
const inTxt = v => v == null ? '' : ` (${v.toFixed(1)} in)`;
const pctR = v => Math.round(v * 100) + '%';
const scoreColor = s => s >= 90 ? '#35d07f' : s >= 70 ? '#ffd23f' : s >= 50 ? '#ff9f43' : '#ff5a5a';
// Draw photo + rings + numbered, color-coded shots + group center onto a canvas.
function drawHitMap(cv, img, raw, st) {
  const W = Math.min(img.naturalWidth, 900), k = W / img.naturalWidth; cv.width = W; cv.height = Math.round(img.naturalHeight * k);
  const g = cv.getContext('2d'); g.drawImage(img, 0, 0, cv.width, cv.height);
  const X = v => v * cv.width, Y = v => v * cv.height, cx = X(raw.c[0]), cy = Y(raw.c[1]), Rp = Math.hypot(X(raw.e[0]) - cx, Y(raw.e[1]) - cy);
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)';
  for (let i = 1; i <= 10; i++) { g.beginPath(); g.arc(cx, cy, Rp * i / 10, 0, 7); g.globalAlpha = i === 10 ? .9 : .4; g.stroke(); } g.globalAlpha = 1;
  g.strokeStyle = '#ffd23f'; g.beginPath(); g.moveTo(cx - 14, cy); g.lineTo(cx + 14, cy); g.moveTo(cx, cy - 14); g.lineTo(cx, cy + 14); g.stroke();
  const gcx = cx + st.gx * Rp, gcy = cy + st.gy * Rp;
  if (st.n > 1) { g.setLineDash([6, 5]); g.strokeStyle = '#5cc8ff'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(gcx, gcy); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(gcx, gcy, st.mr * Rp, 0, 7); g.stroke(); }
  g.font = 'bold 15px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const s of st.shots) { const x = X(raw.holes[s.n - 1][0]), y = Y(raw.holes[s.n - 1][1]); g.beginPath(); g.arc(x, y, 13, 0, 7); g.fillStyle = scoreColor(s.score); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#000'; g.fillText(s.n, x, y + 1); }
}
