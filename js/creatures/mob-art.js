// Creatures: drawing a creature. Each animal's look is in its own file in js/animals/.
'use strict';
const MOB_ART={}; // each animal's look, filled in by js/animals/*.js
function drawMob(m){if(MOB[m.type].boss){drawBoss(m);return}if(m.type==='villager'){drawVillager(m);return}ctx.save();ctx.translate(Math.round((m.x+m.w/2)*TS),Math.round((m.y+m.h)*TS));ctx.scale(m.face*(m.baby?.6:1)*BK,(m.baby?.6:1)*BK);
 const hurt=m.hurt>0,R=(c,x,y,w,h)=>{ctx.fillStyle=hurt?'#ff7a7a':c;ctx.fillRect(x,y,w,h)};const lg=m.onGround&&Math.abs(m.vx)>.2?Math.sin(m.walkT*14)*1.5:0;
 const art=MOB_ART[m.type];if(art)art(m,R,lg,hurt);
 ctx.restore();
 if(m.love>0&&((performance.now()/300)|0)%3===0&&Math.random()<.2)parts.push({x:(m.x+m.w/2)*TS,y:m.y*TS,vx:(Math.random()-.5)*20,vy:-30,life:.6,c:'#ff6fae',s:2});
 if(m.hpShow>0){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(m.x*TS,m.y*TS-6,m.w*TS,3);ctx.fillStyle=FOOD[m.type]||m.type==='bird'?'#7fd06a':'#ff5d6c';ctx.fillRect(m.x*TS,m.y*TS-6,m.w*TS*Math.max(0,m.hp/m.max),3)}}
