// Bosses: weak spots, hazards, damage numbers, warning flashes.
'use strict';
let hazards=[],dmgTexts=[],hitPt=null,hitFire=false;
function groundY(x,y0){x=Math.floor(x);for(let y=Math.floor(y0)-2;y<Math.floor(y0)+7;y++)if(!solidAt(x,y)&&solidAt(x,y+1))return y+1;return null}
function ceilY(x,y0){x=Math.floor(x);for(let y=Math.floor(y0);y>Math.floor(y0)-14;y--)if(solidAt(x,y))return y+1;return null}
function spOK(st,x,gy){if(gy==null||Math.abs(gy-st.y)>1.2||!losClear(st.x,st.y-.6,x+.0,gy-.6))return false;st.x=x;st.y=gy;return true}
function addSpike(x,y,warn,dmg,why){hazards.push({k:'spike',x,y,t:0,warn,life:.75,dmg,why,hit:{}})}
function addDrip(x,y,warn){hazards.push({k:'drip',x,y,t:0,warn,life:0})}
function addMark(x,y,life,c){hazards.push({k:'mark',x,y,t:0,warn:life,life:0,c})}
function hurtBox(x,y,w,h,dmg,why,seen,from){let any=false;const vis=e=>!from||losClear(from.x,from.y,e.x+e.w/2,e.y+e.h*.6);
 if(P.hp>0&&!seen[0]&&vis(P)&&P.x<x+w&&P.x+P.w>x&&P.y<y+h&&P.y+P.h>y){seen[0]=1;hurtPlayer(dmg,why);if(P.hp>0){P.vy=Math.min(P.vy,-6);P.kb=.15}any=true}
 if(NET)for(const pe of peers.values())if(pe.hp>0&&!seen[pe.pid]&&vis(pe)&&pe.x<x+w&&pe.x+pe.w>x&&pe.y<y+h&&pe.y+pe.h>y){seen[pe.pid]=1;netSend({t:'dmg',to:pe.pid,n:dmg,why,sx:x+w/2});any=true}
 return any}
function hazardTick(dt){for(let i=hazards.length-1;i>=0;i--){const z=hazards[i];z.t+=dt;
 if(z.k==='spike'){if(z.t>=z.warn&&!z.up){z.up=1;if(Math.random()<.5)sfx('break');for(let k=0;k<3;k++)parts.push({x:z.x*TS,y:z.y*TS,vx:(Math.random()-.5)*60,vy:-60-Math.random()*40,life:.4,c:'#e8fbff',s:2})}
  if(z.up&&!isGuest()&&z.t<z.warn+.35)hurtBox(z.x-.35,z.y-1.7,.7,1.7,z.dmg,z.why,z.hit)}
 if(z.k==='drip'&&z.t>=z.warn){if(!isGuest())bossShoot(z.x,z.y+.3,0,2,{g:28,c:'#d8f6ff',dmg:4,r:3,shape:'ice',why:'were skewered by a falling icicle'});hazards.splice(i,1);continue}
 if(z.k==='drip'&&Math.random()<dt*14)parts.push({x:(z.x+(Math.random()-.5)*.6)*TS,y:z.y*TS,vx:0,vy:40,life:.35,c:'#c8d8e8',s:1});
 if(z.t>z.warn+z.life)hazards.splice(i,1)}}
function drawHazards(){const n=performance.now()/1000;for(const z of hazards){const X=z.x*TS,Y=z.y*TS;
 if(z.k==='spike'){if(z.t<z.warn){const a=.4+.6*Math.abs(Math.sin(n*14));ctx.fillStyle=`rgba(140,230,255,${a})`;ctx.fillRect(X-6,Y-1,12,2);ctx.fillRect(X-2,Y-3,1,2);ctx.fillRect(X+3,Y-2,1,1)}
  else{const k=Math.min(1,(z.t-z.warn)/.08),f=Math.max(0,1-Math.max(0,z.t-z.warn-z.life+.25)/.25),h=27*k*f;ctx.fillStyle='#9fe0ff';ctx.beginPath();ctx.moveTo(X-6,Y);ctx.lineTo(X,Y-h);ctx.lineTo(X+6,Y);ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(X-2,Y);ctx.lineTo(X,Y-h);ctx.lineTo(X+1,Y);ctx.fill()}}
 if(z.k==='mark'){const a=.35+.35*Math.abs(Math.sin(n*10));ctx.strokeStyle=z.c||`rgba(255,70,70,${a})`;ctx.globalAlpha=a+.2;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y-1,30,6,0,0,7);ctx.stroke();ctx.globalAlpha=1}}}
function bossWeak(m){const cx=m.x+m.w/2,f=m.face||1;
 if(m.type==='alpha')return{x:cx+f*1.05,y:m.y+.35,r:.7,open:m.st==='rest'||m.st==='howl'};
 if(m.type==='titan')return{x:cx,y:m.y+m.h*.42,r:.65,open:m.st==='stuck'};
 if(m.type==='worm'){const a=m.ang||0;return{x:cx+Math.cos(a)*.7,y:m.y+m.h/2+Math.sin(a)*.7,r:.8,open:m.st==='roar'}}
 if(m.type==='wraith')return{x:cx-(m.face||-1)*-.2,y:m.y+m.h-2.2,r:1,open:m.st==='tired'};
 return null}
function bossMul(m,pt){const w=bossWeak(m);if(!w)return[1,''];const d=Math.hypot(pt.x-w.x,pt.y-w.y);
 if(w.open&&d<w.r+.55)return[3,'WEAK SPOT!'];if(w.open)return[1.4,''];
 if(m.type==='titan'&&m.st!=='stuck')return[.45,'Armored'];
 if(m.type==='worm'&&Math.hypot(pt.x-(m.x+m.w/2),pt.y-(m.y+m.h/2))>1.2)return[.35,'Armored'];
 return[1,'']}
function dmgText(x,y,txt,col){dmgTexts.push({x,y,t:0,txt,col})}
function drawDmgTexts(dt){ctx.textAlign='center';for(let i=dmgTexts.length-1;i>=0;i--){const d=dmgTexts[i];d.t+=dt;if(d.t>1){dmgTexts.splice(i,1);continue}
 ctx.globalAlpha=1-d.t;ctx.font=`600 ${d.big?9:7}px Fredoka,sans-serif`;ctx.fillStyle='#000';ctx.fillText(d.txt,d.x*TS+.5,d.y*TS-d.t*14+.5);ctx.fillStyle=d.col;ctx.fillText(d.txt,d.x*TS,d.y*TS-d.t*14)}ctx.globalAlpha=1;ctx.textAlign='left'}
function drawTele(m,kind){const n=performance.now()/1000,X=(m.x+m.w/2)*TS,Y=m.y*TS-10+Math.sin(n*12)*2;
 if(kind==='!'){ctx.font='600 14px Fredoka,sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText('!',X+1,Y+1);ctx.fillStyle='#ff4a4a';ctx.fillText('!',X,Y);ctx.textAlign='left'}
 else{for(let k=0;k<3;k++){const a=n*4+k*2.1;ctx.fillStyle='#ffe66a';ctx.fillRect(X+Math.cos(a)*10-1,Y+4+Math.sin(a)*3-1,3,3)}}}
function drawWeakSpot(m){const w=bossWeak(m);if(!w||!w.open)return;const n=performance.now()/1000,r=w.r*TS*(1+.15*Math.sin(n*10));
 ctx.strokeStyle='#ffe66a';ctx.lineWidth=1.5;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(w.x*TS,w.y*TS,r,0,7);ctx.stroke();
 ctx.beginPath();ctx.moveTo(w.x*TS-r-3,w.y*TS);ctx.lineTo(w.x*TS-r+2,w.y*TS);ctx.moveTo(w.x*TS+r-2,w.y*TS);ctx.lineTo(w.x*TS+r+3,w.y*TS);ctx.moveTo(w.x*TS,w.y*TS-r-3);ctx.lineTo(w.x*TS,w.y*TS-r+2);ctx.moveTo(w.x*TS,w.y*TS+r-2);ctx.lineTo(w.x*TS,w.y*TS+r+3);ctx.stroke();ctx.globalAlpha=1}
const TELE={crouch:1,claw:1,wind:1,throwW:1,warn:1,dive:1};const OPEN={rest:1,howl:1,stuck:1,roar:1,tired:1};
