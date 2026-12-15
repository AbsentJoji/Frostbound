// Battleships: firing, taking turns, hits and sinks.
/* ---------- turns ---------- */
function myGun(){
  const live=S.me.ships.filter(s=>!s.sunk&&s.cells);const s=live[rand(live.length)]||S.me.ships[0];
  const c=s.cells[Math.floor(s.cells.length*.6)];return boardPt('boardMe',c);
}
function foeGun(){const r=$('boardFoe').getBoundingClientRect(),narrow=document.body.classList.contains('narrow');
  return narrow?{x:r.left+r.width*(.2+Math.random()*.6),y:r.top+8}:{x:r.left+8,y:r.top+r.height*(.2+Math.random()*.6)}}
async function playerFire(i){
  if(S.phase!=='battle'||S.turn!=='you'||S.paused||S.busy||S.foe.shot[i])return;
  S.busy=true;stopTimer();render();SFX.fire();
  await shellFly(myGun(),boardPt('boardFoe',i));
  if(S.phase!=='battle')return;
  if(ON){let e;try{e=await api('fire',{i})}catch(err){S.busy=false;onStatus(err.message);render();return}
    ON.n=Math.max(ON.n,e.n+1);
    S.foe.owner[i]=e.res==='miss'?-1:e.ship;
    if(e.res!=='miss'){if(e.res==='sunk'){const sh=S.foe.ships[e.ship];sh.cells=e.cells;sh.d=e.cells[1]-e.cells[0]===1?0:1;e.cells.forEach(x=>S.foe.owner[x]=e.ship)}}}
  const r=fire(S.foe,i);S.st.shots++;S.last.foe=i;if(r.res!=='miss')S.st.hits++;
  report('foe',i,r,true);
  if(!afloat(S.foe)){S.busy=false;if(ON)ON.over=true,clearInterval(ON.iv);return end(true)}
  if(r.res!=='miss'){
    S.st.streak++;S.st.best=Math.max(S.st.best,S.st.streak);
    await sleep(r.res==='sunk'?2900:650);
    if(S.phase!=='battle')return;
    if(r.res!=='sunk')banner('BONUS SHOT',S.st.streak>1?`Streak x${S.st.streak}`:'Hit earns another shot','#ff8a3a');
    SFX.streak(S.st.streak);addLog('sys',`Streak x${S.st.streak}: bonus shot!`);
    S.busy=false;render();
    if(S.paused){S.pending=()=>{render();startTimer()};return}
    startTimer();return;
  }
  S.st.streak=0;
  await sleep(450);
  S.busy=false;toEnemy();
}
function toEnemy(){S.turn='foe';S.st.streak=0;render();if(ON){stopTimer();return}schedule(botTurn,550+rand(500))}
function schedule(fn,ms){clearTimeout(bot);bot=setTimeout(()=>{bot=null;if(S.paused){S.pending=fn;return}fn()},ms)}
async function botTurn(){
  if(S.phase!=='battle')return;
  const i=botPick();S.busy=true;SFX.fire();
  await shellFly(foeGun(),boardPt('boardMe',i));
  if(S.phase!=='battle')return;
  const r=fire(S.me,i);S.st.foeShots++;S.last.me=i;if(r.res!=='miss')S.st.foeHits++;
  report('me',i,r,false);
  if(!afloat(S.me)){S.busy=false;return end(false)}
  if(r.res!=='miss'){
    S.st.foeStreak++;
    await sleep(r.res==='sunk'?2900:500);
    if(S.phase!=='battle')return;
    S.busy=false;render();toast('tstMe','FIRES AGAIN','hit');
    schedule(botTurn,700+rand(400));return;
  }
  S.st.foeStreak=0;
  await sleep(400);
  S.busy=false;
  if(S.paused){S.pending=()=>{S.turn='you';render();startTimer()};return}
  S.turn='you';render();startTimer();
}
function report(which,i,r,you){
  const tst=which==='foe'?'tstFoe':'tstMe';
  impact(which,i,r.res,r.ship);
  SFX[r.res]();
  const who=you?'You':S.foeName,k=`<span class="k">${coord(i)}</span>`,cls=(you?'you ':'foe ')+r.res;
  if(r.res==='miss'){addLog(cls,`<b>${who}</b> fired at ${k}. Splash, miss.`);toast(tst,'MISS','miss')}
  else if(r.res==='hit'){addLog(cls,`<b>${who}</b> fired at ${k}. <b>Direct hit!</b>`);toast(tst,'HIT!','hit')}
  else{addLog(cls,`<b>${who}</b> fired at ${k} and sank ${you?'their':'your'} <b>${r.ship.name}</b>!`);setTimeout(()=>banner(you?'SHIP DESTROYED':'SHIP LOST',`${you?'Enemy':'Your'} ${r.ship.name} is going down`,you?'#ffc93c':'#ff4b3e',2600),350)}
  render();
}
