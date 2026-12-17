// Block Battle: players, a new bot game, the end screen, the game tick and drawing loop.
let players=[],me=null,running=false,over=false,last=0,fl=0;
const nameOf=['You','Rusty','Pip','Bolt'];
function flash(t){$('send').textContent=t;clearTimeout(fl);fl=setTimeout(()=>$('send').textContent='',1300)}
function setup(){
  const n=+$('nopp').value;
  $('bots').innerHTML='';players=[];
  me=new P($('cm'));me.name='You';players.push(me);
  document.body.dataset.n=n;
  for(let i=1;i<=n;i++){const d=document.createElement('div');d.className='board bot';d.innerHTML=`<div class="lbl">${nameOf[i]} · lines <b>0</b></div><canvas width="200" height="400"></canvas>`;$('bots').appendChild(d);
    const p=new P(d.querySelector('canvas'),true);p.name=nameOf[i];p.el=d;p.lb=d.querySelector('b');players.push(p)}
  players.forEach(p=>{
    p.onSound=(w,n)=>{if(p===me)SND[w](n)};
    p.onSend=n=>{const t=players.filter(q=>q!==p&&!q.dead);if(!t.length)return;const q=t[Math.random()*t.length|0];q.garb+=n;if(p===me)flash('Sent '+n+' to '+q.name);else if(q===me)flash('Incoming '+n+' from '+p.name)}});
}
function end(win){running=false;over=true;$('mt').textContent=win?'You win!':'You lose';$('mb').innerHTML='Lines — '+[me].concat(NET.on?remotes:players.slice(1)).map(p=>(p===me?'You':p.name)+': '+p.lines).join(' · ');$('go').textContent=NET.on?'Back to lobby':'Play again';if(NET.on){NET.status='lobby';put()}$('msg').classList.remove('hide');$('msg').querySelector('.row').classList.remove('hide');(win?SND.win:SND.lose)();
  try{parent!==window&&parent.postMessage({clubhouse:1,game:'tetris',win:win,score:me.lines},'*')}catch(e){}}
function start(){setup();players.forEach(p=>p.reset());last=performance.now();running=true;over=false;$('msg').classList.add('hide');upd()}
function upd(){$('ml').textContent=me.lines;if(NET.on)remotes.forEach(drawRemote);players.forEach(p=>{if(p.lb)p.lb.textContent=p.lines;if(p.el)p.el.classList.toggle('dead',p.dead)});me.k&&mini($('next'),me.next);mini($('hold'),me.held)}
function tick(dt){
  if(NET.on&&NET.status==='playing'){me.acc+=dt;const gi=Math.max(110,800-me.lines*25);if(me.acc>=gi){me.acc=0;me.down()}me.update(dt);upd();
    if(Date.now()-NET.lastPut>250)put();
    if(me.dead&&!over){put();end(false)}else if(!me.dead&&remotes.every(r=>r.dead)&&!over){put();end(true)}return}
    for(const p of players){if(p.dead)continue;
      if(p===me){p.acc+=dt;const gi=Math.max(110,800-p.lines*25);if(p.acc>=gi){p.acc=0;p.down()}}
      else{p.botT+=dt;if(p.botT>=+$('diff').value){p.botT=0;botMove(p)}}}
    players.forEach(p=>p.update(dt));upd();
    const alive=players.filter(p=>!p.dead);
    if(me.dead&&!over)end(false);else if(!me.dead&&alive.length===1)end(true)}
function loop(t){
  const dt=Math.min(100,t-last);last=t;
  if(running)tick(dt);else players.forEach(p=>p.update(16));
  players.forEach(p=>p.draw());if(NET.on)remotes.forEach(drawRemote);requestAnimationFrame(loop)}
function act(a){if(!running||me.dead)return;const ok={l:()=>me.move(-1)&&SND.move(),r:()=>me.move(1)&&SND.move(),rot:()=>me.rot()&&SND.rot(),d:()=>{me.down();me.acc=0},drop:()=>me.drop(),hold:()=>{me.hold();SND.rot()}};ok[a]();upd()}
