// UI: touch controls for phones and tablets.
'use strict';
// ---- touch controls
const joy=document.getElementById('joy'),knob=document.getElementById('knob');let joyId=null;
function joyMove(t){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(t.clientX-cx)/55,dy=(t.clientY-cy)/55;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}
 knob.style.left=(45+dx*45)+'px';knob.style.top=(45+dy*45)+'px';keys.KeyA=dx<-.3;keys.KeyD=dx>.3;keys.KeyS=dy>.6;keys.Run=Math.abs(dx)>.85;const j=dy<-.6;if(j&&!touchJump)jumpQ=true;touchJump=j||tJumpHeld}
let tJumpHeld=false;
joy.addEventListener('touchstart',e=>{e.preventDefault();ac();const t=e.changedTouches[0];joyId=t.identifier;joyMove(t)},{passive:false});
joy.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===joyId)joyMove(t)},{passive:false});
const joyEnd=e=>{for(const t of e.changedTouches)if(t.identifier===joyId){joyId=null;keys.KeyA=keys.KeyD=keys.KeyS=keys.Run=false;touchJump=tJumpHeld;knob.style.left=knob.style.top='45px'}};
joy.addEventListener('touchend',joyEnd);joy.addEventListener('touchcancel',joyEnd);
let hitHeld=false,aimTimer=null,hitDir={x:1,y:0},hitStart=null,hitId=null;
// Terraria-style directional hit: hold Hit and drag toward where you want to swing (any direction, incl. up/down).
// Mobs along that line get hit; otherwise the first solid block along that line is mined while held.
function aimHit(){const cx=P.x+P.w/2,cy=P.y+P.h*.4,reach=Math.min(meleeReach(),6.4);let r=reach;
 for(let d=.3;d<=reach;d+=.15){const id=tileAt(Math.floor(cx+hitDir.x*d),Math.floor(cy+hitDir.y*d));if(id!==T.AIR&&id!==T.WATER&&id!==T.BED){r=d+.2;break}}
 const wx=cx+hitDir.x*r,wy=cy+hitDir.y*r;if(Math.abs(hitDir.x)>.25)P.face=hitDir.x>0?1:-1;
 mouse.x=(wx-camX)*S*TS;mouse.y=(wy-camY)*S*TS;mouse.l=true}
function hitDrag(t){const dx=t.clientX-hitStart.x,dy=t.clientY-hitStart.y,l=Math.hypot(dx,dy);if(l>14){hitDir={x:dx/l,y:dy/l};hitAim.style.display='block';hitAim.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`}}
const th=document.getElementById('tHit'),hitAim=document.createElement('div');hitAim.style.cssText='position:absolute;left:50%;top:50%;width:0;height:0;display:none;pointer-events:none';hitAim.innerHTML='<div style="position:absolute;left:0;top:-3px;width:62px;height:6px;border-radius:3px;background:rgba(255,200,150,.9)"></div>';th.appendChild(hitAim);
th.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];hitId=t.identifier;hitStart={x:t.clientX,y:t.clientY};hitHeld=true;hitDir={x:P.face||1,y:0};hitAim.style.display='none';aimHit();clearInterval(aimTimer);aimTimer=setInterval(()=>{if(hitHeld)aimHit()},50)},{passive:false});
th.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===hitId)hitDrag(t)},{passive:false});
const thEnd=e=>{e.preventDefault();hitHeld=false;mouse.l=false;clearInterval(aimTimer);hitAim.style.display='none'};th.addEventListener('touchend',thEnd,{passive:false});th.addEventListener('touchcancel',thEnd,{passive:false});
const tj=document.getElementById('tJump');tj.addEventListener('touchstart',e=>{e.preventDefault();tJumpHeld=true;touchJump=true;jumpQ=true;if(P&&P.hook)P.hook=null},{passive:false});tj.addEventListener('touchend',e=>{e.preventDefault();tJumpHeld=false;touchJump=false},{passive:false});
document.getElementById('tInv').addEventListener('touchstart',e=>{e.preventDefault();if(P.hp>0){if(mapOpen)toggleMap(false);toggleInv()}},{passive:false});
document.getElementById('tMap').addEventListener('touchstart',e=>{e.preventDefault();if(P.hp>0)toggleMap()},{passive:false});
let tTouch=null;
cv.addEventListener('touchstart',e=>{e.preventDefault();if(!gameOn||paused)return;ac();const t=e.changedTouches[0];
 const {sz,hx,hy}=hotbarGeo();if(t.clientY>=hy&&t.clientX>=hx&&t.clientX<hx+sz*9){sel=Math.floor((t.clientX-hx)/sz);nameT=2;return}
 if(tTouch)return;mouse.x=t.clientX;mouse.y=t.clientY;tTouch={id:t.identifier,t0:performance.now(),x:t.clientX,y:t.clientY,mined:false};
 if(inv[sel]&&inv[sel].id==='bow'){startDraw();tTouch.bow=true;return}
 tTouch.timer=setTimeout(()=>{if(tTouch){mouse.l=true;tTouch.mined=true}},230)},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(tTouch&&t.identifier===tTouch.id){mouse.x=t.clientX;mouse.y=t.clientY}},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches)if(tTouch&&t.identifier===tTouch.id){clearTimeout(tTouch.timer);mouse.l=false;if(tTouch.bow)releaseBow();else if(!tTouch.mined){const mb=mobAtCursor(),s0=inv[sel],it0=s0&&IT[s0.id];if(mb&&mb.type!=='villager'&&!(it0&&(it0.food||s0.id==='shears'||FOOD[mb.type]===s0.id))){const mt=meleeTarget();if(mt&&atkCd<=0){hitPt=mt.pt;hitFire=!!(s0&&s0.id==='spear_sun');hitMob(mt.m);atkCd=.35;swingT=.1}}else useAt()}tTouch=null}};
cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
function readSlot(n){try{return JSON.parse(localStorage.getItem(slotKey(n)))}catch(e){return null}}
let delArm=0;
function renderSlots(){let h='';for(let n=1;n<=3;n++){const d=readSlot(n);
  h+=`<div class="slotrow"><button class="btn" data-play="${n}">${d?`World ${n}<small>Day ${d.day}${d.meta&&d.meta.at?' · played '+new Date(d.meta.at).toLocaleDateString():''}</small>`:`World ${n}<small>Empty: start a new world</small>`}</button>${d?`<button class="btn del" data-del="${n}">${delArm===n?'Sure?':'Delete'}</button>`:''}</div>`}
 document.getElementById('slots').innerHTML=h}
document.getElementById('slots').addEventListener('click',e=>{const p=e.target.closest('[data-play]'),d=e.target.closest('[data-del]');
 if(d){const n=+d.dataset.del;if(delArm!==n){delArm=n;renderSlots();return}localStorage.removeItem(slotKey(n));delArm=0;renderSlots();return}
 if(p){const n=+p.dataset.play;slot=n;KEY=slotKey(n);localStorage.setItem('frostbound_slot',n);startGame(readSlot(n))}});
renderSlots();
