// Render: the player and other players (look, armor, name tag).
'use strict';
function drawChar(g,o){const ch=o.char||SET.char||{g:'m',s:1,h:1,c:0},A=o.armor||[],amt=o.amt||0;
 const frame=amt>.15?((Math.floor((o.ph||0)/(Math.PI*2)*8)%8)+8)%8:0,run=amt>1.15,cw=Math.floor((o.t||0)*4);
 const sp=charSprite(ch,A,frame,run,!!o.air,!!o.hurt,(A[0]&&IT[A[0].id].mat==='aurorite')?cw%3:0);
 const smooth=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(sp.c,-sp.ox,-sp.oy);
 const cm=A[1]&&IT[A[1].id]?IT[A[1].id].mat:null,sleeve=cm?AL[cm][0]:(COATC[ch.c]??COATC[0]),bob=o.air?0:BOB[frame];
 g.save();g.translate(1,-16+bob);g.rotate(o.armAng||0);
 if(o.held&&o.held!=='rod'&&ICON[o.held]){g.save();g.translate(.5,7.5);g.rotate(HELDROT);{const H=heldArt(o.held);if(H){g.rotate(-.2+(IT[o.held].tool!=='sword'?Math.max(0,-(o.armAng||0)-.3)*.55:0));g.drawImage(H.c,-H.gx,-H.gy)}else g.drawImage(ICON[o.held],-HGX,-HGY,12,12)}g.restore()}
 g.drawImage(armSprite(sleeve,SKIN[ch.s]??SKIN[1],(cm==='iron'||cm==='glacite'||cm==='aurorite')?AL[cm][1]:cm==='fur'?AL.fur[3]:'',!!o.hurt),-3,-1);
 if(o.held==='rod'){g.translate(0,8);g.rotate(2.15);g.fillStyle='#8a5a32';g.fillRect(-.5,-22,1.5,24);g.fillStyle='#b07a48';g.fillRect(-.5,-22,.6,24);g.fillStyle='#5a3a22';g.fillRect(-.5,-22,1.5,3);g.fillStyle='#3a2a1e';g.fillRect(-1,-1,2.5,4);g.fillStyle='#9aa3ad';g.fillRect(1,-3,2,2);g.fillStyle='#e8eef4';g.fillRect(0,-21,.5,.5)}
 g.restore();g.imageSmoothingEnabled=smooth}
function drawPreview(){const c=document.getElementById('pv'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
 g.fillStyle='#2a3344';g.fillRect(0,0,c.width,c.height);g.fillStyle='#e8f0f8';g.fillRect(0,66,c.width,10);
 g.save();g.translate(27,66);g.scale(1.6,1.6);drawChar(g,{armor,armAng:.25,backAng:-.15,held:inv[sel]&&inv[sel].id,t:performance.now()/1000});g.restore()}
function toolSwing(t){const f=(t*2.4)%1;if(f<.58){const u=f/.58,e=u*u*(3-2*u);return -.3-1.8*e}const u=(f-.58)/.42;return -2.1+1.8*(1-Math.pow(1-u,3))}
function drawPlayer(){const p=P;
 ctx.save();ctx.translate(Math.round((p.x+p.w/2)*TS),Math.round((p.y+p.h)*TS));ctx.scale(p.face*BK,BK);
 const ph=p.walkT*11,amt=p.amt||0,sw=Math.sin(ph)*.45*Math.min(1.3,amt);
 const act=mouse.l&&!invOpen&&p.hp>0,hT=held(),isSw=hT&&hT.tool==='sword';let ang=act?(isSw?-1.1+Math.sin(swingT*15)*1.0:toolSwing(swingT)):.12-sw,back=-.12+sw;
 if(p.draw>0){const m=mouseWorld();ang=Math.atan2(m.y-(p.y+.55),(m.x-(p.x+p.w/2))*p.face)-Math.PI/2}
 const air=!p.onGround&&!p.wet&&!p.rope;
 if(air&&!act&&!(p.draw>0)){ang=-.7;back=.5}
 if(p.rope){const c=Math.sin((p.climbT||0)*10);ang=-2.8+c*.3;back=-2.8-c*.3}
 if(p.eat){ang=-2.45+Math.sin(p.eat.t*22)*.18}
 if(p.fish&&inv[sel]&&inv[sel].id==='rod'){const n=performance.now()/1000;if(p.fish.cast>0){const k=1-p.fish.cast/.5;ang=k<.35?-1.35-k/.35*1.5:-2.85+(k-.35)/.65*2.2}else ang=p.fish.bite>0?-.95+Math.sin(n*42)*.22:-1.35+Math.sin(n*1.4)*.05}p.rodAng=ang;
 if(hasAcc('backpack')||hasAcc('big_pack')){const big=hasAcc('big_pack'),c=big?['#b89470','#e6d3b4','#7d5f42']:['#8a5a34','#b07a48','#5a3a20'],bb=p.onGround&&amt>.15?Math.round(Math.abs(Math.sin(ph))):0,F=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y-bb,w,h)};
  F(-8,-19,6,12,'#141826');F(-7,-18,4,10,c[0]);F(-7,-18,1,10,c[1]);F(-7,-15,4,1,c[2]);F(-6,-14,2,1,'#e0b84a');if(big){F(-9,-22,7,4,'#141826');F(-8,-21,5,2,'#5a7aa8');F(-8,-21,5,1,'#7a9ac8')}}
 {const hi=held(),HA=hi&&heldArt(inv[sel].id),sw2=act&&hi&&hi.tool==='sword'&&HA;p.trail=p.trail||[];
  if(sw2){const bob=0,R=(x,y,t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)],sx=1,sy=-16,g0=R(.5,7.5,ang),tp=R(HA.c.width-1-HA.gx,-HA.gy,ang+HELDROT-.2),mid=R((HA.c.width-1-HA.gx)*.45,-HA.gy*.45,ang+HELDROT-.2);
   p.trail.push([sx+g0[0]+mid[0],sy+g0[1]+mid[1],sx+g0[0]+tp[0],sy+g0[1]+tp[1]]);if(p.trail.length>6)p.trail.shift()}else p.trail.length=0;
  for(let i=1;i<p.trail.length;i++){const a0=p.trail[i-1],a1=p.trail[i];ctx.fillStyle=`rgba(235,248,255,${.08+.07*i})`;ctx.beginPath();ctx.moveTo(a0[0],a0[1]);ctx.lineTo(a0[2],a0[3]);ctx.lineTo(a1[2],a1[3]);ctx.lineTo(a1[0],a1[1]);ctx.fill()}}
 p.lastAng=ang;p.lastBack=back;drawChar(ctx,{ph:p.rope?(p.climbT||0)*8:ph,amt:p.rope?.5:amt,air,armAng:ang,backAng:back,held:inv[sel]&&inv[sel].id,armor,hurt:p.hitT>0,t:performance.now()/1000});
 ctx.restore();
 if(p.eat){const k=Math.min(1,p.eat.t/p.eat.need),x=Math.round((p.x+p.w/2)*TS)-8,y=Math.round(p.y*TS)-14;ctx.fillStyle='rgba(10,14,24,.75)';ctx.fillRect(x-1,y-1,18,4);ctx.fillStyle='#f0b860';ctx.fillRect(x,y,Math.round(16*k),2)}}
function drawNameTag(){const nm=(SET.name||'').trim();if(!nm||!P)return;const x=(P.x+P.w/2)*TS,y=P.y*TS-(armor[0]?11:7);
 ctx.font='600 7px Fredoka,sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';const w=ctx.measureText(nm).width+6;
 ctx.fillStyle='rgba(8,14,32,.55)';ctx.fillRect(Math.round(x-w/2),Math.round(y-9),Math.round(w),9);ctx.fillStyle='#ffffff';ctx.fillText(nm,x,y-.5);ctx.textAlign='left';ctx.textBaseline='alphabetic'}
