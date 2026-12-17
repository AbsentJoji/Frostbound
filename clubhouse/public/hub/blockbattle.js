// Hub: Block Battle friend rooms. Passes each board between the game and the server, and handles room invites and joins.
/* ---------- Block Battle bridge ---------- */
const TB={ready:false,code:null,off:0,offOk:false,timer:null,pending:null,wcode:null};
const tbReply=o=>{const w=$('frame').contentWindow;if(w)w.postMessage({clubhouse:1,...o},location.origin)};
const tbHello=()=>tbReply({net:'hello',ok:!!ME,uid:ME?String(ME.id):null,name:ME?ME.name:'Player'});
function tbReset(){TB.ready=false;TB.code=null;stopWatch()}
function stopWatch(){clearInterval(TB.timer);TB.timer=null;TB.wcode=null}
// Phones disagree about the time, so times are sent to the server in its clock and converted back for each player.
async function syncClock(){const t0=Date.now(),r=await j('/api/rooms/AAAA'),t1=Date.now();TB.off=r.now-(t0+t1)/2;TB.offOk=true}
async function pollRoom(){if(!TB.wcode)return;try{const r=await j('/api/rooms/'+TB.wcode);if(!TB.offOk)TB.off=r.now-Date.now();
  tbReply({net:'docs',docs:r.docs.map(d=>({...d,t:d.at-TB.off,startAt:d.startAt?d.startAt-TB.off:0,sent:(d.sent||[]).map(x=>({...x,ts:x.ts-TB.off}))}))})}catch(_){}}
async function handleNet(m){
  if(m.game!=='tetris')return;
  if(m.op==='hello'){TB.ready=true;tbHello();if(TB.pending){const f=TB.pending;TB.pending=null;f()}return}
  if(!ME)return;
  if(m.op==='room'){TB.code=m.code;return}
  if(m.op==='put'&&m.data){try{if(!TB.offOk)await syncClock();const d=m.data;
    await j('/api/rooms',{method:'POST',body:{data:{...d,t:Date.now()+TB.off,startAt:d.startAt?d.startAt+TB.off:0,sent:(d.sent||[]).map(x=>({...x,ts:x.ts+TB.off}))}}})}catch(e){if(e.status===409)toast(esc(e.message))}return}
  if(m.op==='watch'&&/^[A-Z]{4}$/.test(m.code||'')){stopWatch();TB.wcode=m.code;try{if(!TB.offOk)await syncClock()}catch(_){}pollRoom();TB.timer=setInterval(pollRoom,600);return}
  if(m.op==='unwatch')stopWatch()}
function tetrisCmd(msg){return new Promise(ok=>{const send=()=>{tbReply({net:'cmd',...msg});ok(true)};
  if(cur!=='tetris'){ok(false);return}
  if(TB.ready)send();else{TB.pending=send;setTimeout(()=>{if(TB.pending===send){TB.pending=null;ok(false)}},30000)}})}
// Opens a room in the game (once) and returns its 4-letter code.
async function tetrisRoom(){
  if(TB.code&&cur==='tetris')return TB.code;
  TB.code=null;if(!await tetrisCmd({cmd:'create'}))return null;
  for(let i=0;i<30&&!TB.code;i++)await new Promise(r=>setTimeout(r,100));
  return TB.code}
async function openTetrisJoin(id){
  if(!ME){toast('Sign in to join friends');location.hash='';return}
  let c;try{c=await j('/api/coop/'+id)}catch(e){toast(esc(e.message));location.hash='tetris';return}
  history.replaceState(null,'','#tetris');route();
  if(await tetrisCmd({cmd:'join',code:c.code}))toast(`Joined <b>${esc(c.from.name)}</b>'s room`);else toast('Block Battle did not load. Try again.');
  loadInvites(true)}
