// Battleships: turn timer.
/* ---------- timer ---------- */
function startTimer(){stopTimer();T.left=cfg.secs*1000;T.dead=performance.now()+T.left;T.lastWhole=-1;T.iv=setInterval(tickTimer,100);tickTimer()}
function stopTimer(){clearInterval(T.iv);T.iv=null}
function tickTimer(){
  if(S.paused)return;
  T.left=Math.max(0,T.dead-performance.now());
  drawRing();
  const w=Math.ceil(T.left/1000);
  if(w!==T.lastWhole){T.lastWhole=w;if(w<=5&&w>0)SFX.tick()}
  if(T.left<=0){stopTimer();timeout()}
}
function drawRing(){
  const mine=S.turn==='you';
  const frac=S.phase==='battle'&&mine?T.left/(cfg.secs*1000):1;
  $('secs').textContent=S.phase!=='battle'?(S.phase==='place'?cfg.secs:'–'):mine?Math.ceil(T.left/1000):'…';
  $('arc').style.strokeDashoffset=(251.3*(1-frac)).toFixed(1);
  const warn=S.phase==='battle'&&mine&&!S.busy&&T.left<=5000;
  $('arc').style.stroke=!mine?'#7a2a24':warn?'#ff4b3e':'#ffc93c';
  $('ring').classList.toggle('warn',warn);$('ring').classList.toggle('foe',!mine);
  $('ringLbl').textContent=S.phase==='over'?'GAME OVER':mine?'YOUR MOVE':'ENEMY MOVE';
}
function timeout(){
  if(S.phase!=='battle'||S.turn!=='you'||S.busy)return;
  S.st.streak=0;
  S.st.timeouts++;SFX.timeout();
  addLog('time',`Time's up! You lost your shot.`);
  toast('tstFoe','TIME UP','sunk');
  if(ON){api('pass',{}).catch(()=>{})}
  toEnemy();
}
