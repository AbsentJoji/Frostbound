// Online: co-op multiplayer (host a world, join a friend, sync players and blocks).
'use strict';
// ---------- loop ----------
let last=performance.now();
// ---------- co-op (live multiplayer) ----------
const WSURL=API.replace(/^http/,'ws')+'/ws';
let NET=null,netApplying=false,mobSeq=0,lootTo=0,curMob=null;const peers=new Map();
const isGuest=()=>!!(NET&&NET.role==='guest'),netOn=()=>!!(NET&&NET.ws.readyState===1);
function netSend(o){if(netOn())NET.ws.send(JSON.stringify(o))}
function netQueueTile(x,y,v){if(NET&&!netApplying)NET.q.push(x,y,v)}
function netConnect(role,code,onMsg,onErr){return new Promise(async(res,rej)=>{
 try{await api('/healthz')}catch(e){}
 let a;try{a=await ensureAcct()}catch(e){return rej(new Error('Could not reach the game server. Try again in a minute.'))}
 let ws;try{ws=new WebSocket(WSURL)}catch(e){return rej(e)}
 const n={ws,role:role==='join'?'guest':'host',code:null,q:[],pT:0,mT:0,fT:0,ok:false};let done=false;
 const tm=setTimeout(()=>{if(!done){done=true;try{ws.close()}catch(e){}rej(new Error('The server took too long to answer. Try again.'))}},20000);
 ws.onopen=()=>ws.send(JSON.stringify({t:'hello',token:a.token,role,code,name:(SET.name||'Explorer'),char:SET.char}));
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(er){return}
  if(!done){if(m.t==='err'){done=true;clearTimeout(tm);return rej(new Error(m.msg))}if(m.t==='hosting'||m.t==='joined'){done=true;clearTimeout(tm);n.ok=true;n.code=m.code||code;n.pid=m.pid||0;n.hostName=m.host;NET=n;res(m);return}}
  onMsg(m)};
 ws.onclose=()=>{clearTimeout(tm);if(!done){done=true;rej(new Error('Could not connect. Try again in a minute.'))}else if(NET===n){onErr&&onErr()}};
 ws.onerror=()=>{}})}
// --- peers ---
function peerFrom(m){let pe=peers.get(m.from);if(!pe){pe={pid:m.from,name:m.name||'Friend',char:m.char||{g:'m',s:1,h:1,c:0},x:0,y:0,tx:0,ty:0,w:.65*BK,h:1.75*BK,vx:0,vy:0,face:1,hp:20,inv:0,kb:0,onGround:true,remote:m.from,armor:[],seen:0};peers.set(m.from,pe)}return pe}
function applyPeerState(m){const pe=peerFrom(m);if(!pe.seen){pe.x=m.x;pe.y=m.y}pe.seen=performance.now();pe.tx=m.x;pe.ty=m.y;pe.vx=m.vx;pe.vy=m.vy;pe.face=m.f;pe.amt=m.a;pe.ph=m.ph;pe.ang=m.ang;pe.back=m.bk;pe.air=m.air;pe.held=m.held;pe.armor=(m.ar||[]).map(id=>id?{id}:null);pe.hp=m.hp;pe.onGround=!m.air;pe.hurt=m.hu;if(m.name)pe.name=m.name;if(m.char)pe.char=m.char;pe.pk=m.pk}
function updatePeers(dt){const now=performance.now();for(const [id,pe] of [...peers])if(pe.seen&&now-pe.seen>12000)peers.delete(id);for(const pe of peers.values()){const k=Math.min(1,dt*14);pe.x+=(pe.tx-pe.x)*k;pe.y+=(pe.ty-pe.y)*k;if(Math.abs(pe.tx-pe.x)>6||Math.abs(pe.ty-pe.y)>6){pe.x=pe.tx;pe.y=pe.ty}}}
function drawPeers(){for(const pe of peers.values()){if(!pe.seen||pe.hp<=0)continue;ctx.save();ctx.translate(Math.round((pe.x+pe.w/2)*TS),Math.round((pe.y+pe.h)*TS));ctx.scale((pe.face||1)*BK,BK);
  if(pe.pk){const big=pe.pk===2,c=big?['#b89470','#e6d3b4','#7d5f42']:['#8a5a34','#b07a48','#5a3a20'],F=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};F(-8,-19,6,12,'#141826');F(-7,-18,4,10,c[0]);F(-7,-18,1,10,c[1]);F(-7,-15,4,1,c[2])}
  drawChar(ctx,{char:pe.char,ph:pe.ph||0,amt:pe.amt||0,air:pe.air,armAng:pe.ang??.12,backAng:pe.back??-.12,held:pe.held,armor:pe.armor,hurt:pe.hurt,t:performance.now()/1000});ctx.restore();
  drawTag(pe.name,(pe.x+pe.w/2)*TS,pe.y*TS-(pe.armor[0]?11:7),'#9cf0ff')}}
function drawTag(nm,x,y,col){if(!nm)return;ctx.font='600 7px Fredoka,sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';const w=ctx.measureText(nm).width+6;
 ctx.fillStyle='rgba(8,14,32,.55)';ctx.fillRect(Math.round(x-w/2),Math.round(y-9),Math.round(w),9);ctx.fillStyle=col||'#ffffff';ctx.fillText(nm,x,y-.5);ctx.textAlign='left';ctx.textBaseline='alphabetic'}
// --- messages ---
function netTick(dt){if(!NET)return;updatePeers(dt);if(!netOn())return;
 NET.pT-=dt;if(NET.pT<=0){NET.pT=1/12;const p=P;netSend({t:'p',x:+p.x.toFixed(3),y:+p.y.toFixed(3),vx:+p.vx.toFixed(2),vy:+p.vy.toFixed(2),f:p.face,a:+(p.amt||0).toFixed(2),ph:+((p.walkT||0)*11).toFixed(2),ang:+(p.lastAng||0).toFixed(2),bk:+(p.lastBack||0).toFixed(2),air:!p.onGround&&!p.wet&&!p.rope,held:inv[sel]&&inv[sel].id||null,ar:armor.map(a=>a&&a.id),hp:p.hp,hu:p.hitT>0,pk:hasAcc('big_pack')?2:hasAcc('backpack')?1:0,name:SET.name||'Explorer',char:SET.char})}
 NET.fT-=dt;if(NET.fT<=0&&NET.q.length){NET.fT=.1;netSend({t:'set',c:NET.q});NET.q=[]}
 if(NET.role==='host'&&peers.size){NET.mT-=dt;if(NET.mT<=0){NET.mT=1/8;sendMobs()}}}
function sendMobs(){const L=[];for(const m of mobs){let near=false;for(const pe of peers.values())if(Math.abs(pe.x-m.x)<50&&Math.abs(pe.y-m.y)<40){near=true;break}if(!near)continue;
  const fl=(m.baby?1:0)|(m.shorn>0?2:0)|(m.onGround?4:0)|(m.love>0?8:0)|(m.keep?16:0);const e=[m.id,m.type,+m.x.toFixed(2),+m.y.toFixed(2),m.face,Math.ceil(m.hp),m.max,+(m.vx||0).toFixed(1),fl,m.st||''];
  if(m.seg)e.push(m.seg.map(s=>+s.x.toFixed(2)+','+(+s.y.toFixed(2))).join(';'),+(m.ang||0).toFixed(2));L.push(e)}
 netSend({t:'mobs',m:L,time,day,s:bossShots.map(s=>[+s.x.toFixed(2),+s.y.toFixed(2),+s.vx.toFixed(1),+s.vy.toFixed(1),s.g,s.c,s.r,s.shape||'']),z:hazards.map(z=>[z.k,+z.x.toFixed(2),z.y,+z.t.toFixed(2),z.warn,z.life,z.c||''])})}
function applyMobs(msg){time=msg.time;day=msg.day;const old=new Map(mobs.map(m=>[m.id,m]));const out=[];
 for(const e of msg.m){const [id,type,x,y,face,hp,max,vx,fl,st,seg,ang]=e;if(!MOB[type])continue;let g=old.get(id);
  if(!g){const d=MOB[type];g={id,type,x,y,w:d.w,h:d.h,vx:0,vy:0,hp,max,face,hurt:0,hpShow:0,walkT:0,t:0,ghost:1,flap:0,ph:Math.random()*6};if(fl&1){g.baby=true;g.w*=.6;g.h*=.6}}
  if(hp<g.hp){g.hurt=.2;g.hpShow=3}g.tx=x;g.ty=y;g.face=face;g.hp=hp;g.max=max;g.vx=vx;g.st=st;g.onGround=!!(fl&4);g.shorn=fl&2?1:0;g.love=fl&8?1:0;g.keep=!!(fl&16);if(MOB[type].boss)g.boss=1;
  if(seg){const pts=seg.split(';').map(q=>{const [a,b]=q.split(',');return{x:+a,y:+b}});if(!g.seg||g.seg.length!==pts.length)g.seg=pts;g.tseg=pts;g.ang=ang}
  out.push(g)}
 mobs=out;bossShots=msg.s.map(([x,y,vx,vy,g,c,r,shape])=>({x,y,vx,vy,g,c,r,shape,dmg:0,life:1}));hazards=(msg.z||[]).map(([k,x,y,t,warn,life,c])=>({k,x,y,t,warn,life,c,hit:{}}))}
function ghostTick(dt){for(const g of mobs){if(g.tx==null){g.tx=g.x;g.ty=g.y}const k=Math.min(1,dt*10);g.x+=(g.tx-g.x)*k;g.y+=(g.ty-g.y)*k;g.hurt-=dt;g.hpShow-=dt;g.t=(g.t||0)+dt;g.flap=(g.flap||0)+dt*20;g.ph=(g.ph||0)+dt;
  if(g.onGround&&Math.abs(g.vx)>.2)g.walkT+=dt;if(g.tseg)for(let i=0;i<g.seg.length;i++){g.seg[i].x+=(g.tseg[i].x-g.seg[i].x)*k;g.seg[i].y+=(g.tseg[i].y-g.seg[i].y)*k}}}
function applyTiles(c){netApplying=true;for(let i=0;i+2<c.length;i+=3){const x=c[i],y=c[i+1],v=c[i+2];if(x<0||y<0||x>=W||y>=H)continue;world.t[y*W+x]=v;if(v===T.WATER)world.wl[y*W+x]=8;else world.wl[y*W+x]=0;lightDirty=true}netApplying=false}
function netMsg(m){
 if(m.t==='p'){applyPeerState(m);return}
 if(m.t==='set'){applyTiles(m.c||[]);return}
 if(m.t==='join'){const pe=peerFrom(m);pe.name=m.name||'Friend';if(m.char)pe.char=m.char;toast(`${pe.name} joined the world!`,'#9cf0ff');
  if(NET.role==='host')netSend({t:'world',to:m.from,seed:world.seed,ver:world.ver||1,tl:b64(world.t),wl:b64(world.wl),boxes:world.boxes,time,day,spawn:world.spawn,vl:(world.vill||[]).map(v=>v.on?1:0),players:[{pid:0,name:SET.name||'Explorer',char:SET.char},...[...peers.values()].filter(q=>q.pid!==m.from).map(q=>({pid:q.pid,name:q.name,char:q.char}))]});return}
 if(m.t==='leave'){const pe=peers.get(m.from);if(pe)toast(`${pe.name} left the world`,'#c8d8ff');peers.delete(m.from);return}
 if(m.t==='box'){if(m.by!=null&&NET.role!=='host'&&m.by===NET.pid)return;world.boxes[m.k]=m.items;if(NET.role==='host')netSend({t:'box',k:m.k,items:m.items,by:m.from});if(invOpen&&openBox===m.k){boxSent=JSON.stringify(m.items);renderInv()}return}
 if(m.t==='boxo'){const who=m.by!=null?m.by:m.from;if(m.on)boxLocks[m.k]={who,t:performance.now()};else if(boxLocks[m.k]&&boxLocks[m.k].who===who)delete boxLocks[m.k];if(NET.role==='host')netSend({t:'boxo',k:m.k,on:m.on,by:m.from});return}
 if(m.t==='tdrop'){const q=m.d||{};if(m.by!=null&&NET.role!=='host'&&m.by===NET.pid)return;if(IT[q.id]&&q.n>0&&q.n<=999){drops.push({id:q.id,n:q.n|0,x:+q.x,y:+q.y,vx:+q.vx||0,vy:+q.vy||0,t:0,ph:Math.random()*6,nid:q.nid,w:q.w});if(NET.role==='host')netSend({t:'tdrop',d:q,by:m.from})}return}
 if(m.t==='tpick'){if(m.by!=null&&NET.role!=='host'&&m.by===NET.pid)return;const i=drops.findIndex(d=>d.nid===m.nid);if(i>=0){if(m.n>0)drops[i].n=m.n;else drops.splice(i,1)}if(NET.role==='host')netSend({t:'tpick',nid:m.nid,n:m.n,by:m.from});return}
 if(m.t==='chat'){const pe=peers.get(m.from);toast(`${pe?pe.name:'Friend'}: ${String(m.text).slice(0,80)}`,'#e8f2ff');return}
 if(NET.role==='host'){
  if(m.t==='hit'){const mb=mobs.find(o=>o.id===m.id);const pe=peers.get(m.from);if(mb&&pe){lootTo=m.from;hitFromX=pe.x+pe.w/2;try{if(m.px!=null)hitPt={x:+m.px,y:+m.py};hitFire=!!m.fire;hitMob(mb,Math.max(1,Math.min(30,+m.dmg||2)))}finally{lootTo=0;hitFromX=null}}return}
 }else{
  if(m.t==='world'){startGuest(m);return}
  if(m.t==='mobs'){if(gameOn)applyMobs(m);return}
  if(m.t==='dmg'){if(P&&P.hp>0){hurtPlayer(m.n,m.why);if(P.hp>0&&m.sx!=null){P.vx=(Math.sign(P.x+P.w/2-m.sx)||1)*3.6;P.vy=Math.min(P.vy,-3);P.kb=.12}}return}
  if(m.t==='loot'){for(const [id,n,x,y] of m.items||[])if(IT[id])spawnDrop(id,n,x,y);return}
  if(m.t==='kill'){const fake={type:m.type};if(MOB[m.type]){onKill(fake);if(MOB[m.type].boss){unlock('boss');unlock('boss_'+m.type);if(['alpha','titan','wraith','worm'].every(t=>ACHS['boss_'+t]))unlock('boss_all')}}return}
 }}
let hitFromX=null,lootBuf=null;
function netLost(){const ov=document.getElementById('overlay');
 if(isGuest()){save();NET=null;peers.clear();paused=true;document.getElementById('ovbox').innerHTML=`<h2>Disconnected</h2><p style="font-size:18px;color:#bcd3f0">The host closed their world or the connection dropped. Your items are saved for next time you join.</p><button class="btn" id="bBackT">Back to title</button>`;ov.classList.remove('hidden');document.getElementById('bBackT').onclick=()=>location.reload()}
 else{NET=null;peers.clear();toast('Co-op connection closed. Your friends were disconnected.','#ff9a8a')}}
// --- host ---
async function startHosting(btn){if(NET){return}if(btn){btn.disabled=true;btn.textContent='Opening your world...'}
 try{await netConnect('host',null,netMsg,netLost);toast(`Your world is open! Friends join with code ${NET.code}`,'#9cf0ff')}catch(e){toast(e.message,'#ff9a8a')}
 if(btn)openInvite()}
function stopHosting(){if(NET&&NET.role==='host'){const n=NET;NET=null;peers.clear();try{n.ws.close()}catch(e){}toast('Your world is closed to friends','#c8d8ff')}}
function openInvite(){const on=NET&&NET.role==='host';
 panelOpen(`<h2>Play with friends</h2>${on?`<p style="font-size:18px;color:#bcd3f0;margin:4px 0">Your world is open. Friends join with your code:</p><div style="font-size:40px;letter-spacing:6px;color:#ffd66b;margin:6px 0 10px">${NET.code}</div><p style="color:#bcd3f0;margin:0 0 8px">${peers.size?'Playing now: '+[...peers.values()].map(p=>escapeHtml(p.name)).join(', '):'Nobody has joined yet.'}</p><button class="btn alt" id="bStopH">Close my world</button>`
  :`<p style="font-size:18px;color:#bcd3f0;margin:4px 0 10px">Open this world so up to 3 friends can join you live. They need your friend code.</p><button class="btn" id="bOpenH">Open my world</button>`}`,openSettings);
 const o=document.getElementById('bOpenH');if(o)o.onclick=()=>startHosting(o);const s=document.getElementById('bStopH');if(s)s.onclick=()=>{stopHosting();openInvite()}}
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// --- guest ---
function openJoin(){panelOpen(`<h2>Join a friend</h2><p style="font-size:18px;color:#bcd3f0;margin:4px 0 10px">Ask your friend to open their world (Settings, then Play with friends) and type their code here.</p>
 <input id="jCode" maxlength="6" placeholder="ABC123" style="font:600 28px Fredoka,sans-serif;text-transform:uppercase;letter-spacing:5px;width:200px;text-align:center;padding:6px;border-radius:10px;border:2px solid #4a6aa8;background:#0b1229;color:#fff"><div id="jMsg" style="min-height:24px;color:#ffb0a0;margin:8px 0"></div><button class="btn" id="bJoinGo">Join</button>`);
 const inp=document.getElementById('jCode');inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')go()});setTimeout(()=>inp.focus(),50);
 const go=async()=>{const code=inp.value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code)){document.getElementById('jMsg').textContent='Codes are 6 letters or numbers.';return}
  const b=document.getElementById('bJoinGo');b.disabled=true;b.textContent='Connecting...';document.getElementById('jMsg').style.color='#bcd3f0';document.getElementById('jMsg').textContent='Waking up the server. This can take up to a minute.';
  try{await netConnect('join',code,netMsg,netLost);document.getElementById('jMsg').textContent=`Joining ${NET.hostName}'s world...`}catch(e){document.getElementById('jMsg').style.color='#ffb0a0';document.getElementById('jMsg').textContent=e.message;b.disabled=false;b.textContent='Join'}};
 document.getElementById('bJoinGo').onclick=go}
const coopKey=()=>'frostbound_coop_'+(NET&&NET.code||'x');
function startGuest(m){world=genWorld(m.seed,m.ver);world.t=unb64(m.tl);if((m.ver||1)<4&&m.vl)(world.vill||[]).forEach((v,i)=>{v.on=!!m.vl[i];if(v.on)stampVillage(world,v,false)});world.wl=unb64(m.wl);world.boxes=m.boxes||{};world.spawn=m.spawn||world.spawn;world.hc=1;world.seen=new Uint8Array(W*H).fill(1);world.guest=1;
 for(const q of m.players||[]){const pe=peerFrom({from:q.pid});pe.name=q.name;if(q.char)pe.char=q.char}
 let mine=null;try{mine=JSON.parse(localStorage.getItem(coopKey()))}catch(e){}
 inv=(mine&&mine.inv)||Array(54).fill(null);while(inv.length<54)inv.push(null);armor=(mine&&mine.armor)||[null,null,null];acc=(mine&&mine.acc)||[null,null,null];got=(mine&&mine.got)||{};goalIdx=(mine&&mine.goalIdx)||0;
 time=m.time;day=m.day;P=newPlayer();if(mine&&mine.p)Object.assign(P,mine.p,{x:P.x,y:P.y});
 drops=[];mobs=[];bossShots=[];parts=[];arrows=[];lastPhase='';camX=P.x-VW/S/TS/2;camY=P.y-VH/S/TS/2;lightDirty=true;
 document.getElementById('overlay').classList.add('hidden');document.getElementById('title').classList.add('hidden');
 gameOn=true;paused=false;checkGoals();CYCLE=SET.daylen==='long'?900:480;document.getElementById('gear').classList.remove('hidden');applyMode();document.getElementById('goal').classList.toggle('hidden',!SET.goal);try{ac()}catch(e){}
 toast(`You joined ${NET.hostName}'s world!`,'#9cf0ff')}
function saveGuest(){try{localStorage.setItem(coopKey(),JSON.stringify({inv,armor,acc,got,goalIdx,p:{hp:Math.max(1,P.hp),maxhp:P.maxhp,food:P.food,warm:P.warm,gold:P.gold||0}}))}catch(e){}}
