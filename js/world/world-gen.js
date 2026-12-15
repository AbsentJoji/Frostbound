// World: world generation (terrain, biomes, trees, ores, water).
'use strict';
// ---------- world gen ----------
function surfH(x,seed){return 58+noise1(x/45,seed)*12+noise1(x/14,seed+1)*4+noise1(x/5,seed+2)*1.2}
function sealPonds(t,wl){const op=id=>id===T.AIR||id===T.TGRASS||id===T.SNOWL;let n=0;
 for(let pass=0;pass<3;pass++)for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x;if(t[k]!==T.WATER||wl[k]!==8)continue;
  for(const n2 of [k-1,k+1,k+W]){if(!op(t[n2])&&!(t[n2]===T.WATER&&wl[n2]<8))continue;const nb=t[n2+W],fill=nb===T.SAND||nb===T.SSTONE?T.SAND:nb===T.STONE||nb===T.DEEP?T.STONE:T.DIRT;t[n2]=fill;wl[n2]=0;n++}}
 return n}
function genWorld(seed,ver=2){
 const t=new Uint8Array(W*H), back=new Uint8Array(W*H), surf=new Int16Array(W), R=mulberry32(seed^0x9e3779), sx=W>>1;
 const base=surfH(sx,seed);
 for(let x=0;x<W;x++){let h=surfH(x,seed);const d=Math.abs(x-sx);if(d<16){const k=d<10?0:(d-10)/6;h=base+(h-base)*k}surf[x]=Math.round(h)}
const bio=new Uint8Array(W);{for(const dirn of [-1,1]){let x=sx+dirn*70,cur=0,gj=0,gd=0;while(x>=0&&x<W){const prev=cur;cur=ver<2?(cur===0?1:cur===2?1:((gj++===0&&dirn>0)||R()<.3?2:0)):(cur!==1?1:(gj++===0&&dirn>0)?2:(gd++===0&&dirn<0)?3:R()<.3?2:R()<.45?3:0);const len=cur===0?70+Math.floor(R()*50):cur===3?55+Math.floor(R()*30):45+Math.floor(R()*30);for(let i=0;i<len&&x>=0&&x<W;i++,x+=dirn)bio[x]=cur}}}
 const set=(x,y,v)=>{if(x>=0&&x<W&&y>=0&&y<H)t[y*W+x]=v}, get=(x,y)=>(x<0||x>=W||y<0||y>=H)?T.BED:t[y*W+x];
 for(let x=0;x<W;x++){const s=surf[x],dd=3+Math.floor(hash2(x,7,seed)*3),deepY=140+Math.round(noise1(x/18,seed+3)*6),voidY=218+Math.round(noise1(x/16,seed+6)*7);
  for(let y=s;y<H;y++){const d=y-s;let v;
   if(y>=H-1||(y>=H-4&&hash2(x,y,seed+4)<(y-(H-5))/4))v=T.BED;
   else if(d===0)v=bio[x]===1?T.GRASS:bio[x]===2?T.JGRASS:bio[x]===3?T.SAND:T.SNOW;else if(bio[x]===3&&d<=dd+3)v=d<=2?T.SAND:T.SSTONE;else if(d<=dd)v=T.DIRT;else if(y>=voidY)v=T.VOID;else if(y>=deepY)v=T.DEEP;else v=T.STONE;
   back[y*W+x]=d===0?0:(bio[x]===3&&d<=dd+4)?6:d<=dd+1?1:y>=voidY?5:y>=deepY?3:2;
   if(v!==T.BED&&d>2&&d<45&&fbm2(x/10,y/8,seed+5)>.72)v=bio[x]===3?(d<14?T.SSTONE:v):T.ICE;
   if(v!==T.BED&&d>5&&!(Math.abs(x-sx)<12&&d<16)){
    const w=fbm2(x/34,y/12,seed+10),thick=(.018+Math.min(d,90)/90*.011)*(ver>=3?1.55:1);
    const blob=d>14&&noise2(x/12,y/9,seed+11)>(y>200?.77:.8),cavern=y>150&&noise2(x/22,y/10,seed+12)>.87;
    if(Math.abs(w-.5)<thick||blob||cavern)v=T.AIR}
   t[y*W+x]=v}}
 for(let k=0;k<8;k++){let x=10+Math.floor(R()*(W-20));if(Math.abs(x-sx)<40)continue;let y=surf[x]-1,fx=x,fy=y,dir=R()<.5?-1:1;const len=14+R()*16,rad=1.1+R()*.6;
  for(let i=0;i<len;i++){for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){if(a*a+b*b>rad*rad+.5)continue;const X=Math.round(fx)+a,Y=Math.round(fy)+b;if(Y>=surf[X]-1&&get(X,Y)!==T.BED)set(X,Y,T.AIR)}fx+=dir*(.9+R()*.5);fy+=.3+R()*.3;if(R()<.08)dir=-dir}}
 for(let k=0;k<3;k++){const x=8+Math.floor(R()*(W-16));if(Math.abs(x-sx)<40)continue;let y=surf[x]+4,fx=x;const len=8+R()*10;
  for(let i=0;i<len;i++){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const X=Math.round(fx)+a;if(get(X,y+b)!==T.BED)set(X,y+b,T.AIR)}fx+=(R()-.5)*1.4;y++}}
 const ore=(type,count,ymin,ymax,smin,smax,hosts)=>{for(let i=0;i<count;i++){let x=Math.floor(R()*W),y=Math.floor(ymin+R()*(ymax-ymin));const n=smin+Math.floor(R()*(smax-smin+1));
  for(let j=0;j<n;j++){if(hosts.includes(get(x,y)))set(x,y,type);x+=Math.floor(R()*3)-1;y+=Math.floor(R()*3)-1}}};
 ore(T.COAL,560,60,150,4,9,[T.STONE]);ore(T.IRON,120,70,140,3,6,[T.STONE]);
 ore(T.IRON,280,76,H-6,3,7,[T.STONE,T.DEEP]);
 ore(T.GLAC,170,140,H-5,2,5,[T.DEEP,T.STONE,T.VOID]);
 ore(T.AUROR,70,215,H-5,2,4,[T.VOID]);
 ore(T.OPAL,18,235,H-5,1,1,[T.VOID]);
 ore(T.COPPER,330,58,165,3,7,[T.STONE]);
 ore(T.GOLD,170,140,232,2,5,[T.DEEP]);
 ore(T.EMBER,90,212,H-5,2,4,[T.VOID]);
 // crystal geodes
 for(let k=0,made=0;k<400&&made<45;k++){const x=6+Math.floor(R()*(W-12)),y=surf[x]+40+Math.floor(R()*(H-surf[x]-50));if(get(x,y)!==T.STONE&&get(x,y)!==T.DEEP&&get(x,y)!==T.VOID)continue;const rr=2+R()*1.6;
  for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const dd=Math.hypot(a,b);if(dd<rr&&get(x+a,y+b)!==T.BED)set(x+a,y+b,T.AIR)}
  for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){if(get(x+a,y+b)===T.AIR&&BP[get(x+a,y+b+1)].solid&&get(x+a,y+b+1)!==T.BED&&R()<.6)set(x+a,y+b,T.CRYST)}
  if(R()<.5)set(x,y+Math.floor(rr)-0,y>140?T.GLAC:T.GOLD);made++}
 let placed=0,tries=0;
 while(placed<95&&tries<60000){tries++;const x=4+Math.floor(R()*(W-8)),y=surf[x]+12+Math.floor(R()*(H-surf[x]-18));
  if(get(x,y)===T.AIR&&get(x,y-1)===T.AIR&&BP[get(x,y+1)].solid&&get(x,y+1)!==T.BED){set(x,y,T.CHEST);placed++}}
 const cave=ver>=4?caveFeatures(t,back,surf,seed):null;
 // ponds
 const pondX=new Uint8Array(W);
 for(let k=0,made=0;k<(ver<2?60:300)&&made<(ver<2?7:11);k++){const x=6+Math.floor(R()*(W-24)),w=7+Math.floor(R()*7);if(Math.abs(x+w/2-sx)<26)continue;
  let lo=0,hi=999;for(let i=0;i<w;i++){lo=Math.max(lo,surf[x+i]);hi=Math.min(hi,surf[x+i])}if(lo-hi>1)continue;let bank=true;for(const bx of [x-1,x-2,x+w,x+w+1])if(surf[bx]>lo)bank=false;if(!bank)continue;
  for(let i=0;i<w;i++){const X=x+i,dep=Math.round(Math.sin(Math.PI*(i+.5)/w)*3.2);for(let y=surf[X]-1;y<lo;y++)set(X,y,T.AIR);for(let y=lo;y<lo+dep;y++)set(X,y,T.WATER)}for(let i=-3;i<w+3;i++)if(x+i>=0&&x+i<W)pondX[x+i]=1;made++}
 const tree=(x,g)=>{const b=bio[x],th=b===2?9+Math.floor(R()*5):b===1?4+Math.floor(R()*3):4+Math.floor(R()*4);for(let i=1;i<=th;i++)set(x,g-i,T.LOG);};
 let last=-10;
 for(let x=4;x<W-4;x++){const d=Math.abs(x-sx),force=x===sx+11||x===sx-12||x===sx+17||x===sx-19;
  const tb=bio[x],gap=tb===2?4:5,ch=tb===2?.4:tb===1?.14:.13;if(!force&&(d<9||x-last<gap||R()>ch))continue;const gt=get(x,surf[x]);if(pondX[x]||(gt!==T.SNOW&&gt!==T.GRASS&&gt!==T.JGRASS)||get(x,surf[x]-1)!==T.AIR)continue;tree(x,surf[x]);last=x}
 // tundra grass
 for(let x=2;x<W-2;x++){if(Math.abs(x-sx)<9)continue;const y=surf[x],gt=get(x,y);if((gt===T.SNOW||gt===T.GRASS||gt===T.JGRASS)&&get(x,y-1)===T.AIR&&R()<(gt===T.SNOW?.2:gt===T.GRASS?.4:.55))set(x,y-1,T.TGRASS)}
 if(ver>=2){let lc=-9;for(let x=3;x<W-3;x++){if(bio[x]!==3)continue;const y=surf[x];if(get(x,y)!==T.SAND||get(x,y-1)!==T.AIR||pondX[x])continue;const q=R();
  if(q<.09&&x-lc>4){const h=2+Math.floor(R()*3);for(let i=1;i<=h;i++)set(x,y-i,T.CACTUS);lc=x}else if(q<.13)set(x,y-1,T.BONES);else if(q<.22)set(x,y-1,T.DBUSH)}}
 // igloo
 const g=surf[sx];
 if(ver>=3){for(let x=sx-10;x<=sx+10;x++)for(let y=g-10;y<g;y++)set(x,y,T.AIR);
  for(let dx=-8;dx<=8;dx++)for(let dy=1;dy<=7;dy++){const e=(dx/7.5)**2+(dy/6.6)**2;if(e<=1){set(sx+dx,g-dy,e>.6?T.BRICK:T.AIR);back[(g-dy)*W+sx+dx]=4}}
  for(let k=1;k<=3;k++){set(sx+5,g-k,T.AIR);set(sx+6,g-k,T.AIR);set(sx+7,g-k,T.DOORC);back[(g-k)*W+sx+7]=0}set(sx+6,g-4,T.BRICK);set(sx+7,g-4,T.BRICK);set(sx+8,g-4,T.BRICK);}
 else{for(let x=sx-8;x<=sx+8;x++)for(let y=g-8;y<g;y++)set(x,y,T.AIR);
 for(let dx=-6;dx<=6;dx++)for(let dy=1;dy<=6;dy++){const e=(dx/5.5)**2+(dy/5)**2;if(e<=1){set(sx+dx,g-dy,e>.55?T.BRICK:T.AIR);back[(g-dy)*W+sx+dx]=4}}
 set(sx+4,g-1,T.AIR);set(sx+4,g-2,T.AIR);set(sx+5,g-1,T.DOORC);set(sx+5,g-2,T.DOORC);
 back[(g-1)*W+sx+5]=0;back[(g-2)*W+sx+5]=0;}
 set(sx-2,g-1,T.FIRE);
 const seen=new Uint8Array(W*H);for(let x=0;x<W;x++)for(let y=0;y<=surf[x]+1&&y<H;y++)seen[y*W+x]=1;
 const wl=new Uint8Array(W*H);for(let i=0;i<W*H;i++)if(t[i]===T.WATER)wl[i]=8;sealPonds(t,wl);
 const vill=villageSites(seed,t,surf,bio,cave?cave.shafts.filter(q=>q.top).map(q=>q.ent):[]);const WO={ver,t,back,surf,seed,seen,wl,bio,vill,cave,boxes:{},furn:{},crops:[],nests:{},pets:[],bed:null,spawn:{x:sx-.3,y:g-1.75*BK-.02}};
 if(ver>=4)for(const v of vill){stampVillage(WO,v,true);v.on=true}
 for(let x=0;x<W;x++)for(let y=0;y<=surf[x]+1&&y<H;y++)seen[y*W+x]=1;
 return WO;
}
