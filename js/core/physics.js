// Core: collision and physics helpers.
'use strict';
// ---------- physics ----------
function hits(e){const x0=Math.floor(e.x),x1=Math.floor(e.x+e.w-1e-9),y0=Math.floor(e.y),y1=Math.floor(e.y+e.h-1e-9);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(solidAt(x,y))return true;return false}
function inWater(e){const x0=Math.floor(e.x),x1=Math.floor(e.x+e.w-1e-9),y=Math.floor(e.y+e.h*.6);for(let x=x0;x<=x1;x++)if(tileAt(x,y)===T.WATER)return true;return false}
function physics(e,dt){const steps=Math.ceil(dt/.016),h=dt/steps;let g0=e.onGround;e.hitWall=false;e.onGround=false;e.wet=inWater(e);const G=e.g||30;
 for(let i=0;i<steps;i++){if(e.rope)e.vy=e.ropeV||0;else e.vy=e.wet?Math.min(e.vy+9*h,3):Math.min(e.vy+G*h,G>30?34:26);
  e.x+=e.vx*h;if(hits(e)&&g0&&e.vy>=0&&!e.fly&&!e.boss&&e!==P){const oy=e.y;e.y=Math.floor(e.y+e.h)-e.h-.001;if(hits(e))e.y=oy}if(hits(e)){if(e.vx>0)e.x=Math.floor(e.x+e.w)-e.w-.001;else if(e.vx<0)e.x=Math.floor(e.x)+1.001;e.hitWall=true}
  e.y+=e.vy*h;if(hits(e)){if(e.vy>0){e.y=Math.floor(e.y+e.h)-e.h-.001;e.onGround=true;g0=true;if(e===P&&e.vy>19&&!hasAcc('charm')&&!e.wet)hurtPlayer(Math.ceil((e.vy-19)*1.1),'fell too far')}else e.y=Math.floor(e.y)+1.001;e.vy=0}}}
const overlapBox=(e,x,y,w,h)=>e.x<x+w&&e.x+e.w>x&&e.y<y+h&&e.y+e.h>y;
