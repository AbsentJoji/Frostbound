// Block Battle: live match with a friend (?match=ID, run from the Clubhouse). The server relays boards and garbage.
const MID=new URLSearchParams(location.search).get('match');
const ON=MID&&/^\d+$/.test(MID)?{id:MID,n:0,v:null,iv:null,sy:null,busy:false,done:false,ready:false,began:false,sent:0,opp:null}:null;
async function api(path,body){const r=await fetch('/api/match/'+ON.id+(path&&path[0]!=='?'?'/':'')+path,{method:body?'POST':'GET',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Connection problem');return d}
function liveStart(){$('menu').classList.add('hide');showMsg('Live Block Battle','Connecting…');ON.iv=setInterval(livePoll,500);livePoll()}
async function livePoll(){if(ON.busy||ON.done)return;ON.busy=true;
  try{liveView(await api('?since='+ON.n))}catch(e){showMsg('Live Block Battle',esc(e.message));if(/over|exist|Sign in/.test(e.message)){clearInterval(ON.iv);clearInterval(ON.sy)}}ON.busy=false}
function liveSetup(v){ // one rival board
  document.body.dataset.n=1;$('bots').innerHTML='';
  me=new P($('cm'));players=[me];me.onSound=(w,n)=>SND[w](n);
  const el=document.createElement('div');el.className='board bot';el.innerHTML=`<div class="lbl"><span></span> · lines <b>0</b></div><canvas width="200" height="400"></canvas>`;$('bots').appendChild(el);
  el.querySelector('span').textContent=v.opp.name;
  ON.opp={el,cv:el.querySelector('canvas'),lb:el.querySelector('b'),board:'',lines:0,dead:false};
  me.onSend=n=>{ON.sent+=n;flash('Sent '+n)}}
function liveView(v){
  if(v.total<ON.n)return;ON.v=v;
  if(v.status==='invited'){showMsg('Live Block Battle',`Waiting for <b>${esc(v.opp.name)}</b> to join… The invite lasts 10 minutes.`);return}
  if(v.status==='declined'||v.status==='expired'){clearInterval(ON.iv);ON.done=true;showMsg(v.status==='declined'?'Invite declined':'Invite expired','Go back to the Clubhouse to try again.');return}
  if(!ON.opp)liveSetup(v);
  for(const e of v.events){if(e.n<ON.n)continue;ON.n=e.n+1;if(e.kind==='garb'&&e.by==='foe'){me.garb+=e.g;SND.garb();flash('Incoming '+e.g)}}
  Object.assign(ON.opp,{board:v.oppBoard||'',lines:v.oppLines||0,dead:!!v.oppDead});
  if(v.status==='placing'){if(!ON.ready){ON.ready=true;api('ready',{}).catch(()=>{})}showMsg('Live Block Battle',`Waiting for <b>${esc(v.opp.name)}</b> to get ready…`);return}
  if(v.status==='battle'&&!ON.began){ON.began=true;liveCountdown(v.startIn||0)}
  if(v.status==='over'&&!ON.done)liveEnd(v)}
function liveCountdown(ms){
  me.reset();running=false;let t=Math.ceil(ms/1000);
  const step=()=>{if(ON.done)return;if(t>0){showMsg('Get ready',`<span class="big">${t}</span>`);t--;setTimeout(step,1000)}else{hideMsg();running=true;over=false;last=performance.now();ON.sy=setInterval(liveSync,300)}};step()}
async function liveSync(){if(ON.done||!running&&!me.dead)return;const sent=ON.sent;ON.sent=0;
  try{await api('sync',{board:me.boardStr(),lines:me.lines,dead:me.dead,sent})}catch(e){ON.sent+=sent}}
function liveTick(dt){ // my board falls on its own; the rival's is drawn from what the server sends
  me.acc+=dt;const gi=Math.max(110,800-me.lines*25);if(me.acc>=gi){me.acc=0;me.down()}
  if(me.dead&&!ON.done){running=false;liveSync();}}
function liveEnd(v){ON.done=true;running=false;clearInterval(ON.iv);clearInterval(ON.sy);
  const win=v.winner==='you',left=v.reason==='left';
  (win?SND.win:SND.lose)();
  try{parent!==window&&parent.postMessage({clubhouse:1,game:'tetris',live:1,win,score:me.lines,diff:'Live'},'*')}catch(e){}
  showMsg(left?(win?`${esc(v.opp.name)} left`:'You left the match'):win?'You win!':`${esc(v.opp.name)} wins`,
    `Lines — You: ${me.lines} · ${esc(v.opp.name)}: ${ON.opp.lines}`+'<br><button class="go" id="rematch">Rematch</button>');
  const b=$('rematch');if(b)b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/api/match',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({to:v.opp.id,game:'tetris'})}).then(x=>x.json());if(r.id)parent.postMessage({clubhouse:1,openMatch:r.id},'*');else{b.textContent=r.error||'Could not invite';}}catch(e){b.disabled=false}}}
