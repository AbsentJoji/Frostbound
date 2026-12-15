{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RANKS=['Rookie','Regular','Shark','Ace','Legend'];
const lvl=xp=>{const l=Math.floor(xp/100)+1;return {l,rank:RANKS[Math.min(4,Math.floor((l-1)/3))],pct:xp%100}};
const ago=t=>{const s=(Date.now()-new Date(t))/1000;if(s<60)return 'just now';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';const d=Math.round(s/86400);return d+(d==1?' day ago':' days ago')};
const day=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const initial=n=>(String(n||'?').trim().charAt(0)||'?').toUpperCase();
const plural=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
const guestHero=()=>{try{return localStorage.getItem('club_hero')||'trooper'}catch(_){return 'trooper'}};
const heroOf=p=>(p&&p.hero)||(!p||p===ME?guestHero():'trooper');
const avatar=p=>{const h=heroOf(p);return `<span class="av" style="${heroBg(h)}">${heroSVG(h)}</span>`};
const HERO_NAME=h=>heroClass(h).name;
const tileHTML=(h,extra='')=>`<div class="tile" style="${heroBg(h)}">${heroSVG(h,true)}${extra}</div>`;
async function j(url,opt={}){const r=await fetch(url,{credentials:'same-origin',...opt,headers:{'Content-Type':'application/json'},body:opt.body?JSON.stringify(opt.body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(d.error||'Request failed'),{status:r.status});return d}
const G_LOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

const GAMES=[
 {id:'golf',name:'Golf',tag:'The 9-card game. Lowest score wins.',color:'var(--golf)',img:'/img/golf-play.webp',title:'/img/golf-title.webp',
  text:'Flip, draw and swap across nine holes against computer players. Match a column to wipe it out.',meta:['vs bots','10–20 min','cards']},
 {id:'broadside',name:'Broadside',tag:'Naval combat on a 10 by 10 sea.',color:'var(--bs)',img:'/img/broadside-play.webp',title:'/img/broadside-title.webp',
  text:'Hide five warships, then trade timed shots with a computer admiral on Easy, Normal or Hard.',meta:['vs bots','10–15 min','strategy']},
 {id:'frostbound',url:'https://frostbound-tdph.onrender.com/',name:'Frostbound',tag:'Mine, craft and survive the ice.',color:'var(--fb)',img:'/img/frostbound-play.webp',title:'/img/frostbound-title.webp',
  text:'Chop pines, craft better tools, dig for diamonds and survive frozen nights. Co-op with friends.',meta:['survival','open-ended','co-op']},
];
window.CLUB_GAMES=GAMES;

let CFG={clientId:'',ach:[]},ME=null,BOARD=null,NOTES=[],myAch=[];

const badge=i=>{const hue=['#1f5fa0','#2f8a63','#2f6fa8','#7a6a3a','#5b4a8a','#3d5f8f'][i%6];
 return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l18 8v13c0 12-8 20-18 23C14 43 6 35 6 23V10z" fill="${hue}" stroke="#1b0d08" stroke-width="1.5"/><path d="M24 7l13 6v10c0 9-6 15-13 18" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><path d="M24 13l3.4 7 7.6 1-5.5 5.2 1.4 7.6L24 30.2l-6.9 3.6 1.4-7.6L13 21l7.6-1z" fill="#bfe9ff" stroke="#0b2a44" stroke-width="1"/></svg>`};

/* ---------- google ---------- */
let tokenClient=null,gLoad=null;
function loadGoogle(){if(gLoad)return gLoad;gLoad=new Promise(ok=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{try{tokenClient=google.accounts.oauth2.initTokenClient({client_id:CFG.clientId,scope:'openid profile',callback:onToken,error_callback:()=>busy(false)})}catch(_){}ok()};s.onerror=()=>ok();document.head.append(s)});return gLoad}
const gbtn=(label,cls='')=>CFG.clientId?`<button class="gbtn ${cls}" data-g>${'<span class="g">'+G_LOGO+'</span>'}${label}</button>`:`<span class="label">Google sign-in is almost ready</span>`;
function busy(b){document.querySelectorAll('[data-g]').forEach(x=>x.disabled=b)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-g]');if(!b)return;await loadGoogle();if(!tokenClient){toast('Google sign-in could not load. Try again.');return}busy(true);tokenClient.requestAccessToken({prompt:''})});
async function onToken(r){
  if(!r||!r.access_token){busy(false);return}
  try{await j('/api/auth/google',{method:'POST',body:{access_token:r.access_token}});await loadMe();toast(`Welcome, <b>${esc(ME.name)}</b>!`);loadBoard();
    if(ME&&!ME.xp&&!Object.keys(ME.games).length){location.hash='hero';toast('Pick your username and trooper')}}
  catch(e){toast(esc(e.message))}finally{busy(false)}
}

/* ---------- renderers (each only if its spot exists on the page) ---------- */
function renderAcct(){const a=$('acct');if(!a)return;
  a.innerHTML=ME?`<a class="chip" href="#player-${ME.id}">${avatar(ME)}<span>${esc(ME.name)}</span><span class="lv">${lvl(ME.xp).l}</span></a>`:gbtn('Sign in')}
function renderCard(){const box=$('myCard');if(!box)return;
  const hero=heroOf(ME);
  const tile=tileHTML(hero,'<button data-hero type="button">Edit</button>');
  if(!ME){box.innerHTML=`${tile}<div class="who"><span>Guest</span><span class="mono">${esc(HERO_NAME(hero))}</span></div><div class="mono">Guests play everything. Sign in to rank up.</div>${gbtn('Continue with Google')}`;return}
  const L=lvl(ME.xp);
  box.innerHTML=`${tile}<div class="who"><span>${esc(ME.name)}</span><span class="lv">${L.l}</span></div><div class="mono">${L.rank} · ${L.pct} / 100 XP</div><div class="xp"><i style="width:${L.pct}%"></i></div>
   <div class="mono" style="display:flex;gap:12px;flex-wrap:wrap"><a href="#player-${ME.id}">Stats</a><a href="#hero">Edit trooper</a><a href="#friends">Friends</a><a href="#" data-logout>Sign out</a></div>`}
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-logout]')){e.preventDefault();await j('/api/logout',{method:'POST'}).catch(()=>{});ME=null;myAch=[];renderAll();loadNotes();setFriendBadge(0);if($('fBody'))$('fBody').dataset.ready='';route()}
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
   <div class="mono" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">${plural(BOARD.players,'player')} · ${wk} this week · Golf and Broadside</div>`}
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
function renderAll(){renderAcct();renderCard();renderGames();renderBoard();renderAch();renderNotes()}

/* ---------- player page ---------- */
async function showPlayer(id){const P=$('pBody');
  P.innerHTML='<a class="back" href="#">← BACK TO THE CLUBHOUSE</a><p class="mono">Loading player…</p>';
  let d;try{d=await j('/api/player/'+id)}catch(e){P.innerHTML=`<a class="back" href="#">← BACK TO THE CLUBHOUSE</a><p>${esc(e.message)}</p>`;return}
  const L=lvl(d.xp),G=d.games,gl=G.golf||{},bs=G.broadside||{},fr=d.frost;
  let p=0,w=0;for(const k in G){p+=G[k].played;w+=G[k].wins}
  const rate=s=>s.played?Math.round(100*s.wins/s.played):0;
  const kv=a=>`<div class="kv">${a.map(([k,v])=>`<div><b>${esc(v)}</b><span>${k}</span></div>`).join('')}</div>`;
  const N=Object.fromEntries(GAMES.map(g=>[g.id,g.name]));
  const pg=(name,color,right,body)=>`<div class="box"><div style="height:3px;background:${color};border-radius:18px 18px 0 0"></div><div class="hd"><h3>${name}</h3><span class="mono">${right}</span></div><div class="bd">${body}</div></div>`;
  P.innerHTML=`<a class="back" href="#">← BACK TO THE CLUBHOUSE</a>
   <div class="box phead">${tileHTML(d.player.hero||'trooper')}<div><div class="mono">${esc(HERO_NAME(d.player.hero||'trooper')).toUpperCase()} · MEMBER SINCE ${day(d.player.created).toUpperCase()}</div><h2 style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${esc(d.player.name)}${friendBtn(d)}</h2><div class="mono" style="margin:6px 0">LVL ${L.l} ${L.rank.toUpperCase()} · ${L.pct} / 100 XP</div><div class="xp" style="max-width:320px"><i style="width:${L.pct}%"></i></div></div>
   <div class="stats4"><div><b>${d.xp}</b><span>XP</span></div><div><b>${p}</b><span>games</span></div><div><b>${p?Math.round(100*w/p):0}%</b><span>win rate</span></div><div><b>${d.friends}</b><span>friends</span></div></div></div>
   <div class="pgames">
    ${pg('Golf','var(--golf)',rate(gl)+'% wins',kv([['Played',gl.played||0],['Wins',gl.wins||0],['Best total',gl.best??'–'],['Avg total',gl.avg??'–']])+`<div class="bar"><i style="width:${rate(gl)}%"></i></div>`)}
    ${pg('Broadside','var(--bs)',rate(bs)+'% wins',kv([['Played',bs.played||0],['Wins',bs.wins||0],['Best accuracy',bs.best_acc!=null?bs.best_acc+'%':'–'],['Hard wins',bs.hard_wins||0]])+`<div class="bar"><i style="width:${rate(bs)}%"></i></div>`)}
    ${pg('Frostbound','var(--fb)',fr?'~'+fr.play_min+' min':'not played',kv([['Most days',fr?fr.days:0],['Deepest',(fr?fr.deepest:0)+' m'],['Creatures',fr?fr.kills:0],['In-game badges',fr?fr.achievements:0]]))}
   </div>
   <div class="sec"><div class="sechd"><h2>Achievements</h2><span class="mono">${d.ach.length} / ${CFG.ach.length} unlocked</span></div><div class="achs">${achGrid(d.ach)}</div></div>
   <div class="sec box"><div class="hd"><h3>Recent games</h3></div><div class="hist" style="padding:8px 0">${d.recent.length?d.recent.map(r=>`<div><span>${r.win?'<span class="won">Won</span>':'Played'} ${esc(N[r.game]||r.game)}${r.game==='golf'&&r.score!=null?` · total ${r.score}`:''}${r.game==='broadside'&&r.acc!=null?` · ${r.acc}% accuracy${r.diff?' · '+esc(r.diff):''}`:''}</span><time>${ago(r.at)}</time></div>`).join(''):'<div><span class="mono">No Golf or Broadside games yet.</span></div>'}</div></div>`}

/* ---------- routing ---------- */
let cur=null,curMatch=null;
/* Frostbound bridge: the game says ready, then takes host/join commands */
const FB={ready:false,wait:null,pending:null};
function frostCmd(msg){return new Promise(ok=>{
  const g=GAMES.find(x=>x.id==='frostbound'),send=()=>{FB.wait=ok;try{$('frame').contentWindow.postMessage({clubhouse:1,...msg},new URL(g.url).origin)}catch(_){ok({coop:'error'})}};
  if(cur!=='frostbound'){ok({coop:'error',msg:'Open Frostbound first.'});return}
  if(FB.ready)send();else FB.pending=send;
  setTimeout(()=>{if(FB.wait===ok){FB.wait=null;ok({coop:'error',msg:'Frostbound did not answer. Try again in a moment.'})}},45000)})}
async function openFrostJoin(id){
  if(!ME){toast('Sign in to join friends');location.hash='';return}
  let c;try{c=await j('/api/coop/'+id)}catch(e){toast(esc(e.message));location.hash='frostbound';return}
  history.replaceState(null,'','#frostbound');route();
  const r=await frostCmd({cmd:'join',code:c.code,name:c.from.name});
  if(r.coop==='joined')toast(`Joined <b>${esc(c.from.name)}</b>'s world`);else if(r.msg)toast(esc(r.msg));
  loadInvites(true)}
async function openMatch(id){
  if(curMatch===id&&$('play').classList.contains('on'))return;
  if(!ME){toast('Sign in to join live matches');location.hash='';return}
  let v;try{v=await j('/api/match/'+id)}catch(e){toast(esc(e.message));location.hash='';return}
  cur=v.game;curMatch=id;
  $('frame').src=`/${v.game}.html?match=${id}`;
  $('playName').textContent=`${GN(v.game)} · live vs ${v.opp.name}`;
  $('playTip').textContent='Live match · win to bank XP';
  $('play').classList.add('on');document.body.style.overflow='hidden';
  $('fside').classList.add('hide');$('fsBtn').setAttribute('aria-expanded',false);
}
function route(){
  const h=location.hash.slice(1),pm=/^player-(\d+)$/.exec(h),mm=/^match-(\d+)$/.exec(h);
  if(mm){openMatch(+mm[1]);return}
  const fj=/^fjoin-(\d+)$/.exec(h);if(fj){openFrostJoin(+fj[1]);return}
  const g=GAMES.find(g=>g.id===h);
  if(g){if(cur!==g.id||curMatch){cur=g.id;curMatch=null;FB.ready=false;$('frame').src=g.url||('/'+g.id+'.html');$('playName').textContent=g.name}
    $('playTip').textContent=ME?'Finish a game to bank XP':'Guest game: sign in to earn XP';
    $('play').classList.add('on');document.body.style.overflow='hidden';loadSide();return}
  $('play').classList.remove('on');document.body.style.overflow='';
  if(cur){cur=null;curMatch=null;FB.ready=false;$('frame').src='about:blank';loadMe();loadBoard()}
  const view=pm?'player':h==='hero'?'heroPage':/^friends/.test(h)?'friendsPage':'home';
  for(const v of ['home','player','heroPage','friendsPage'])$(v).classList.toggle('hide',v!==view);
  if(view!=='home')scrollTo(0,0);
  if(pm)showPlayer(+pm[1]);
  if(view==='heroPage')showCreator();
  if(view==='friendsPage')showFriends(h==='friends-requests'?'incoming':h==='friends-sent'?'outgoing':h==='friends-challenges'?'challenges':'friends');
}
$('back').onclick=()=>{location.hash='games'};
addEventListener('hashchange',route);

function toast(html){const t=document.createElement('div');t.className='toast';t.innerHTML=html;$('toasts').append(t);setTimeout(()=>t.remove(),4800)}

/* ---------- results from games ---------- */
let lastRes=0;
addEventListener('message',async e=>{
  if(e.source!==$('frame').contentWindow)return;{const g=GAMES.find(x=>x.id===cur),ok=g&&g.url?new URL(g.url).origin:location.origin;if(e.origin!==ok)return}
  const m=e.data;if(!m||m.clubhouse!==1)return;
  if(m.openMatch){location.hash='match-'+(+m.openMatch);return}
  if(m.game==='frostbound'&&m.ready){FB.ready=true;if(FB.pending){const f=FB.pending;FB.pending=null;f()}return}
  if(m.game==='frostbound'&&m.coop){const w=FB.wait;FB.wait=null;if(w)w(m);return}
  if(m.game==='frostbound'&&m.progress){if(!ME)return;try{after(await j('/api/frost',{method:'POST',body:{progress:m.progress}}),0)}catch(_){}return}
  if(!['golf','broadside'].includes(m.game))return;
  if(Date.now()-lastRes<3000)return;lastRes=Date.now();
  const gain=10+(m.win?25:0);
  if(!ME){toast(m.win?'Nice win! <b>Sign in</b> to put it on the board.':'Game over. <b>Sign in</b> to track your games.');return}
  try{after(await j('/api/result',{method:'POST',body:{game:m.game,win:!!m.win,score:m.score,acc:m.acc,diff:m.diff}}),gain)}
  catch(err){toast(esc(err.message||'Could not save that result.'))}
});
function after(r,gain){const before=ME?lvl(ME.xp).l:1;
  if(gain)toast(`<b>+${gain} XP</b> ${gain>10?'for the win':'for finishing'}`);
  if(ME&&r.stats){Object.assign(ME,r.stats);if(lvl(ME.xp).l>before)toast(`<b>Level up!</b> You are now level ${lvl(ME.xp).l}`)}
  for(const a of r.fresh||[])toast(`Achievement unlocked: <b>${esc(a.name)}</b>`);
  for(const c of r.beaten||[])toast(`Challenge beaten! You topped <b>${esc(c.from)}</b>'s ${c.game==='broadside'?c.target+'%':c.target}`);
  if(r.beaten&&r.beaten.length&&!$('fside').classList.contains('hide'))loadSide();
  if(r.fresh&&r.fresh.length)loadAch();renderCard();renderGames()}

/* ---------- data ---------- */
async function loadMe(){try{ME=(await j('/api/me')).me}catch(_){ME=null}await loadAch();renderAll();loadNotes();loadFriendCounts();loadInvites()}
async function loadAch(){if(!ME){myAch=[];return}try{myAch=(await j('/api/player/'+ME.id)).ach}catch(_){myAch=[]}renderAch()}
async function loadBoard(){try{BOARD=await j('/api/board')}catch(_){BOARD={top:[],feed:[],games:0,players:0}}renderBoard()}
async function boot(){renderAll();route();
  const [c,n]=await Promise.all([j('/api/config').catch(()=>null),fetch('/notes.json').then(r=>r.json()).catch(()=>[])]);
  if(c)CFG=c;NOTES=n;renderAll();
  await Promise.all([loadMe(),loadBoard()]);route();
  if(CFG.clientId)loadGoogle();
}
/* ---------- friend button on profiles ---------- */
function friendBtn(d){
  if(d.me)return `<a class="btn sm" href="#hero">Edit trooper</a>`;
  if(!ME)return '';
  const st=d.friend,id=d.player.id;
  if(st==='friends')return `<span class="pillf on">✓ Friends</span>`;
  if(st==='sent')return `<span class="pillf">Request sent</span>`;
  if(st==='incoming')return `<button class="btn sm pri" data-accept="${id}" type="button">Accept friend request</button>`;
  return `<button class="btn sm pri" data-addid="${id}" type="button">＋ Add friend</button>`;
}
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-addid]'),ac=e.target.closest('[data-accept]'),rm=e.target.closest('[data-remove]');
  try{
    if(a){a.disabled=true;const r=await j('/api/friends',{method:'POST',body:{id:+a.dataset.addid}});toast(r.status==='friends'?`You and <b>${esc(r.name)}</b> are now friends`:`Request sent to <b>${esc(r.name)}</b>`)}
    else if(ac){ac.disabled=true;await j(`/api/friends/${ac.dataset.accept}/accept`,{method:'POST'});toast('Friend added')}
    else if(rm){rm.disabled=true;await j(`/api/friends/${rm.dataset.remove}`,{method:'DELETE'});toast(rm.dataset.msg||'Removed')}
    else return;
  }catch(err){toast(esc(err.message))}
  loadNotes();loadFriendCounts();
  const h=location.hash.slice(1),pm=/^player-(\d+)$/.exec(h);
  if(pm)showPlayer(+pm[1]);else if(/^friends/.test(h))showFriends(FTAB);
});

/* ---------- friends page ---------- */
let FTAB='friends',FDATA=null;
async function loadFriendCounts(){
  if(!ME){setFriendBadge(0);return}
  try{FDATA=await j('/api/friends');setFriendBadge(FDATA.incoming.length)}catch(_){}
}
function setFriendBadge(n){const b=$('frBadge');if(b){b.textContent=n;b.classList.toggle('hide',!n)}}
async function showFriends(tab){
  FTAB=tab;const P=$('fBody');
  if(!ME){P.innerHTML=`<div class="box bd" style="text-align:center;padding:40px 20px"><h3 style="font-size:24px;margin-bottom:8px">Sign in to add friends</h3><p class="mono" style="margin:0 0 16px">Friends see each other's troopers, levels and records.</p>${gbtn('Continue with Google')}</div>`;return}
  if(!P.dataset.ready){P.dataset.ready=1;P.innerHTML=`
   <div class="sechd" style="margin-top:20px"><h2>Friends</h2><span class="mono">Your username: <b style="color:var(--ink)" id="myUser"></b></span></div>
   <div class="box"><div class="hd"><h3>Add a friend</h3><span class="mono">by username</span></div>
    <form class="bd addf" id="addForm" autocomplete="off"><div class="addrow"><input id="addIn" placeholder="Their username" maxlength="24" aria-label="Friend's username"><button class="btn pri" type="submit">Send request</button></div><div id="sugg" class="sugg"></div><p class="mono" id="addMsg" style="margin:8px 0 0"></p></form></div>
   <div class="tabs2" role="tablist" id="ftabs"></div>
   <div class="box" id="flist"></div>`;
   $('addForm').onsubmit=async e=>{e.preventDefault();const n=$('addIn').value.trim();if(!n)return;
     try{const r=await j('/api/friends',{method:'POST',body:{name:n}});$('addMsg').textContent=r.status==='friends'?`You and ${r.name} are now friends.`:`Request sent to ${r.name}.`;$('addIn').value='';$('sugg').innerHTML='';showFriends(r.status==='friends'?'friends':'outgoing')}
     catch(err){$('addMsg').textContent=err.message}};
   let tmr;$('addIn').oninput=()=>{clearTimeout(tmr);const q=$('addIn').value.trim();if(q.length<2){$('sugg').innerHTML='';return}
     tmr=setTimeout(async()=>{try{const r=await j('/api/users?q='+encodeURIComponent(q));$('sugg').innerHTML=r.users.map(u=>`<button type="button" data-fill="${esc(u.name)}">${avatar(u)}<span>${esc(u.name)}</span></button>`).join('')}catch(_){}},200)};
   $('sugg').onclick=e=>{const b=e.target.closest('[data-fill]');if(b){$('addIn').value=b.dataset.fill;$('sugg').innerHTML='';$('addIn').focus()}};
  }
  $('myUser').textContent=ME.name;
  try{FDATA=await j('/api/friends')}catch(err){$('flist').innerHTML=`<div class="empty">${esc(err.message)}</div>`;return}
  setFriendBadge(FDATA.incoming.length);
  let CHS=[];try{CHS=(await j('/api/challenges')).challenges}catch(_){}
  const openCh=CHS.filter(c=>c.status==='open');
  const tabs=[['friends','Friends',FDATA.friends.length],['incoming','Requests',FDATA.incoming.length],['outgoing','Sent',FDATA.outgoing.length],['challenges','Challenges',openCh.length]];
  const HREF={friends:'friends',incoming:'friends-requests',outgoing:'friends-sent',challenges:'friends-challenges'};
  $('ftabs').innerHTML=tabs.map(([k,l,n])=>`<a role="tab" href="#${HREF[k]}" aria-selected="${k===tab}">${l} (${n})</a>`).join('');
  if(tab==='challenges'){$('flist').innerHTML=CHS.length?CHS.map(c=>chalHTML(c,true)).join(''):`<div class="empty" style="padding:20px">No challenges yet. Open a game and press <b>Friends</b> to challenge someone to beat your best.</div>`;return}
  const list=FDATA[tab];
  const empty={friends:'No friends yet. Add someone by their username above.',incoming:'No requests right now.',outgoing:'No pending requests sent.'}[tab];
  $('flist').innerHTML=list.length?list.map(f=>{const L=lvl(f.xp),rate=f.played?Math.round(100*f.wins/f.played):0;
    const act=tab==='friends'?`<a class="btn sm" href="#player-${f.id}">Profile</a><button class="btn sm" type="button" data-remove="${f.id}" data-msg="Friend removed">Remove</button>`
      :tab==='incoming'?`<button class="btn sm pri" type="button" data-accept="${f.id}">Accept</button><button class="btn sm" type="button" data-remove="${f.id}" data-msg="Request declined">Decline</button>`
      :`<button class="btn sm" type="button" data-remove="${f.id}" data-msg="Request cancelled">Cancel</button>`;
    return `<div class="frow"><a href="#player-${f.id}">${avatar(f)}</a><div class="fmain"><a href="#player-${f.id}"><b>${esc(f.name)}</b></a><span class="mono">LVL ${L.l} ${L.rank.toUpperCase()} · ${plural(f.played,'game')} · ${rate}% wins · seen ${ago(f.seen)}</span></div><div class="fact">${act}</div></div>`}).join(''):`<div class="empty" style="padding:20px">${empty}</div>`;
}

/* ---------- friends inside a game ---------- */
const GN=g=>(GAMES.find(x=>x.id===g)||{}).name||g;
const metric=(g,v)=>v==null?'–':g==='broadside'?v+'%':g==='frostbound'?plural(v,'day'):String(v);
const goalOf=(g,t)=>g==='golf'?`Finish Golf under ${t}`:g==='broadside'?`Win Broadside with over ${t}% accuracy`:`Survive more than ${plural(t,'day')} in Frostbound`;
function chalHTML(c,showGame){
  const left=Math.max(0,Math.ceil((new Date(c.expires)-Date.now())/864e5));
  const st=c.status==='open'?`<span class="st open">${left?left+'d left':'last day'}</span>`:`<span class="st ${c.status}">${c.status==='beaten'?'Beaten'+(c.result!=null?' · '+metric(c.game,c.result):''):c.status==='declined'?'Declined':'Expired'}</span>`;
  const head=c.mine?`You challenged <a href="#player-${c.who.id}"><b>${esc(c.who.name)}</b></a>`:`<a href="#player-${c.who.id}"><b>${esc(c.who.name)}</b></a> challenged you`;
  const acts=c.status!=='open'?'':c.mine?`<div class="acts"><button class="btn sm" type="button" data-decline="${c.id}">Cancel</button></div>`
    :`<div class="acts">${showGame?`<a class="btn sm pri" href="#${c.game}">Play ${esc(GN(c.game))}</a>`:''}<button class="btn sm" type="button" data-decline="${c.id}">Decline</button></div>`;
  return `<div class="chal${!c.mine&&c.status==='open'?' in':''}">${head} ${st}<span class="mono">${esc(goalOf(c.game,c.target))}${showGame?'':''}</span>${acts}</div>`}
async function loadSide(){const A=$('fside');if(!A||!cur)return;const game=cur;
  if(!ME){A.innerHTML=`<div class="fs-sec"><h4>Friends</h4><div class="empty">Sign in to see how your friends do in ${esc(GN(game))} and challenge them.</div><div style="padding:0 16px 16px">${gbtn('Continue with Google')}</div></div>`;$('fsDot').classList.add('hide');return}
  let d;try{d=await j('/api/friends/game/'+game);await loadInvites(true)}catch(e){A.innerHTML=`<div class="empty">${esc(e.message)}</div>`;return}
  if(cur!==game)return;
  const inc=[...d.challenges.filter(c=>!c.mine),...INVITES.filter(x=>x.game===game)];
  $('fsDot').textContent=inc.length;$('fsDot').classList.toggle('hide',!inc.length);
  const sub=x=>game==='frostbound'?(x.best!=null?`${x.extra||0} m deep`:'not played yet'):`${plural(x.played,'game')} · ${x.wins} won`;
  const lbl=game==='golf'?'Best total':game==='broadside'?'Best win acc.':'Most days';
  const friends=d.rows.filter(x=>!x.me);
  const meRow=d.rows.find(x=>x.me);
  const sentTo=new Set(d.challenges.filter(c=>c.mine).map(c=>c.who.id));
  A.innerHTML=`<div class="fs-sec"><h4><span>Friends board</span><span>${lbl}</span></h4>
    ${d.rows.map((x,i)=>`<a class="fsrow${x.me?' me':''}" href="#player-${x.id}" target="_top"><span class="n">${String(i+1).padStart(2,'0')}</span>${avatar(x.me?ME:x)}<span><b>${esc(x.me?'You':x.name)}</b><small>${sub(x)}</small></span><span class="sc">${metric(game,x.best)}</span></a>`).join('')}
    ${friends.length?'':`<div class="empty">Add friends to compare scores. <a href="#friends">Friends →</a></div>`}</div>
   ${d.challenges.length?`<div class="fs-sec" style="padding-bottom:8px"><h4><span>Open challenges</span><span>${d.challenges.length}</span></h4>${d.challenges.map(c=>chalHTML(c,false)).join('')}</div>`:''}
   ${friends.length?`<div class="fs-sec"><h4><span>Challenge a friend</span></h4>
     <div class="empty" style="padding:0 16px 8px">${meRow&&meRow.best!=null?`They have ${CH_DAYS_TXT} to beat your ${lbl.toLowerCase()} of <b style="color:var(--ink)">${metric(game,meRow.best)}</b>.`:game==='broadside'?'Win a game first to set a score to beat.':'Finish a game first to set a score to beat.'}</div>
     ${friends.map(x=>`<div class="fsrow"><span></span>${avatar(x)}<span><b>${esc(x.name)}</b><small>best ${metric(game,x.best)}</small></span><button class="btn sm" type="button" data-chal="${x.id}" ${meRow&&meRow.best!=null&&!sentTo.has(x.id)?'':'disabled'}>${sentTo.has(x.id)?'Sent':'Challenge'}</button></div>`).join('')}<div style="height:8px"></div></div>`:''}
   ${LIVE_GAMES.includes(game)&&(friends.length||INVITES.some(x=>x.game===game))?`<div class="fs-sec"><h4><span>${game==='frostbound'?'Play together':'Play live'}</span><span>real time</span></h4>
     ${game==='frostbound'?`<div class="empty" style="padding:0 16px 8px">Invite opens your current world to that friend. Load your world first.</div>`:''}
     ${INVITES.filter(x=>x.game===game).map(x=>`<div class="chal in"><b>${esc(x.from.name)}</b> invited you ${x.coop?'to their world':'to a live match'}<div class="acts"><a class="btn sm pri" href="${invHref(x)}">Join</a><button class="btn sm" type="button" data-mdecline="${x.id}" data-coop-inv="${x.coop?1:''}">Not now</button></div></div>`).join('')}
     ${friends.map(x=>`<div class="fsrow"><span></span>${avatar(x)}<span><b>${esc(x.name)}</b><small>${Date.now()-new Date(x.seen)<5*60e3?'<span style="color:var(--cyan)">online now</span>':'seen '+ago(x.seen)}</small></span><button class="btn sm pri" type="button" ${game==='frostbound'?'data-coop':'data-live'}="${x.id}">Invite</button></div>`).join('')}<div style="height:8px"></div></div>`:''}
   ${d.recent.length?`<div class="fs-sec"><h4><span>Friends' recent games</span></h4><div class="hist">${d.recent.map(r=>`<div><span><b>${esc(r.name)}</b> ${r.win?'<span class="won">won</span>':'played'}${r.score!=null&&game==='golf'?' · '+r.score:''}${r.acc!=null&&game==='broadside'?' · '+r.acc+'%':''}</span><time>${ago(r.at)}</time></div>`).join('')}</div></div>`:''}`}
const CH_DAYS_TXT='7 days';
const LIVE_GAMES=['broadside','golf','frostbound'];
const invHref=x=>x.coop?`#fjoin-${x.id}`:`#match-${x.id}`;
let INVITES=[];const SEEN_INV=new Set();let invFirst=true;
async function loadInvites(quiet){if(!ME){INVITES=[];return}
  try{INVITES=(await j('/api/matches')).invites}catch(_){return}
  for(const x of INVITES)if(!SEEN_INV.has(x.id)){SEEN_INV.add(x.id);if((!invFirst||Date.now()-x.at<5*60e3)&&curMatch!==x.id)toast(x.coop?`<b>${esc(x.from.name)}</b> invited you to their Frostbound world. <a href="${invHref(x)}">Join →</a>`:`<b>${esc(x.from.name)}</b> invited you to live ${esc(GN(x.game))}. <a href="${invHref(x)}">Join →</a>`)}
  invFirst=false}
setInterval(async()=>{if(!ME||document.hidden)return;const before=INVITES.map(x=>x.id).join();await loadInvites();if(INVITES.map(x=>x.id).join()!==before&&cur&&!$('fside').classList.contains('hide'))loadSide()},10000);
$('fsBtn').onclick=()=>{const A=$('fside');const open=A.classList.toggle('hide')===false;$('fsBtn').setAttribute('aria-expanded',open);if(open)loadSide()};
document.addEventListener('click',async e=>{
  const c=e.target.closest('[data-chal]');
  if(c){c.disabled=true;try{const r=await j('/api/challenges',{method:'POST',body:{to:+c.dataset.chal,game:cur}});toast(`Challenge sent to <b>${esc(r.name)}</b>`);loadSide()}catch(err){toast(esc(err.message));c.disabled=false}return}
  const co=e.target.closest('[data-coop]');
  if(co){co.disabled=true;co.textContent='Opening…';
    const r=await frostCmd({cmd:'host'});
    if(r.coop==='hosting'){try{await j('/api/coop',{method:'POST',body:{to:+co.dataset.coop,code:r.code}});toast('Invite sent. Your world is open to them.');co.textContent='Invited'}catch(err){toast(esc(err.message));co.disabled=false;co.textContent='Invite'}}
    else{toast(r.coop==='needWorld'?'Start or load your world first, then press Invite.':esc(r.msg||'Could not open your world.'));co.disabled=false;co.textContent='Invite'}
    return}
  const lv=e.target.closest('[data-live]');
  if(lv){lv.disabled=true;try{const r=await j('/api/match',{method:'POST',body:{to:+lv.dataset.live,game:cur}});toast('Invite sent. Waiting for them to join…');location.hash='match-'+r.id}catch(err){toast(esc(err.message));lv.disabled=false}return}
  const md=e.target.closest('[data-mdecline]');
  if(md){md.disabled=true;try{await j(md.dataset.coopInv?`/api/coop/${md.dataset.mdecline}/decline`:`/api/match/${md.dataset.mdecline}/decline`,{method:'POST'})}catch(_){}await loadInvites(true);loadSide();return}
  const d=e.target.closest('[data-decline]');
  if(d){d.disabled=true;try{await j(`/api/challenges/${d.dataset.decline}/decline`,{method:'POST'});if(cur)loadSide();else showFriends('challenges')}catch(err){toast(esc(err.message));d.disabled=false}}
});
$('play').addEventListener('click',e=>{const a=e.target.closest('#fside a[href^="#player-"],#fside a[href="#friends"]');if(a){$('fside').classList.add('hide');$('fsBtn').setAttribute('aria-expanded',false)}});

/* ---------- notifications bell ---------- */
let NOTE_DATA={notes:[],unread:0};
const NICON={request:'＋',friend:'✓',badge:'★',level:'▲',challenge:'⚔',match:'⚡'};
async function loadNotes(){if(!ME){NOTE_DATA={notes:[],unread:0};renderBell();return}try{NOTE_DATA=await j('/api/notifications')}catch(_){}renderBell()}
function renderBell(){const b=$('bell');if(!b)return;b.classList.toggle('hide',!ME);
  const d=$('bellDot');d.textContent=NOTE_DATA.unread>9?'9+':NOTE_DATA.unread;d.classList.toggle('hide',!NOTE_DATA.unread);
  $('bellList').innerHTML=NOTE_DATA.notes.length?NOTE_DATA.notes.map(n=>`<a class="nitem${n.read?'':' unread'}" href="${/^#[a-z0-9-]+$/.test(n.link||'')?n.link:'#'}"><span class="nic">${NICON[n.kind]||'•'}</span><span>${esc(n.text)}<time>${ago(n.at)}</time></span></a>`).join(''):'<div class="empty">Nothing yet. Friend requests, badges and level-ups show up here.</div>'}
document.addEventListener('click',async e=>{
  const bell=e.target.closest('#bellBtn'),panel=$('bellPanel');if(!panel)return;
  if(bell){const open=panel.classList.toggle('hide')===false;bell.setAttribute('aria-expanded',open);
    if(open&&NOTE_DATA.unread){try{await j('/api/notifications/read',{method:'POST'})}catch(_){}setTimeout(()=>{NOTE_DATA.notes.forEach(n=>n.read=true);NOTE_DATA.unread=0;renderBell()},1500);$('bellDot').classList.add('hide')}
    return}
  if(!e.target.closest('#bellPanel')||e.target.closest('.nitem'))panel.classList.add('hide');
});
setInterval(()=>{if(ME&&!document.hidden){loadNotes();loadFriendCounts()}},30000);

/* ---------- trooper creator ---------- */
let DRAFT=null;
function showCreator(){
  const P=$('hBody');const base=parseHero(heroOf(ME));
  DRAFT={c:base.c,a:base.a??null,v:base.v??null,g:base.g??null,b:base.b??0,name:ME?ME.name:''};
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
function draftHero(){const o={c:DRAFT.c};for(const k of ['a','v','g','b'])if(DRAFT[k]!=null)o[k]=DRAFT[k];return o}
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
}
