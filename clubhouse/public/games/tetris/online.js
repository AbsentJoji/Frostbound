// Block Battle: friend rooms through the Clubhouse (the hub passes each board to the server and back).
/* online play through the hub (the hub owns the database connection) */
const inFrame=parent!==window;
const NET={on:false,ok:false,uid:null,name:'Player',code:'',host:false,round:0,startAt:0,status:'lobby',docs:[],seen:new Set(),sent:[],joined:-1,hb:0,lastPut:0};
let remotes=[];
function post(o){try{parent.postMessage(Object.assign({clubhouse:1,net:1,game:'tetris'},o),'*')}catch(e){}}
addEventListener('message',e=>{const m=e.data;if(!m||m.clubhouse!==1||!m.net||e.source!==parent)return;
  if(m.net==='hello'){NET.ok=!!m.ok;NET.uid=m.uid;NET.name=m.name||'Player';$('fnote').textContent=NET.ok&&NET.uid?'':'Sign in to the Clubhouse with Google to play friends.'}
  if(m.net==='docs'){NET.docs=m.docs||[];onDocs()}
  if(m.net==='cmd'&&NET.ok&&NET.uid){ // the Clubhouse opens or joins a friend room for us
    if(m.cmd==='create'){const c=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');NET.seen.clear();lobbyShow();openRoom(c,true);post({op:'room',code:c})}
    if(m.cmd==='join'&&/^[A-Z]{4}$/.test(m.code||'')){NET.seen.clear();lobbyShow();openRoom(m.code,false);post({op:'room',code:m.code})}}});
const fresh=d=>Date.now()-(d.t||0)<15000;
const peers=()=>NET.docs.filter(d=>d.code===NET.code&&d.uid!==NET.uid&&fresh(d)).sort((a,b)=>a.uid<b.uid?-1:1);
function boardStr(){let rows=me.g.map(r=>r.map(c=>c||'.').join(''));if(me.k&&!me.dead&&!me.clearing){const a=rows.map(r=>r.split(''));for(const [x,y] of me.cells(me.x,me.y,me.r))if(y>=0&&y<H)a[y][x]=me.k;rows=a.map(r=>r.join(''))}return rows.join('')}
function put(){if(!NET.on||!NET.uid)return;NET.lastPut=Date.now();post({op:'put',id:NET.code+'_'+NET.uid,data:{code:NET.code,uid:NET.uid,name:NET.name,host:NET.host,round:NET.round,startAt:NET.startAt,status:NET.status,t:Date.now(),board:me&&NET.status==='playing'?boardStr():'',lines:me?me.lines:0,dead:!!(me&&me.dead),sent:NET.sent}})}
function lobbyShow(){$('msg').classList.add('hide');$('lobby').classList.remove('hide');renderLobby()}
function renderLobby(){
  const ps=peers();$('lcode').innerHTML=NET.on?`Room code: <b class="bung" style="color:var(--y);font-size:28px">${NET.code}</b><br>Friends join by typing this code.`:'Create a room, or enter a friend\'s code.';
  $('plist').innerHTML=NET.on?`<div>${NET.name} (you)${NET.host?' · host':''}</div>`+ps.map(d=>`<div>${String(d.name||'Friend').replace(/[<>&]/g,'')}${d.host?' · host':''}</div>`).join(''):'';
  $('startOnline').classList.toggle('hide',!(NET.on&&NET.host));$('startOnline').disabled=!ps.length;
  $('lnote').textContent=NET.on?(NET.host?(ps.length?'Up to 4 players. Press Start when everyone is in.':'Waiting for friends…'):'Waiting for the host to start…'):''}
function openRoom(code,host){if(!NET.ok||!NET.uid){$('lnote').textContent='Sign in to the Clubhouse with Google to play friends.';return}
  NET.code=code;NET.host=host;NET.round=0;NET.status='lobby';NET.on=true;NET.sent=[];NET.joined=-1;post({op:'watch',code});put();clearInterval(NET.hb);NET.hb=setInterval(put,4000);renderLobby()}
function leaveRoom(){NET.on=false;clearInterval(NET.hb);post({op:'unwatch'});NET.docs=[];running=false;$('lobby').classList.add('hide');$('msg').classList.remove('hide');$('go').textContent='Play bots'}
function startOnline(round,list){
  NET.round=round;NET.status='playing';NET.sent=[];NET.joined=round;
  setupOnline(list);me.reset();running=true;over=false;last=performance.now();$('lobby').classList.add('hide');$('msg').classList.add('hide');put();upd()}
function setupOnline(list){
  document.body.dataset.n=list.length;$('bots').innerHTML='';me=new P($('cm'));me.name='You';players=[me];remotes=[];
  me.onSound=(w,n)=>SND[w](n);
  list.forEach(d=>{const el=document.createElement('div');el.className='board bot';el.innerHTML=`<div class="lbl"><span></span> · lines <b>0</b></div><canvas width="200" height="400"></canvas>`;$('bots').appendChild(el);
    const r={uid:d.uid,name:String(d.name||'Friend').slice(0,10),el,cv:el.querySelector('canvas'),lb:el.querySelector('b'),board:'',lines:0,dead:false};el.querySelector('span').textContent=r.name;remotes.push(r)});
  me.onSend=n=>{const t=remotes.filter(r=>!r.dead);if(!t.length)return;const r=t[Math.random()*t.length|0];NET.sent=NET.sent.concat([{id:NET.uid+'-'+Date.now()+'-'+(Math.random()*1e4|0),to:r.uid,n,ts:Date.now()}]).slice(-12);flash('Sent '+n+' to '+r.name);put()}}
function onDocs(){
  if(!NET.on)return;
  if(!running){renderLobby();
    if(!NET.host){const h=NET.docs.find(d=>d.code===NET.code&&d.host&&fresh(d)&&d.status==='playing'&&d.round>NET.joined&&Date.now()-d.startAt<20000);
      if(h){const list=peers();if(list.length){NET.startAt=h.startAt;NET.seen.clear();startOnline(h.round,list)}}}
    return}
  for(const r of remotes){const d=NET.docs.find(x=>x.code===NET.code&&x.uid===r.uid);
    if(!d||!fresh(d)){r.dead=true}else{r.board=d.board||'';r.lines=d.lines||0;r.dead=!!d.dead;
      for(const s of d.sent||[]){if(s.to===NET.uid&&!NET.seen.has(s.id)&&s.ts>=NET.startAt-1000){NET.seen.add(s.id);me.garb+=s.n;flash('Incoming '+s.n+' from '+r.name)}}}}
}
function drawRemote(r){const c=r.cv.getContext('2d'),s=r.cv.width/W;c.clearRect(0,0,r.cv.width,r.cv.height);c.strokeStyle='rgba(255,255,255,.05)';
  for(let i=0;i<r.board.length;i++){const ch=r.board[i];if(ch==='.')continue;const x=i%W,y=i/W|0;c.fillStyle=COL[ch]||'#fff';c.fillRect(x*s+1,y*s+1,s-2,s-2);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x*s+1,y*s+1,s-2,3)}
  r.lb.textContent=r.lines;r.el.classList.toggle('dead',r.dead)}
