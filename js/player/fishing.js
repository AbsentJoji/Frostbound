// Player: fishing (catches, rod, fish in water).
'use strict';
const FISHLOOT=[['cod',40,'Common'],['salmon',24,'Common'],['puffer',8,'Uncommon'],['old_boot',5,'Junk'],['stick',3,'Junk'],['string',4,'Junk'],['bone',3,'Junk'],['eel',4,'Rare'],['koi',3,'Rare'],['gold',2,'Treasure'],['potion_small',2.5,'Treasure'],['glacite',1.5,'Treasure'],['carp',1,'Legendary']],RCOL={Common:'#cfe0f7',Junk:'#b8b8b8',Uncommon:'#7fe08a',Rare:'#6ab8ff',Treasure:'#ffd66b',Legendary:'#ff9a3a'};
let flyers=[],fishes=[],fishT=0,WIND=1.5;
function fishTick(dt){const f=P.fish;if(!f)return;if(f.cast>0){f.cast-=dt;if(f.cast<=0){sfx('place');for(let i=0;i<6;i++)parts.push({x:f.x*TS,y:f.y*TS,vx:(Math.random()-.5)*60,vy:-40-Math.random()*30,life:.4,c:'#cfeaff',s:1})}return}const s=inv[sel];if(!s||s.id!=='rod'||P.hp<=0||Math.hypot(f.x-(P.x+P.w/2),f.y-P.y)>13||tileAt(Math.floor(f.x),Math.floor(f.y+.3))!==T.WATER){P.fish=null;return}
 if(f.bite>0){f.bite-=dt;if(f.bite<=0){f.t=2+Math.random()*5;toast('It got away...','#9cb3d0')}}
 else{f.t-=dt;if(f.t<=0){f.bite=SET.mobile?1.25:1;sfx('pick');for(let i=0;i<6;i++)parts.push({x:f.x*TS,y:f.y*TS,vx:(Math.random()-.5)*60,vy:-40-Math.random()*40,life:.4,c:'#cfeaff',s:1})}}}
function useRod(){const f=P.fish;if(f&&f.cast>0)return true;if(f){if(f.bite>0){const night=isNight(),tot=FISHLOOT.reduce((a,[,w,t])=>a+w*(night&&t!=='Common'&&t!=='Junk'?1.6:1),0);let q=Math.random()*tot,pick=FISHLOOT[0];for(const L of FISHLOOT){q-=L[1]*(night&&L[2]!=='Common'&&L[2]!=='Junk'?1.6:1);if(q<=0){pick=L;break}}
  const [id,,tier]=pick;addItem(id,1);stat('fish');unlock('fish');if(id==='carp')unlock('legend_fish');toast(`Caught ${IT[id].name}!${tier==='Common'?'':' ('+tier+')'}`,RCOL[tier]);sfx('craft');flyers.push({id,x:f.x*TS,y:f.y*TS,t:0});for(let i=0;i<10;i++)parts.push({x:f.x*TS,y:f.y*TS,vx:(Math.random()-.5)*90,vy:-60-Math.random()*60,life:.5,c:'#bfe6ff',s:1.5});got.fish=true}else sfx('place');P.fish=null;return true}
 const m=mouseWorld(),tx=Math.floor(m.x),ty=Math.floor(m.y);let wy=-1;for(let y=ty-3;y<=ty+4;y++){if(tileAt(tx,y)===T.WATER&&tileAt(tx,y-1)!==T.WATER&&!BP[tileAt(tx,y-1)].solid){wy=y;break}}
 if(wy<0||Math.hypot(tx+.5-(P.x+P.w/2),wy-(P.y+.5))>10){if(warnCd<=0){toast('Aim at water to cast your line','#9cd0ff');warnCd=1.5}return true}
 const lv=world.wl[wy*W+tx]||8;P.fish={x:clamp(m.x,tx+.15,tx+.85),y:wy+(1-Math.min(8,lv)/8)+.12,t:2.5+Math.random()*6,bite:0,cast:.5};P.face=P.fish.x>P.x+P.w/2?1:-1;sfx('swing');return true}
const FISHC=[['#9aa8b8','#e6ecf2'],['#e07a62','#f8c8b0'],['#e8e0a0','#fffbe0'],['#ff8a3a','#ffffff'],['#6ad8e8','#d8fbff'],['#7a9a6a','#c8d8b0']];
function drawFishes(dt,x0,x1,y0,y1){fishT-=dt;if(fishT<=0){fishT=.4;if(fishes.length<12){const x=x0+Math.floor(Math.random()*(x1-x0+1)),st=y0+Math.floor(Math.random()*(y1-y0+1));for(let y=st;y<=y1;y++){if(tileAt(x,y)===T.WATER&&tileAt(x,y-1)===T.WATER&&world.wl[y*W+x]===8){const r=Math.random();fishes.push({x:x+.5,y:y+.5,ty:y+.5,vx:(Math.random()<.5?-1:1)*(.6+Math.random()*.8),k:r<.4?0:r<.7?1:r<.82?2:r<.9?5:r<.96?4:3,ph:Math.random()*6,turn:1+Math.random()*4});break}}}}
 const now=performance.now()/1000,pcx=P.x+P.w/2,pcy=P.y+P.h/2;ctx.globalAlpha=.85;
 for(let i=fishes.length-1;i>=0;i--){const f=fishes[i];f.ph+=dt*(8+Math.abs(f.vx)*4);f.turn-=dt;
  if(f.x<x0-12||f.x>x1+12||f.y<y0-12||f.y>y1+12||tileAt(Math.floor(f.x),Math.floor(f.y))!==T.WATER){fishes.splice(i,1);continue}
  if(f.turn<=0){f.turn=2+Math.random()*4;if(Math.random()<.4)f.vx=-f.vx;f.ty=f.y+(Math.random()-.5)*1.2}
  let sp=1;if(Math.hypot(f.x-pcx,f.y-pcy)<2.2){f.vx=Math.sign(f.x-pcx||1)*Math.abs(f.vx);sp=2.6}
  const nx=f.x+f.vx*sp*dt;if(tileAt(Math.floor(nx+Math.sign(f.vx)*.35),Math.floor(f.y))!==T.WATER)f.vx=-f.vx;else f.x=nx;
  const ny=f.y+clamp(f.ty-f.y,-1,1)*dt*.6;if(tileAt(Math.floor(f.x),Math.floor(ny-.25))===T.WATER&&tileAt(Math.floor(f.x),Math.floor(ny+.25))===T.WATER)f.y=ny;
  const d=f.vx>0?1:-1,X=Math.round(f.x*TS),Y=Math.round(f.y*TS+Math.sin(now*2+f.ph)*.6),[b,l]=FISHC[f.k],tw=Math.sin(f.ph)>0?-1:0;
  const F=(dx,dy,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(d>0?X+dx:X-dx-w,Y+dy,w,h)};
  F(-2,-1,4,1,b);F(-3,0,6,1,b);F(-2,1,4,1,l);F(2,-1,1,1,'#1d2230');F(-1,-2,2,1,b);F(-4,-1+tw,1,2,b);F(-5,-2+tw,1,3,b);if(f.k===3)F(0,0,2,1,'#ffffff')}
 ctx.globalAlpha=1}
