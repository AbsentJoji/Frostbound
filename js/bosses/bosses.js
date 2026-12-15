// Bosses: boss list (BOSS), summoning items, spawning, boss attacks.
'use strict';
// ---------- bosses (4.1) ----------
Object.assign(MOB,{alpha:{w:2.2,h:1.5,hp:260,speed:1.6,dmg:6,run:5.6,boss:1,why:'were torn apart by the Alpha Wolf'},titan:{w:2.4,h:3.6,hp:480,speed:1.1,dmg:7,boss:1,why:'were flattened by the Glacier Titan'},wraith:{w:6,h:3.2,hp:1000,speed:9,dmg:7,boss:1,why:'were torn apart by the Frost Wyrm'},worm:{w:1.4,h:1.4,hp:420,speed:6,dmg:7,boss:1,why:'were swallowed by the Frost Worm'}});
Object.assign(DROPS,{alpha:[['alpha_fang',1,1],['pelt',3,5],['bone',2,4],['frost_heart',1,1],['potion_full',1,1]],titan:[['titan_core',1,1],['glacite',3,6],['ice',6,10],['frost_heart',1,1],['potion_full',1,1]],wraith:[['wraith_veil',1,1],['aurorite',4,6],['glacite',4,6],['frost_heart',2,2],['potion_gold',2,2]],worm:[['worm_scale',10,16],['aurorite',1,2],['frost_heart',1,1],['potion_full',1,1]]});
const BOSS={alpha:{name:'Alpha Wolf',col:'#ff7a6a'},titan:{name:'Glacier Titan',col:'#7fd8ff'},wraith:{name:'Frost Wyrm',col:'#9fe0ff'},worm:{name:'Frost Worm',col:'#b8c8ff'}};
const BSUM={horn:'alpha',titan_idol:'titan',aurora_lantern:'wraith',worm_bait:'worm'};
let bossShots=[],bossCd=300;
const bossAlive=()=>mobs.find(m=>MOB[m.type].boss);
function bossSpot(type){const pcx=P.x+P.w/2,pcy=P.y+P.h/2,side=()=>Math.random()<.5?-1:1;
 if(type==='wraith')return{x:pcx+side()*16,y:Math.max(6,pcy-10)};
 if(type==='worm')return{x:clamp(pcx+side()*6,4,W-5),y:Math.min(H-4,pcy+12)};
 const need=type==='titan'?{w:3,h:4}:{w:3,h:2};
 for(let k=0;k<40;k++){const x=Math.floor(clamp(pcx+side()*(type==='titan'?8+Math.random()*8:16+Math.random()*10),3,W-6));
  const ys=type==='alpha'?[world.surf[x]-1]:Array.from({length:24},(_,i)=>Math.floor(pcy)-12+i);
  for(const y of ys){if(y<2||y>H-3||!solidAt(x,y+1)||!solidAt(x+1,y+1))continue;let ok=true;for(let i=0;i<need.w&&ok;i++)for(let j=0;j<need.h;j++)if(solidAt(x+i,y-j)){ok=false;break}if(ok)return{x,y:y+1}}}
 return null}
function spawnBoss(type){if(bossAlive())return false;const s=bossSpot(type);if(!s)return false;
 spawnMob(type,s.x,s.y);const b=mobs[mobs.length-1];b.boss=1;{const k=1+.6*(NET?peers.size:0);b.hp=b.max=Math.round(MOB[type].hp*k)}b.t=0;b.st='intro';b.it=1.1;b.aggro=999;b.face=Math.sign(P.x-b.x)||1;
 if(type==='wraith'||type==='worm'){b.x=s.x-b.w/2;b.y=s.y-b.h/2}
 if(type==='worm'){b.vx=0;b.vy=-6;b.seg=[];for(let i=0;i<16;i++)b.seg.push({x:b.x+b.w/2,y:b.y+b.h/2+(i+1)*.8})}
 snd('roar');toast(`${BOSS[type].name} has appeared!`,BOSS[type].col);if(SET.shake)shake=.5;bossCd=240;return true}
function bossSpawnTick(){if(bossCd>0||bossAlive()||P.hp<=0||day<2)return;const pcx=P.x+P.w/2,pcy=P.y+P.h/2,sf=world.surf[Math.floor(clamp(pcx,0,W-1))],under=pcy>sf+8,night=isNight(),r=Math.random(),dm=diffMul();
 if(!under&&night&&bioAt(pcx)<2&&r<.006*dm)spawnBoss('alpha');
 else if(!under&&night&&day>=8&&r<.0025*dm)spawnBoss('wraith');
 else if(pcy>205&&r<.005*dm)spawnBoss('titan');
 else if(under&&pcy>sf+35&&r<.004*dm)spawnBoss('worm')}
function useSummon(id){const type=BSUM[id],pcx=P.x+P.w/2,pcy=P.y+P.h/2,sf=world.surf[Math.floor(clamp(pcx,0,W-1))],under=pcy>sf+6;
 const no=t=>{if(warnCd<=0){toast(t);warnCd=2}return true};
 if(bossAlive())return no('A boss is already here!');
 if(type==='alpha'&&under)return no('Blow the Howling Horn outside, on the surface');
 if(type==='wraith'&&(under||!isNight()))return no('The Frozen Dragon Egg only hatches outside at night');
 if(type==='titan'&&pcy<sf+40)return no('The Glacier Idol only wakes deep underground');
 if(type==='worm'&&pcy<sf+20)return no('Drop the Worm Bait underground');
 if(!spawnBoss(type))return no('There is not enough room here');removeItem(id,1);return true}
function bossDead(m){bossShots=[];bossCd=180;unlock('boss');unlock('boss_'+m.type);stat('bosses');if(['alpha','titan','wraith','worm'].every(t=>ACHS['boss_'+t]))unlock('boss_all');
 toast(`You defeated the ${BOSS[m.type].name}!`,'#ffd24a');sfx('chest');if(SET.shake)shake=.4;
 if(m.seg)for(const s of m.seg)for(let i=0;i<4;i++)spark(s.x*TS,s.y*TS,'#cfe0ff')}
function bossShoot(x,y,vx,vy,o){bossShots.push(Object.assign({x,y,vx,vy,g:0,dmg:4,life:4,c:'#8affc8',r:3,why:'were struck down by a boss'},o))}
function bossContact(m,dmg,why){if(overlapBox(P,m.x,m.y,m.w,m.h)&&m.cd<=0&&(m.type==='worm'||losClear(m.x+m.w/2,m.y+m.h/2,P.x+P.w/2,P.y+P.h/2))){m.cd=1;hurtPlayer(dmg,why);if(P.hp>0){P.vx=(Math.sign(P.x-m.x)||1)*5;P.vy=Math.min(P.vy,-4);P.kb=.18}}}
function bossTick(dt){if(bossCd>0)bossCd-=dt;hazardTick(dt);
 for(let i=bossShots.length-1;i>=0;i--){const s=bossShots[i];s.life-=dt;s.vy+=s.g*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;let dead=s.life<=0;
  if(!dead&&solidAt(Math.floor(s.x),Math.floor(s.y))){dead=true;for(let k=0;k<5;k++)spark(s.x*TS,s.y*TS,s.c)}
  if(!dead&&s.x>P.x-.1&&s.x<P.x+P.w+.1&&s.y>P.y-.1&&s.y<P.y+P.h+.1){dead=true;hurtPlayer(s.dmg,s.why);for(let k=0;k<6;k++)spark(s.x*TS,s.y*TS,s.c)}
  if(!dead&&s.dmg>0&&NET)for(const pe of peers.values())if(pe.hp>0&&s.x>pe.x-.1&&s.x<pe.x+pe.w+.1&&s.y>pe.y-.1&&s.y<pe.y+pe.h+.1){dead=true;netSend({t:'dmg',to:pe.pid,n:s.dmg,why:s.why});break}
  if(dead)bossShots.splice(i,1)}}
function bossAI(m,dt,dx,dy,dist){const D=MOB[m.type],mad=m.hp<m.max/2;m.t+=dt;
 if(dist>55&&m.st!=='intro'){mobs.splice(mobs.indexOf(m),1);toast(`The ${BOSS[m.type].name} lost track of you`,'#c8d8ff');bossCd=120;return}
 if(m.type==='wraith'&&!isNight()&&m.st!=='fade'){m.st='fade';m.ft=2.5;toast('The Frost Wyrm flies off into the dawn','#c8d8ff')}
 if(m.st==='intro'){m.it-=dt;if(m.type!=='wraith'&&m.type!=='worm'){m.vx=0;physics(m,dt)}if(m.it<=0)m.st='go';if(m.type!=='worm')return}
 if(m.type==='alpha')alphaAI(m,dt,dx,dy,dist,mad);else if(m.type==='titan')titanAI(m,dt,dx,dy,dist,mad);else if(m.type==='wraith')wyrmAI(m,dt,dx,dy,dist,mad);else wormAI(m,dt,dx,dy,dist,mad)}
// ----- boss mechanics: weak spots, hazards, telegraphs -----
