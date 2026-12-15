// Bosses: Frost Wyrm (end-game dragon; internal id "wraith") behavior and drawing.
'use strict';
// ----- FROST WYRM (end-game dragon; internal id 'wraith') -----
const WY={sc:.6,ox:150,oy:176,cache:new Map()};
function wyrmSprite(fr,breath,landed){const key=fr+'_'+(breath?1:0)+'_'+(landed?1:0);let c=WY.cache.get(key);if(c)return c;c=wyrmArt(fr/16,breath,landed);WY.cache.set(key,c);return c}
function wyrmArt(t,breath,landed){const c=mk(300,214),g=c.getContext('2d'),TT=t*Math.PI*2,flap=landed?Math.sin(TT)*.25-.55:Math.sin(TT),bob=landed?0:Math.sin(TT+1)*3;g.translate(0,bob);
 const P2=(pts,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
 const sh=(x,y,r,c0,c1,c2)=>{const gr=g.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15);gr.addColorStop(0,c0);gr.addColorStop(.5,c1);gr.addColorStop(1,c2);return gr};
 const bez=(p,t)=>{const u=1-t;return[u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]]};
 const tube=(p,r0,r1,c0,c1,c2)=>{for(let i=0;i<=40;i++){const q=i/40,[x,y]=bez(p,q),r=r0+(r1-r0)*q;g.fillStyle=sh(x,y,r,c0,c1,c2);g.beginPath();g.arc(x,y,r,0,7);g.fill()}};
 const tri=(a,b,c2,d,e,f,col)=>P2([a,b,c2,d,e,f],col);const ICE=['#f4fbff','#8ec0e8','#2e4f80'];
 const wing=(far)=>{const sx=150+(far?14:0),sy=92,fy=flap*(far?.8:1),lift=-70*fy,spanY=landed?.55:Math.max(.2,Math.abs(Math.cos(TT)))*(fy>0?1:-1);
  const tip=[sx+(landed?60:40),sy-60*(landed?.6:1)-lift*.6*spanY];const pts=[sx,sy,sx+20,sy-30*spanY-lift*.3,tip[0],tip[1],sx+80,sy-40*spanY-lift*.4,sx+70,sy-10*spanY,sx+100,sy-8*spanY-lift*.2,sx+70,sy+14,sx+40,sy+10];
  const gr=g.createLinearGradient(sx,sy-80,sx+100,sy+20);gr.addColorStop(0,far?'#2a5a6a':'#5af0c0');gr.addColorStop(.5,far?'#2a3a7a':'#5ab0ff');gr.addColorStop(1,far?'#3a2a6a':'#b080ff');P2(pts,gr);
  g.strokeStyle=far?'#7a9ab8':'#e8fbff';g.lineWidth=3;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+20,sy-30*spanY-lift*.3);g.lineTo(tip[0],tip[1]);g.stroke();g.lineWidth=1.5;for(const k of [6,8,10]){g.beginPath();g.moveTo(sx+20,sy-30*spanY-lift*.3);g.lineTo(pts[k],pts[k+1]);g.stroke()}};
 wing(true);
 const sw=Math.sin(TT)*8,tl=landed?[175,120,215,150,255,160,292,150+sw]:[175,112,215,120+sw,250,100-sw,292,118+sw];tube(tl,15,3,...ICE);
 for(let i=0;i<8;i++){const [x,y]=bez(tl,i/8);tri(x-3,y-11+i,x+1,y-19+i,x+4,y-11+i,'#e8fbff')}
 // clean legs: tucked when flying, planted when landed
 const legs=(hipX,hipY,near)=>{const col=near?ICE:['#c8e0f4','#6a90b8','#24406a'];if(landed){tube([hipX,hipY,hipX-6,hipY+20,hipX+8,hipY+40,hipX+2,176-bob],near?11:9,6,...col);for(let k=0;k<3;k++)tri(hipX-6+k*5,176-bob,hipX-2+k*5,176-bob,hipX-8+k*5,182-bob,'#f4f4ea')}
  else{tube([hipX,hipY,hipX+10,hipY+12,hipX+20,hipY+14,hipX+26,hipY+10],near?9:7,5,...col);for(let k=0;k<3;k++)tri(hipX+24,hipY+6+k*3,hipX+24,hipY+9+k*3,hipX+31,hipY+9+k*3,'#f4f4ea')}};
 legs(172,116,false);legs(124,118,false);
 g.fillStyle=sh(150,104,48,'#f4fbff','#8ec0e8','#2e4f80');g.beginPath();g.ellipse(150,104,50,27,.08,0,7);g.fill();
 g.fillStyle='#d8eeff';g.beginPath();g.ellipse(146,116,40,11,.08,0,7);g.fill();for(let i=0;i<7;i++){g.fillStyle='#b8d4ee';g.beginPath();g.ellipse(114+i*11,117+i*.6,4,6,0,0,7);g.fill()}
 for(let i=0;i<8;i++)tri(118+i*11,82+i*.8,123+i*11,66+i*.8,128+i*11,82+i*.8,'#e8fbff');
 legs(162,120,true);legs(112,120,true);
 const nk=Math.sin(TT+.6)*5,hx=54,hy=58+nk+(landed?10:0);tube([112,96,96,74,78,60+nk+(landed?8:0),hx+14,hy+4],17,12,...ICE);
 for(let i=1;i<6;i++){const [x,y]=bez([112,96,96,74,78,60+nk,hx+14,hy+4],i/6);tri(x-3,y-11,x+1,y-21,x+4,y-11,'#e8fbff')}
 const jaw=breath?.55:.16+.1*Math.sin(TT*2);g.save();g.translate(hx,hy);
 g.save();g.rotate(jaw);P2([16,6,-28,8,-36,14,10,16],'#5a80b0');for(let i=0;i<6;i++)tri(-30+i*7,8,-27+i*7,8,-28.5+i*7,3,'#ffffff');g.restore();
 g.fillStyle=sh(0,-4,24,'#f4fbff','#9ccaf0','#3a5a8a');g.beginPath();g.moveTo(24,-10);g.lineTo(-8,-14);g.lineTo(-38,-2);g.lineTo(-36,6);g.lineTo(18,8);g.closePath();g.fill();
 for(let i=0;i<6;i++)tri(-32+i*7,5,-29+i*7,5,-30.5+i*7,11,'#ffffff');if(breath){g.fillStyle='#bff4ff';g.beginPath();g.arc(-36,8,5,0,7);g.fill()}
 P2([12,-12,34,-34,44,-38,26,-20],'#e8fbff');P2([4,-14,20,-42,26,-46,14,-20],'#d0ecff');
 g.fillStyle='#ff2a3a';g.beginPath();g.ellipse(-8,-7,4,2.6,0,0,7);g.fill();g.fillStyle='#fff6c0';g.beginPath();g.ellipse(-9,-7,1.6,2,0,0,7);g.fill();g.restore();
 wing(false);
 const d=g.getImageData(0,0,300,214),a=d.data,o=new Uint8ClampedArray(a.length);for(let i=3;i<a.length;i+=4)a[i]=a[i]>100?255:0;o.set(a);
 for(let y=0;y<214;y++)for(let x=0;x<300;x++){const i=(y*300+x)*4;if(a[i+3])continue;if((x>0&&a[i-1])||(x<299&&a[i+7])||(y>0&&a[i-1200+3])||(y<213&&a[i+1200+3])){o[i]=10;o[i+1]=16;o[i+2]=36;o[i+3]=255}}
 d.data.set(o);g.setTransform(1,0,0,1,0,0);g.putImageData(d,0,0);return c}
// mouth position in world units for current facing (sprite faces left when face=-1)
function wyrmMouth(m){const f=m.face||-1,k=f<0?1:-1;return{x:m.x+m.w/2+((18-WY.ox)*WY.sc/TS)*k,y:m.y+m.h+((64-WY.oy)*WY.sc/TS)}}
function wyrmAI(m,dt,dx,dy,dist,mad){const D=MOB.wraith,pc=pcxOf(),py=P.y+P.h/2;m.ph=(m.ph||0)+dt;m.ac=(m.ac==null?3:m.ac)-dt;m.vc=(m.vc==null?2:m.vc)-dt;
 const cx=m.x+m.w/2,sfx0=world.surf[Math.floor(clamp(cx,0,W-1))],gy=groundY(cx,Math.min(m.y+m.h+2,sfx0+1))??sfx0;
 const fly=(tx,ty,sp,acc)=>{const ax=tx-cx,ay=ty-(m.y+m.h/2),l=Math.hypot(ax,ay)||1,s=Math.min(sp,l*2.2);m.vx+=(ax/l*s-m.vx)*Math.min(1,dt*acc);m.vy+=(ay/l*s-m.vy)*Math.min(1,dt*acc)};
 if(m.st==='go'||m.st==='intro'){m.side=m.side||(Math.random()<.5?-1:1);if(Math.abs(cx-(pc+m.side*9))<1.5||Math.random()<dt*.15)m.side=-m.side;
  fly(pc+m.side*9,Math.min(py-6,gy-5)+Math.sin(m.ph*1.7)*1.5,mad?11:9,2.2);
  if(m.vc<=0&&dist<20){m.vc=mad?1.8:2.8;const mo=wyrmMouth(m),a=Math.atan2(py-mo.y,pc-mo.x);for(const o of (mad?[-.2,-.07,.07,.2]:[-.12,0,.12]))bossShoot(mo.x,mo.y,Math.cos(a+o)*10,Math.sin(a+o)*10,{c:'#cfefff',dmg:4,r:3,shape:'ice',why:'were pierced by dragon ice'});sfx('place')}
  if(m.ac<=0&&dist<22){const r=Math.random();m.ac=mad?3.5:5;if(r<.4){m.st='swoopW';m.sw=.7;m.vx*=.3;m.vy*=.3;snd('roar',m)}else if(r<.75){m.st='breathW';m.bw=.8;m.bx=pc}else{m.st='landW';m.lw=.5}}}
 else if(m.st==='swoopW'){m.sw-=dt;m.vx*=1-dt*3;m.vy=-2;m.face=Math.sign(dx)||m.face;if(m.sw<=0){m.st='swoop';m.sp=0;m.tx=pc;m.ty=P.y+P.h-.8;m.sd=Math.sign(dx)||1}}
 else if(m.st==='swoop'){m.sp+=dt;const tx=m.tx+m.sd*14*Math.min(1,m.sp/1.1),ty=m.sp<.55?m.ty:m.ty-10;fly(tx,ty-m.h/2,mad?22:19,5);if(m.sp>1.4){m.st='go';m.ac=mad?2.5:4}}
 else if(m.st==='breathW'){m.bw-=dt;fly(pc+(cx<pc?-8:8),Math.min(py-4,gy-4),8,3);m.face=Math.sign(dx)||m.face;if(m.bw<=0){m.st='breath';m.bt=mad?2.2:1.7;m.bk=0}}
 else if(m.st==='breath'){m.bt-=dt;m.vx*=1-dt*4;m.vy*=1-dt*4;m.bk+=dt;const mo=wyrmMouth(m),tx=pc,ty=P.y+P.h;
  if(m.bk>.12){m.bk=0;const fx=tx+(Math.random()-.5)*3,g2=groundY(fx,ty-1);if(g2!=null&&losClear(mo.x,mo.y,Math.floor(fx)+.5,g2-.6))addSpike(Math.floor(fx)+.5,g2,.25,4,'were frozen by dragon breath')}
  const seen=m.bseen||(m.bseen={});if(Math.random()<dt*3)m.bseen={};for(let s=.1;s<=1;s+=.1){const x=mo.x+(tx-mo.x)*s,y=mo.y+(ty-mo.y)*s;if(solidAt(Math.floor(x),Math.floor(y)))break;if(Math.round(s*10)%2)continue;hurtBox(x-.6,y-.6,1.2,1.2,3,'were frozen solid by dragon breath',seen)}
  if(m.bt<=0){m.st='go';m.bseen=null}}
 else if(m.st==='landW'){m.lw-=dt;fly(pc+(cx<pc?-6:6),gy-m.h,10,3);if(m.lw<=0){m.st='fall';m.vx*=.4;m.vy=6}}
 else if(m.st==='fall'){m.vy=Math.min(m.vy+30*dt,18);m.vx*=1-dt*2;if(m.y+m.h>=gy-.02){m.y=gy-m.h;{let k=0;while(hits(m)&&k++<32)m.y-=.25}m.vy=0;m.vx=0;m.st='tired';m.tt=mad?2:2.6;snd('roar',m);if(SET.shake)shake=.5;
   for(const dir of [-1,1])for(let i=1,st={x:cx,y:gy};i<=8;i++){const x=cx+dir*(m.w/2+i*1.1),g2=groundY(x,gy-1);if(!spOK(st,x,g2))break;addSpike(Math.floor(x)+.5,g2,.06*i,5,'were caught by the Frost Wyrm\'s landing')}
   hurtBox(cx-m.w/2-1,gy-1.4,m.w+2,1.5,7,'were crushed by the Frost Wyrm',{},{x:cx,y:gy-.6})}}
 else if(m.st==='tired'){m.tt-=dt;m.vx=0;m.vy=0;if(m.tt<=0){m.st='go';m.vy=-8;m.ac=mad?3:4.5}}
 else if(m.st==='fade'){m.ft-=dt;m.vy=-6;if(m.ft<=0){mobs.splice(mobs.indexOf(m),1);bossCd=120}}
 m.x+=m.vx*dt;m.y+=m.vy*dt;
 // keep out of terrain: never sink into the ground or walls
 if(m.st!=='fall'&&m.st!=='tired'){let n=0;while(hits(m)&&n<12){m.y-=.5;n++}if(m.y+m.h>gy-.2&&m.st!=='swoop')m.y=gy-.2-m.h}
 m.x=clamp(m.x,2,W-m.w-2);m.y=clamp(m.y,1,H-m.h-3);
 if(m.st!=='breath'&&m.st!=='swoopW'&&m.st!=='breathW'&&Math.abs(m.vx)>.5)m.face=Math.sign(m.vx);
 m.onGround=m.st==='tired';if(m.st!=='tired')bossContact(m,m.st==='swoop'?9:D.dmg,D.why)}
function drawWyrm(m,hurt,mad){const t=m.t||0,landed=m.st==='tired'||m.st==='fall',breath=m.st==='breath'||m.st==='breathW',fr=Math.floor(t*(m.st==='swoop'?6:landed?3:9)*16/(2*Math.PI))%16,img=wyrmSprite((fr+16)%16,breath,landed);
 const X=(m.x+m.w/2)*TS,Y=(m.y+m.h)*TS,f=m.face||-1;ctx.save();ctx.translate(X,Y);ctx.scale(f<0?1:-1,1);if(m.st==='swoop')ctx.rotate(.25);
 if(hurt){ctx.filter='brightness(1.8)'}if(mad){ctx.shadowColor='#ff5a6a';ctx.shadowBlur=10}
 ctx.drawImage(img,-WY.ox*WY.sc,-WY.oy*WY.sc,img.width*WY.sc,img.height*WY.sc);ctx.restore();
 if(!landed){const g2=world.surf[Math.floor(clamp(m.x+m.w/2,0,W-1))];ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(X,g2*TS,m.w*TS*.45,4,0,0,7);ctx.fill()}
 if(m.st==='breath'){const mo=wyrmMouth(m),tx=pcxOf(),ty=P.y+P.h;ctx.save();const gr=ctx.createLinearGradient(mo.x*TS,mo.y*TS,tx*TS,ty*TS);gr.addColorStop(0,'rgba(240,252,255,.95)');gr.addColorStop(1,'rgba(140,210,255,.3)');ctx.fillStyle=gr;ctx.shadowColor='#bff4ff';ctx.shadowBlur=14;
  const ang=Math.atan2(ty-mo.y,tx-mo.x),L=Math.hypot(tx-mo.x,ty-mo.y)*TS+20,wd=L*.22;ctx.translate(mo.x*TS,mo.y*TS);ctx.rotate(ang);ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(L,-wd);ctx.lineTo(L,wd);ctx.lineTo(0,2);ctx.fill();ctx.restore();
  for(let i=0;i<6;i++){const q=Math.random();parts.push({x:(mo.x+(tx-mo.x)*q)*TS+(Math.random()-.5)*12*q,y:(mo.y+(ty-mo.y)*q)*TS+(Math.random()-.5)*10*q,vx:(Math.random()-.5)*30,vy:10,life:.3,c:Math.random()<.5?'#ffffff':'#bfefff',s:2})}}}
const WORMSAFE=()=>new Set([T.BED,T.HEARTC,T.BOX,T.CHEST,T.FURN,T.TABLE,T.BEDT,T.DOORC,T.DOORO].filter(v=>v!=null));let wormSafe=null;
function wormAI(m,dt,dx,dy,dist,mad){const D=MOB.worm;wormSafe=wormSafe||WORMSAFE();const cx=m.x+m.w/2,cy=m.y+m.h/2,inG=cy>world.surf[Math.floor(clamp(cx,0,W-1))]+.5||solidAt(Math.floor(cx),Math.floor(cy)),sp=mad?7.6:D.speed;
 m.ec=(m.ec==null?6:m.ec)-dt;const pcx=pcxOf(),pcy=P.y+P.h/2;let dig=true;
 if(m.st==='dive'){m.dv-=dt;m.vx+=(-Math.sign(dx)*3-m.vx)*dt*3;m.vy+=(9-m.vy)*dt*3;if(m.dv<=0){m.st='warn';m.wn=mad?.9:1.25;m.hx=pcx;m.y=Math.min(H-5,pcy+9);m.x=pcx-m.w/2;m.vx=0;m.vy=0;for(let i=0;i<m.seg.length;i++){m.seg[i].x=pcx;m.seg[i].y=m.y+.7+i*.8}const gy=groundY(pcx,P.y+P.h-1);if(gy!=null)addMark(pcx,gy,m.wn,'rgba(255,170,60,.9)')}}
 else if(m.st==='warn'){m.wn-=dt;m.vx=0;m.vy=0;dig=false;if(SET.shake)shake=Math.max(shake,.06);if(Math.random()<dt*30){const gy=groundY(m.hx,P.y+P.h-1);if(gy!=null)parts.push({x:(m.hx+(Math.random()-.5)*2)*TS,y:gy*TS,vx:(Math.random()-.5)*50,vy:-50-Math.random()*60,life:.5,c:Math.random()<.5?'#8a7a6a':'#e8f0fa',s:2})}
  if(m.wn<=0){m.st='erupt';m.vx=0;m.vy=-17;snd('roar',m)}}
 else if(m.st==='erupt'){m.vx=0;m.vy=-17;if(cy<pcy-3.5||m.y<2){m.st='roar';m.rr=mad?1.4:1.9;m.sp=0;m.vy=0;if(SET.shake)shake=.3}}
 else if(m.st==='roar'){m.rr-=dt;m.vx=0;m.vy=0;dig=false;m.ang=Math.atan2(dy,dx);m.sp=(m.sp||0)+dt;if(m.sp>.45){m.sp=0;const a=m.ang;bossShoot(cx+Math.cos(a)*1,cy+Math.sin(a)*1,Math.cos(a)*8,Math.sin(a)*8-3,{g:12,c:'#9fd8ff',dmg:4,r:4,why:'were drenched in Frost Worm venom'})}if(m.rr<=0){m.st='go';m.ec=mad?6:9;m.vy=4}}
 else if(inG||m.st==='intro'){const l=dist||1,tx=dx/l*sp,ty=(dy+(m.st==='intro'?-6:0))/l*sp;m.vx+=(tx-m.vx)*Math.min(1,dt*1.6);m.vy+=(ty-m.vy)*Math.min(1,dt*1.6);const v=Math.hypot(m.vx,m.vy)||1;m.vx=m.vx/v*sp;m.vy=m.vy/v*sp;
  if(m.st==='go'&&m.ec<=0&&inG&&pcy>world.surf[Math.floor(clamp(pcx,0,W-1))]-2){m.st='dive';m.dv=1}}
 else{m.vy+=16*dt;m.vx*=1-dt*.3}
 m.x+=m.vx*dt;m.y+=m.vy*dt;m.x=clamp(m.x,2,W-4);if(m.y>H-4){m.y=H-4;m.vy=-Math.abs(m.vy)}if(m.y<1){m.y=1;m.vy=Math.abs(m.vy)}
 const hx=m.x+m.w/2,hy=m.y+m.h/2;let broke=0;if(dig)for(let x=Math.floor(hx-1);x<=Math.floor(hx+1);x++)for(let y=Math.floor(hy-1);y<=Math.floor(hy+1);y++){if(Math.hypot(x+.5-hx,y+.5-hy)>(m.st==='erupt'?1.6:1.3))continue;const id=tileAt(x,y);if(id!==T.AIR&&BP[id]&&BP[id].solid&&!wormSafe.has(id)&&y<H-2){setTile(x,y,T.AIR);broke++;if(Math.random()<.35)debris(x,y,id,3)}}
 if(broke&&Math.random()<dt*6&&SET.shake)shake=Math.max(shake,.08);
 if(m.st!=='warn'){let px=hx,py=hy;for(const s of m.seg){const ddx=s.x-px,ddy=s.y-py,l=Math.hypot(ddx,ddy)||1;if(l>.8){s.x=px+ddx/l*.8;s.y=py+ddy/l*.8}px=s.x;py=s.y}}
 m.face=m.vx>=0?1:-1;if(m.st!=='roar')m.ang=Math.atan2(m.vy,m.vx);
 if(m.st==='warn')return;
 bossContact(m,m.st==='erupt'?9:D.dmg,D.why);if(m.cd<=0)for(let i=0;i<m.seg.length;i+=2){const s=m.seg[i];if(Math.abs(s.x-pcxOf())<.9&&Math.abs(s.y-(P.y+P.h/2))<1.3){m.cd=1;hurtPlayer(3,D.why);break}}}
