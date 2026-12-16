// Battleships: drawing the boards and fitting the ocean to the screen.
/* ---------- rendering ---------- */
function buildBoards(){
  for(const [cols,rows] of [['mcols','mrows'],['ecols','erows']]){
    $(cols).innerHTML=Array.from({length:N},(_,i)=>`<span>${i+1}</span>`).join('');
    $(rows).innerHTML=[...ROWS].map(r=>`<span>${r}</span>`).join('');
  }
  for(const id of ['cellsMe','cellsFoe'])$(id).innerHTML=Array.from({length:N*N},(_,i)=>`<button class="cell" data-i="${i}" aria-label="${coord(i)}" tabindex="-1"></button>`).join('');
  $('belt').innerHTML='<u></u>'.repeat(TOTAL);
  $('scope').innerHTML=[[30,40,''],[70,28,''],[62,72,'r'],[24,66,'r'],[48,20,'']].map(([x,y,c])=>{const d=((Math.atan2(y-50,x-50)*180/Math.PI+90+360)%360)/360*3.2;return `<i class="${c}" style="left:${x}%;top:${y}%;animation-delay:${(d-3.2).toFixed(2)}s"></i>`}).join('');
  $('ticks').innerHTML=Array.from({length:30},(_,k)=>{const a=k/30*Math.PI*2,r1=k%5?43.5:41;return `<line x1="${(50+Math.cos(a)*r1).toFixed(1)}" y1="${(50+Math.sin(a)*r1).toFixed(1)}" x2="${(50+Math.cos(a)*46).toFixed(1)}" y2="${(50+Math.sin(a)*46).toFixed(1)}" stroke="#5f7f95" stroke-width="${k%5?1:2}"/>`}).join('');
}
function shipHTML(s,cells,d,extra=''){return shipEl(s,cells,d,extra,true)}
function shipEl(s,cells,d,extra='',raw){
  const h=d%2===0;
  const r=(cells[0]/N|0)+1,c=cells[0]%N+1;
  const area=h?`grid-row:${r};grid-column:${c}/span ${s.len}`:`grid-row:${r}/span ${s.len};grid-column:${c}`;
  const delay=extra==='dead'&&s.sunkAt?`;animation-delay:${-(performance.now()-s.sunkAt)|0}ms`:'';
  const fresh=!raw&&extra==='dead'&&s.sunkAt&&performance.now()-s.sunkAt<2800?';animation:none;opacity:0':'';
  return `<div class="ship ${h?'h':'v'} d${d} ${extra}" style="${area};--sl:calc(var(--cs)*${s.len})${delay}${fresh}">${SVGS[s.k]}</div>`;
}
function ghostCells(){
  if(S.phase!=='place'||place_.sel<0||place_.hover<0)return null;
  const s=S.me.ships[place_.sel];let r=place_.hover/N|0,c=place_.hover%N;
  const h=place_.d%2===0;if(h)c=Math.min(c,N-s.len);else r=Math.min(r,N-s.len);
  return cellsFor(r,c,s.len,h);
}
function drawShips(){
  let me='';
  for(const s of S.me.ships)if(s.cells)me+=shipEl(s,s.cells,s.d,s.sunk?'dead':'');
  const g=ghostCells();
  if(g){const s=S.me.ships[place_.sel];me+=shipEl(s,g,place_.d,'ghost'+(canPlace(S.me,g,place_.sel)?'':' bad'))}
  $('shipsMe').innerHTML=me;
  let fo='';
  for(const s of S.foe.ships)if(s.sunk)fo+=shipEl(s,s.cells,s.d,'dead');else if(S.phase==='over'&&s.cells)fo+=shipEl(s,s.cells,s.d,'reveal');
  $('shipsFoe').innerHTML=fo;
}
function drawCells(id,side,lastI){
  const kids=$(id).children;
  for(let i=0;i<N*N;i++){
    const v=side.shot[i],o=side.owner[i];
    const want=['cell',v?'shot':'',v===1?'miss':'',v===2?'hit':'',v===2&&side.ships[o].sunk?'sunk':'',i===lastI?'last':''].filter(Boolean).join(' ');
    if(kids[i].className!==want)kids[i].className=want;
  }
}
function drawTray(id,side,mine){
  $(id).innerHTML=side.ships.map(s=>`<span class="mini ${s.sunk?'gone':''}" title="${s.name}" style="--c:${s.c}"><i>${Array.from({length:s.len},(_,k)=>`<u class="${mine&&k<s.hits&&!s.sunk?'x':''}"></u>`).join('')}</i>${s.name}</span>`).join('');
}
function render(){
  $('stage').dataset.phase=S.phase;
  const battle=S.phase==='battle',yours=battle&&S.turn==='you';
  $('cellsFoe').classList.toggle('aim',yours&&!S.paused&&!S.busy);
  $('cellsMe').classList.toggle('placing',S.phase==='place');
  $('wrapEnemy').classList.toggle('active',yours);
  $('wrapMe').classList.toggle('active',battle&&!yours);
  drawShips();
  drawCells('cellsMe',S.me,S.last.me);drawCells('cellsFoe',S.foe,S.last.foe);
  drawTray('trayMe',S.me,true);drawTray('trayFoe',S.foe,false);
  $('meLeft').innerHTML=S.phase==='place'?'':`<b>${afloat(S.me)}</b> AFLOAT`;
  $('foeLeft').innerHTML=`<b>${afloat(S.foe)}</b> AFLOAT`;
  $('foeName').textContent=S.foeName;$('foeTag').textContent=ON?'LIVE':cfg.diff.toUpperCase();
  $('rMe').textContent=`${afloat(S.me)} / 5`;$('rFoe').textContent=`${afloat(S.foe)} / 5`;
  const h=hitsOn(S.foe);$('ammoN').textContent=`${h} / ${TOTAL}`;
  [...$('belt').children].forEach((u,k)=>u.className=k<h?'f':'');
  const pill=$('pill');
  if(S.phase==='place'){pill.className='pill';pill.textContent='Deploy fleet';$('who').textContent='Place your ships, then start the battle'}
  else if(S.phase==='over'){const w=!afloat(S.foe);pill.className='pill '+(w?'':'bad');pill.textContent=w?'Victory':'Defeat';$('who').textContent='Game over'}
  else if(S.turn==='you'){pill.className='pill';pill.textContent='Your turn';$('who').textContent=`vs ${S.foeName}`}
  else{pill.className='pill off';pill.textContent='Incoming fire';$('who').textContent=`${S.foeName} is aiming…`}
  if(ON&&S.phase==='place'){pill.textContent=S.ready?'Fleet ready':'Deploy fleet'}
  $('hint').innerHTML=S.phase==='over'?'Game over':S.turn==='you'?(S.busy?'Shell <em>away</em>…':'Pick a target in <em>enemy waters</em>'):'Enemy is <em>aiming</em>…';
  const sk=$('streak'),on=S.phase==='battle'&&S.st.streak>0;if(on&&sk.dataset.n!==String(S.st.streak)){sk.innerHTML=`STREAK x${S.st.streak}<small>BONUS SHOT</small>`;sk.classList.remove('on');void sk.offsetWidth}sk.dataset.n=on?S.st.streak:'';sk.classList.toggle('on',on);
  $('sShots').textContent=S.st.shots;$('sAcc').textContent=S.st.shots?Math.round(100*S.st.hits/S.st.shots)+'%':'–';
  drawRing();
  if(S.phase==='place')drawDock();
}
function drawDock(){
  drawRot();
  const n=S.me.ships.filter(s=>s.cells).length;
  $('placedN').textContent=`${n}/5`;
  $('fleet').innerHTML=S.me.ships.map(s=>`<button class="sc ${s.cells?'done':''} ${place_.sel===s.i?'sel':''}" data-s="${s.i}" style="--c:${s.c}"><span><span class="nm">${s.name}</span><span class="st">${place_.sel===s.i?(s.cells?'Moving':'Placing · '+s.len+' squares'):s.cells?'Deployed ✓':s.len+' squares'}</span></span><span class="pv" style="--n:${s.len}">${SVGS[s.k]}</span></button>`).join('');
  $('segDiff').innerHTML=DIFFS.map(d=>`<button class="${cfg.diff===d?'on':''}" data-d="${d}">${d}</button>`).join('');
  $('segTime').innerHTML=TIMES.map(t=>`<button class="${cfg.secs===t?'on':''}" data-t="${t}">${t}s</button>`).join('');
  const b=$('bStart');b.disabled=n<5||!!S.ready||!!(ON&&ON.over);b.textContent=n<5?`Place ${5-n} more ship${5-n>1?'s':''}`:S.ready?'WAITING FOR ENEMY…':ON?'READY':'START BATTLE';
}
function drawSound(){$('bSound').innerHTML=cfg.sound?'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'}

/* ---------- layout: make the ocean as big as the screen allows ---------- */
function layout(){
  const showSide=cfg.side===null?true:cfg.side;
  const app=$('app');app.classList.toggle('noside',!showSide);$('bSide').classList.toggle('on',showSide);
  const vw=innerWidth,vh=innerHeight;
  const SW=Math.round(Math.max(340,Math.min(460,vw*.26)));
  document.documentElement.style.setProperty('--sw',SW+'px');
  const tableW=vw-(showSide&&vw>=1000?SW:0)-(vw<760?16:36);
  const H=vh-10-76-10-14-6;
  let lab=Math.round(Math.max(18,Math.min(26,vh*.03))),bs,narrow;const L=lab+14;
  if(S.phase==='place'){
    narrow=tableW<740;
    bs=narrow?Math.min(tableW-L-12,560):Math.min(tableW-310-24-L-14,H-36-6-48-6-L-10);
  }else{
    narrow=tableW<880;
    bs=narrow?Math.min(tableW-L-12,540):Math.min((tableW-110-30)/2-L-10,H-36-6-48-6-L-10);
  }
  bs=Math.max(220,Math.floor(bs/10)*10);
  document.documentElement.style.setProperty('--bs',bs+'px');
  document.documentElement.style.setProperty('--bsm',Math.max(150,Math.floor(bs*.62/10)*10)+'px');
  document.documentElement.style.setProperty('--lab',lab+'px');
  document.body.classList.toggle('narrow',narrow||vw<1000&&showSide);
  app.style.gridTemplateColumns=vw<1000&&showSide?'1fr':'';
}
