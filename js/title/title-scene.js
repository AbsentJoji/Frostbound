// Title: the animated title scene (igloo at dawn) and starting the loop.
'use strict';
// ---------- animated title scene: igloo at dawn ----------
let TITLE=null;
function titleCam(){if(VH>VW*1.1)S=Math.max(.75,VW/(24*TS));const vh=VH/S/TS,g=world.surf[W>>1];TITLE.fx=(W>>1)+.5;TITLE.fy=g-.27*vh;camX=TITLE.fx-VW/S/TS/2;camY=TITLE.fy-VH/S/TS/2;lightDirty=true}
function titleScene(seed){try{
 world=genWorld(seed||47514,4);world.seen.fill(1);const sx=W>>1,g=world.surf[sx];
 inv=Array(54).fill(null);got={};armor=[null,null,null];acc=[null,null,null];P=newPlayer();P.x=sx+.2;P.y=g-P.h-.02;P.vx=P.vy=0;P.face=-1;P.onGround=true;P.amt=0;sel=0;if(IT.lantern)inv[0]={id:'lantern',n:1};
 for(const [dx,id] of [[-5,T.TABLE],[2,T.FURN],[4,T.BOX]])if(world.t[(g-1)*W+sx+dx]===T.AIR)world.t[(g-1)*W+sx+dx]=id;
 mobs=[];drops=[];parts=[];arrows=[];hazards=[];bossShots=[];time=.955;mining=null;
 const top=x=>{let y=world.surf[x]-1;while(tileAt(x,y)===T.LOG)y--;return y};
 let ox=null;for(let d=7;d<24&&ox==null;d++)if(tileAt(sx-d,world.surf[sx-d]-1)===T.LOG)ox=sx-d;
 if(ox!=null){spawnBird(ox,top(ox));const o=mobs[mobs.length-1];o.type='owl';o.w=.7;o.h=.7;o.x=ox-.1;o.y=top(ox)+.3;o.face=1;o.perch=1}
 const put=(type,x,face,lo,hi)=>{spawnMob(type,x,world.surf[x]);const m=mobs[mobs.length-1];m.face=face;m.onGround=true;m.tw={lo:sx+lo,hi:sx+hi,gy:world.surf[x]};m.timer=1+Math.random()*3};
 put('ram',sx+8,-1,6,11);put('wolf',sx-9,1,-12,-6);put('ram',sx+13,1,11,17);
 TITLE={t:0};resize();titleCam();document.getElementById('title').classList.add('scene');
}catch(e){TITLE=null;document.getElementById('title').classList.remove('scene')}}
function titleTick(dt){TITLE.t+=dt;time=.955;
 for(const m of mobs){if(m.perch){m.flap=0;continue}const w=m.tw;if(!w)continue;m.timer-=dt;
  if(m.timer<=0){m.dir=Math.random()<.45?0:(Math.random()<.5?-1:1);m.timer=m.dir?1.5+Math.random()*2.5:2+Math.random()*4;if(m.dir)m.face=m.dir}
  m.vx=0;if(m.dir){const sp=m.type==='wolf'?1.1:.7,nx=m.x+m.dir*sp*dt,ex=Math.floor(nx+(m.dir>0?m.w:0));
   if(nx<w.lo||nx+m.w>w.hi+1||world.surf[ex]!==w.gy){m.dir=0;m.timer=1+Math.random()*2}else{m.x=nx;m.vx=m.dir*sp;m.walkT+=dt}}}}
titleScene();
window.__inv=()=>inv;window.__fb={get P(){return P},get world(){return world},get mobs(){return mobs},addItem:(i,n)=>addItem(i,n),setTime:v=>time=v,spawnMob,get inv(){return inv}};
requestAnimationFrame(loop);
