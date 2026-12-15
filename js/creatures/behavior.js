// Creatures: how wolves, bats and vultures act; babies growing up; cactus damage.
'use strict';
function wolfAI(m,dt,dx,dy,dist){const D=MOB.wolf,side=Math.sign(-dx)||1;m.st=m.st||'stalk';m.lt=(m.lt==null?2+Math.random()*3:m.lt);let tv=0;
 if(m.st==='retreat'){m.rt-=dt;tv=side*3.2;if(m.rt<=0){m.st='stalk';m.lt=2.5+Math.random()*3}}
 else if(m.st==='crouch'){m.cr-=dt;tv=0;m.face=Math.sign(dx)||m.face;if(m.cr<=0&&m.onGround){m.vy=-6.5;m.vx=clamp(dx*2.3,-9.5,9.5);m.kb=.5;m.st='lunge'}}
 else if(m.st==='lunge'){if(m.onGround&&m.kb<=0){m.st='retreat';m.rt=1}}
 else{ if(dist>7){tv=Math.sign(dx)*3.1}else{m.off=m.off??(Math.random()*1.6-.8);const want=P.x+P.w/2-m.w/2+side*(2.6+m.off);tv=clamp((want-m.x)*.8,-1.8,1.8);if(Math.abs(tv)<.3)tv=0;m.lt-=dt;
   if(m.lt<=0&&m.onGround&&Math.abs(dy)<2.5){m.st='crouch';m.cr=.55;snd('growl',m)}}}
 if(m.kb>0)m.kb-=dt;else m.vx+=(tv-m.vx)*Math.min(1,dt*5);
 if(Math.abs(m.vx)>.2)m.face=Math.sign(m.vx);if(m.st==='crouch')m.face=Math.sign(dx)||m.face;
 if(overlapBox(P,m.x-.1,m.y-.1,m.w+.2,m.h+.2)&&m.cd<=0&&(m.st==='lunge'||m.st==='stalk')&&losClear(m.x+m.w/2,m.y+m.h/2,P.x+P.w/2,P.y+P.h/2)){m.cd=1.2;hurtPlayer(D.dmg,D.why);if(P.hp>0){P.vx=Math.sign(dx)*3.2;P.vy=Math.min(P.vy,-2.5);P.kb=.12}m.st='retreat';m.rt=1.4}
 physics(m,dt);if(m.hitWall&&m.onGround&&m.kb<=0&&m.st!=='crouch')m.vy=-11.6;if(m.onGround&&Math.abs(m.vx)>.2)m.walkT+=dt}
function updateBat(m,dt,dx,dy,dist){m.ph=(m.ph||0)+dt;m.flap=(m.flap||0)+dt*26;m.cd-=0;
 if(m.flee>0){m.flee-=dt;m.vx=-Math.sign(dx)*5;m.vy=-Math.sign(dy)*3}
 else if(dist<14&&P.hp>0){m.vx=Math.sign(dx)*3.6+Math.sin(m.ph*5)*1.5;m.vy=clamp(dy*2,-3,3)+Math.sin(m.ph*7)*2}
 else{m.vx=Math.sin(m.ph*.7)*2;m.vy=Math.sin(m.ph*2.3)*1.5}
 m.face=Math.sign(m.vx)||m.face;const ox=m.x,oy=m.y;m.x+=m.vx*dt;if(hits(m))m.x=ox;m.y+=m.vy*dt;if(hits(m))m.y=oy;
 if(overlapBox(P,m.x,m.y,m.w,m.h)&&m.cd<=0){m.cd=1;hurtPlayer(1,MOB.bat.why);m.flee=.6}}
function makeBaby(m,g){m.baby=true;m.grow=g;m.aw=m.w;m.ah=m.h;m.w*=.6;m.h*=.6;m.y+=m.ah-m.h;m.hp=m.max=Math.ceil(m.max/2)}
function growUp(m){m.baby=false;m.y-=(m.ah-m.h);m.w=m.aw;m.h=m.ah;m.hp=m.max=MOB[m.type].hp;if(hits(m))m.y-=1}
function updateVulture(m,dt,dx,dy,dist){m.ph=(m.ph||0)+dt;m.flap=(m.flap||0)+dt*(m.dive>0?10:3.5);const pcx=m.x+m.w/2+dx,sy=world.surf[Math.floor(clamp(m.x,0,W-1))];if(m.cx==null)m.cx=m.x;
 if(m.flee>0){m.flee-=dt;m.vx=-Math.sign(dx)*5;m.vy=-4}
 else if(m.dive>0){m.dive-=dt;const l=Math.hypot(dx,dy)||1;m.vx=dx/l*8;m.vy=dy/l*8;if(overlapBox(P,m.x,m.y,m.w,m.h)&&m.cd<=0){m.cd=1.2;hurtPlayer(MOB.vulture.dmg,MOB.vulture.why);m.dive=0;m.flee=1.4}}
 else{if(Math.abs(dx)<18)m.cx+=(pcx-m.cx)*dt*.3;const tx=m.cx+Math.cos(m.ph*.8)*6,ty=sy-8+Math.sin(m.ph*1.6)*1.5;m.vx=clamp((tx-m.x)*1.5,-4,4);m.vy=clamp((ty-m.y)*1.5,-3,3);
  m.dv=(m.dv??(5+Math.random()*5))-dt;if(m.dv<=0){m.dv=6+Math.random()*6;if(dist<14&&P.hp>0&&(m.aggro>0||Math.random()<.6))m.dive=1.6}}
 m.face=Math.sign(m.vx)||m.face;const ox=m.x,oy=m.y;m.x+=m.vx*dt;if(hits(m)){m.x=ox;m.cx=m.x}m.y+=m.vy*dt;if(hits(m)){m.y=oy;if(m.dive>0){m.dive=0;m.flee=1}}}
function cactusHurt(){if(P.hp<=0)return;for(let x=Math.floor(P.x);x<=Math.floor(P.x+P.w-.01);x++)for(let y=Math.floor(P.y);y<=Math.floor(P.y+P.h-.01);y++)if(tileAt(x,y)===T.CACTUS&&P.inv<=0){hurtPlayer(1,'were pricked by a cactus');P.vx=(P.x+P.w/2<x+.5?-1:1)*4;P.vy=Math.min(P.vy,-3);P.kb=.15;return}}
