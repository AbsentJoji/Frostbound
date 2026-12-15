// Battleships: live match with a friend (?match=ID, run from the Clubhouse). Talks to the server.
/* ---------- live match with a friend (?match=ID, run from the Clubhouse) ---------- */
const MID=new URLSearchParams(location.search).get('match');
const ON=MID&&/^\d+$/.test(MID)?{id:MID,n:0,v:null,iv:null,q:Promise.resolve(),over:false,shown:false}:null;
async function api(path,body){const r=await fetch('/api/match/'+ON.id+(path&&path[0]!=='?'?'/':'')+path,{method:body?'POST':'GET',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Connection problem');return d}
function onStatus(t){$('who').textContent=t}
function startOnline(){
  document.body.classList.add('online');
  $('mNew').hidden=true;
  ON.iv=setInterval(poll,1000);poll();
}
async function poll(){
  if(ON.busy)return;ON.busy=true;
  let v;try{v=await api('?since='+ON.n)}catch(e){ON.busy=false;onStatus(e.message);if(/over|exist|Sign in/.test(e.message)){clearInterval(ON.iv)}return}
  ON.busy=false;ON.v=v;
  if(!ON.shown){ON.shown=true;S.foeName=v.opp.name;
    if(typeof heroSVG==='function'){const a=$('foeAv');a.innerHTML=heroSVG(v.opp.hero||'trooper');a.classList.add('trooper');a.setAttribute('style',heroBg(v.opp.hero||'trooper'))}
    cfg.secs=v.secs;addLog('sys',`Live match vs <b>${v.opp.name}</b>. Deploy your fleet.`);render()}
  if(v.total<ON.n&&!v.events.length&&v.status==='battle')return; // stale reply from before my last shot
  for(const e of v.events){ON.n=Math.max(ON.n,e.n+1);if(e.by==='foe'){ON.pend=(ON.pend||0)+1;ON.q=ON.q.then(()=>foeEvent(e)).catch(()=>{S.busy=false}).finally(()=>ON.pend--)}}
  ON.q=ON.q.then(()=>sync(v)).catch(()=>{});
}
function sync(v){
  if(ON.over)return;
  if(v.status==='declined'||v.status==='expired'){clearInterval(ON.iv);ON.over=true;onStatus(v.status==='declined'?`${v.opp.name} can't play right now`:'Invite expired');banner(v.status==='declined'?'INVITE DECLINED':'INVITE EXPIRED','Go back to the Clubhouse to try again','#8fb3c9');return}
  if(v.status==='invited'){onStatus(`Waiting for ${v.opp.name} to join…`);return}
  if(v.status==='over'){clearInterval(ON.iv);ON.over=true;
    if(S.phase!=='over'){if(v.reason==='left')addLog('sys',v.winner==='you'?`<b>${v.opp.name}</b> left the match.`:'You left the match.');
      if(v.winner==='foe'&&v.reason==='sunk')S.me.ships.forEach(s=>s.sunk=true);
      end(v.winner==='you',v.reason)}return}
  if(v.status==='placing'){if(S.ready)onStatus(`Waiting for ${v.opp.name} to deploy…`);else if(S.phase==='place')onStatus(v.oppReady?`${v.opp.name} is ready. Deploy your fleet!`:`${v.opp.name} joined. Deploy your fleet!`);return}
  if(v.status==='battle'){
    if(S.phase==='place'){S.phase='battle';S.ready=false;place_.sel=-1;SFX.click();render();layout();
      banner('BATTLE STATIONS',`vs ${v.opp.name}`,'#ffc93c');addLog('sys',`Battle stations! ${v.turn==='you'?'You fire first.':v.opp.name+' fires first.'}`)}
    if(S.busy)return;
    if(v.turn==='you'&&S.turn!=='you'){S.turn='you';render();startTimer();if(v.left!=null)T.dead=performance.now()+Math.max(1000,v.left-1500)}
    else if(v.turn==='foe'&&S.turn==='you'&&!S.busy){stopTimer();S.turn='foe';render()}
  }
}
async function foeEvent(e){
  if(S.phase!=='battle')return;
  if(e.kind==='pass'){addLog('time',`<b>${S.foeName}</b> ran out of time.`);toast('tstMe','TIME UP','miss');return}
  const quick=ON.pend>1; // catching up: skip the shell flight
  S.busy=true;SFX.fire();
  if(!quick)await shellFly(foeGun(),boardPt('boardMe',e.i));
  const r=fire(S.me,e.i);S.st.foeShots++;S.last.me=e.i;if(r&&r.res!=='miss')S.st.foeHits++;
  if(r)report('me',e.i,r,false);
  await sleep(quick?120:r&&r.res==='sunk'?1500:400);
  S.busy=false;render();
}

function newGame(keepLayout){
  stopTimer();clearTimeout(bot);bot=null;
  const old=S&&S.me;
  S={phase:'place',turn:'you',busy:false,me:makeSide(),foe:makeSide(),paused:false,log:[],
     st:{shots:0,hits:0,foeShots:0,foeHits:0,timeouts:0,streak:0,best:0,foeStreak:0},foeName:FOES[rand(FOES.length)],last:{me:-1,foe:-1}};
  if(keepLayout&&old)old.ships.forEach(s=>{if(s.cells)place(S.me,s.i,s.cells.slice(),s.d)});
  if(ON)S.foeName=ON.v?ON.v.opp.name:'Opponent';else randomFleet(S.foe); // live: the enemy fleet stays on the server
  place_.sel=S.me.ships.findIndex(s=>!s.cells);place_.hover=-1;
  $('endM').hidden=true;$('pauseM').hidden=true;
  addLog('sys','New game. Deploy your fleet, Captain.');
  render();layout();
}
function startBattle(){
  if(S.me.ships.some(s=>!s.cells))return;
  if(ON){if(S.ready||ON.over)return;S.ready=true;render();
    api('fleet',{owner:Array.from(S.me.owner)}).then(()=>{SFX.click();addLog('sys','Fleet deployed. Waiting for the enemy…');poll()}).catch(e=>{S.ready=false;render();onStatus(e.message)});return}
  S.phase='battle';S.turn='you';place_.sel=-1;
  addLog('sys',`Battle stations! Enemy: <b>${S.foeName}</b> (${cfg.diff}). ${cfg.secs}s per turn.`);
  SFX.click();render();layout();banner('BATTLE STATIONS',`vs ${S.foeName}`,'#ffc93c');startTimer();
}
