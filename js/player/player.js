// Player: movement, health, hunger, warmth, armor, death and respawn.
'use strict';
// ---------- player ----------
function newPlayer(){return{x:world.spawn.x,y:world.spawn.y,w:.65*BK,h:1.75*BK,vx:0,vy:0,face:1,hp:20,maxhp:20,g:40,warm:100,food:20,kb:0,inv:0,walkT:0,onGround:false}}
function hurtPlayer(n,why){if(P.remote){if(n>0&&P.hp>0)netSend({t:'dmg',to:P.remote,n,why,sx:curMob?curMob.x+curMob.w/2:null});return}if(P.hp<=0||P.inv>0||n<=0)return;if(!/froze/.test(why))n=Math.max(1,Math.round(n*(1-armorDef()*.04)*(SET.diff==='easy'?.6:SET.diff==='hard'?1.35:1)*(hasAcc('titan_core')?.8:1)));if(P.gold>0){const a=Math.min(P.gold,n);P.gold-=a;n-=a}P.hp=Math.max(0,P.hp-n);P.inv=.6;P.hitT=.22;hitFlash=.35;sfx('hurt');if(SET.shake)shake=.1;
 for(let i=0;i<6;i++)spark((P.x+P.w/2)*TS,(P.y+.6)*TS,'#ff5d6c');if(P.hp<=0)die(why)}
let shake=0,hitFlash=0;
function die(why){stat('deaths');saveAch();mouse.l=false;toggleInv(false);
 document.getElementById('ovbox').innerHTML=`<h2>You died</h2><p style="font-size:20px;color:#bcd3f0">You ${why}. Your items are safe.</p><button class="btn" id="bResp">${world.bed?'Respawn at your bed':'Respawn at the igloo'}</button>`;
 document.getElementById('overlay').classList.remove('hidden');
 document.getElementById('bResp').onclick=()=>{const b=world.bed&&tileAt(world.bed.x,world.bed.y)===T.BEDT?world.bed:null;P.x=b?b.x+.5-P.w/2:world.spawn.x;P.y=b?b.y+1-P.h-.01:world.spawn.y;P.vx=P.vy=0;P.hp=P.maxhp;P.warm=70;P.food=Math.max(P.food||0,14);document.getElementById('overlay').classList.add('hidden')}}
function updatePlayer(dt){
 const p=P;let mv=0;const ctl=!invOpen&&p.hp>0;
 if(ctl){if(keys.KeyA||keys.ArrowLeft)mv-=1;if(keys.KeyD||keys.ArrowRight)mv+=1}
 const storm=isNight()&&!sheltered()?.82:1;
  if(p.kb>0)p.kb-=dt;else{p.run=!!(mv&&(keys.ShiftLeft||keys.ShiftRight||keys.Run)&&p.food>3&&!p.wet);const pen=armor.filter(a=>a&&IT[a.id].mat==='penguin').length;const tgt=mv*6.8*(p.run?1.45:1)*storm*(p.wet?.55+pen*.2:1)*(hasAcc('swift')?1.35:1);p.vx+=(tgt-p.vx)*Math.min(1,dt*(p.onGround?18:9))}
 if(mv)p.face=mv;
 const jk=ctl&&(keys.KeyW||keys.Space||keys.ArrowUp||touchJump);
 if(p.onGround)p.dj=false;
 if(jumpQ&&ctl&&!p.onGround&&!p.wet&&!p.hook&&hasAcc('wings')&&!p.dj){p.dj=true;p.vy=-10.5;for(let i=0;i<8;i++)parts.push({x:(p.x+p.w/2)*TS,y:(p.y+p.h)*TS,vx:(Math.random()-.5)*80,vy:20,life:.4,c:'#dff4ff',s:2});sfx('place')}
 jumpQ=false;
 if(hasAcc('wraith_veil')&&jk&&!p.onGround&&!p.wet&&!p.rope&&p.vy>1.6){p.vy=1.6;p.glide=1;if(Math.random()<.3)parts.push({x:(p.x+p.w/2)*TS+(Math.random()-.5)*10,y:(p.y+p.h)*TS,vx:(Math.random()-.5)*20,vy:15,life:.5,c:Math.random()<.5?'#8affc8':'#b88aff',s:1})}else p.glide=0;
 if(hasAcc('claws')&&!p.onGround&&!p.wet&&mv){const wx=mv>0?Math.floor(p.x+p.w+.08):Math.floor(p.x-.08);if(solidAt(wx,Math.floor(p.y+p.h*.5))){p.dj=false;if(jk)p.vy=-4.6;else p.vy=Math.min(p.vy,1.2);p.climb=true}else p.climb=false}else p.climb=false;
 if(p.hook&&p.hook.on){const dx=p.hook.x-(p.x+p.w/2),dy=p.hook.y-(p.y+.4),d=Math.hypot(dx,dy);p.hook.t+=dt;
  if(d<1.3||p.hook.t>2.5){p.hook=null;p.vy=Math.min(p.vy,-3)}else{p.vx=dx/d*15;p.vy=dy/d*15-30*dt}}
 {const rx=Math.floor(p.x+p.w/2),onR=tileAt(rx,Math.floor(p.y+.4))===T.ROPE||tileAt(rx,Math.floor(p.y+p.h-.2))===T.ROPE,dn=ctl&&(keys.KeyS||keys.ArrowDown);
  if(onR&&!p.hook&&(jk||dn||!p.onGround)){p.rope=true;p.ropeV=jk?-7:dn?7:0;p.dj=false;p.vx*=.5;p.climbT=(p.climbT||0)+(jk||dn?dt:0)}else{if(p.rope&&jk)p.vy=-8;p.rope=false}}
 if(jk&&!p.climb&&!p.rope&&!(p.hook&&p.hook.on)){if(p.wet){const headWet=tileAt(Math.floor(p.x+p.w/2),Math.floor(p.y+.3))===T.WATER;const fx=p.face>0?Math.floor(p.x+p.w+.15):Math.floor(p.x-.15),edge=solidAt(fx,Math.floor(p.y+p.h-.2))||solidAt(fx,Math.floor(p.y+p.h*.5));if(p.hitWall||!headWet||edge)p.vy=Math.min(p.vy,edge||p.hitWall?-9.8:-7.6);else p.vy=Math.max(p.vy-40*dt,-4.5)}else if(p.onGround){p.vy=-13.6;p.dj=false}}
 if(ctl&&mv&&p.onGround&&!p.rope&&!p.wet&&p.vy>=0){const fx=mv>0?Math.floor(p.x+p.w+.06):Math.floor(p.x-.06),fy=Math.floor(p.y+p.h-.05);
  if(solidAt(fx,fy)&&!solidAt(fx,fy-1)&&!solidAt(fx,fy-2)){const oy=p.y;p.y=fy-p.h-.001;if(hits(p))p.y=oy;else p.x+=mv*.06}}
 physics(p,dt);
 if(p.draw>0)p.draw+=dt;
 updateHook(dt);
 if(p.onGround&&Math.abs(p.vx)>.3)p.walkT+=dt*Math.abs(p.vx)/5.2;
 {const ta=p.rope?0:p.onGround&&Math.abs(p.vx)>.3?clamp(Math.abs(p.vx)/5.2,.6,1.6):0;p.amt=(p.amt||0)+(ta-(p.amt||0))*Math.min(1,dt*10)}
 if(ctl){p.food=Math.max(0,(p.food??20)-dt/55*(p.run?2:1)*(SET.diff==='easy'?.6:SET.diff==='hard'?1.3:1));if(p.food<=0){p.starveT=(p.starveT||0)+dt;if(p.starveT>4){p.starveT=0;hurtPlayer(1,'starved')}}}
 if(ctl)eatTick(dt);
 if(p.inv>0)p.inv-=dt;if(p.hitT>0)p.hitT-=dt;if(hitFlash>0)hitFlash-=dt;
 if(p.y>H)p.y=world.spawn.y;
}
function eatTick(dt){const e=P.eat;if(!e)return;const s=inv[sel];if(!s||s.id!==e.id||sel!==e.slot||P.hp<=0||invOpen){P.eat=null;return}
 e.t+=dt;if(e.t>=e.nx){e.nx+=.27;sfx('eat');for(let i=0;i<3;i++)parts.push({x:(P.x+P.w/2+P.face*.35)*TS,y:(P.y+.45)*TS,vx:(Math.random()-.5)*40+P.face*15,vy:-20-Math.random()*25,life:.45,c:Math.random()<.5?'#f0c890':'#c89a60',s:1})}
 if(e.t>=e.need){const it=IT[e.id];P.food=Math.min(20,P.food+it.food*1.5);P.hp=Math.min(P.maxhp,P.hp+Math.ceil(it.food/3));removeItem(e.id,1);for(let i=0;i<6;i++)spark((P.x+P.w/2+P.face*.4)*TS,(P.y+.4)*TS,'#f0c890');toast(`Ate ${it.name}`);P.eat=null}}
let jumpQ=false,touchJump=false,furnT=0,revT=0,tickT=0,wTick=0;
function reveal(){const sn=world.seen,cx=Math.floor(P.x+P.w/2),cy=Math.floor(P.y+P.h/2);
 for(let y=cy-3;y<=cy+3;y++)for(let x=cx-3;x<=cx+3;x++)if(x>=0&&y>=0&&x<W&&y<H&&(x-cx)**2+(y-cy)**2<=10)sn[y*W+x]=1;
 const q=[[cx,cy,0],[cx,cy-1,0]],vis=new Set();
 while(q.length){const [x,y,d]=q.shift();const k=y*W+x;if(vis.has(k))continue;vis.add(k);
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H)sn[Y*W+X]=1}
  if(d>=9)continue;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;if(!BP[world.t[Y*W+X]].solid&&!vis.has(Y*W+X))q.push([X,Y,d+1])}}}
function shower(){return clamp(noise1((day+time)*3,777)*1.8-.35,0,1)}
function worldTick(){const t=world.t;
 if(world.bio){const night=isNight(),se=season();for(let k=0;k<5;k++){const x=Math.floor(camX+Math.random()*(VW/S/TS));if(x<0||x>=W)continue;const b=world.bio[x];let y=0;while(y<H-1&&!blocksSky(t[y*W+x])&&t[y*W+x]!==T.SNOWL)y++;
  const snowy=b===0||(b===1&&se===0);
  const sw=shower(),falling=snowy&&(night||b===0||sw>.25);
  if(t[y*W+x]===T.SNOWL){if(!falling&&!night&&(b!==0||se===1||se===2)&&Math.random()<.3)setTile(x,y,T.AIR)}
  else if(falling&&Math.random()<(night?1:.15+sw*.7)&&y>0&&t[(y-1)*W+x]===T.AIR&&BP[t[y*W+x]].solid&&BP[t[y*W+x]].full&&Math.random()<.5)setTile(x,y-1,T.SNOWL)}}
 furnT=(furnT||0)+1;const doSlow=furnT%2===0;
 for(const k in (doSlow?world.furn:{})){const F=world.furn[k];if(F.burn>0)F.burn-=.5;const out=F.in&&SMELT[F.in.id],can=out&&(!F.out||(F.out.id===out&&F.out.n<64));
  if(can&&F.burn<=0&&F.fuel){F.burn=F.burnMax=FUEL[F.fuel.id]*2.5;F.fuel.n--;if(!F.fuel.n)F.fuel=null}
  if(can&&F.burn>0){F.prog+=.5;if(F.prog>=2.5){F.prog=0;F.in.n--;if(!F.in.n)F.in=null;if(F.out)F.out.n++;else F.out={id:out,n:1};got[out]=true}}else F.prog=0;
  if(invOpen&&openFurn==k)renderInv()}
 // crops
 if(doSlow)world.crops=world.crops.filter(k=>{const id=t[k];if(!isCrop(id))return false;const x=k%W,y=(k/W)|0,below=t[k+W];
  if(below!==T.FARM&&below!==T.FARMW){return true}
  let wet=below===T.FARMW;if(!wet)for(let a=-4;a<=4&&!wet;a++)for(let b=0;b<=1;b++)if(tileAt(x+a,y+b)===T.WATER){wet=true;break}
  if(wet&&id<T.CROP3&&Math.random()<(season()===2?.03:season()===0?.008:.016)){t[k]=id+1;lightDirty=true;if(id+1===T.CROP3&&below===T.FARMW)t[k+W]=T.FARM}return true});
 // nests hatch
 for(const k in (doSlow?world.nests:{})){const n=world.nests[k];n.t-=.5;if(n.t<=0){delete world.nests[k];if(t[k]===T.NEST){t[k]=T.AIR;lightDirty=true;const x=k%W,y=(k/W)|0;
   if(Math.hypot(x-P.x,y-P.y)<60){if(n.type==='bird')spawnBird(x,y);else spawnMob('hen',x,y+1);const b=mobs[mobs.length-1];b.keep=true;makeBaby(b,150)}}}}
 // water flow (Minecraft-style levels: 8 = source, 7..1 flowing)
 const wl=world.wl,cx=Math.floor(P.x),cy=Math.floor(P.y),ch=[],open=id=>id===T.AIR||id===T.TGRASS||isCrop(id)||id===T.TORCH;
 for(let y=Math.max(1,cy-32);y<=Math.min(H-2,cy+32);y++)for(let x=Math.max(1,cx-48);x<=Math.min(W-2,cx+48);x++){const k=y*W+x,id=t[k];
  const cur=id===T.WATER?wl[k]:open(id)?0:-1;if(cur<0||cur===8)continue;
  let tg=t[k-W]===T.WATER?7:0;
  for(const d of [-1,1]){const n=k+d;if(t[n]!==T.WATER)continue;const bn=t[n+W];if(BP[bn].solid||(bn===T.WATER&&wl[n+W]===8))tg=Math.max(tg,wl[n]-1)}
  if(tg!==cur)ch.push(k,tg)}
 for(let i=0;i<ch.length;i+=2){const k=ch[i],v=ch[i+1];if(v>0){t[k]=T.WATER;wl[k]=v}else{t[k]=T.AIR;wl[k]=0}lightDirty=true}
}
let mapOpen=false;
const MAPC={61:'#8a8a90',62:'#6a6a74',63:'#a87a48',64:'#6a4428',65:'#7a7a84',54:'#4ac8c0',55:'#3ae0d0',56:'#d0e4ea',57:'#40d8d8',58:'#a898ff',59:'#d0d8e8',60:'#ffd040',53:'#8a6440',52:'#6a4a2e',51:'#ff4a6a',46:'#e2c68a',47:'#c89a5c',48:'#4a9650',49:'#ece6d6',50:'#9a7a4a',41:'#5fae4a',42:'#2f8a44',43:'#ffffff',44:'#a89cff',45:'#c8a468',0:null,1:'#eef4fb',2:'#7a5a44',3:'#7d838d',4:'#46507a',5:'#2b2b31',6:'#c98a5a',7:'#4fd3f2',8:'#ff9fe0',9:'#6a4a2e',10:'#2f6b55',11:'#b48450',12:'#8a5a32',13:'#5a5d64',14:'#ffd36a',15:'#ff8a2a',16:'#dfe9f3',17:'#9fd4f0',18:'#222228',19:'#8a5a32',20:'#8a5a32',21:'#5f9fd4',22:'#3a2a52',23:'#5dff9e',24:'#a8743f',25:'#bfe3ff',26:'#d2763e',27:'#ffd84a',28:'#ff4a2a',29:'#c04a20',30:'#ffe08a',31:'#3a7ad0',32:'#b8cc98',33:'#5a4030',34:'#4a3428',35:'#7fbf6a',36:'#7fbf6a',37:'#7fbf6a',38:'#f0cf5a',39:'#8a6440',40:'#c0303a'};
const MV={z:1,x:0,y:0,K:4};
function mapFit(){const v=document.getElementById('mapv');return Math.min(v.clientWidth/(W*MV.K),v.clientHeight/(H*MV.K))}
function mapApply(){const v=document.getElementById('mapv'),c=document.getElementById('mapc'),cw=W*MV.K*MV.z,ch=H*MV.K*MV.z;
 MV.x=cw<v.clientWidth?(v.clientWidth-cw)/2:clamp(MV.x,v.clientWidth-cw,0);MV.y=ch<v.clientHeight?(v.clientHeight-ch)/2:clamp(MV.y,v.clientHeight-ch,0);c.style.transform=`translate(${MV.x}px,${MV.y}px) scale(${MV.z})`}
function mapZoom(f,px,py){const v=document.getElementById('mapv');if(px==null){px=v.clientWidth/2;py=v.clientHeight/2}const nz=clamp(MV.z*f,mapFit(),3.5);const wx=(px-MV.x)/MV.z,wy=(py-MV.y)/MV.z;MV.z=nz;MV.x=px-wx*nz;MV.y=py-wy*nz;mapApply()}
function mapCenter(z){const v=document.getElementById('mapv');if(z)MV.z=z;MV.x=v.clientWidth/2-(P.x+P.w/2)*MV.K*MV.z;MV.y=v.clientHeight/2-(P.y+P.h/2)*MV.K*MV.z;mapApply()}
function drawWorldMap(){const K=MV.K,c=document.getElementById('mapc');c.width=W*K;c.height=H*K;const g=c.getContext('2d'),sn=world.seen,t=world.t,dl=daylight();
 let top=H;for(let x=0;x<W;x++)top=Math.min(top,world.surf[x]);
 const sky=g.createLinearGradient(0,0,0,(top+30)*K);sky.addColorStop(0,rgb(mixc([8,12,32],[86,150,222],dl)));sky.addColorStop(1,rgb(mixc([26,34,66],[196,224,246],dl)));g.fillStyle=sky;g.fillRect(0,0,W*K,(top+40)*K);
 g.fillStyle='#0a0e18';for(let x=0;x<W;x++){const s0=world.surf[x];g.fillRect(x*K,(s0+1)*K,K,(H-s0)*K)}
 // clouds drift across the sky
 g.save();g.globalAlpha=.45+.4*dl;g.imageSmoothingEnabled=true;for(let k=0;k<14;k++){const im=CLOUDS[k%CLOUDS.length],r=mulberry32(k*31+7),cx=((r()*W+time*W*.6+day*37)%(W+40))-20,cy=Math.max(2,top-10-r()*26);g.drawImage(im,cx*K,cy*K,im.width*K/9,im.height*K/9)}g.restore();
 g.imageSmoothingEnabled=true;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!sn[i])continue;const id=t[i];
  if(id===T.AIR||!TEX[id]){const bk=world.back[i];if(bk&&BACK[bk])g.drawImage(BACK[bk],x*K,y*K,K,K);else if(y>world.surf[x]){g.fillStyle='#181e30';g.fillRect(x*K,y*K,K,K)}continue}
  g.drawImage(TEX[id],x*K,y*K,K,K)}
 // fog edge for unexplored ground
 g.imageSmoothingEnabled=false;
 // layer labels
 g.font=`600 ${K*3.2}px Fredoka,sans-serif`;g.textAlign='right';g.fillStyle='rgba(220,235,255,.55)';const lab=(txt,yy)=>{g.fillText(txt,W*K-K*3,yy*K)};lab('Surface',top+4);lab('Caverns',150);lab('Deep Caves',205);lab('The Void',H-8);
 const pin=(x,y,col,txt,shape)=>{g.save();g.translate(x*K,y*K);g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.arc(0,0,K*2.6,0,7);g.fill();g.fillStyle=col;if(shape==='house'){g.fillRect(-K*1.5,-K*.5,K*3,K*2);g.beginPath();g.moveTo(-K*2,-K*.4);g.lineTo(0,-K*2.2);g.lineTo(K*2,-K*.4);g.fill()}else{g.beginPath();g.arc(0,0,K*1.7,0,7);g.fill()}
  if(txt){g.font=`600 ${K*3}px Fredoka,sans-serif`;g.textAlign='center';const w=g.measureText(txt).width+K*2;g.fillStyle='rgba(8,14,32,.75)';g.fillRect(-w/2,-K*7.2,w,K*3.8);g.fillStyle=col;g.fillText(txt,0,-K*4.3)}g.restore()};
 for(const v of world.vill||[])if(v.on&&sn[(v.y-2)*W+v.x])pin(v.x,v.y-3,'#7affb0','Village','house');
 pin(world.spawn.x,world.spawn.y+1,'#9cc7ff','Igloo','house');if(world.bed)pin(world.bed.x+.5,world.bed.y+.5,'#ff5d6c','Bed');
 if(typeof peers!=='undefined')for(const pe of peers.values())pin(pe.x+.4,pe.y+1,'#ff9ad0',pe.name||'Friend');
 pin(P.x+P.w/2,P.y+P.h/2,'#ffd66b',SET.name||'You')}
function toggleMap(v){mapOpen=v===undefined?!mapOpen:v;document.getElementById('map').classList.toggle('hidden',!mapOpen);if(!mapOpen)return;if(invOpen)toggleInv(false);
 drawWorldMap();requestAnimationFrame(()=>{if(!MV.init){MV.init=1;mapCenter(1)}else mapCenter()})}
{const mv=document.getElementById('mapv');let drag=null;
 document.getElementById('map').addEventListener('mousedown',e=>{if(e.target.id==='map')toggleMap(false)});
 mv.addEventListener('wheel',e=>{e.preventDefault();const r=mv.getBoundingClientRect();mapZoom(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 mv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,mx:MV.x,my:MV.y};mv.classList.add('drag');mv.setPointerCapture(e.pointerId)});
 mv.addEventListener('pointermove',e=>{if(!drag)return;MV.x=drag.mx+e.clientX-drag.x;MV.y=drag.my+e.clientY-drag.y;mapApply()});
 mv.addEventListener('pointerup',()=>{drag=null;mv.classList.remove('drag')});
 document.getElementById('mzi').onclick=()=>mapZoom(1.4);document.getElementById('mzo').onclick=()=>mapZoom(1/1.4);document.getElementById('mzc').onclick=()=>mapCenter(Math.max(MV.z,1.5));document.getElementById('mzx').onclick=()=>toggleMap(false);}
function sheltered(){const cx=Math.floor(P.x+P.w/2);for(let y=Math.floor(P.y)-1;y>=0;y--){const id=tileAt(cx,y);if(BP[id].solid&&id!==T.LEAF)return true}return false}
function daylight(){const t=time;if(t<.6)return 1;if(t<.68)return 1-(t-.6)/.08;if(t<.93)return 0;return(t-.93)/.07}
const isNight=()=>daylight()<.5;
const moonPhase=()=>day%8, fullMoon=()=>isNight()&&moonPhase()===4;
const bioAt=x=>world&&world.bio?world.bio[clamp(Math.floor(x),0,W-1)]:0;
const SEASONS=['Deep Winter','Thaw','Bloom','Frostfall'],SEASONC=['#bfe3ff','#cfe8b0','#9fe08a','#ffc27a'];
const season=()=>Math.floor((day-1)/3)%4;
function updateWarmth(dt){
 heatT-=dt;if(heatT<=0){heatT=.25;heat=0;const cx=P.x+P.w/2,cy=P.y+P.h/2;
  for(let y=Math.floor(cy)-5;y<=cy+5;y++)for(let x=Math.floor(cx)-5;x<=cx+5;x++){const id=tileAt(x,y),d=Math.hypot(x+.5-cx,y+.5-cy);
   if(id===T.FIRE&&d<5.5)heat=Math.max(heat,1);else if(id===T.FURN&&d<4.5)heat=Math.max(heat,.9);else if(id===T.EMBERB&&d<4.5)heat=Math.max(heat,.9);else if(id===T.LANTERN&&d<3.5)heat=Math.max(heat,.6);else if(id===T.TORCH&&d<2.6)heat=Math.max(heat,.5)}}
 const sh=sheltered(),coat=bestCoat()*(hasAcc('amulet')?.5:1),dl=daylight();let d;
 if(heat>0)d=9*heat;else if(!sh&&dl<.5)d=-3.2*coat;else if(!sh&&dl<1)d=-.6*coat;else if(sh&&dl<.5)d=-.35*coat;else d=.6;
 {const bz=bioAt(P.x+P.w/2),se=season();if(d<0)d*=bz===2?0:bz===3?(isNight()?.3:0):bz===1?(se===0?.7:.35):(se===0?1.25:se===2?.8:1);if((bz===2||(bz===3&&!isNight()))&&d<.6&&heat<=0)d=.6}
 P.warm=clamp(P.warm+d*dt,0,100);P.warmD=d;
 if(P.warm<=0){freezeT+=dt;if(freezeT>1.5){freezeT=0;P.inv=0;hurtPlayer(1,'froze in the snowstorm')}}else freezeT=0;
 if(P.warm>35&&P.food>=6&&P.hp<P.maxhp&&P.hp>0){regenT+=dt;if(regenT>(P.food>=17?3:6)){regenT=0;P.hp++;P.food=Math.max(0,P.food-.4)}}else regenT=0;
}
