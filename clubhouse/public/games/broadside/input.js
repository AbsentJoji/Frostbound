// Battleships: mouse, touch and keyboard controls, then starts the game. Loads last.
/* ---------- input ---------- */
$('cellsMe').addEventListener('mousemove',e=>{const c=e.target.closest('.cell');if(!c||S.phase!=='place')return;const i=+c.dataset.i;if(i!==place_.hover){place_.hover=i;drawShips()}});
$('cellsMe').addEventListener('mouseleave',()=>{place_.hover=-1;if(S.phase==='place')drawShips()});
$('cellsMe').addEventListener('click',e=>{
  const c=e.target.closest('.cell');if(!c||S.phase!=='place'||S.ready)return;
  const i=+c.dataset.i;place_.hover=i;
  const g=ghostCells();
  if(g&&canPlace(S.me,g,place_.sel)){place(S.me,place_.sel,g,place_.d);SFX.place();place_.sel=S.me.ships.findIndex(s=>!s.cells)}
  else if(S.me.owner[i]>=0){const s=S.me.ships[S.me.owner[i]];place_.sel=s.i;place_.d=s.d;unplace(S.me,s.i);SFX.click()}
  else return;
  render();
});
$('cellsMe').addEventListener('contextmenu',e=>{if(S.phase==='place'){e.preventDefault();rotate(e.shiftKey)}});
$('cellsFoe').addEventListener('click',e=>{const c=e.target.closest('.cell');if(c)playerFire(+c.dataset.i)});
function rotate(back){if(S.phase!=='place')return;place_.d=(place_.d+(back?3:1))%4;SFX.click();drawShips();drawRot()}
const ARROWS=['→','↓','←','↑'];
function drawRot(){$('bRot').innerHTML=`Rotate ${ARROWS[place_.d]}<kbd>R / right-click</kbd>`}
$('fleet').addEventListener('click',e=>{const b=e.target.closest('.sc');if(!b||S.ready)return;const i=+b.dataset.s,s=S.me.ships[i];
  if(place_.sel===i&&!s.cells){place_.sel=-1}else{place_.sel=i;if(s.cells){place_.d=s.d;unplace(S.me,i)}}SFX.click();render()});
$('bRot').onclick=()=>rotate();
$('bRand').onclick=()=>{if(S.ready)return;randomFleet(S.me);place_.sel=-1;SFX.place();render()};
$('bClear').onclick=()=>{if(S.ready)return;for(let i=0;i<SHIPS.length;i++)unplace(S.me,i);place_.sel=0;SFX.click();render()};
$('bStart').onclick=startBattle;
$('segDiff').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cfg.diff=b.dataset.d;save();SFX.click();render()});
$('segTime').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cfg.secs=+b.dataset.t;save();SFX.click();render()});
$('bSound').onclick=()=>{cfg.sound=!cfg.sound;save();drawSound();SFX.click()};
$('bMusic').onclick=e=>{e.stopPropagation();cfg.music=!cfg.music;save();musicSync()};
$('bSide').onclick=()=>{cfg.side=!$('bSide').classList.contains('on');save();layout()};
function setPause(p){
  if(S.phase!=='battle'||ON)p=false;
  if(p===S.paused)return;S.paused=p;
  if(p){T.pausedLeft=T.left;$('pauseM').hidden=false;$('bResume').focus()}
  else{$('pauseM').hidden=true;T.dead=performance.now()+T.pausedLeft;if(S.pending){const f=S.pending;S.pending=null;f()}}
  render();
}
$('bPause').onclick=()=>setPause(!S.paused);
$('bResume').onclick=()=>setPause(false);
$('bMenu').onclick=e=>{e.stopPropagation();$('menu').hidden=!$('menu').hidden};
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('menu').hidden=true});
$('mNew').onclick=()=>{$('menu').hidden=true;newGame(true)};
$('mRules').onclick=()=>{$('menu').hidden=true;cfg.side=true;save();layout();showTab('rules')};
$('mForfeit').onclick=()=>{$('menu').hidden=true;if(ON&&!ON.over){ON.over=true;clearInterval(ON.iv);api('leave',{}).catch(()=>{});if(S.phase!=='over'){addLog('sys','You surrendered.');S.me.ships.forEach(s=>s.sunk=true);end(false,'left')}return}if(S.phase==='battle'){addLog('sys','You surrendered.');S.me.ships.forEach(s=>s.sunk=true);end(false)}};
function showTab(t){document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$('logPane').hidden=t!=='log';$('rulesPane').hidden=t!=='rules'}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)showTab(b.dataset.t)});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k==='r')rotate(e.shiftKey);
  else if(k==='p')setPause(!S.paused);
  else if(k==='escape'){$('menu').hidden=true;if(S.paused)setPause(false)}
});
addEventListener('resize',layout);

buildBoards();drawSound();newGame();$('bMusic').classList.toggle('on',cfg.music);if(ON)startOnline();
window.__bs={get S(){return S},playerFire,afloat,ON};
