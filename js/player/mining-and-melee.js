// Player: mining blocks and melee attacks.
'use strict';
// ---------- mining & using ----------
function mobAtCursor(){const m=mouseWorld();return mobs.find(o=>m.x>o.x-.25&&m.x<o.x+o.w+.25&&m.y>o.y-.3&&m.y<o.y+o.h+.2)||mobs.find(o=>o.seg&&o.seg.some(q=>Math.hypot(q.x-m.x,q.y-m.y)<.75))}
function losClear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d*5);for(let i=1;i<n;i++){const f=i/n;if(d*(1-f)<.45)break;const id=tileAt(Math.floor(x0+(x1-x0)*f),Math.floor(y0+(y1-y0)*f));if(id!==T.AIR&&BP[id]&&BP[id].solid)return false}return true}
function meleeReach(){const t=held();return (t&&t.id==='spear_sun'?3.4:t&&t.tool==='sword'?2.9:2.4)*1.35}
// melee comes from the player's weapon: sweep a short arc from the body toward the mouse
function meleeTarget(){const reach=meleeReach(),cx=P.x+P.w/2,cy=P.y+P.h*.4,mw=mouseWorld();let ax=mw.x-cx,ay=mw.y-cy;const al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;
 let best=null,bd=1e9;
 for(const o of mobs){if(o.type==='villager')continue;const bx=[{x:o.x,y:o.y,w:o.w,h:o.h}];if(o.seg)for(const q of o.seg)bx.push({x:q.x-.6,y:q.y-.6,w:1.2,h:1.2});
  for(const b of bx)for(let k=1;k<=10;k++){const r=reach*k/10,px=cx+ax*r,py=cy+ay*r;if(px>b.x-.35&&px<b.x+b.w+.35&&py>b.y-.45&&py<b.y+b.h+.35){if(r<bd){bd=r;best={m:o,pt:{x:clamp(px,b.x,b.x+b.w),y:clamp(py,b.y,b.y+b.h)}}}break}}}
 if(!best){const dir=Math.sign(ax)||P.face||1;for(const o of mobs){if(o.type==='villager')continue;const near=dir>0?o.x-(P.x+P.w):P.x-(o.x+o.w);if(near>reach-.4||near<-o.w-P.w)continue;if(o.y>P.y+P.h+.4||o.y+o.h<P.y-.6)continue;const d=Math.max(0,near);if(d<bd){bd=d;best={m:o,pt:{x:clamp(cx+dir*reach,o.x,o.x+o.w),y:clamp(cy+ay*reach,o.y,o.y+o.h)}}}}}
 if(best&&!losClear(cx,cy,best.pt.x,best.pt.y))return null;return best}
const WOODY=new Set(['LOG','WLOG','LEAF','PLANK','TABLE','DOORC','DOORO','BOX','BEDT','CACTUS','JLOG','PALM','WINDOW','CHEST'].map(k=>T[k]).filter(v=>v!=null));
function updateMining(dt){
 atkCd-=dt;warnCd-=dt;
 if(!mouse.l||invOpen||tradeOpen||P.hp<=0){mining=null;return}
 swingT+=dt;
 {const t0=held(),digger=t0&&['pick','axe','shovel'].includes(t0.tool),ct=cursorTile(),cid=tileAt(ct.tx,ct.ty),onBlock=cid!==T.AIR&&cid!==T.WATER&&inReach(ct.tx,ct.ty);
  const mt=(!digger||!onBlock||mobAtCursor())?meleeTarget():null;
  if(mt){if(atkCd<=0){hitPt=mt.pt;hitFire=!!(inv[sel]&&inv[sel].id==='spear_sun');hitMob(mt.m);atkCd=.42}mining=null;return}
  if(!digger&&mobAtCursor()){mining=null;return}}
 const {tx,ty}=cursorTile();if(!inReach(tx,ty)){mining=null;return}
 const id=tileAt(tx,ty);if(id===T.AIR||id===T.BED||id===T.WATER){mining=null;return}
 const b=BP[id],tool=held(),woody=WOODY.has(id),pick=tool&&(tool.tool==='pick'||(tool.tool==='axe'&&woody)),tier=pick?tool.tier:0,speed=(pick?tool.speed:1)*(hasAcc('lens')?1.4:1)*(hasAcc('miner_helm')?1.2:1);
 if(b.tier>tier){if(warnCd<=0){toast(`You need a ${TIERS[b.tier]} Pickaxe or better for that`,'#9cc7ff');warnCd=2.5}mining=null;return}
 if(!mining||mining.tx!==tx||mining.ty!==ty)mining={tx,ty,p:0,snd:0};
 mining.p+=dt*speed/(b.hard*1.5);mining.snd-=dt;if(mining.snd<=0){mining.snd=.22;sfx('dig');debris(tx,ty,id,2)}
 if(mining.p>=1){breakTile(tx,ty);mining=null}
}
function debris(tx,ty,id,n){const tex=TEX[id];const g=tex.getContext('2d');for(let i=0;i<n;i++){const d=g.getImageData(4+(Math.random()*8|0),4+(Math.random()*8|0),1,1).data;
 parts.push({x:(tx+.5)*TS,y:(ty+.5)*TS,vx:(Math.random()-.5)*90,vy:-40-Math.random()*60,life:.6,c:`rgb(${d[0]},${d[1]},${d[2]})`,s:2})}}
