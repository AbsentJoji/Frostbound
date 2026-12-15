// Hub: trooper creator page (#hero). Starts the hub at the end (boot). Loads last.
/* ---------- trooper creator ---------- */
let DRAFT=null;
function showCreator(){
  const P=$('hBody');const base=parseHero(heroOf(ME));
  DRAFT={x:base.x,c:base.c,a:base.a??null,v:base.v??null,g:base.g??null,b:base.b??0,name:ME?ME.name:''};
  const sw=(key,list,field)=>`<div class="swatches" data-key="${key}">${list.map((x,i)=>`<button type="button" data-sw="${key}" data-i="${i}" title="${x.n}" aria-label="${x.n}" style="background:${field(x)}"></button>`).join('')}</div>`;
  P.innerHTML=`<a class="back" href="#">← BACK TO THE CLUBHOUSE</a>
  <div class="creator">
   <aside class="box preview"><div class="hd"><h3>Your trooper</h3><span class="mono" id="cLv"></span></div><div class="bd">
     <div id="cTile"></div><h2 id="cName" style="text-align:center;margin-top:14px;font-size:30px"></h2><div class="mono" id="cRank" style="text-align:center"></div>
     <div class="xp" style="margin:12px 0 4px"><i id="cXp"></i></div><div class="mono" id="cXpTxt" style="text-align:center"></div>
     <div class="stats4" id="cStats" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:14px"></div>
     ${ME?`<a class="btn" style="width:100%;margin-top:14px" href="#player-${ME.id}">See my full stats →</a>`:''}
   </div></aside>
   <section class="box"><div class="hd"><h3>Trooper creator</h3><span class="mono">pixels only</span></div><div class="bd cform">
     <label class="mono" for="cNameIn">USERNAME</label>
     ${ME?`<input id="cNameIn" maxlength="24" value="${esc(ME.name)}" autocomplete="nickname"><p class="mono hint">Usernames are one per player. Friends add you by this name.</p>`:`<p class="mono hint" style="margin-top:6px">Sign in to claim a username and save your trooper to your account. Guests can still design one on this device.</p>${gbtn('Continue with Google')}`}
     <div><button class="btn" type="button" id="roll">🎲 Roll a random trooper</button></div>
     <div class="mono">CLASS</div>
     <div class="classes">${HEROES.map(h=>`<button type="button" data-cls="${h.id}"><span class="tile" style="${heroBg({c:h.id,b:DRAFT.b})}">${heroSVG(h.id)}</span><b>${h.name}</b></button>`).join('')}</div>
     <div class="mono">ARMOR</div>${sw('a',ARMOR,x=>x.H)}
     <div class="mono">VISOR</div>${sw('v',VISOR,x=>x.v)}
     <div class="mono">ACCENT</div>${sw('g',ACCENT,x=>x.g)}
     <div class="mono">BACKGROUND</div>${sw('b',BG,x=>x.bg)}
     <div class="savebar"><button class="btn pri" type="button" id="cSave">Save trooper</button><span class="mono" id="cMsg"></span></div>
   </div></section>
  </div>`;
  paintCreator();
}
function draftHero(){const o={c:DRAFT.c};for(const k of ['a','v','g','b'])if(DRAFT[k]!=null)o[k]=DRAFT[k];if(DRAFT.x)o.x=DRAFT.x;return o}
function paintCreator(){
  const h=draftHero(),xp=ME?ME.xp:0,L=lvl(xp);
  $('cTile').innerHTML=tileHTML(h);
  $('cName').textContent=ME?($('cNameIn')?.value||ME.name):'Guest';
  $('cRank').textContent=`LEVEL ${L.l} ${L.rank.toUpperCase()} · ${heroClass(h).name.toUpperCase()}`;
  $('cLv').textContent='LV '+L.l;$('cXp').style.width=L.pct+'%';$('cXpTxt').textContent=`${L.pct} / 100 XP to level ${L.l+1}`;
  let p=0,w=0;if(ME)for(const k in ME.games){p+=ME.games[k].played;w+=ME.games[k].wins}
  $('cStats').innerHTML=`<div><b>${w}</b><span>wins</span></div><div><b>${p}</b><span>played</span></div><div><b>${p?Math.round(100*w/p):0}%</b><span>win rate</span></div>`;
  document.querySelectorAll('[data-cls]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cls===DRAFT.c));
  document.querySelectorAll('[data-sw]').forEach(b=>{const k=b.dataset.sw;b.setAttribute('aria-pressed',DRAFT[k]===+b.dataset.i)});
  document.querySelectorAll('.classes .tile').forEach(t=>t.setAttribute('style',heroBg({b:DRAFT.b})));
}
document.addEventListener('click',async e=>{
  if(!$('hBody')||$('heroPage').classList.contains('hide'))return;
  const c=e.target.closest('[data-cls]'),s=e.target.closest('[data-sw]');
  if(c){DRAFT.c=c.dataset.cls;DRAFT.a=DRAFT.v=DRAFT.g=null;paintCreator();return}
  if(s){DRAFT[s.dataset.sw]=+s.dataset.i;paintCreator();return}
  if(e.target.closest('#roll')){const r=n=>Math.floor(Math.random()*n);DRAFT.c=HEROES[r(HEROES.length)].id;DRAFT.a=r(ARMOR.length);DRAFT.v=r(VISOR.length);DRAFT.g=r(ACCENT.length);DRAFT.b=r(BG.length);paintCreator();return}
  if(e.target.closest('#cSave')){
    const msg=$('cMsg'),h=draftHero();
    if(!ME){try{localStorage.setItem('club_hero',JSON.stringify(h))}catch(_){}msg.textContent='Saved on this device. Sign in to keep it.';renderAll();return}
    try{const body={hero:h};const n=$('cNameIn').value.trim();if(n&&n!==ME.name)body.name=n;
      await j('/api/me',{method:'POST',body});await loadMe();loadBoard();msg.textContent='Saved.';toast('Trooper saved');paintCreator()}
    catch(err){msg.textContent=err.message}
  }
});
document.addEventListener('input',e=>{if(e.target.id==='cNameIn')$('cName').textContent=e.target.value||ME.name});

boot();
