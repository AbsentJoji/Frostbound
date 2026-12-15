// Bosses: Alpha Wolf behavior.
'use strict';
// ----- Alpha Wolf -----
function alphaAI(m,dt,dx,dy,dist,mad){const D=MOB.alpha;let tv=0;m.hc=(m.hc==null?9:m.hc)-dt;m.cc=(m.cc==null?4:m.cc)-dt;
 if(m.st==='howl'){m.ht-=dt;if(mad&&!m.br&&m.ht<.6){m.br=1;const cx=m.x+m.w/2+m.face*1.2,cy=m.y+.4;for(let k=-2;k<=2;k++){const a=Math.atan2(dy,dx)+k*.18;bossShoot(cx,cy,Math.cos(a)*9,Math.sin(a)*9,{c:'#cfefff',dmg:3,r:2.5,shape:'ice',why:'were cut by the Alpha Wolf\'s icy howl'})}}
  if(m.ht<=0){m.st='go';m.br=0;const n=mobs.filter(o=>o.type==='wolf').length;for(let k=0;k<Math.min(2,4-n);k++){const x=Math.floor(m.x+(k?-2:3));let y=Math.floor(m.y+m.h);if(!solidAt(x,y-1)&&!solidAt(x,y-2)){spawnMob('wolf',x,y);const w=mobs[mobs.length-1];w.aggro=30}}}}
 else if(m.st==='crouch'){m.cr-=dt;m.face=Math.sign(dx)||m.face;if(m.cr<=0&&m.onGround){m.vy=-7.5;m.vx=clamp(dx*2.4,-12,12);m.kb=.55;m.st='lunge';snd('growl',m)}}
 else if(m.st==='lunge'){if(m.onGround&&m.kb<=0){m.st='rest';m.rt=mad?.9:1.4}}
 else if(m.st==='rest'){m.rt-=dt;tv=0;if(m.rt<=0)m.st='go'}
 else if(m.st==='claw'){m.ct-=dt;m.face=Math.sign(dx)||m.face;if(m.ct<=0){m.st='rest';m.rt=mad?.6:1;const dir=m.face,cx=m.x+m.w/2;snd('growl',m);if(SET.shake)shake=.15;
   for(let i=1,st={x:cx,y:m.y+m.h};i<=8;i++){const x=cx+dir*(1+i*1.05),gy=groundY(x,m.y+m.h-1);if(!spOK(st,x,gy))break;addSpike(Math.floor(x)+.5,gy,.3+i*.07,4,'were impaled by ice spikes')}}}
 else{tv=Math.sign(dx)*(mad?D.run*1.2:D.run);if(Math.abs(dx)<2.2)tv=0;
  if(m.hc<=0&&m.onGround){m.hc=mad?10:15;m.st='howl';m.ht=1.4;tv=0;snd('howl',m);toast('The Alpha Wolf calls its pack!','#ff8a8a')}
  else if(m.cc<=0&&m.onGround&&dist>3.5&&dist<11&&Math.abs(dy)<3){m.cc=mad?5:8;m.st='claw';m.ct=.65;tv=0}
  else if(dist<6.5&&m.onGround&&Math.abs(dy)<2.5&&m.cd<=0){m.st='crouch';m.cr=mad?.45:.65}}
 if(m.st==='howl'||m.st==='crouch'||m.st==='claw')tv=0;
 if(m.kb>0)m.kb-=dt;else m.vx+=(tv-m.vx)*Math.min(1,dt*6);if(m.st!=='crouch'&&m.st!=='claw'&&Math.abs(m.vx)>.3)m.face=Math.sign(m.vx);
 if(m.st!=='rest')bossContact(m,D.dmg,D.why);physics(m,dt);if(m.hitWall&&m.onGround&&m.kb<=0)m.vy=-12.8;if(m.onGround&&Math.abs(m.vx)>.2)m.walkT+=dt}
