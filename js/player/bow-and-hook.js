// Player: bow, arrows and grappling hook.
'use strict';
function startDraw(){if(!countItem('arrow')&&!countItem('fire_arrow')){if(warnCd<=0){toast('You need arrows. Craft them from stick, feather and stone.');warnCd=2}return}P.draw=.001}
function bowPower(){return clamp(P.draw/.9,.15,1)}
function releaseBow(){if(!(P.draw>0))return;const pw=bowPower();P.draw=0;const fire=countItem('fire_arrow')>0;if(!fire&&!countItem('arrow'))return;
 const m=mouseWorld(),sx=P.x+P.w/2,sy=P.y+.55,a=Math.atan2(m.y-sy,m.x-sx),sp=7+15*pw;removeItem(fire?'fire_arrow':'arrow',1);arrows.push({fire,x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:6,dmg:Math.round(2+7*pw)+(fire?2:0)});snd('bow')}
function fireHook(){const m=mouseWorld(),sx=P.x+P.w/2,sy=P.y+.4,a=Math.atan2(m.y-sy,m.x-sx);P.hook={x:sx,y:sy,vx:Math.cos(a)*30,vy:Math.sin(a)*30,on:false,t:0,sx,sy};snd('bow')}
function updateHook(dt){const h=P.hook;if(!h||h.on)return;for(let k=0;k<4;k++){h.x+=h.vx*dt/4;h.y+=h.vy*dt/4;if(solidAt(Math.floor(h.x),Math.floor(h.y))){h.on=true;h.t=0;P.dj=false;sfx('door');return}}
 if(Math.hypot(h.x-(P.x+P.w/2),h.y-(P.y+.4))>16)P.hook=null}
function updateArrows(dt){for(let i=arrows.length-1;i>=0;i--){const a=arrows[i];a.life-=dt;let dead=a.life<=0;
 if(a.stuck){if(Math.abs(a.x-(P.x+P.w/2))<.9&&Math.abs(a.y-(P.y+P.h/2))<1.2){addItem('arrow',1,true);sfx('pick');dead=true}if(dead)arrows.splice(i,1);continue}
 a.vy+=20*dt;const n=4;
 for(let k=0;k<n&&!dead;k++){a.x+=a.vx*dt/n;a.y+=a.vy*dt/n;if(solidAt(Math.floor(a.x),Math.floor(a.y))){a.stuck=true;a.life=40;a.x-=a.vx*dt/n*.5;a.y-=a.vy*dt/n*.5;sfx('dig');break}
  const m=mobs.find(o=>o.type!=='villager'&&a.x>o.x&&a.x<o.x+o.w&&a.y>o.y&&a.y<o.y+o.h);if(m){hitPt={x:a.x,y:a.y};hitFire=!!a.fire;hitMob(m,a.dmg||5);dead=true}}
 if(dead)arrows.splice(i,1)}}
