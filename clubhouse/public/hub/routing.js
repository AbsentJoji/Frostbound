// Hub: page switching by #hash, opening a game or live match, and the Frostbound bridge (co-op host/join).
// (Block Battle's room bridge is in blockbattle.js.)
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
  cur=v.game;curMatch=id;$('fsBtn').classList.remove('hide');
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
  const tj=/^tjoin-(\d+)$/.exec(h);if(tj){openTetrisJoin(+tj[1]);return}
  // a casino table invite: #bj-ID (Blackjack) or #pk-ID (Poker) opens that game at that table
  const tb=/^(bj|pk)-(\d+)$/.exec(h),tg=tb&&(tb[1]==='bj'?'blackjack':'poker');
  if(tb){cur=tg;curMatch=null;$('frame').src=`/${tg}.html?table=${tb[2]}`;$('playName').textContent=GN(tg);history.replaceState(null,'','#'+tg)}
  const g=GAMES.find(g=>g.id===(tg||h));
  if(g){if(cur!==g.id||curMatch){cur=g.id;curMatch=null;FB.ready=false;tbReset();$('frame').src=g.url||('/'+g.id+'.html');$('playName').textContent=g.name}
    $('playTip').textContent=g.casino?(ME?'Played for chips':'Sign in to play for chips'):ME?'Finish a game to bank XP':'Guest game: sign in to earn XP';
    $('fsBtn').classList.toggle('hide',!!(g.casino));if(g.casino)$('fside').classList.add('hide');
    $('play').classList.add('on');document.body.style.overflow='hidden';if(!g.casino)loadSide();return}
  $('play').classList.remove('on');document.body.style.overflow='';
  if(cur){cur=null;curMatch=null;FB.ready=false;tbReset();$('frame').src='about:blank';loadMe();loadBoard()}
  const view=pm?'player':h==='hero'?'heroPage':h==='shop'?'shopPage':/^friends/.test(h)?'friendsPage':'home';
  for(const v of ['home','player','heroPage','friendsPage','shopPage'])$(v).classList.toggle('hide',v!==view);
  if(view!=='home')scrollTo(0,0);
  if(pm)showPlayer(+pm[1]);
  if(view==='heroPage')showCreator();
  if(view==='shopPage')showShop();
  if(view==='friendsPage')showFriends(h==='friends-requests'?'incoming':h==='friends-sent'?'outgoing':h==='friends-challenges'?'challenges':'friends');
}
$('back').onclick=()=>{location.hash='games'};
addEventListener('hashchange',route);

function toast(html){const t=document.createElement('div');t.className='toast';t.innerHTML=html;$('toasts').append(t);setTimeout(()=>t.remove(),4800)}
