// Hub: home page pieces (account chip, player card, game cards, scoreboard, badges, patch notes, trooper picker).
/* ---------- renderers (each only if its spot exists on the page) ---------- */
function renderAcct(){const a=$('acct');if(!a)return;
  a.innerHTML=ME?`${ME.wallet?`<a class="cbal" href="#player-${ME.id}" title="Your chips">${chipAmt(ME.wallet.chips)}</a>`:''}<a class="chip" href="#player-${ME.id}">${avatar(ME)}<span>${esc(ME.name)}</span><span class="lv">${lvl(ME.xp).l}</span></a><a class="cbal signout" href="#" data-logout title="Sign out" style="color:inherit">Sign out</a>`:gbtn('Sign in')}
function renderCard(){const box=$('myCard');if(!box)return;
  const hero=heroOf(ME);
  const tile=tileHTML(hero,'<button data-hero type="button">Edit</button>');
  if(!ME){box.innerHTML=`${tile}<div class="who"><span>Guest</span><span class="mono">${esc(HERO_NAME(hero))}</span></div><div class="mono">Guests play everything. Sign in to rank up.</div>${gbtn('Continue with Google')}`;return}
  const L=lvl(ME.xp);
  box.innerHTML=`${tile}<div class="who"><span>${esc(ME.name)}</span><span class="lv">${L.l}</span></div><div class="mono">${L.rank} · ${L.pct} / 100 XP</div><div class="xp"><i style="width:${L.pct}%"></i></div>${ME.wallet?`<div class="mono">${chipAmt(ME.wallet.chips)} chips · ${fmt(ME.wallet.earned)} earned all-time</div>`:''}
   <div class="mono" style="display:flex;gap:12px;flex-wrap:wrap"><a href="#player-${ME.id}">Stats</a><a href="#hero">Edit trooper</a><a href="#friends">Friends</a><a href="#" data-logout>Sign out</a></div>`}
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-logout]')){e.preventDefault();await j('/api/logout',{method:'POST'}).catch(()=>{});ME=null;myAch=[];renderAll();loadNotes();setFriendBadge(0);if($('fBody'))$('fBody').dataset.ready='';if(/^#player/.test(location.hash))location.hash='';else route()}
  if(e.target.closest('[data-rename]')){e.preventDefault();$('nameIn').value=ME.name;$('dlg').showModal()}
  if(e.target.closest('[data-hero]')){e.preventDefault();location.hash='hero'}
});
if($('dlg'))$('dlg').addEventListener('close',async()=>{if($('dlg').returnValue!=='ok')return;const n=$('nameIn').value.trim();if(!n)return;try{await j('/api/me',{method:'POST',body:{name:n}});await loadMe();loadBoard();toast('Name saved')}catch(e){toast(esc(e.message))}});

/* trooper picker */
function openHeroes(){const d=$('heroDlg');if(!d)return;const cur=heroOf(ME);
  $('pick').innerHTML=HEROES.map(h=>`<button type="button" data-pick="${h.id}" aria-pressed="${h.id===cur}"><div class="tile">${heroSVG(h.id)}</div><b>${h.name}</b><span>${h.role}</span></button>`).join('');
  d.showModal()}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pick]');if(!b)return;const id=b.dataset.pick;
  document.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  if(ME){try{await j('/api/me',{method:'POST',body:{hero:id}});ME.hero=id}catch(err){toast(esc(err.message));return}}
  else{try{localStorage.setItem('club_hero',id)}catch(_){}}
  renderAll();loadBoard();toast(`Trooper set: <b>${esc(HERO_NAME(id))}</b>`);$('heroDlg').close()});

function record(g){
  if(g.casino)return ME&&ME.wallet?`You have ${chipAmt(ME.wallet.chips)} to play with`:'Sign in to play for chips';
  if(!ME)return 'Sign in to track your record';
  if(g.id==='frostbound')return ME.frost?`Best: <b>${plural(ME.frost.days,'day')}</b> · ${ME.frost.deepest} m deep`:'Not played yet';
  const s=ME.games[g.id];return s?`Record: <b>${plural(s.wins,'win')}</b> in ${plural(s.played,'game')}`:'Not played yet'}
function renderGames(){const el=$('gameList');if(!el)return;
  el.innerHTML=GAMES.map(g=>`<article class="box game"><a class="shot" href="#${g.id}" aria-label="Play ${g.name}"><img src="${g.img}" alt="${g.name} gameplay" loading="lazy"><span class="live">LIVE</span></a><div style="height:3px;background:${g.color}"></div><div class="bd"><h3>${g.name}</h3><div class="tag">${g.tag}</div><p>${g.text}</p><div class="tags">${g.meta.map(m=>`<span>#${m}</span>`).join('')}</div><a class="btn pri" href="#${g.id}">▶ Play ${g.name}</a><div class="rec">${record(g)}</div></div></article>`).join('')}

function renderActivity(){const el=$('activity');if(!el||!BOARD)return;
  const days=[];const now=new Date();for(let i=6;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);days.push({d,n:0})}
  for(const t of BOARD.week||[]){const x=new Date(t);const k=days.findIndex(o=>o.d.getFullYear()===x.getFullYear()&&o.d.getMonth()===x.getMonth()&&o.d.getDate()===x.getDate());if(k>=0)days[k].n++}
  const max=Math.max(1,...days.map(o=>o.n)),wk=days.reduce((a,o)=>a+o.n,0);
  el.innerHTML=`<div class="big"><b>${BOARD.games}</b><span>games<br>on the record</span></div>
   <div class="bars">${days.map((o,i)=>`<div title="${o.n} on ${o.d.toLocaleDateString(undefined,{weekday:'long'})}"><i class="${i===6?'today':''}" style="height:${Math.round(o.n/max*70)}px"></i><span>${o.d.toLocaleDateString(undefined,{weekday:'narrow'})}</span></div>`).join('')}</div>
   <div class="mono" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">${plural(BOARD.players,'player')} · ${wk} this week · Golf and Battleships</div>`}
function rows(list,n){return list.slice(0,n).map((x,i)=>{const L=lvl(x.xp);
  return `<a class="row${i===0?' p1':''}${ME&&x.id===ME.id?' mine':''}" href="#player-${x.id}"><span class="n">${String(i+1).padStart(2,'0')}</span>${avatar(x)}<span class="nm">${esc(x.name)}<small>LVL ${L.l} ${L.rank.toUpperCase()} · ${plural(x.wins,'win')}</small></span><span class="w">${x.xp}<small>XP</small></span></a>`}).join('')}
function renderBoard(){
  if($('top3'))$('top3').innerHTML=!BOARD?'<div class="empty">Loading…</div>':BOARD.top.length?rows(BOARD.top,3):'<div class="empty">Nobody yet. Finish a game to take first.</div>';
  const lb=$('lb'),fd=$('feed');if(!lb)return;
  if(!BOARD){lb.innerHTML='<div class="empty">Loading the board…</div>';return}
  lb.innerHTML=BOARD.top.length?rows(BOARD.top,10):'<div class="empty">Nobody is on the board yet. Sign in and finish a game to take first place.</div>';
  if(fd){const N=Object.fromEntries(GAMES.map(g=>[g.id,g.name]));
    fd.innerHTML=BOARD.feed.length?BOARD.feed.slice(0,8).map(f=>`<div><span><a href="#player-${f.id}"><b>${esc(f.name)}</b></a> ${f.win?'<span class="won">won</span>':'played'} ${esc(N[f.game]||f.game)}</span><time>${ago(f.at)}</time></div>`).join(''):'<div class="empty">No games yet.</div>'}
  renderActivity()}
function renderNotes(){const el=$('notes');if(!el)return;const n=+el.dataset.n||4;
  el.innerHTML=NOTES.length?NOTES.slice(0,n).map(x=>`<div class="note"><div class="t"><span>${esc(x.date)}</span>${(x.tags||[]).map(t=>`<em>${esc(t)}</em>`).join('')}</div><b>${esc(x.title)}</b><ul>${x.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`).join(''):'<div class="empty">No notes yet.</div>'}
function achGrid(got){const m=Object.fromEntries((got||[]).map(a=>[a.ach,a.at]));
  return CFG.ach.map(([id,n,d],i)=>`<div class="ach${m[id]?'':' off'}">${badge(i)}<div><b>${esc(n)}</b><span>${esc(d)}</span>${m[id]?`<time>UNLOCKED ${day(m[id]).toUpperCase()}</time>`:''}</div></div>`).join('')}
function renderAch(){const el=$('achList');if(!el)return;el.innerHTML=achGrid(myAch);
  if($('achNote'))$('achNote').textContent=ME?`${myAch.length} / ${CFG.ach.length} unlocked`:`${CFG.ach.length} to unlock · sign in to start`}
document.addEventListener('click',e=>{if(e.target.id==='moreNotes'){const n=$('notes');const all=n.dataset.n==='99';n.dataset.n=all?'2':'99';e.target.textContent=all?'All patch notes →':'Show fewer ↑';renderNotes()}});
function renderAll(){renderAcct();renderCard();renderGames();renderBoard();renderAch();renderNotes();renderWeek();renderEarn()}
