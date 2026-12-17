// Block Battle: starts the game (bots mode), runs the game loop, handles keys/touch buttons, and reports the result to the Clubhouse.
let players=[],me=null,running=false,over=false,last=0,fl=0,bots=[];
function flash(t){$('send').textContent=t;clearTimeout(fl);fl=setTimeout(()=>$('send').textContent='',1300)}
function showMsg(t,html){$('menu').classList.add('hide');$('mt').textContent=t;$('mb').innerHTML=html;$('msg').classList.remove('hide')}
function hideMsg(){$('msg').classList.add('hide')}
function setupBots(){
  const n=+$('nopp').value;document.body.dataset.n=n;$('bots').innerHTML='';
  me=new P($('cm'));players=[me];bots=[];
  me.onSound=(w,k)=>SND[w](k);
  for(let i=1;i<=n;i++){const d=document.createElement('div');d.className='board bot';d.innerHTML=`<div class="lbl">${NAMES[i]} · lines <b>0</b></div><canvas width="200" height="400"></canvas>`;$('bots').appendChild(d);
    const p=new P(d.querySelector('canvas'),true);p.name=NAMES[i];p.el=d;p.lb=d.querySelector('b');players.push(p);bots.push(p)}
  players.forEach(p=>p.onSend=k=>{const t=players.filter(q=>q!==p&&!q.dead);if(!t.length)return;const q=t[Math.random()*t.length|0];q.garb+=k;
    if(p===me)flash('Sent '+k+' to '+q.name);else if(q===me){flash('Incoming '+k+' from '+p.name);SND.garb()}})}
function startBots(){setupBots();players.forEach(p=>p.reset());last=performance.now();running=true;over=false;hideMsg();$('menu').classList.add('hide');upd()}
function upd(){$('ml').textContent=me.lines;bots.forEach(p=>{p.lb.textContent=p.lines;p.el.classList.toggle('dead',p.dead)});
  if(ON&&ON.opp){ON.opp.lb.textContent=ON.opp.lines;ON.opp.el.classList.toggle('dead',ON.opp.dead)}
  mini($('next'),me.next);mini($('hold'),me.held)}
function endBots(win){running=false;over=true;(win?SND.win:SND.lose)();
  showMsg(win?'You win!':'You lose','Lines — '+players.map(p=>(p===me?'You':p.name)+': '+p.lines).join(' · ')+'<br><button class="go" id="again">Play again</button>');
  $('again').onclick=()=>{hideMsg();$('menu').classList.remove('hide')};
  const diff={900:'Easy',520:'Normal',300:'Hard'}[$('diff').value]||'Normal';
  try{parent!==window&&parent.postMessage({clubhouse:1,game:'tetris',win,score:me.lines,diff},'*')}catch(e){}}
function tick(dt){
  if(ON){liveTick(dt);me.update(dt);upd();return}
  me.acc+=dt;const gi=Math.max(110,800-me.lines*25);if(me.acc>=gi){me.acc=0;me.down()}
  for(const p of bots){if(p.dead)continue;p.botT+=dt;if(p.botT>=+$('diff').value){p.botT=0;botMove(p,+$('diff').value)}}
  players.forEach(p=>p.update(dt));upd();
  if(me.dead&&!over)endBots(false);else if(!me.dead&&bots.every(b=>b.dead)&&!over)endBots(true)}
function loop(t){
  const dt=Math.min(100,t-last);last=t;
  if(running)tick(dt);else if(me)players.forEach(p=>p.update(16));
  if(me)players.forEach(p=>p.draw());
  if(ON&&ON.opp&&ON.opp.board)drawBoardStr(ON.opp.cv,ON.opp.board);else if(ON&&ON.opp)ON.opp.cv.getContext('2d').clearRect(0,0,200,400);
  requestAnimationFrame(loop)}
function act(a){if(!running||!me||me.dead)return;({l:()=>me.move(-1)&&SND.move(),r:()=>me.move(1)&&SND.move(),rot:()=>me.rot()&&SND.rot(),d:()=>{me.down();me.acc=0},drop:()=>me.drop(),hold:()=>{me.hold();SND.rot()}})[a]();upd()}
addEventListener('keydown',e=>{const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'rot',ArrowDown:'d',' ':'drop',c:'hold',C:'hold',x:'rot',z:'rot'}[e.key];if(m){e.preventDefault();act(m)}});
document.querySelectorAll('#ctl button').forEach(b=>{let iv;const a=b.dataset.a;
  const go=e=>{e.preventDefault();act(a);if(a==='l'||a==='r'||a==='d'){clearTimeout(iv);clearInterval(iv);iv=setTimeout(()=>{iv=setInterval(()=>act(a),70)},220)}};
  const stop=()=>{clearTimeout(iv);clearInterval(iv)};
  b.addEventListener('pointerdown',go);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop))});
$('side').addEventListener('click',()=>act('hold'));
$('go').onclick=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}startBots()};
$('restart').onclick=()=>{if(ON)return;running=false;$('msg').classList.add('hide');$('menu').classList.remove('hide')};
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'🔇':'🔊'};
me=new P($('cm'));players=[me];
if(ON)liveStart();
requestAnimationFrame(loop);
