// World: cave features (crystals, ruins, caches).
'use strict';
// ---------- cave features (4.3) ----------
function caveFeatures(t,back,surf,seed){const R=mulberry32(seed^0xca7e5),ok=(x,y)=>x>1&&x<W-2&&y>1&&y<H-2,get=(x,y)=>ok(x,y)?t[y*W+x]:T.BED,set=(x,y,v)=>{if(ok(x,y)&&t[y*W+x]!==T.BED)t[y*W+x]=v},B=(x,y,k)=>{if(ok(x,y))back[y*W+x]=k};
 const solid=v=>v!==T.AIR&&v!==T.WATER&&BP[v]&&BP[v].solid,host=(x,y)=>{const v=get(x,y);return v===T.STONE||v===T.DEEP||v===T.VOID||v===T.ICE||v===T.SSTONE||v===T.DIRT||v===T.COAL||v===T.IRON||v===T.COPPER||v===T.GOLD};
 const sx=W>>1,info={hollows:[],shafts:[],vaults:[]};
 // 4) Friendlier caves: ledges along the walls of tall drops so you can hop down safely
 for(let x=3;x<W-3;x++){let run=0;for(let y=surf[x]+6;y<H-4;y++){if(get(x,y)===T.AIR){run++;if(run>=5&&!solid(get(x,y+1))){const wl=solid(get(x-1,y)),wr=solid(get(x+1,y));if((wl||wr)&&R()<.7){const v=get(wl?x-1:x+1,y);set(x,y,v===T.MOSS?T.STONE:v);run=0}}}else run=0}}
 // 1) Glowcap Hollows: a glowing mushroom biome deep down with Moonstone ore
 for(let k=0,made=0;k<40&&made<2;k++){const cx=40+Math.floor(R()*(W-80)),cy=165+Math.floor(R()*30);if(info.hollows.some(h=>Math.abs(h.x-cx)<120))continue;
  const rx=24+R()*6,ry=10+R()*3;info.hollows.push({x:cx,y:cy});made++;
  for(let x=Math.floor(cx-rx-3);x<=cx+rx+3;x++)for(let y=Math.floor(cy-ry-3);y<=cy+ry+3;y++){const e=((x-cx)/rx)**2+((y-cy)/ry)**2+noise2(x/7,y/5,seed+77)*.35-.17;if(e<1){set(x,y,T.AIR);B(x,y,9)}}
  for(let x=Math.floor(cx-rx-3);x<=cx+rx+3;x++)for(let y=Math.floor(cy-ry-4);y<=cy+ry+5;y++){const v=get(x,y);if(!solid(v)||v===T.BED)continue;
   if(get(x,y-1)===T.AIR)set(x,y,T.MOSS);else if(get(x,y+1)===T.AIR&&R()<.25)set(x,y,T.MOSS);else{let nearAir=false;for(let a=-3;a<=3&&!nearAir;a++)for(let b=-3;b<=3;b++)if(get(x+a,y+b)===T.AIR){nearAir=true;break}if(nearAir&&R()<.07)set(x,y,T.MOON)}}
  // flatten floor bumps into gentle steps, then add mushrooms
  let last=-9;for(let x=Math.floor(cx-rx);x<=cx+rx;x++){let fy=-1;for(let y=Math.floor(cy-ry-2);y<=cy+ry+4;y++)if(get(x,y)===T.MOSS&&get(x,y-1)===T.AIR){fy=y;break}if(fy<0)continue;
   if(x-last>7&&R()<.35){const h=4+Math.floor(R()*5),hw=2+Math.floor(R()*2);let room=true;for(let y=fy-h-2;y<fy;y++)for(let a=-hw;a<=hw;a++)if(get(x+a,y)!==T.AIR)room=false;
    if(room){for(let y=fy-h;y<fy;y++)set(x,y,T.CAPSTEM);for(let a=-hw;a<=hw;a++)set(x+a,fy-h-1,T.CAPTOP);for(let a=-hw+1;a<=hw-1;a++)set(x+a,fy-h-2,T.CAPTOP);last=x;continue}}
   if(get(x,fy-1)===T.AIR&&R()<.6)set(x,fy-1,T.GLOWCAP)}}
 // 2) Abandoned mineshafts: timber-framed tunnels with rails, carts, crates, hanging lanterns, ropes; some open to the surface
 for(let k=0,made=0;k<90&&made<6;k++){const len=40+Math.floor(R()*36),x0=24+Math.floor(R()*(W-len-48)),x1=x0+len,top=made<2;if(Math.abs(x0+len/2-sx)<44)continue;
  let smax=0;for(let x=x0;x<=x1;x++)smax=Math.max(smax,surf[x]);const y=smax+(top?22+Math.floor(R()*10):38+Math.floor(R()*80));if(y>H-30)continue;if(info.shafts.some(q=>x0<q.x+q.len+8&&x1>q.x-8&&Math.abs(q.y-y)<14))continue;made++;
  const ent=top?(R()<.5?x0+3:x1-3):-1;info.shafts.push({x:x0,y,top,ent,len});
  for(let x=x0;x<=x1;x++){for(let yy=y-4;yy<=y-1;yy++){set(x,yy,T.AIR);B(x,yy,10)}set(x,y,T.PLANK);if(!solid(get(x,y+1)))set(x,y+1,T.BEAM);
   const d=x-x0;if(d%5===0){for(let yy=y-4;yy<=y-1;yy++)set(x,yy,T.BEAM);for(let a=-1;a<=1;a++)set(x+a,y-5,T.PLANK);let yy=y+1;while(yy<y+14&&!solid(get(x,yy))){set(x,yy,T.BEAM);yy++}}
   else{if(d%10===7){set(x,y-4,T.CHAIN);set(x,y-3,T.LANTERN)}else if(d%5!==0&&(d%5===1||d%5===4)&&R()<.1)set(x,y-4,T.WEB);set(x,y-1,T.RAIL)}}
  // carts, crates, chests, a ladder down
  const free=x=>get(x,y-1)===T.RAIL;const spots=[];for(let x=x0+2;x<x1-2;x++)if(free(x)&&(x-x0)%5!==0)spots.push(x);
  const pick=()=>spots.splice(Math.floor(R()*spots.length),1)[0];
  for(let i=0;i<1+Math.floor(R()*2);i++){const x=pick();if(x)set(x,y-1,T.CART)}
  for(const ex of [x0+1,x1-1]){set(ex,y-1,T.CRATE);if(R()<.6)set(ex,y-2,T.CRATE);if(R()<.5)set(ex+(ex===x0+1?1:-1),y-1,T.CRATE)}
  {const x=pick();if(x)set(x,y-1,T.CHEST)}if(R()<.7){const x=pick();if(x){set(x,y-1,T.CRATE)}}
  for(const ex of [x0-1,x1+1])for(let yy=y-4;yy<=y;yy++)if(!solid(get(ex,yy)))set(ex,yy,T.STONE);
  {const rx=spots.length?pick():x0+2;let yy=y+1;set(rx,y,T.AIR);set(rx,y-1,T.ROPE);set(rx,y,T.ROPE);for(let n=0;n<24;n++,yy++){if(solid(get(rx,yy)))break;set(rx,yy,T.ROPE)}}
  // surface entrance: open shaft with platforms every 4 blocks, a rope, and a wooden headframe on top
  if(top){const ex=ent,sy=surf[ex];for(let a=-6;a<=6;a++){const X=ex+a,s0=surf[X];for(let yy=Math.min(sy,s0)-16;yy<sy;yy++){set(X,yy,T.AIR);B(X,yy,0)}for(let yy=sy;yy<=Math.max(sy,s0)+1;yy++)if(!solid(get(X,yy))){set(X,yy,yy===sy?get(ex,sy):T.DIRT)}set(X,sy,get(ex,sy)===T.AIR?T.SNOW:get(ex,sy));surf[X]=sy}for(let yy=sy-1;yy<=y-1;yy++)for(let a=-1;a<=1;a++){set(ex+a,yy,T.AIR);B(ex+a,yy,yy>sy?10:0)}
   for(let yy=sy+4;yy<y-1;yy+=4){set(ex-1,yy,T.PLANK);set(ex+1,yy,T.PLANK)}for(let yy=sy-4;yy<=y-1;yy++)set(ex,yy,T.ROPE);
   for(let a=-2;a<=2;a+=4)for(let yy=sy-5;yy<=sy-1;yy++)set(ex+a,yy,T.BEAM);for(let a=-3;a<=3;a++)set(ex+a,sy-6,T.PLANK);set(ex,sy-5,T.CHAIN);set(ex-3,sy-5,T.LANTERN);set(ex+3,sy-5,T.LANTERN);
   for(let a=-2;a<=2;a++)if(a!==0&&Math.abs(a)!==2){}set(ex+3,sy-1,T.CART);set(ex-3,sy-1,T.CRATE);set(ex-4,sy-1,T.CRATE);set(ex-3,sy-2,T.CRATE)}}
 // 3) Hidden vaults with Ancient Chests
 for(let k=0,made=0;k<80&&made<5;k++){const x=20+Math.floor(R()*(W-40)),y=110+Math.floor(R()*(H-130));if(!host(x,y)||Math.abs(x-sx)<30)continue;made++;info.vaults.push({x,y});
  for(let a=-5;a<=5;a++)for(let b=-4;b<=0;b++){const edge=a===-5||a===5||b===-4||b===0;set(x+a,y+b,edge?T.BRICK:T.AIR);B(x+a,y+b,4)}
  set(x,y-1,T.ACHEST);set(x-3,y-3,T.LANTERN);set(x+3,y-3,T.LANTERN);set(x-4,y-1,T.CRYST);set(x+4,y-1,T.CRYST);
  for(const d of [-1,1]){set(x+d*5,y-1,T.DOORC);set(x+d*5,y-2,T.DOORC);set(x+d*5,y-3,T.DOORC);let xx=x+d*6;for(let n=0;n<14;n++,xx+=d){if(!solid(get(xx,y-1))&&!solid(get(xx,y-2)))break;for(let b=1;b<=3;b++){set(xx,y-b,T.AIR);B(xx,y-b,4)}set(xx,y,T.BRICK)}}}
 return info}
