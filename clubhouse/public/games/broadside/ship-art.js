// Battleships: how each ship is drawn.
/* ---------- ship drawings ---------- */
const HULL='#6f7f8b',DECK='#9cabb6',LINE='#18222a',DARK='#2a353d',SUPER='#c7d1d8';
function turret(x,dir,big){const s=big?1:.8,b=dir>0?`x="8"`:`x="-48"`;
  return `<g transform="translate(${x} 50) scale(${s})"><rect ${b} y="-8" width="40" height="5" rx="2" fill="${DARK}"/><rect ${b} y="3" width="40" height="5" rx="2" fill="${DARK}"/><path d="M-16 -14 H8 Q18 -14 18 0 Q18 14 8 14 H-16 Q-18 14 -18 10 V-10 Q-18 -14 -16 -14Z" transform="scale(${dir} 1)" fill="#5d6c77" stroke="${LINE}" stroke-width="3"/><circle r="5" fill="#8796a1"/></g>`}
const bridge=(x,w)=>`<rect x="${x}" y="33" width="${w}" height="34" rx="6" fill="${SUPER}" stroke="${LINE}" stroke-width="3"/><rect x="${x+w-12}" y="38" width="6" height="24" rx="2" fill="#1d2b35"/><rect x="${x+6}" y="42" width="${w-24}" height="16" rx="3" fill="#aeb9c1"/>`;
const funnel=x=>`<ellipse cx="${x}" cy="50" rx="13" ry="10" fill="#3a464f" stroke="${LINE}" stroke-width="3"/><ellipse cx="${x}" cy="50" rx="7" ry="5" fill="#0d1419"/>`;
function hullPath(W,t,b){return `M14 ${t} H${W-75} Q${W-20} ${t+3} ${W-4} 50 Q${W-20} ${b-3} ${W-75} ${b} H14 Q6 ${b} 6 ${b-10} V${t+10} Q6 ${t} 14 ${t}Z`}
function shipSVG(s){
  const W=s.len*100;let g='';
  if(s.k==='sub'){
    g+=`<path d="M24 30 H${W-70} Q${W-6} 33 ${W-6} 50 Q${W-6} 67 ${W-70} 70 H24 Q6 70 6 50 Q6 30 24 30Z" fill="#33414c" stroke="${LINE}" stroke-width="3"/>`;
    g+=`<path d="M24 30 H${W-70} Q${W-6} 33 ${W-6} 50 H6 Q6 30 24 30Z" fill="#fff" opacity=".1"/>`;
    g+=`<path d="M8 50 L1 40 L1 60Z" fill="#33414c" stroke="${LINE}" stroke-width="2.5"/>`;
    g+=`<rect x="16" y="44" width="10" height="12" rx="2" fill="${s.c}"/>`;
    g+=`<line x1="40" y1="50" x2="${W-60}" y2="50" stroke="#4b5a66" stroke-width="2" stroke-dasharray="6 8"/>`;
    g+=`<rect x="${W*.5}" y="39" width="62" height="22" rx="11" fill="#46545f" stroke="${LINE}" stroke-width="3"/><rect x="${W*.5+40}" y="30" width="16" height="10" rx="3" fill="#46545f" stroke="${LINE}" stroke-width="2.5"/><rect x="${W*.5+38}" y="60" width="16" height="10" rx="3" fill="#46545f" stroke="${LINE}" stroke-width="2.5"/><circle cx="${W*.5+20}" cy="50" r="3.5" fill="#cfd8de"/>`;
  }else{
    const t=s.k==='destroyer'?26:s.k==='carrier'?18:22,b=100-t;
    g+=`<path d="${hullPath(W,t,b)}" fill="${HULL}" stroke="${LINE}" stroke-width="3"/>`;
    g+=`<path d="M14 ${t} H${W-75} Q${W-20} ${t+3} ${W-4} 50 H6 V${t+10} Q6 ${t} 14 ${t}Z" fill="#fff" opacity=".13"/>`;
    if(s.k==='carrier'){
      g+=`<path d="M10 ${t+6} H${W-60} L${W-22} 50 L${W-60} ${b-6} H10Z" fill="#46525c"/>`;
      g+=`<line x1="40" y1="50" x2="${W-70}" y2="50" stroke="#f3f3f3" stroke-width="2.5" stroke-dasharray="16 12" opacity=".85"/>`;
      g+=`<line x1="50" y1="${b-14}" x2="${W-190}" y2="${t+12}" stroke="#ffd23f" stroke-width="2" opacity=".55"/>`;
      g+=`<rect x="14" y="${t+8}" width="10" height="${b-t-16}" fill="${s.c}"/>`;
      g+=`<rect x="${W*.56}" y="6" width="74" height="20" rx="4" fill="${SUPER}" stroke="${LINE}" stroke-width="3"/><rect x="${W*.56+50}" y="9" width="14" height="14" rx="3" fill="#3a464f"/>`;
      const jet=(x,y,r=0)=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M14 0 L-6 -4 L-10 -14 L-14 -14 L-12 -3 L-16 -2 L-18 -7 L-21 -7 L-20 0 L-21 7 L-18 7 L-16 2 L-12 3 L-14 14 L-10 14 L-6 4Z" fill="#c9d2d8" stroke="${LINE}" stroke-width="1.5"/>`;
      g+=jet(90,64)+jet(150,64)+jet(W-140,40,-8)+jet(210,36,0);
    }else{
      g+=`<path d="M20 ${t+8} H${W-80} Q${W-34} ${t+11} ${W-20} 50 Q${W-34} ${b-11} ${W-80} ${b-8} H20 Q16 ${b-8} 16 ${b-14} V${t+14} Q16 ${t+8} 20 ${t+8}Z" fill="${DECK}"/>`;
      for(let x=40;x<W-80;x+=22)g+=`<line x1="${x}" y1="${t+9}" x2="${x}" y2="${b-9}" stroke="#86959f" stroke-width="1.2"/>`;
      g+=`<rect x="18" y="${t+12}" width="9" height="${b-t-24}" rx="2" fill="${s.c}"/>`;
      if(s.k==='battleship')g+=turret(78,-1,1)+bridge(150,70)+funnel(250)+turret(W-150,1,1)+turret(W-78,1,1);
      if(s.k==='cruiser')g+=turret(64,-1,0)+bridge(110,56)+funnel(195)+turret(W-80,1,0);
      if(s.k==='destroyer')g+=bridge(44,44)+funnel(106)+turret(W-60,1,0);
    }
  }
  return `<svg viewBox="0 0 ${W} 100" preserveAspectRatio="none" aria-hidden="true">${g}</svg>`;
}
const SVGS={};SHIPS.forEach(s=>SVGS[s.k]=shipSVG(s));
