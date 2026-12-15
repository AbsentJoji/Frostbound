// Bosses: Glacier Titan behavior.
'use strict';
// ----- Glacier Titan -----
function titanAI(m,dt,dx,dy,dist,mad){const D=MOB.titan;let tv=0;m.sc=(m.sc==null?3:m.sc)-dt;m.tc=(m.tc==null?2:m.tc)-dt;const cx=m.x+m.w/2;
 if(m.st==='wind'){m.wt-=dt;if(m.wt<=0){m.st='air';m.vy=-13.4;m.vx=clamp((m.lx-cx)/.75,-9,9);m.kb=.3}}
 else if(m.st==='air'){if(m.onGround&&m.kb<=0){m.st='stuck';m.stt=mad?1.4:2;m.sc=mad?4:6;snd('roar',m);shake=SET.shake?.5:0;m.vx=0;
   for(let k=0;k<30;k++)parts.push({x:cx*TS+(Math.random()-.5)*60,y:(m.y+m.h)*TS,vx:(Math.random()-.5)*180,vy:-40-Math.random()*110,life:.8,c:Math.random()<.5?'#bfe9ff':'#e8f8ff',s:2});
   const fy=m.y+m.h,seen={};hurtBox(cx-3,fy-1.2,6,1.4,7,'were crushed by the Glacier Titan',seen,{x:cx,y:fy-.6});
   wormSafe=wormSafe||WORMSAFE();const NAT=new Set([T.SNOW,T.DIRT,T.STONE,T.DEEP,T.ICE,T.SAND,T.GRASS,T.JGRASS].filter(v=>v!=null));
   for(const dir of [-1,1])for(let i=1,st={x:cx,y:fy};i<=9;i++){const x=cx+dir*(1.4+i*1.1),gy=groundY(x,fy-1);if(!spOK(st,x,gy))break;addSpike(Math.floor(x)+.5,gy,.08*i,5,'were caught in the Titan\'s shockwave');
    if(i>2&&i<7&&Math.random()<.3&&NAT.has(tileAt(Math.floor(x),gy))){setTile(Math.floor(x),gy,T.AIR);debris(Math.floor(x),gy,T.STONE,5)}}
   const pc=pcxOf();let drips=0;for(let k=0;k<12&&drips<(mad?7:4);k++){const x=pc+(Math.random()-.5)*12,cy2=ceilY(x,P.y);if(cy2!=null&&cy2>P.y-12){addDrip(Math.floor(x)+.5,cy2,.5+Math.random()*.9);drips++}}}}
 else if(m.st==='stuck'){m.stt-=dt;tv=0;if(m.stt<=0)m.st='go'}
 else if(m.st==='throwW'){m.tw-=dt;tv=0;if(m.tw<=0){m.st='go';const sx=cx+m.face*.6,sy=m.y+.2,t=.9;bossShoot(sx,sy,(pcxOf()-sx)/t,(P.y+P.h/2-sy)/t-10*t,{g:20,c:'#bfe9ff',dmg:5,r:6,shape:'rock',why:'were flattened by a thrown glacier'})}}
 else{tv=Math.sign(dx)*(mad?1.6:D.speed);if(Math.abs(dx)<1.5)tv=0;
  if(m.sc<=0&&m.onGround&&dist<14){m.st='wind';m.wt=mad?.7:.95;m.lx=pcxOf();tv=0;const gy=groundY(m.lx,P.y+P.h-1);if(gy!=null)addMark(m.lx,gy,m.wt+.8)}
  else if(m.tc<=0&&dist>4&&dist<16){m.tc=mad?3:5;m.st='throwW';m.tw=.7;tv=0}}
 if(m.kb>0)m.kb-=dt;else m.vx+=(tv-m.vx)*Math.min(1,dt*4);if(Math.abs(dx)>.5&&m.st!=='stuck')m.face=Math.sign(dx);
 if(m.st!=='stuck')bossContact(m,D.dmg,D.why);physics(m,dt);if(m.hitWall&&m.st==='go'){wormSafe=wormSafe||WORMSAFE();const fx=m.face>0?Math.floor(m.x+m.w+.1):Math.floor(m.x-.1);let br=0;for(let y=Math.floor(m.y);y<=Math.floor(m.y+m.h-.05);y++){const id=tileAt(fx,y);if(id!==T.AIR&&BP[id].solid&&!wormSafe.has(id)){setTile(fx,y,T.AIR);debris(fx,y,id,4);br=1}}if(br){sfx('break');if(SET.shake)shake=Math.max(shake,.1)}}if(m.onGround&&Math.abs(m.vx)>.2)m.walkT+=dt}
const pcxOf=()=>P.x+P.w/2;
