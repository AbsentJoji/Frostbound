// Core: keyboard and mouse input.
'use strict';
// ---------- input ----------
const keys={},mouse={x:0,y:0,l:false,r:false};
addEventListener('keydown',e=>{if(!gameOn)return;keys[e.code]=true;
 if(e.code==='KeyE'&&!paused&&P.hp>0){if(tradeOpen){closeTrade();return}if(mapOpen)toggleMap(false);toggleInv()}
 if(e.code==='Escape'){if(tradeOpen)closeTrade();else if(mapOpen)toggleMap(false);else if(invOpen)toggleInv(false);else if(paused){paused=false;document.getElementById('overlay').classList.add('hidden')}else openSettings()}
 if(e.code==='KeyM'&&P.hp>0){toggleMap()}
 if(e.code==='KeyQ'&&!paused&&P.hp>0){if(invOpen&&cursorStack){tossItem(cursorStack.id,cursorStack.n,cursorStack.w);cursorStack=null;heldEl.classList.add('hidden');renderInv()}else if(!invOpen)dropHeld(e.ctrlKey||e.shiftKey)}
 if(e.code==='KeyN'){muted=!muted;toast(muted?'Sound and music off':'Sound and music on');if(window.musicGain)musicGain.gain.value=muted?0:.05}
 if(/^Digit[1-9]$/.test(e.code)){sel=+e.code[5]-1;nameT=2;if(invOpen)renderInv()}
 if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(!e.repeat&&['Space','KeyW','ArrowUp'].includes(e.code)){jumpQ=true;if(P&&P.hook)P.hook=null}});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=mouse.r=false});
cv.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
cv.addEventListener('mousedown',e=>{if(!gameOn||paused)return;mouse.x=e.clientX;mouse.y=e.clientY;if(e.button===0)mouse.l=true;if(e.button===2){mouse.r=true;rT=0;useAt()}});
addEventListener('mouseup',e=>{if(e.button===0)mouse.l=false;if(e.button===2){mouse.r=false;if(P&&P.draw>0)releaseBow()}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(!gameOn)return;sel=(sel+(e.deltaY>0?1:-1)+9)%9;nameT=2;e.preventDefault()},{passive:false});
const mouseWorld=()=>({x:camX+mouse.x/S/TS,y:camY+mouse.y/S/TS});
function cursorTile(){const m=mouseWorld();return{tx:Math.floor(m.x),ty:Math.floor(m.y)}}
function inReach(tx,ty){const dx=tx+.5-(P.x+P.w/2),dy=ty+.5-(P.y+P.h*.35);return dx*dx+dy*dy<=7*7}
