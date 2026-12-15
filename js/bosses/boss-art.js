// Bosses: how bosses look (worm, alpha, titan), boss shots and the boss health bar.
'use strict';
// ----- boss drawing -----
function drawBoss(m){if(m.type==='worm')drawBoss0(m);else{const fx=(m.x+m.w/2)*TS,fy=(m.y+m.h)*TS,o={x:m.x,y:m.y,w:m.w,h:m.h};m.w/=BK;m.h/=BK;m.x=o.x+(o.w-m.w)/2;m.y=o.y+o.h-m.h;ctx.save();ctx.translate(fx,fy);ctx.scale(BK,BK);ctx.translate(-fx,-fy);try{drawBoss0(m)}finally{ctx.restore();Object.assign(m,o)}}if(TELE[m.st])drawTele(m,'!');else if(OPEN[m.st]&&m.st!=='howl')drawTele(m,'*');drawWeakSpot(m)}
function drawBoss0(m){const t=m.t||0,hurt=m.hurt>0,mad=m.hp<m.max/2;
 if(m.type==='worm'){drawWorm(m,hurt,mad);return}
 if(m.type==='wraith'){drawWyrm(m,hurt,mad);return}
 ctx.save();ctx.translate(Math.round((m.x+m.w/2)*TS),Math.round((m.y+m.h)*TS));ctx.scale(m.face,1);
 const R=(c,x,y,w,h)=>{ctx.fillStyle=hurt?'#ff8a8a':c;ctx.fillRect(x,y,w,h)};const lg=m.onGround&&Math.abs(m.vx)>.2?Math.sin(m.walkT*12)*2:0;
 if(m.type==='alpha'){const hw=m.st==='howl';if(m.st==='crouch')ctx.translate(0,3);ctx.scale(1.75,1.75);const eye=mad?'#ff2a2a':'#ffb03a';
  const tw=Math.sin(t*3)*1;R('#2e3646',-13,-12,4,3);R('#2e3646',-16,-14+tw,4,3);R('#3a4456',-18,-16+tw,4,3);R('#566278',-19,-17+tw,3,2);
  R('#1a1f2a',-7+lg,-5,2,5);R('#1a1f2a',-4-lg,-5,2,5);R('#1a1f2a',2+lg,-5,2,5);R('#1a1f2a',5-lg,-5,2,5);R('#0e1118',-8+lg,-1,3,1);R('#0e1118',4-lg,-1,3,1);
  R('#2e3646',-10,-12,15,7);R('#3a4456',-10,-12,13,2);R('#232a36',-10,-6,15,1);
  for(const x of [-9,-6,-3,0]){R('#566278',x,-14,2,2);R('#7a88a0',x+1,-15,1,1)}
  R('#c4cfdc',1,-14,5,2);R('#dfe7f1',1,-12,6,3);R('#dfe7f1',2,-9,5,2);R('#c4cfdc',3,-7,3,2);R('#f4f8fc',2,-13,3,1);
  ctx.save();if(hw){ctx.translate(6,-12);ctx.rotate(-.6);ctx.translate(-6,12)}
  R('#2e3646',5,-17,7,7);R('#3a4456',5,-17,6,1);R('#2e3646',11,-14,4,3);R('#232a36',11,-11,4,1);R('#0e1118',15,-14,1,1);
  R('#2e3646',5,-20,2,3);R('#2e3646',9,-20,2,3);R('#c87a8a',6,-19,1,1);R('#c87a8a',10,-19,1,1);
  R('#0e1118',9,-15,3,2);R(eye,10,-15,2,1);R('#8a2a2a',9,-17,1,1);R('#8a2a2a',10,-16,1,1);R('#8a2a2a',11,-13,1,1);
  R('#f4f8fc',12,-11,1,2);R('#f4f8fc',14,-11,1,1);if(m.st==='rest'){R('#e86a8a',13,-10,2,3);if(Math.random()<.1)parts.push({x:(m.x+m.w/2+m.face*1.6)*TS,y:(m.y+.5)*TS,vx:m.face*10,vy:-8,life:.6,c:'rgba(230,240,255,.8)',s:2})}if(hw)R('#5a1a20',12,-11,3,1);
  ctx.restore();if(mad&&Math.random()<.3)parts.push({x:(m.x+m.w/2+m.face*.9)*TS,y:(m.y+.2)*TS,vx:(Math.random()-.5)*10,vy:-20,life:.4,c:'#ff4a3a',s:1})}
 else if(m.type==='titan'){const up=m.st==='wind'?-10:m.st==='stuck'?9:0;if(m.st==='stuck')ctx.translate(0,3);ctx.scale(1.5,1.5);
  R('#3f7fa8',-8+lg,-11,6,11);R('#3f7fa8',2-lg,-11,6,11);R('#2a5a80',-8+lg,-2,6,2);R('#2a5a80',2-lg,-2,6,2);
  R('#7fc4e8',-11,-31,22,21);R('#bfe9ff',-11,-31,22,2);R('#4f94c0',-11,-13,22,3);R('#a8dcf4',-9,-28,6,8);
  const core=mad?'#ff6a3a':'#3fe0ff',pulse=.6+.4*Math.sin(t*6);ctx.globalAlpha=pulse;R(core,-3,-24,6,6);ctx.globalAlpha=1;R('#e8fbff',-1,-22,2,2);if(m.st==='stuck'){ctx.globalAlpha=.5+.5*Math.sin(t*14);R('#ffe66a',-5,-26,10,10);ctx.globalAlpha=1;R(core,-3,-24,6,6);R('#ffffff',-1,-22,2,2)}if(m.st==='throwW'){R('#8fd0ee',-6,-58,12,12);R('#d8f6ff',-6,-58,12,2);R('#4f94c0',-6,-48,12,2)}
  R('#7fc4e8',-16,-30+up,5,18);R('#7fc4e8',11,-30+up,5,18);R('#4f94c0',-17,-15+up,7,5);R('#4f94c0',10,-15+up,7,5);
  for(const [x,h] of [[-12,6],[-9,9],[7,8],[10,5]]){R('#d8f6ff',x,-31-h,2,h);R('#ffffff',x,-31-h,1,2)}
  R('#7fc4e8',-5,-39,11,9);R('#bfe9ff',-5,-39,11,1);R('#163a5a',-1,-36,7,3);R(mad?'#ff6a3a':'#3fe0ff',0,-35,2,1);R(mad?'#ff6a3a':'#3fe0ff',3,-35,2,1);R('#d8f6ff',-4,-42,2,3);R('#d8f6ff',4,-42,2,3)}
 else if(m.type==='wraith'){const f=m.st==='fade'?clamp(m.ft/1.5,0,1):1,bob=Math.sin(t*3)*1.5;ctx.globalAlpha=.88*f;ctx.translate(0,bob);
  const g=ctx.createLinearGradient(0,-36,0,0);g.addColorStop(0,'#3a2a6a');g.addColorStop(.45,'#3fbf9a');g.addColorStop(1,'rgba(138,255,200,0)');
  ctx.fillStyle=hurt?'#ff8a8a':g;ctx.beginPath();ctx.moveTo(-6,-34);ctx.quadraticCurveTo(0,-40,6,-34);ctx.lineTo(10,-10);
  for(let i=0;i<=6;i++){const x=10-i*20/6,y=-4+Math.sin(t*6+i*1.3)*3+(i%2?3:0);ctx.lineTo(x,y)}ctx.lineTo(-6,-34);ctx.fill();
  ctx.fillStyle='#120c24';ctx.beginPath();ctx.ellipse(1,-28,4.5,5.5,0,0,7);ctx.fill();
  const ec=mad?'#ff8aff':'#aaffe8';ctx.fillStyle=ec;ctx.fillRect(0,-29,2,1.5);ctx.fillRect(3.5,-29,2,1.5);
  ctx.strokeStyle=hurt?'#ff8a8a':'#b88aff';ctx.lineWidth=1.5;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*5,-24);ctx.quadraticCurveTo(s*12,-20+Math.sin(t*4+s)*3,s*13+3,-14+Math.sin(t*5)*2);ctx.stroke()}
  ctx.fillStyle='#e8fff6';for(const s of [-1,1]){ctx.fillRect(s*13+2,-15+Math.sin(t*5)*2,2,2)}
  for(let i=0;i<3;i++){ctx.strokeStyle=['#8affc8','#6ad8ff','#c08aff'][i];ctx.globalAlpha=.5*f;ctx.beginPath();ctx.moveTo(-4,-12+i*3);ctx.quadraticCurveTo(-14,-8+i*3+Math.sin(t*3+i)*4,-24,-12+i*4+Math.sin(t*2+i)*5);ctx.stroke()}}
 ctx.restore()}
function drawWorm(m,hurt,mad){const segs=m.seg,n=segs.length,t=m.t||0;
 for(let i=n-1;i>=0;i--){const s=segs[i],p=i?segs[i-1]:{x:m.x+m.w/2,y:m.y+m.h/2},a=Math.atan2(p.y-s.y,p.x-s.x),r=(9-i*.32)*(i===n-1?.7:1);
  ctx.save();ctx.translate(s.x*TS,s.y*TS);ctx.rotate(a);
  ctx.fillStyle=hurt?'#ff8a8a':i%2?'#7f93c4':'#8ea4d6';ctx.beginPath();ctx.ellipse(0,0,r,r*.95,0,0,7);ctx.fill();ctx.fillStyle=hurt?'#ff9a9a':'#b8c8f0';ctx.beginPath();ctx.ellipse(0,-r*.35,r*.7,r*.35,0,0,7);ctx.fill();
  ctx.fillStyle=hurt?'#ff6a6a':'#4a5a88';ctx.fillRect(-r*.9,-1,1.5,2);ctx.fillRect(r*.55,-r*.6,1.5,r*1.2);
  ctx.fillStyle='#e8f2ff';ctx.beginPath();ctx.moveTo(-2,-r+1);ctx.lineTo(0,-r-4);ctx.lineTo(2,-r+1);ctx.fill();ctx.beginPath();ctx.moveTo(-2,r-1);ctx.lineTo(0,r+3);ctx.lineTo(2,r-1);ctx.fill();ctx.restore()}
 const hx=(m.x+m.w/2)*TS,hy=(m.y+m.h/2)*TS,a=m.ang||0,bite=m.st==='roar'?.9+Math.sin(t*20)*.1:Math.abs(Math.sin(t*8))*.5;
 ctx.save();ctx.translate(hx,hy);ctx.rotate(a);
 ctx.fillStyle=hurt?'#ff8a8a':'#9fb4e8';ctx.beginPath();ctx.ellipse(0,0,12,11,0,0,7);ctx.fill();ctx.fillStyle='#c8d6ff';ctx.beginPath();ctx.ellipse(-2,-5,8,3,0,0,7);ctx.fill();
 ctx.fillStyle='#e8f2ff';for(const s of [-1,1]){ctx.save();ctx.translate(9,s*5);ctx.rotate(s*(.3+bite));ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(10,s*-1);ctx.lineTo(7,s*3);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.fillStyle='#1a1430';ctx.beginPath();ctx.ellipse(10,0,3,4,0,0,7);ctx.fill();
 ctx.fillStyle=mad?'#ff5a3a':'#7ff0ff';ctx.fillRect(3,-7,3,2);ctx.fillRect(3,5,3,2);ctx.restore()}
function drawBossShots(){for(const s of bossShots){if(s.shape==='ice'||s.shape==='rock'){ctx.save();ctx.translate(s.x*TS,s.y*TS);ctx.rotate(Math.atan2(s.vy,s.vx));if(s.shape==='ice'){ctx.fillStyle='#e8fbff';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-6,-2.5);ctx.lineTo(-6,2.5);ctx.fill();ctx.fillStyle='#8ad8ff';ctx.fillRect(-6,-1,8,2)}else{ctx.fillStyle='#8fd0ee';ctx.fillRect(-s.r,-s.r,s.r*2,s.r*2);ctx.fillStyle='#d8f6ff';ctx.fillRect(-s.r,-s.r,s.r*2,2);ctx.fillStyle='#4f94c0';ctx.fillRect(-s.r,s.r-2,s.r*2,2)}ctx.restore();continue}ctx.globalAlpha=.35;ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(s.x*TS,s.y*TS,s.r*2,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(s.x*TS,s.y*TS,s.r*.6,0,7);ctx.fill();ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(s.x*TS,s.y*TS,s.r,0,7);ctx.fill()}}
function drawBossBar(){const b=bossAlive();if(!b)return;const w=clamp(VW-480,160,420),x=(VW-w)/2,y=16,B=BOSS[b.type];
 ctx.textAlign='center';ctx.font='600 17px Fredoka,sans-serif';ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillText(B.name,VW/2+1,y+1);ctx.fillStyle='#fff';ctx.fillText(B.name,VW/2,y);
 ctx.fillStyle='rgba(8,12,28,.75)';ctx.fillRect(x-2,y+22,w+4,14);ctx.fillStyle='#3a1420';ctx.fillRect(x,y+24,w,10);
 const f=clamp(b.hp/b.max,0,1);ctx.fillStyle=b.hp<b.max/2?'#ff4a5a':B.col;ctx.fillRect(x,y+24,w*f,10);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x,y+24,w*f,3);ctx.textAlign='left'}
