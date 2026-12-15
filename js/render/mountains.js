// Render: background mountains.
'use strict';
// ---- background mountains: 5 styles, calm parallax, smoothed horizon ----
let MTN_STYLE=3,mtnHzS=null;
const MTN_PROF={
 soft:(d,u,k)=>d<1?(Math.cos(d*Math.PI)+1)/2*(1+noise1(u*.012,k*7)*.06):0,
 jag:(d,u,k)=>{if(d>=1)return 0;const b=1-d;return b*(1+noise1(u*.03,k*5)*.12+noise1(u*.09,k*3)*.05)},
 mesa:(d,u,k)=>d<.62?1+noise1(u*.02,k)*.025:d<1?Math.pow(1-(d-.62)/.38,.55)*(1+noise1(u*.05,k)*.06):0,
 block:(d,u,k)=>d<1?(1-d)*(1+noise1(u*.02,k*9)*.15):0,
 great:(d,u,k)=>d<1?Math.pow(1-d,1.25)*(1+noise1(u*.025,k*2)*.05):0
};
function mtnLayer(o,hz,dl,dusk,botc){
 const base=hz+o.lift*S,off=Math.round(camX*TS*S*o.p),step=o.step*S,cwp=o.cw*S,amp=o.amp*S*.72;if(base<-20)return;
 const tint=c=>mixc(mixc(c[0],c[1],dl),[236,168,148],dusk*.28);
 const lit=tint(o.lit),shd=tint(o.shd),snL=tint(o.snL),snS=tint(o.snS),prof=MTN_PROF[o.prof];
 for(let x=-(((off%step)+step)%step)-step;x<VW+step;x+=step){const u=x+off;let best=0,bk=null;const ci=Math.floor(u/cwp);
  for(let k=ci-o.reach;k<=ci+o.reach;k++){const r1=hash2(k,o.id,world.seed),r2=hash2(k,o.id+7,world.seed),r3=hash2(k,o.id+13,world.seed);if(r3<o.skip)continue;
   const px=(k+.5+(r1-.5)*.5)*cwp,hg=(o.hmin+(1-o.hmin)*r2)*amp,hw=hg*o.slope*(.85+r3*.4),d=Math.abs(u-px)/hw;if(d>=1)continue;
   const h=prof(d,u,k)*hg;if(h>best){best=h;bk={px,hg,k,d,left:u<px}}}
  if(!bk||best<1)continue;if(o.quant){const q=o.quant*S;best=Math.round(best/q)*q;if(best<=0)continue}
  const top=Math.round(base-best),apex=base-bk.hg;
  // lit face toward the left (sun side); soft styles blend across the ridge
  let col=bk.left?lit:shd;if(o.blend){const t=clamp((u-bk.px)/(bk.hg*o.slope*.5)+.5,0,1);col=mixc(lit,shd,t)}
  ctx.fillStyle=rgb(col);ctx.fillRect(x,top,step+.6,base-top+2);
  if(o.stri&&hash2(Math.floor(u/step),o.id+3,1)<.22){ctx.fillStyle=rgb(col,-.12);ctx.fillRect(x,top+best*.12,step+.6,best*.88)}
  if(o.crev&&hash2(Math.floor(u/step),o.id+5,2)<.08){ctx.fillStyle=rgb(tint([[60,90,140],[120,170,210]]));ctx.fillRect(x,top+2*S,step*.6,best*.35)}
  // snow cap
  const jag=(o.quant?(hash2(Math.floor(u/(o.quant*S)),o.id+9,world.seed)-.5):(noise1(u/(9*S),o.id+9)*.6+noise1(u/(3*S),o.id+19)*.25))*o.capJ*bk.hg;let sb=apex+bk.hg*o.cap+jag;if(o.quant){const q=o.quant*S;sb=base-Math.round((base-sb)/q)*q}
  if(top<sb){ctx.fillStyle=rgb(bk.left?snL:snS);ctx.fillRect(x,top,step+.6,sb-top)}
  // rim light on ridge
  if(false&&o.rim&&bk.left){ctx.fillStyle=rgb(snL,.06,.85);ctx.fillRect(x,top,step+.6,S)}}
 if(o.fog>0){const fh=amp*.55,fg=ctx.createLinearGradient(0,base-fh,0,base);fg.addColorStop(0,rgb(botc,0,0));fg.addColorStop(1,rgb(botc,0,o.fog));ctx.fillStyle=fg;ctx.fillRect(0,base-fh,VW,fh);ctx.fillStyle=rgb(botc,0,o.fog);ctx.fillRect(0,base,VW,VH)}
}
// [p, cw, amp, lift, id, prof, hmin, slope, skip, reach, step, colors...]
const MTN_SETS={
 1:[ // Soft Ranges: rounded, misty, gentle
  {p:.02,cw:150,amp:120,lift:-30,id:11,prof:'soft',hmin:.55,slope:1.5,skip:0,reach:3,step:2,blend:1,cap:.34,capJ:.06,fog:0,lit:[[44,52,92],[170,186,220]],shd:[[28,34,66],[120,138,182]],snL:[[120,132,170],[250,252,255]],snS:[[90,102,140],[206,220,242]]},
  {p:.045,cw:110,amp:80,lift:-14,id:12,prof:'soft',hmin:.45,slope:1.4,skip:.1,reach:3,step:2,blend:1,cap:.3,capJ:.08,fog:.3,lit:[[40,44,72],[150,162,196]],shd:[[26,28,50],[104,116,152]],snL:[[112,122,156],[246,250,255]],snS:[[84,94,126],[196,210,236]]},
  {p:.08,cw:80,amp:40,lift:-2,id:13,prof:'soft',hmin:.4,slope:1.7,skip:.15,reach:3,step:2,blend:1,cap:.0,capJ:0,fog:.45,lit:[[36,40,56],[120,132,150]],shd:[[24,26,40],[92,102,124]],snL:[[90,100,130],[220,228,240]],snS:[[70,80,110],[190,200,220]]}],
 2:[ // Jagged Ice Peaks: sharp, two-tone faces, ice-blue
  {p:.02,cw:120,amp:150,lift:-32,id:21,prof:'jag',hmin:.5,slope:.75,skip:0,reach:3,step:2,cap:.42,capJ:.12,rim:1,fog:0,lit:[[40,58,104],[150,184,230]],shd:[[18,26,58],[70,96,150]],snL:[[130,150,200],[252,254,255]],snS:[[70,90,140],[170,196,236]]},
  {p:.045,cw:90,amp:95,lift:-16,id:22,prof:'jag',hmin:.4,slope:.7,skip:.1,reach:3,step:2,cap:.38,capJ:.14,rim:1,fog:.25,lit:[[36,50,90],[128,160,206]],shd:[[16,22,50],[60,82,130]],snL:[[120,140,190],[244,250,255]],snS:[[64,82,130],[160,186,226]]},
  {p:.08,cw:60,amp:45,lift:-3,id:23,prof:'jag',hmin:.35,slope:.8,skip:.2,reach:3,step:2,cap:.3,capJ:.15,fog:.45,lit:[[30,40,64],[104,128,160]],shd:[[16,20,40],[66,82,112]],snL:[[100,116,150],[226,236,248]],snS:[[66,80,112],[170,188,214]]}],
 3:[ // Blocky: stepped mountains that match the tile world
  {p:.02,cw:140,amp:140,lift:-30,id:31,prof:'block',hmin:.5,slope:.95,skip:0,reach:3,step:8,quant:8,cap:.38,capJ:.1,fog:0,lit:[[40,50,92],[150,170,214]],shd:[[24,30,64],[100,120,170]],snL:[[120,132,170],[250,252,255]],snS:[[86,98,136],[200,214,240]]},
  {p:.045,cw:100,amp:88,lift:-14,id:32,prof:'block',hmin:.4,slope:.95,skip:.1,reach:3,step:8,quant:8,cap:.34,capJ:.12,fog:.25,lit:[[38,44,74],[134,148,186]],shd:[[22,26,50],[92,104,142]],snL:[[110,120,156],[244,248,255]],snS:[[80,90,124],[190,204,232]]},
  {p:.08,cw:70,amp:40,lift:-2,id:33,prof:'block',hmin:.35,slope:1.1,skip:.2,reach:3,step:8,quant:8,cap:0,capJ:0,fog:.45,lit:[[34,38,54],[112,124,144]],shd:[[22,24,38],[86,96,118]],snL:[[90,100,130],[220,228,240]],snS:[[70,80,110],[190,200,220]]}],
 4:[ // Ice Shelves: flat-topped glacier cliffs with streaks and blue cracks
  {p:.02,cw:170,amp:110,lift:-30,id:41,prof:'mesa',hmin:.55,slope:.9,skip:.05,reach:3,step:2,stri:1,crev:1,cap:.1,capJ:.04,rim:1,fog:0,lit:[[44,62,104],[164,196,228]],shd:[[26,38,72],[106,140,186]],snL:[[132,150,190],[252,254,255]],snS:[[96,112,150],[214,228,246]]},
  {p:.045,cw:120,amp:70,lift:-14,id:42,prof:'mesa',hmin:.45,slope:.95,skip:.12,reach:3,step:2,stri:1,crev:1,cap:.12,capJ:.05,fog:.25,lit:[[40,54,88],[146,176,212]],shd:[[22,32,60],[92,124,170]],snL:[[120,138,178],[246,250,255]],snS:[[88,104,140],[204,220,242]]},
  {p:.08,cw:70,amp:34,lift:-2,id:43,prof:'soft',hmin:.4,slope:1.8,skip:.15,reach:3,step:2,blend:1,cap:0,capJ:0,fog:.45,lit:[[36,40,56],[124,136,156]],shd:[[24,26,40],[96,106,128]],snL:[[90,100,130],[220,228,240]],snS:[[70,80,110],[190,200,220]]}],
 5:[ // Great Peak: one huge mountain every so often over low ranges
  {p:.012,cw:620,amp:190,lift:-36,id:51,prof:'great',hmin:.85,slope:1.15,skip:.25,reach:2,step:2,cap:.36,capJ:.08,rim:1,fog:0,lit:[[46,56,100],[166,184,224]],shd:[[24,30,64],[96,114,166]],snL:[[132,144,184],[253,254,255]],snS:[[92,104,146],[196,212,240]]},
  {p:.035,cw:110,amp:70,lift:-16,id:52,prof:'soft',hmin:.4,slope:1.6,skip:.1,reach:3,step:2,blend:1,cap:.22,capJ:.08,fog:.35,lit:[[38,44,74],[140,154,190]],shd:[[24,28,52],[100,112,150]],snL:[[110,120,156],[240,246,254]],snS:[[82,92,126],[190,204,232]]},
  {p:.07,cw:70,amp:36,lift:-2,id:53,prof:'soft',hmin:.4,slope:1.7,skip:.15,reach:3,step:2,blend:1,cap:0,capJ:0,fog:.5,lit:[[34,38,54],[118,130,150]],shd:[[22,24,38],[90,100,122]],snL:[[90,100,130],[220,228,240]],snS:[[70,80,110],[190,200,220]]}]
};
const CAN={};
function canopy(th,v){const key=th+'_'+v;if(CAN[key])return CAN[key];
 const r=mulberry32(th*131+v*17+5),Wd=112,Ht=(th+2)*16,c=mk(Wd,Ht),g=c.getContext('2d'),cx=Wd/2,cb=Ht-22,tiers=clamp(th-1,3,6);
 const pal=v===2?[[38,84,96],[52,112,124],[84,150,158]]:v===1?[[26,70,52],[38,94,68],[62,124,86]]:[[30,66,56],[42,90,72],[66,120,94]];
 for(let t=0;t<tiers;t++){const seg=cb/(tiers+.7),ty0=t*seg,ty1=ty0+seg*1.75,hw=10+(t+1)/tiers*40;
  for(let x=Math.floor(cx-hw);x<=cx+hw;x++){const dx=Math.abs(x+.5-cx);const top=ty0+Math.max(0,dx-1)/hw*(ty1-ty0)*.85;const bot=Math.min(cb,ty1-dx/hw*4+(r()*3|0));
   for(let y=Math.floor(top);y<bot;y++){const f=(x-cx)/hw;let col=f<-.35?pal[2]:f>.3?pal[0]:pal[1];if((y-top)<2)col=[236,244,252];else if((y-top)<3&&r()<.6)col=[200,220,240];
    else if(r()<.12)col=pal[0];else if(r()<.06)col=pal[2];if(y>=bot-1&&r()<.5)col=pal[0];g.fillStyle=rgb(col,(r()-.5)*.08);g.fillRect(x,y,1,1)}}
  for(let i=0;i<6;i++){g.fillStyle='rgba(240,248,255,.9)';g.fillRect(cx-hw*.8+r()*hw*1.6|0,ty0+seg*(.6+r()*.9)|0,2,1)}}
 g.fillStyle='#f2f8ff';g.fillRect(cx-1,0,2,3);
 return CAN[key]=c}
function blobCanopy(key,Wd,Ht,blobs,pal,extra){if(CAN[key])return CAN[key];const c=mk(Wd,Ht),g=c.getContext('2d'),r=mulberry32(key.length*977+key.charCodeAt(key.length-1)*31);
 for(let y=0;y<Ht;y++)for(let x=0;x<Wd;x++){let best=-1;for(const [bx,by,br] of blobs){const d=Math.hypot(x-bx,(y-by)*1.1)/br;if(d<1)best=Math.max(best,1-d)}
  if(best<0||(best<.08&&r()<.5))continue;const lx=x-Wd*.4,ly=y-Ht*.3;let k=best>.55?2:best>.2?1:0;if(lx+ly<-Wd*.1&&best>.25)k=2;if(lx+ly>Wd*.35)k=Math.min(k,0);
  let col=pal[k];if(r()<.1)col=pal[Math.max(0,k-1)];g.fillStyle=rgb(col,(r()-.5)*.08);g.fillRect(x,y,1,1)}
 if(extra)extra(g,r);return CAN[key]=c}
function oakCanopy(v,se){const pal=se===3?[[170,82,30],[214,120,40],[244,170,70]]:se===0?[[60,100,70],[86,130,92],[200,220,230]]:[[38,110,48],[62,150,62],[110,196,84]];
 return blobCanopy('oak'+v+'_'+se,64,52,[[32,26,22],[18,30,14],[46,30,14],[26,16,12],[40,16,12]].map(([a,b,c],i)=>[a+((v*7+i*3)%5)-2,b,c]),pal,(g,r)=>{if(se===2)for(let i=0;i<10;i++){g.fillStyle=r()<.5?'#ffd8f0':'#fff6a0';g.fillRect(10+r()*44|0,8+r()*30|0,2,2)}if(se===0){g.fillStyle='#ffffff';for(let x=14;x<50;x++)if(r()<.7)g.fillRect(x,8+Math.abs(x-32)*.5|0,1,2)}})}
function jungleCanopy(v){return blobCanopy('jng'+v,104,48,[[52,22,20],[26,26,16],[80,26,16],[12,30,10],[94,30,10],[40,14,14],[66,14,14]],[[20,80,40],[34,122,52],[70,170,70]],(g,r)=>{for(let i=0;i<9;i++){const x=8+r()*88|0,l=6+r()*16|0;g.fillStyle='#2a7a3a';g.fillRect(x,34,1,l);g.fillStyle='#4aa84a';g.fillRect(x,34+l-2,2,2)}for(let i=0;i<4;i++){g.fillStyle='#ff6a8a';g.fillRect(14+r()*76|0,18+r()*16|0,2,2)}})}
function swayImg(img,dx,dy,sd){const h=img.height,w=img.width,now=performance.now()/1000;for(let sy=0;sy<h;sy+=4){const k=1-(sy+2)/h,sh=Math.min(4,h-sy),off=Math.round(Math.sin(now*1.6+sd*.9)*WIND*k*k+Math.sin(now*4.1+sd*1.7+sy*.08)*.45*k);ctx.drawImage(img,0,sy,w,sh,dx+off,dy+sy,w,sh)}}
