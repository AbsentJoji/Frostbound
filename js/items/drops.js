// Items: dropped items on the ground, picking up, breaking blocks.
'use strict';
function spawnDrop(id,n,x,y){if(!IT[id]||n<=0)return;if(lootTo){netSend({t:'loot',to:lootTo,items:[[id,n,x,y]]});return}const ex=drops.find(d=>d.id===id&&Math.abs(d.x-x)<.8&&Math.abs(d.y-y)<.8&&d.n+n<=IT[id].max);if(ex){ex.n+=n;ex.t=Math.min(ex.t,.2);return}
 drops.push({id,n,x,y,vx:(Math.random()-.5)*3,vy:-3-Math.random()*2,t:0,ph:Math.random()*6});if(drops.length>250)drops.shift()}
function tossItem(id,n,w){if(!IT[id]||n<=0||!P)return;const mw=mouseWorld(),dir=Math.sign(mw.x-(P.x+P.w/2))||P.face||1;
 const d={id,n,x:P.x+P.w/2+dir*.45,y:P.y+.55,vx:dir*6.5,vy:-3.5,t:-1.1,ph:Math.random()*6,nid:(Math.random()*1e9|0)+1};if(w!=null)d.w=w;drops.push(d);sfx('place');
 if(NET)netSend({t:'tdrop',d:{id,n,x:d.x,y:d.y,vx:d.vx,vy:d.vy,w:d.w,nid:d.nid}})}
function dropHeld(all){const s=inv[sel];if(!s||P.hp<=0)return;const n=all?s.n:1;s.n-=n;const w=s.w;if(s.n<=0)inv[sel]=null;tossItem(s.id,n,w);if(invOpen)renderInv()}
function updateDrops(dt){const pcx=P.x+P.w/2,pcy=P.y+P.h*.55;for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;if(d.t>300){drops.splice(i,1);continue}
 const dx=pcx-d.x,dy=pcy-d.y,dist=Math.hypot(dx,dy);
 if(d.t>.45&&dist<3&&P.hp>0&&!d.full){const sp=Math.min(15,5+(3-dist)*8);d.x+=dx/dist*sp*dt;d.y+=dy/dist*sp*dt;d.vy=0;d.vx=0;
  if(dist<.8){const left=addItem(d.id,d.n,false);if(left<d.n)sfx('pick');if(d.w!=null){const c=inv.find(x=>x&&x.id===d.id);if(c)c.w=d.w}if(d.nid&&NET)netSend({t:'tpick',nid:d.nid,n:left});if(left>0){d.n=left;d.full=3}else{drops.splice(i,1)}continue}continue}
 if(d.full){d.full-=dt;if(d.full<=0)d.full=0}
 d.vy=Math.min(d.vy+22*dt,12);let nx=d.x+d.vx*dt;if(solidAt(Math.floor(nx),Math.floor(d.y)))d.vx=0;else d.x=nx;
 let ny=d.y+d.vy*dt;if(d.vy>0&&solidAt(Math.floor(d.x),Math.floor(ny+.15))){d.y=Math.floor(ny+.15)-.15;d.vy=0;d.vx*=.6}else if(d.vy<0&&solidAt(Math.floor(d.x),Math.floor(ny-.2))){d.vy=0}else d.y=ny;
 if(solidAt(Math.floor(d.x),Math.floor(d.y)))d.y-=dt*4;if(d.y>H)drops.splice(i,1)}}
function drawDrops(){const now=performance.now()/1000;for(const d of drops){const b=Math.sin(now*3+d.ph)*1.5,X=d.x*TS,Y=d.y*TS-5+b;ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(X-4,d.y*TS+1,8,2);
 if(ICON[d.id])ctx.drawImage(ICON[d.id],Math.round(X-5),Math.round(Y-5),10,10);if(d.n>1&&ICON[d.id])ctx.drawImage(ICON[d.id],Math.round(X-3),Math.round(Y-7),10,10)}}
function spark(x,y,c){parts.push({x,y,vx:(Math.random()-.5)*120,vy:-30-Math.random()*80,life:.5,c,s:2})}
function breakTile(tx,ty){stat('mined');const addItem=(i,n)=>spawnDrop(i,n,tx+.5,ty+.4);const id=tileAt(tx,ty);sfx('break');debris(tx,ty,id,8);
 if(id===T.DOORC||id===T.DOORO){const isD=y=>tileAt(tx,y)===T.DOORC||tileAt(tx,y)===T.DOORO;for(let y=ty-1;y>=ty-2&&isD(y);y--)setTile(tx,y,T.AIR);for(let y=ty+1;y<=ty+2&&isD(y);y++)setTile(tx,y,T.AIR)}
 setTile(tx,ty,T.AIR);
 if(hasAcc('lucky_coin')&&BP[id].tier>0&&BP[id].drop&&id!==T.STONE&&id!==T.DEEP&&id!==T.VOID&&Math.random()<.25){addItem(BP[id].drop,1);for(let i=0;i<6;i++)spark((tx+.5)*TS,(ty+.5)*TS,'#ffd04a')}
 if(id===T.MOON)unlock('moon');
 if(id===T.FURN){const k=ty*W+tx,F=world.furn[k];if(F){['in','fuel','out'].forEach(q=>{if(F[q])addItem(F[q].id,F[q].n)});delete world.furn[k]}}
 if(id===T.CRATE){const L=[['torch',3,6],['rope',2,5],['bread',1,3],['arrow',4,10],['coal',3,8],['iron',1,3],['glow_gel',1,2],['geode',1,1]];for(let i=0,n=1+(Math.random()*2|0);i<n;i++){const [a,lo,hi]=L[Math.random()*L.length|0];addItem(a,lo+(Math.random()*(hi-lo+1)|0))}}
 if(id===T.BOX||id===T.CHEST||id===T.ACHEST||id===T.CART){const k=ty*W+tx;if(id===T.CART&&!world.boxes[k])fillCart(tx,ty);if(id===T.CHEST&&!world.boxes[k])fillCache(tx,ty);if(id===T.ACHEST&&!world.boxes[k])fillAncient(tx,ty);const b=world.boxes[k];if(b){b.forEach(s=>{if(s)addItem(s.id,s.n)});delete world.boxes[k]}}
 if(id===T.LOG){let n=0,y=ty-1;while(tileAt(tx,y)===T.LOG){setTile(tx,y,T.AIR);n++;y--}
  if(tileAt(tx,y)===T.NEST){setTile(tx,y,T.AIR);delete world.nests[y*W+tx];addItem('egg',1)}
  if(n){for(let yy=y-3;yy<ty;yy++)for(let xx=tx-3;xx<=tx+3;xx++)if(tileAt(xx,yy)===T.LEAF){setTile(xx,yy,T.AIR);if(Math.random()<.12)addItem('stick',1)}
   debris(tx,y+1,T.LEAF,12);addItem('log',n);const tb=world.bio?world.bio[tx]:0;if(tb===1&&Math.random()<.5)addItem('apple',1+(Math.random()*2|0));if(tb===2)addItem('banana',1+(Math.random()*2|0))}}
 if(id===T.ROPE){let n=1,y=ty+1;while(tileAt(tx,y)===T.ROPE){setTile(tx,y,T.AIR);n++;y++}addItem('rope',Math.max(1,Math.ceil(n/10)))}
 if(id===T.TGRASS&&Math.random()<.4)addItem('seeds',1);
 if(isCrop(id)){if(id===T.CROP3){addItem('grain',1+(Math.random()*3|0));addItem('seeds',1+(Math.random()*2|0))}else addItem('seeds',1)}
 if(id===T.NEST){addItem('egg',1);delete world.nests[ty*W+tx]}
 if(id===T.BEDT&&world.bed&&world.bed.x===tx&&world.bed.y===ty){world.bed=null;toast('Your bed is gone. You will respawn at the igloo.')}
 const drop=BP[id].drop;if(drop)addItem(drop,1);
 if(id===T.LEAF&&Math.random()<.22)addItem('stick',1);
 if(id===T.GLAC)toast('Diamond! A glowing blue gem.','#5fe0ff');
 if(id===T.OPAL)toast('LEGENDARY FIND: Frost Opal!','#ffb02e');
 // things resting on top fall off
 const above=tileAt(tx,ty-1);if([T.TORCH,T.FIRE,T.TGRASS,T.NEST,T.BEDT,T.CROP0,T.CROP1,T.CROP2,T.CROP3,T.SNOWL].includes(above))breakTile(tx,ty-1);
}
