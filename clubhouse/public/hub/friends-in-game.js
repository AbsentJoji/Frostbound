// Hub: Friends panel inside a game: friends scoreboard, challenges, live match and co-op invites.
/* ---------- friends inside a game ---------- */
const GN=g=>(GAMES.find(x=>x.id===g)||{}).name||g;
const metric=(g,v)=>v==null?'–':g==='broadside'?v+'%':g==='frostbound'?plural(v,'day'):g==='tetris'?plural(v,'line'):String(v);
const goalOf=(g,t)=>g==='golf'?`Finish Golf under ${t}`:g==='broadside'?`Win Battleships with over ${t}% accuracy`:g==='tetris'?`Clear more than ${t} lines in one Block Battle game`:`Survive more than ${plural(t,'day')} in Frostbound`;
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
  const lbl=game==='golf'?'Best total':game==='broadside'?'Best win acc.':game==='tetris'?'Most lines':'Most days';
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
   ${LIVE_GAMES.includes(game)&&(friends.length||INVITES.some(x=>x.game===game))?`<div class="fs-sec"><h4><span>${game==='frostbound'||game==='tetris'?'Play together':'Play live'}</span><span>${game==='frostbound'||game==='tetris'||!CFG.chips?'real time':`${CFG.chips.LIVE_ENTRY} chips each · win ${CFG.chips.LIVE_PRIZE}`}</span></h4>
     ${game==='frostbound'?`<div class="empty" style="padding:0 16px 8px">Invite opens your current world to that friend. Load your world first.</div>`:game==='tetris'?`<div class="empty" style="padding:0 16px 8px">Invite opens a Block Battle room and sends your friend a join button. Up to 4 players.</div>`:''}
     ${INVITES.filter(x=>x.game===game).map(x=>`<div class="chal in"><b>${esc(x.from.name)}</b> invited you ${x.coop?(x.game==='tetris'?'to a room':'to their world'):'to a live match'}<div class="acts"><a class="btn sm pri" href="${invHref(x)}">Join</a><button class="btn sm" type="button" data-mdecline="${x.id}" data-coop-inv="${x.coop?1:''}">Not now</button></div></div>`).join('')}
     ${friends.map(x=>`<div class="fsrow"><span></span>${avatar(x)}<span><b>${esc(x.name)}</b><small>${Date.now()-new Date(x.seen)<5*60e3?'<span style="color:var(--cyan)">online now</span>':'seen '+ago(x.seen)}</small></span><button class="btn sm pri" type="button" ${game==='frostbound'?'data-coop':game==='tetris'?'data-troom':'data-live'}="${x.id}">Invite</button></div>`).join('')}<div style="height:8px"></div></div>`:''}
   ${d.recent.length?`<div class="fs-sec"><h4><span>Friends' recent games</span></h4><div class="hist">${d.recent.map(r=>`<div><span><b>${esc(r.name)}</b> ${r.win?'<span class="won">won</span>':'played'}${r.score!=null&&game==='golf'?' · '+r.score:''}${r.acc!=null&&game==='broadside'?' · '+r.acc+'%':''}</span><time>${ago(r.at)}</time></div>`).join('')}</div></div>`:''}`}
const CH_DAYS_TXT='7 days';
const LIVE_GAMES=['broadside','golf','frostbound','tetris'];
const invHref=x=>x.coop?(x.game==='tetris'?`#tjoin-${x.id}`:`#fjoin-${x.id}`):`#match-${x.id}`;
let INVITES=[];const SEEN_INV=new Set();let invFirst=true;
async function loadInvites(quiet){if(!ME){INVITES=[];return}
  try{INVITES=(await j('/api/matches')).invites}catch(_){return}
  for(const x of INVITES)if(!SEEN_INV.has(x.id)){SEEN_INV.add(x.id);if((!invFirst||Date.now()-x.at<5*60e3)&&curMatch!==x.id)toast(x.coop?`<b>${esc(x.from.name)}</b> invited you to ${x.game==='tetris'?'a Block Battle room':'their Frostbound world'}. <a href="${invHref(x)}">Join →</a>`:`<b>${esc(x.from.name)}</b> invited you to live ${esc(GN(x.game))}. <a href="${invHref(x)}">Join →</a>`)}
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
  const tr=e.target.closest('[data-troom]');
  if(tr){tr.disabled=true;tr.textContent='Opening…';
    const code=await tetrisRoom();
    if(code){try{await j('/api/coop',{method:'POST',body:{to:+tr.dataset.troom,code,game:'tetris'}});toast('Invite sent. They can join from their notifications.');tr.textContent='Invited'}catch(err){toast(esc(err.message));tr.disabled=false;tr.textContent='Invite'}}
    else{toast('Block Battle is still loading. Try again in a moment.');tr.disabled=false;tr.textContent='Invite'}
    return}
  const lv=e.target.closest('[data-live]');
  if(lv){lv.disabled=true;try{const r=await j('/api/match',{method:'POST',body:{to:+lv.dataset.live,game:cur}});toast('Invite sent. Waiting for them to join…');location.hash='match-'+r.id}catch(err){toast(esc(err.message));lv.disabled=false}return}
  const md=e.target.closest('[data-mdecline]');
  if(md){md.disabled=true;try{await j(md.dataset.coopInv?`/api/coop/${md.dataset.mdecline}/decline`:`/api/match/${md.dataset.mdecline}/decline`,{method:'POST'})}catch(_){}await loadInvites(true);loadSide();return}
  const d=e.target.closest('[data-decline]');
  if(d){d.disabled=true;try{await j(`/api/challenges/${d.dataset.decline}/decline`,{method:'POST'});if(cur)loadSide();else showFriends('challenges')}catch(err){toast(esc(err.message));d.disabled=false}}
});
$('play').addEventListener('click',e=>{const a=e.target.closest('#fside a[href^="#player-"],#fside a[href="#friends"]');if(a){$('fside').classList.add('hide');$('fsBtn').setAttribute('aria-expanded',false)}});
