// Golf: drawing the table, cards, scores and log.
// ---------- render ----------
function canCell(i){
  const x=S.players[0].grid[i];
  if(S.phase==='flip2')return !x.up&&S.flips>0;
  if(!human())return false;
  return S.phase==='hold'||(S.phase==='flip'&&!x.up);
}
function render(){
  const P=S.players,me=P[0],cur=P[S.turn];
  const mine=human()&&S.phase!=='over';
  const pill=$('pill');
  if(S.phase==='flip2'){pill.textContent='Flip 2 cards';pill.className='pill dots'}
  else if(S.phase==='over'){pill.textContent='Hole over';pill.className='pill off'}
  else if(mine){pill.textContent='Your turn';pill.className='pill dots'}
  else{pill.textContent=cur.name+"'s turn";pill.className='pill off'}
  $('who').textContent=`${P.length} players · ${cfg.rows?'rows & columns match':'columns match'}`;

  $('opps').innerHTML=P.slice(1).map((p,k)=>{
    const i=k+1,r=score(p.grid,0),tot=p.holes.reduce((a,b)=>a+b,0);
    return `<div class="opp ${S.turn===i&&S.phase!=='flip2'&&S.phase!=='over'?'now':''}">
      <div class="ohead">${p.live&&typeof heroSVG==='function'?`<div class="av trooper" style="${heroBg(p.hero||'trooper')}">${heroSVG(p.hero||'trooper')}</div>`:`<div class="av">${p.name.slice(4,5)}</div>`}<div><span class="oname">${p.name}</span><span class="tag">${p.live?'LIVE':'BOT'}</span><div class="lbl">${downs(p).length} face down</div></div></div>
      <div class="ogrid">${p.grid.map((x,j)=>cardHTML(x.c,x.up,'mini'+(x.up&&r.z.has(j)?' z':'')+(x.up&&r.kk.has(j)?' kk':'')+(S.flash&&S.flash.p===i&&S.flash.i===j?' flash':''))).join('')}</div>
      <div class="bank"><small>SHOWING</small><b>${fmt(r.t)}</b><em>total ${fmt(tot)}</em></div></div>`}).join('');

  const dk=$('deck');dk.innerHTML=cardHTML(null,false);dk.className=mine&&S.phase==='draw'?'can':'';
  $('deckLbl').textContent=`DECK · ${S.deck.length}`;
  const top=S.discard.at(-1),dc=$('disc');
  dc.innerHTML=top?cardHTML(top,true):'<div class="slot"></div>';
  dc.className=mine&&(S.phase==='draw'||S.phase==='hold')?'can':'';
  dc.setAttribute('aria-label',S.phase==='hold'&&S.src==='deck'?'Discard the drawn card':'Take from discard pile');
  $('held').innerHTML=S.held?cardHTML(S.held,true,'flash'):'<div class="slot" style="--w:92px"></div>';

  $('holeNum').textContent=S.hole;$('holeLbl').textContent=`HOLE ${S.hole} OF ${cfg.holes}`;
  $('arc').setAttribute('stroke-dashoffset',264-264*S.hole/cfg.holes);

  let h='';
  if(S.phase==='flip2')h=`Flip <em>${S.flips}</em> of your cards to start`;
  else if(S.phase==='over')h='Revealing all cards…';
  else if(!mine)h=`<em>${cur.name}</em> is thinking…`;
  else if(S.phase==='draw')h='Draw from the <em>deck</em> or take the <em>discard</em>';
  else if(S.phase==='hold'&&S.src==='deck')h='Tap a grid card to <em>swap</em>, or tap the discard pile to <em>toss it</em>';
  else if(S.phase==='hold')h='Tap a grid card to <em>swap</em> (tap discard to put it back)';
  else if(S.phase==='flip')h='Now <em>flip</em> one of your face-down cards';
  if(S.closer!==null&&S.phase!=='over')h+=`<span class="last">${P[S.closer].name==='You'?'You':P[S.closer].name} went out. Last turn!</span>`;
  $('hint').innerHTML=h;

  const r=score(me.grid,0);
  $('mgrid').innerHTML=me.grid.map((x,i)=>`<button class="cell ${canCell(i)?'can':''}" data-i="${i}" aria-label="Card ${i+1}${x.up?': '+RN[x.c.r]+' of '+SUITS[x.c.s].n:', face down'}">${cardHTML(x.c,x.up,(x.up&&r.z.has(i)?'z':'')+(x.up&&r.kk.has(i)?' kk':'')+(S.flash&&S.flash.p===0&&S.flash.i===i?' flash':''))}</button>`).join('');
  $('myShow').textContent=fmt(r.t);
  $('myTotal').textContent='total '+fmt(me.holes.reduce((a,b)=>a+b,0));
  $('meInfo').textContent=`${downs(me).length} FACE DOWN`;
  S.flash=null;

  const tot=P.map(p=>p.holes.reduce((a,b)=>a+b,0));
  $('scorePane').innerHTML=`<table><thead><tr><th>Hole</th>${P.map(p=>`<th>${p.name.replace('Bot ','')}</th>`).join('')}</tr></thead><tbody>${
    Array.from({length:cfg.holes},(_,k)=>`<tr class="${k+1===S.hole?'cur':''}"><td>${k+1}</td>${P.map(p=>`<td>${p.holes[k]!==undefined?fmt(p.holes[k]):''}</td>`).join('')}</tr>`).join('')
  }</tbody><tfoot><tr><td>Total</td>${tot.map(t=>`<td>${fmt(t)}</td>`).join('')}</tr></tfoot></table>`;
  $('logPane').innerHTML=S.log.map(l=>`<p>${l.w?`<b>${l.w}</b> `:''}${l.t}</p>`).join('');
}
