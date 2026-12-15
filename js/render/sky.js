// Render: sky, stars, moon, clouds.
'use strict';
// ---------- render ----------
const STARS=Array.from({length:140},(_,i)=>({x:hash2(i,1,9),y:hash2(i,2,9)*.6,s:hash2(i,3,9)<.15?2:1}));
const FLAKES=Array.from({length:320},()=>({x:Math.random(),y:Math.random(),v:.6+Math.random()*.9,s:Math.random()<.3?3:2}));
let cloudKey='',cloudTint=null;const CLOUDS=(()=>{const out=[];for(let k=0;k<10;k++){const r=mulberry32(k*97+3),w=90+(r()*80|0),h=34+(r()*18|0),c=mk(w,h),g=c.getContext('2d'),P=[];
 const n1=5+(r()*3|0);for(let i=0;i<n1;i++)P.push([w*(.12+.76*i/(n1-1))+(r()-.5)*6,h-10-r()*3,h*(.24+r()*.08)]);
 const n2=2+(r()*2|0);for(let i=0;i<n2;i++)P.push([w*(.3+.4*i/Math.max(1,n2-1))+(r()-.5)*10,h*.52-r()*4,h*(.26+r()*.08)]);
 P.push([w*(.42+r()*.16),h*.36,h*(.24+r()*.06)]);
 const top=new Float32Array(w).fill(1e9);for(let x=0;x<w;x++)for(const q of P){const dx=x-q[0];if(Math.abs(dx)<q[2])top[x]=Math.min(top[x],q[1]-Math.sqrt(q[2]*q[2]-dx*dx))}
 for(let y=0;y<h-3;y++)for(let x=0;x<w;x++){let ins=false,edge=9;for(const q of P){const d=Math.hypot(x-q[0],(y-q[1])*1.15)/q[2];if(d<1){ins=true;edge=Math.min(edge,1-d)}}
  if(!ins)continue;const dep=y-top[x];if(edge<.06&&dep<3&&r()<.5)continue;const lr=(x/w-.5);
  let col=dep<2.5?'#ffffff':dep<h*.28+lr*6?'#f1f5fb':dep<h*.5?'#e2e9f3':'#d3dceb';if(y>h-9)col='#c6d2e4';if(y>h-6)col='#b8c6da';g.fillStyle=col;g.fillRect(x,y,1,1)}
 out.push(c)}
 for(let k=0;k<3;k++){const r=mulberry32(k*53+7),w=160+(r()*120|0),h=8,c=mk(w,h),g=c.getContext('2d');for(let x=0;x<w;x++){const t=x/w,th=Math.sin(t*Math.PI)*(3+Math.sin(t*9+k)*1.2);for(let y=Math.round(4-th/2);y<4+th/2;y++){g.fillStyle=y<3?'rgba(255,255,255,.55)':'rgba(230,238,248,.45)';g.fillRect(x,y,1,1)}}out.push(c)}
 return out})();
const CLOUDP=Array.from({length:9},(_,i)=>{const far=i>=6;return{x:hash2(i,4,11)*3000,y:far?.02+hash2(i,5,11)*.08:.06+hash2(i,5,11)*.2,k:far?10+(i-6):i%10,p:far?.01:.025+hash2(i,6,11)*.04,far}});
function moonShape(g,cx,cy,R0,ph){const f=ph/8;g.save();g.beginPath();g.arc(cx,cy,R0,0,7);g.clip();
 g.fillStyle='#eef2ff';g.fillRect(cx-R0,cy-R0,R0*2,R0*2);g.fillStyle='rgba(150,165,205,.6)';for(const [a,b,c] of [[-.35,-.2,.22],[.3,.25,.18],[.1,-.45,.12],[-.1,.45,.1]]){g.beginPath();g.arc(cx+a*R0,cy+b*R0,c*R0,0,7);g.fill()}
 if(ph!==4){const off=f<.5?-f*4*R0:(1-f)*4*R0;g.fillStyle='rgba(16,22,44,.94)';g.beginPath();g.arc(cx+off,cy,R0*1.02,0,7);g.fill()}g.restore()}
const GCOL={0:[[56,66,92],[226,234,244]],1:[[28,44,36],[104,150,82]],2:[[18,36,28],[52,108,60]],3:[[64,52,40],[214,182,124]]};
function drawSky(dl,t){
 const top=mixc([6,9,26],[86,150,222],dl),bot=mixc([22,30,62],[196,224,246],dl);
 const dusk=(t>.56&&t<.7)?Math.sin((t-.56)/.14*Math.PI):(t>.92?Math.sin((t-.92)/.08*Math.PI)*.8:0);
 const botc=mixc(bot,[246,160,120],dusk*.6),topc=mixc(top,[90,80,150],dusk*.35);
 const gr=ctx.createLinearGradient(0,0,0,VH);gr.addColorStop(0,rgb(topc));gr.addColorStop(.75,rgb(botc));gr.addColorStop(1,rgb(botc));ctx.fillStyle=gr;ctx.fillRect(0,0,VW,VH);
 const now=performance.now()/1000;
 if(dl<1){for(let i=0;i<STARS.length;i++){const s=STARS[i],tw=.55+.45*Math.sin(now*(1+s.x*3)+i);ctx.fillStyle=`rgba(255,255,255,${(1-dl)*.9*tw})`;const sx=((s.x*VW*1.3-camX*.3*S)%VW+VW)%VW,sy=s.y*VH*.9;ctx.fillRect(sx,sy,s.s,s.s);if(s.s>1&&tw>.9){ctx.fillRect(sx-1,sy+.5,s.s+2,1);ctx.fillRect(sx+.5,sy-1,1,s.s+2)}}
  for(let b=0;b<3;b++){ctx.beginPath();const a=(1-dl)*(.14-b*.03);
   for(let x=0;x<=VW;x+=12){const y=VH*(.1+b*.06)+Math.sin(x/180+now*.25+b*2)*30+Math.sin(x/67+now*.6)*10;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}
   for(let x=VW;x>=0;x-=12){const y=VH*(.1+b*.06)+Math.sin(x/180+now*.25+b*2)*30+Math.sin(x/67+now*.6)*10+50+b*16;ctx.lineTo(x,y)}
   ctx.fillStyle=b===1?`rgba(170,120,255,${a})`:`rgba(90,255,190,${a})`;ctx.fill()}}
 const ang=t<.68?(t/.68):((t-.68)/.32);const cx=VW*(.1+.8*ang),cy=VH*.46-Math.sin(ang*Math.PI)*VH*.36;
 if(t<.68){const R0=Math.max(18,VH*.032),core=mixc([255,252,240],[255,186,120],dusk),halo=mixc([255,244,214],[255,150,96],dusk);
  let g2=ctx.createRadialGradient(cx,cy,R0*.8,cx,cy,R0*7);g2.addColorStop(0,rgb(halo,0,.42));g2.addColorStop(.25,rgb(halo,0,.12));g2.addColorStop(1,rgb(halo,0,0));ctx.fillStyle=g2;ctx.fillRect(cx-R0*7,cy-R0*7,R0*14,R0*14);
  ctx.fillStyle=rgb(core,0,.25);ctx.beginPath();ctx.arc(cx,cy,R0*1.25,0,7);ctx.fill();
  g2=ctx.createRadialGradient(cx,cy,0,cx,cy,R0);g2.addColorStop(0,'#ffffff');g2.addColorStop(.7,'#fffdf4');g2.addColorStop(1,rgb(core));ctx.fillStyle=g2;ctx.beginPath();ctx.arc(cx,cy,R0,0,7);ctx.fill();
  if(dl>.5){ctx.globalAlpha=.12*dl;ctx.fillStyle='#fff8e0';const fx=VW/2+(VW/2-cx)*.6,fy=VH/2+(VH/2-cy)*.6;ctx.beginPath();ctx.arc(fx,fy,R0*.6,0,7);ctx.fill();ctx.beginPath();ctx.arc(VW/2+(VW/2-cx)*1.1,VH/2+(VH/2-cy)*1.1,R0*.35,0,7);ctx.fill();ctx.globalAlpha=1}}
 else{const R0=Math.max(15,VH*.026),ph=moonPhase();let g2=ctx.createRadialGradient(cx,cy,R0*.8,cx,cy,R0*(ph===4?6:4));g2.addColorStop(0,`rgba(200,215,255,${ph===4?.35:.18})`);g2.addColorStop(1,'rgba(200,215,255,0)');ctx.fillStyle=g2;ctx.fillRect(cx-R0*6,cy-R0*6,R0*12,R0*12);moonShape(ctx,cx,cy,R0,ph)}
 // clouds
 ctx.save();ctx.globalAlpha=(.35+.55*dl)*(1-dusk*.35);const ck=Math.round(dl*20)+'_'+Math.round(dusk*10);if(cloudKey!==ck){cloudKey=ck;cloudTint=CLOUDS.map(im=>{const c2=mk(im.width,im.height),g2=c2.getContext('2d');g2.filter=`brightness(${.32+.68*Math.round(dl*20)/20}) sepia(${(Math.round(dusk*10)/10*.6).toFixed(2)})`;g2.drawImage(im,0,0);return c2})}for(const c of CLOUDP){const im=cloudTint[c.k],sc=c.far?Math.max(2,S):Math.max(2,S),w=im.width*sc,span=VW+w*2;const x=((c.x+now*(c.far?1.2:2.4)*sc-camX*TS*S*c.p)%span+span)%span-w,y=c.y*VH-(camY-40)*TS*S*.02;
  ctx.drawImage(im,Math.round(x),Math.round(y),w,im.height*sc)}ctx.restore();
 // mountains: far blue range, mid snowy peaks, near pines. Horizon follows the ground near the camera.
 let sAvg=0;{const cx=Math.floor(camX+VW/S/TS/2);let n=0;for(let i=-24;i<=24;i+=4){sAvg+=world.surf[clamp(cx+i,0,W-1)];n++}sAvg/=n}
 if(MTN_STYLE){sAvg=0;const cx=Math.floor(camX+VW/S/TS/2);let n=0;for(let i=-32;i<=32;i+=4){sAvg+=world.surf[clamp(cx+i,0,W-1)];n++}sAvg/=n;if(mtnHzS==null||Math.abs(mtnHzS-sAvg)>40)mtnHzS=sAvg;mtnHzS+=(sAvg-mtnHzS)*.02;sAvg=mtnHzS}
 const hz=(sAvg-camY)*TS*S+4*S;
 if(MTN_STYLE)for(const o of MTN_SETS[MTN_STYLE])mtnLayer(o,hz,dl,dusk,botc);
 const layers=MTN_STYLE?[]:[[.06,[24,32,62],[146,166,200],135,.8,-34,0],[.13,[30,36,58],[132,134,146],90,1.4,-20,.25],[.22,[34,32,46],[128,108,92],46,2.3,-8,.45]];
 for(const [p,nc,dc,amp,fq,lift,fog] of layers){const base=hz+lift*S;if(base-amp*S<-50&&base<0)continue;const col=mixc(mixc(nc,dc,dl),[230,170,150],dusk*.25);const pts=[];const off=camX*TS*S*p;
  for(let x=-12;x<=VW+12;x+=3*S){const wx=(x+off)/(S*TS*10)*fq;let h=0,a2=1,f2=1,tot=0;for(let o=0;o<3;o++){h+=(1-Math.abs(noise1(wx*f2,world.seed+50+o*13+p*100)))*a2;tot+=a2;a2*=.45;f2*=2.3}h=Math.pow(h/tot,2.4);
   const hh=h*amp*S;pts.push([x,base-hh,hh])}
  ctx.fillStyle=rgb(col);ctx.beginPath();ctx.moveTo(-12,VH);for(const [x,y] of pts)ctx.lineTo(x,y);ctx.lineTo(VW+12,VH);ctx.fill();
  // shaded slopes
  ctx.fillStyle='rgba(10,20,50,.16)';for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];if(y1>y0){ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x1,base);ctx.lineTo(x0,base);ctx.fill()}}
  const snowLine=amp*S*.42,sc2=mixc(mixc([110,125,165],[252,253,255],dl),[255,205,185],dusk*.35);ctx.fillStyle=rgb(sc2);
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(const q of pts){ctx.lineTo(q[0],q[1]);const d=Math.max(0,q[2]-snowLine);q[3]=q[1]+(d>0?Math.min(d,9*S)+(hash2(Math.round((q[0]+off)/(3*S)),3,7)*2.5|0)*S:0)}
  for(let i=pts.length-1;i>=0;i--)ctx.lineTo(pts[i][0],pts[i][3]);ctx.fill();
  {const ec=mixc(mixc([30,34,40],[104,118,84],dl),[200,140,100],dusk*.2),eg=ctx.createLinearGradient(0,base-amp*S*.4,0,base);eg.addColorStop(0,rgb(ec,0,0));eg.addColorStop(1,rgb(ec,0,.55));ctx.fillStyle=eg;ctx.fillRect(0,base-amp*S*.4,VW,amp*S*.4)}
  if(fog>0){const fg=ctx.createLinearGradient(0,base-amp*S*.5,0,base);fg.addColorStop(0,rgb(botc,0,0));fg.addColorStop(1,rgb(botc,0,fog));ctx.fillStyle=fg;ctx.fillRect(0,base-amp*S*.5,VW,amp*S*.5);ctx.fillStyle=rgb(botc,0,fog);ctx.fillRect(0,base,VW,VH)}}
 // foothills with biome ground
 {const p=.28,base=hz+S,step=3*S,off=camX*TS*S*p;const GC=GCOL;
  for(let x=-(off%step)-step;x<VW+step;x+=step){const wx=(x+off)/(S*TS*7),hh=((noise1(wx,world.seed+90)*.5+.5)*14+(noise1(wx*3,world.seed+91)*.5+.5)*4+3)*S,bz=bioAt(camX+x/(S*TS)),gc=GC[bz]||GC[0],col=mixc(mixc(gc[0],gc[1],dl),[230,170,150],dusk*.2);
   ctx.fillStyle=rgb(col);ctx.fillRect(x,base-hh,step+1,hh+2);ctx.fillStyle=rgb(col,.12);ctx.fillRect(x,base-hh,step+1,S)}}
 // tree line silhouettes
 {const p=.34,base=hz,col=mixc(mixc([14,22,38],[92,124,140],dl),[90,60,70],dusk*.3),snow=mixc([80,92,124],[236,244,252],dl);const step=6*S,off=camX*TS*S*p;
  {const st=3*S;for(let x=0;x<VW+st;x+=st){const bz=bioAt(camX+x/(S*TS)),gc=GCOL[bz]||GCOL[0];ctx.fillStyle=bz===3?rgb(mixc(mixc(gc[0],gc[1],dl),[230,170,150],dusk*.2),-.12):rgb(col);ctx.fillRect(x,base,st+1,VH)}}
  for(let x=-(off%step)-step;x<VW+step;x+=step){const wi=Math.round((x+off)/step),hsh=hash2(wi,9,world.seed);if(hsh<.2)continue;const bz=bioAt(camX+x/(S*TS));
   const th=(9+hsh*14)*S,bw=(3+hsh*3)*S;ctx.fillStyle=rgb(col);
   if(bz===3){if(hsh<.6)continue;ctx.fillStyle=rgb(mixc([30,40,30],[120,140,90],dl));ctx.fillRect(x-S,base-th*.7,2*S,th*.7+1);ctx.fillRect(x-3*S,base-th*.5,S,th*.22);ctx.fillRect(x-3*S,base-th*.3,2*S,S);ctx.fillRect(x+2*S,base-th*.55,S,th*.25);ctx.fillRect(x+S,base-th*.32,2*S,S)}
   else if(bz===0){ctx.beginPath();ctx.moveTo(x,base-th);ctx.lineTo(x-bw,base+1);ctx.lineTo(x+bw,base+1);ctx.fill();ctx.fillStyle=rgb(snow,0,.75);ctx.beginPath();ctx.moveTo(x,base-th);ctx.lineTo(x-bw*.32,base-th*.68);ctx.lineTo(x+bw*.32,base-th*.68);ctx.fill()}
   else{ctx.beginPath();ctx.arc(x,base-th*.55,bw*(bz===2?1.6:1.2),0,7);ctx.fill();ctx.fillRect(x-S*.5,base-th*.55,S,th*.55+1)}}}
}
