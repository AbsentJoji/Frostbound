// World: villages, villagers and the trade screen.
'use strict';
// ---------- villages (4.3) ----------
function villageSites(seed,t,surf,bio,avoid=[]){const R=mulberry32(seed^0x51a6e),sx=W>>1,cand=[];
 for(let x=44;x<W-44;x+=3){if(Math.abs(x-sx)<=48||avoid.some(a=>Math.abs(a-x)<42))continue;let lo=1e9,hi=-1e9,wet=false;
  for(let i=-24;i<=24;i++){const s=surf[x+i];lo=Math.min(lo,s);hi=Math.max(hi,s);for(let y=s-3;y<=s+1&&!wet;y++)if(t[y*W+x+i]===T.WATER)wet=true}
  if(wet)continue;cand.push({x,r:hi-lo})}
 for(let i=cand.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]]}
 const out=[];for(const lim of [7,10,14])for(const {x,r} of cand){if(r>lim)continue;if(out.length>=2)break;if(out.some(v=>Math.abs(v.x-x)<120))continue;const hs=[];for(let i=-24;i<=24;i++)hs.push(surf[x+i]);hs.sort((a,b)=>a-b);out.push({x,y:hs[24],b:bio?bio[x]:0,s:Math.floor(R()*1e6)})}
 return out.sort((a,b)=>a.x-b.x)}
const VHOUSES=[{dx:-22,door:1,k:'smith'},{dx:-11,door:1,k:'cook'},{dx:13,door:-1,k:'hunter'}];
function stampVillage(w,v,tiles){const t=w.t,bk=w.back,cx=v.x,gy=v.y,b=v.b,ok=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
 const S=(x,y,id)=>{if(tiles&&ok(x,y)){t[y*W+x]=id;if(w.wl)w.wl[y*W+x]=id===T.WATER?8:0}},B=(x,y,k)=>{if(ok(x,y))bk[y*W+x]=k};
 const top=b===1?T.GRASS:b===2?T.JGRASS:b===3?T.SAND:T.SNOW,fill=b===3?T.SAND:T.DIRT,roof=b===3?T.SSTONE:T.BRICK;
 for(let x=cx-32;x<=cx+32;x++){if(x<1||x>=W-1)continue;const d=Math.abs(x-cx),s0=w.surf[x],h=d<=24?gy:Math.round(gy+(s0-gy)*(d-24)/9);
  for(let y=Math.min(h,s0)-30;y<h;y++){S(x,y,T.AIR);B(x,y,0)}
  S(x,h,top);B(x,h,0);for(let y=h+1;y<=Math.max(h+3,s0+1);y++){if(!tiles||y>=h+4&&t[y*W+x]!==T.AIR&&t[y*W+x]!==T.WATER)continue;S(x,y,fill);B(x,y,b===3?6:1)}
  w.surf[x]=h}
 // houses: doors on BOTH sides so you can always walk straight through
 for(const hs of VHOUSES){const x0=cx+hs.dx,x1=x0+8,trim=b===3?T.SSTONE:T.PLANK;
  for(let x=x0;x<=x1;x++){S(x,gy,T.PLANK);S(x,gy+1,T.STONE);B(x,gy+1,2)}
  for(let y=gy-6;y<=gy-1;y++){S(x0,y,T.WLOG);S(x1,y,T.WLOG)}
  for(let x=x0+1;x<x1;x++)for(let y=gy-5;y<=gy-1;y++){S(x,y,T.AIR);B(x,y,7)}
  for(const wx of [x0+2,x0+3,x1-3,x1-2])for(const wy of [gy-4,gy-3])B(wx,wy,8);
  for(const dx of [x0,x1]){for(let k=1;k<=3;k++){S(dx,gy-k,T.DOORC);B(dx,gy-k,0)}}
  for(let x=x0-1;x<=x1+1;x++)S(x,gy-6,trim);
  for(let r=0;r<5;r++)for(let x=x0-1+r;x<=x1+1-r;x++){S(x,gy-7-r,roof);B(x,gy-7-r,7)}
  if(hs.k!=='hunter'){const ch=hs.door>0?x1-1:x0+1;for(let y=gy-11;y<=gy-8;y++)S(ch,y,T.BRICK);}
  S(x0-1,gy-4,T.LANTERN);S(x1+1,gy-4,T.LANTERN);
  const fd=1,fx=x0+2,n=hs.k==='hunter'?2:1;S(fx,gy-1,hs.k==='smith'?T.FURN:T.TABLE);S(fx+fd*n,gy-1,T.BEDT);S(cx+hs.dx+4,gy-5,T.LANTERN);
  if(hs.k==='hunter'&&tiles){const bx=fx+fd;S(bx,gy-1,T.BOX);const L=Array(27).fill(null),put=(i,id,n)=>{L[i]={id,n}};put(0,'aurorite',2);put(1,'bread',3);put(2,'torch',8);put(3,'arrow',12);put(4,'iron',3);put(5,'apple',2);w.boxes[(gy-1)*W+bx]=L}}
 // well, with a plank walkway on top so you can walk straight across
 for(let x=cx+1;x<=cx+5;x++){S(x,gy+4,T.STONE);B(x,gy+4,2)}for(let y=gy;y<=gy+3;y++){S(cx+1,y,T.STONE);S(cx+5,y,T.STONE)}
 for(let x=cx+2;x<=cx+4;x++){for(let y=gy+1;y<=gy+3;y++){S(x,y,T.WATER);B(x,y,2)}S(x,gy,T.PLANK)}
 for(let y=gy-3;y<=gy-1;y++){S(cx+1,y,T.FENCE);S(cx+5,y,T.FENCE)}for(let x=cx;x<=cx+6;x++)S(x,gy-4,T.PLANK);S(cx+3,gy-3,T.ROPE);
 // market stall + campfire
 for(let y=gy-3;y<=gy-1;y++){S(cx+7,y,T.FENCE);S(cx+11,y,T.FENCE)}for(let x=cx+7;x<=cx+11;x++)S(x,gy-4,T.PLANK);S(cx+9,gy-3,T.LANTERN);
 S(cx-1,gy-1,T.FIRE);
 for(const lx of [cx-25,cx+24]){S(lx,gy-1,T.FENCE);S(lx,gy-2,T.FENCE);S(lx,gy-3,T.LANTERN)}}
function villageUntouched(orig,cur,v){for(let x=v.x-33;x<=v.x+33;x++)for(let y=v.y-34;y<=v.y+6;y++){if(x<0||x>=W||y<0||y>=H)continue;const i=y*W+x;if(orig[i]!==cur[i])return false}return true}
function initVillages(data,orig){const vl=data&&data.vl;world.vill=world.vill||[];
 world.vill.forEach((v,i)=>{if((world.ver||1)>=4){v.on=true;return}
  if(vl){v.on=!!vl[i];if(v.on)stampVillage(world,v,false);return}
  v.on=!!orig&&villageUntouched(orig,world.t,v)&&!(P&&Math.abs(P.x-v.x)<34&&Math.abs(P.y-v.y)<34);if(v.on)stampVillage(world,v,true)})}
const VPROF={smith:{n:'Smith',c:5,held:'pick_iron',col:'#ffb07a'},cook:{n:'Cook',c:4,held:'bread',col:'#ffe08a'},merchant:{n:'Merchant',c:3,held:'aurorite',col:'#7affb0'},hunter:{n:'Hunter',c:2,held:'bow',col:'#a8e07a'}};
const VNAMES=['Ingrid','Bjorn','Sigrun','Olaf','Freya','Leif','Astrid','Erik','Runa','Harald','Solveig','Tove','Nils','Elsa','Gunnar','Maja','Ivar','Liv','Knut','Hilde'];
const TRADES={
 smith:[[['aurorite',2],['pick_iron',1]],[['aurorite',2],['axe_iron',1]],[['aurorite',3],['sword_iron',1]],[['aurorite',4],['helm_iron',1]],[['aurorite',5],['chest_iron',1]],[['aurorite',6],['pick_glacite',1]],[['iron',6],['aurorite',1]],[['coal',12],['aurorite',1]]],
 cook:[[['aurorite',1],['bread',4]],[['aurorite',1],['steak',3]],[['aurorite',2],['apple',5]],[['beef',6],['aurorite',1]],[['grain',12],['aurorite',1]],[['cod',6],['aurorite',1]]],
 merchant:[[['aurorite',3],['potion_half',1]],[['aurorite',6],['backpack',1]],[['aurorite',4],['lantern',4]],[['aurorite',2],['torch',16]],[['aurorite',3],['worm_bait',1]],[['glacite',2],['aurorite',1]],[['gold',3],['aurorite',1]]],
 hunter:[[['aurorite',2],['arrow',16]],[['aurorite',4],['bow',1]],[['aurorite',5],['fire_arrow',8]],[['aurorite',8],['horn',1]],[['pelt',4],['aurorite',1]],[['bone',8],['aurorite',1]],[['feather',6],['aurorite',1]]]};
function vInfo(m){const [k,sd,ni]=String(m.st||'merchant:1').split(':'),s=+sd||1,R=mulberry32(s);const ch={g:R()<.5?'m':'f',s:Math.floor(R()*5),h:Math.floor(R()*6),c:(VPROF[k]||VPROF.merchant).c,hs:Math.floor(R()*6)};return{k:VPROF[k]?k:'merchant',ch,name:VNAMES[ni!=null&&ni!==''?(+ni)%VNAMES.length:Math.floor(R()*VNAMES.length)]}}
function spawnVillagers(){if(!world||!world.vill||world.guest)return;mobs=mobs.filter(m=>m.type!=='villager');
 for(const v of world.vill){if(!v.on)continue;const homes=[...VHOUSES.map(h=>{const x0=v.x+h.dx,x1=x0+8,n=h.k==='hunter'?2:1;return {k:h.k,a:x0+2+n+.1,b:x1-1.1}}),{k:'merchant',a:v.x+7.3,b:v.x+11.7}];
  homes.forEach((h,i)=>{const x=(h.a+h.b)/2;spawnMob('villager',Math.floor(x),v.y);const m=mobs[mobs.length-1];m.x=x-m.w/2;m.keep=true;m.vil=1;m.ha=h.a;m.hb=h.b;m.st=h.k+':'+((v.s+i*7919)%1e6+1)+':'+((v.s+i*5+(world.vill.indexOf(v))*11)%VNAMES.length)})}}
function villagerAI(m,dt,dist){const night=isNight();m.talk=(m.talk||0)-dt;let dir=0,speed=MOB.villager.speed;
 if(m.talk>0){m.face=Math.sign(P.x+P.w/2-(m.x+m.w/2))||m.face}
 else{m.timer-=dt;if(m.timer<=0){m.timer=1.5+Math.random()*3.5;const r=Math.random();m.dir=r<(night?.75:.4)?0:r<.7?-1:1}dir=m.dir;
  if(m.ha!=null){if(m.x<m.ha)dir=m.dir=1;else if(m.x+m.w>m.hb)dir=m.dir=-1}if(m.hitWall&&m.onGround){m.dir=-m.dir;dir=m.dir}}
 if(m.kb>0)m.kb-=dt;else m.vx+=(dir*speed-m.vx)*Math.min(1,dt*7);if(dir)m.face=dir;physics(m,dt);if(m.onGround&&Math.abs(m.vx)>.2)m.walkT+=dt;
 if(m.y>H){m.y=0}}
function drawVillager(m){const I=vInfo(m),P0=VPROF[I.k];ctx.save();ctx.translate(Math.round((m.x+m.w/2)*TS),Math.round((m.y+m.h)*TS));ctx.scale((m.face||1)*BK,BK);
 const amt=Math.min(1,Math.abs(m.vx||0)/1.2),ph=(m.walkT||0)*11,sw=Math.sin(ph)*.45*amt,t=performance.now()/1000;
 drawChar(ctx,{char:I.ch,ph,amt,armAng:m.talk>0?-.5+Math.sin(t*3)*.15:.12-sw,backAng:-.12+sw,held:P0.held,t});ctx.restore();
 drawTag(I.name+' the '+P0.n,(m.x+m.w/2)*TS,m.y*TS-1,P0.col)}
// trade screen
let tradeOpen=null;
function canFit(id,n){const it=IT[id],cap=invCap();let room=0;for(let i=0;i<cap;i++){const s=inv[i];if(!s)room+=it.max;else if(s.id===id)room+=it.max-s.n;if(room>=n)return true}return room>=n}
function openTrade(m){const I=vInfo(m);tradeOpen={m,k:I.k,name:I.name};m.talk=999;if(!isGuest())m.vx=0;renderTrade();document.getElementById('trade').classList.remove('hidden');sfx('door')}
function closeTrade(){if(!tradeOpen)return;tradeOpen.m.talk=1.5;tradeOpen=null;document.getElementById('trade').classList.add('hidden')}
function doTrade(i){if(!tradeOpen)return;const [g,r]=TRADES[tradeOpen.k][i];if(countItem(g[0])<g[1]){sfx('place');return}
 removeItem(g[0],g[1]);if(!canFit(r[0],r[1])){addItem(g[0],g[1],true);toast('Inventory full!','#ff8a8a');return}
 addItem(r[0],r[1]);sfx('craft');stat('trades');unlock('trade');if((STATS.trades||0)>=20)unlock('trade20');renderTrade()}
function renderTrade(){if(!tradeOpen)return;const L=TRADES[tradeOpen.k],P0=VPROF[tradeOpen.k],ic=(id,n)=>`<span class="tic"><img src="${ICONURL[id]}">${n>1?'<b>'+n+'</b>':''}</span>`;
 let h=`<h3>${tradeOpen.name} the ${P0.n} <small>You have ${countItem('aurorite')} emeralds</small></h3><div class="trows">`;
 L.forEach(([g,r],i)=>{const ok=countItem(g[0])>=g[1];h+=`<div class="trow${ok?'':' no'}">${ic(g[0],g[1])}<span class="tname">${IT[g[0]].name}</span><span class="tar">&#10140;</span>${ic(r[0],r[1])}<span class="tname">${IT[r[0]].name}</span><button class="cbtn" data-t="${i}" ${ok?'':'disabled'}>Trade</button></div>`});
 h+=`</div><div class="tip">Emeralds come from deep in the Void layer, or sell goods to villagers for them. Press E or Esc to close.</div>`;
 const box=document.getElementById('tradebox');box.innerHTML=h;box.querySelectorAll('button[data-t]').forEach(b=>b.onclick=()=>doTrade(+b.dataset.t))}
const SPELT=new Set([T.COAL,T.IRON,T.GLAC,T.OPAL,T.AUROR,T.COPPER,T.GOLD,T.EMBER,T.MOON,T.CHEST,T.ACHEST,T.HEARTC,T.CRYST].filter(v=>v!=null));
function drawSpel(x0,y0,x1,y1){if(!(P.spel>0))return;const cx=P.x+P.w/2,cy=P.y+P.h/2,a=Math.min(1,P.spel/5)*(.6+.3*Math.sin(performance.now()/200));ctx.lineWidth=1.2;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const id=tileAt(x,y);if(!SPELT.has(id)||Math.hypot(x+.5-cx,y+.5-cy)>22)continue;const c=id===T.CHEST||id===T.ACHEST?'255,216,74':id===T.MOON?'200,192,255':id===T.AUROR?'90,255,150':id===T.GLAC?'110,230,255':'255,200,140';
  ctx.strokeStyle=`rgba(${c},${a})`;ctx.strokeRect(x*TS+.5,y*TS+.5,TS-1,TS-1);ctx.fillStyle=`rgba(${c},${a*.18})`;ctx.fillRect(x*TS,y*TS,TS,TS)}}
function villageTick(dt){if(!world||!world.vill||!P)return;if(P.spel>0)P.spel-=dt;world.vt=(world.vt||0)-dt;if(world.vt>0)return;world.vt=1;
 if(!ACHS.hollow&&tileAt(Math.floor(P.x+P.w/2),Math.floor(P.y+P.h+.1))===T.MOSS){toast('You found a Glowcap Hollow! Look for Moonstone ore.','#7af0e0');unlock('hollow')}
 for(const v of world.vill){if(!v.on)continue;if(Math.abs(P.x-v.x)<26&&Math.abs(P.y-v.y)<20&&!v.seenMsg){v.seenMsg=1;if(!ACHS.village)toast('You found a village! Right-click villagers to trade.','#7affb0');unlock('village')}}
 if(tradeOpen&&(Math.hypot(tradeOpen.m.x-P.x,tradeOpen.m.y-P.y)>7||!mobs.includes(tradeOpen.m)))closeTrade()}
