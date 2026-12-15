// Creatures: birds and owls flying/perching, hitting a creature, prey running away.
'use strict';
function updateBird(m,dt,dx,dy){m.ph+=dt;if(m.baby){m.grow-=dt;if(m.grow<=0)growUp(m)}
 m.lay=(m.lay||40+Math.random()*60)-dt;if(m.lay<=0&&!m.baby&&m.type==='bird'){m.lay=80+Math.random()*80;const bx=Math.floor(m.x);
  for(let x=bx-8;x<=bx+8;x++)for(let y=Math.max(1,Math.floor(m.y)-6);y<Math.floor(m.y)+12;y++)if(tileAt(x,y)===T.LOG&&tileAt(x,y-1)===T.AIR&&Object.keys(world.nests).length<30){setTile(x,y-1,T.NEST);world.nests[(y-1)*W+x]={t:180,type:'bird'};x=1e9;break}}m.flap=(m.flap||0)+dt*(m.flee>0?22:12);
 if(m.flee>0){m.flee-=dt;m.vx=-Math.sign(dx)*6;m.vy=-3}
 else{m.timer-=dt;if(m.timer<=0){m.timer=3+Math.random()*4;m.dir=Math.random()<.5?-1:1}
  m.vx=m.dir*2.5;const surfY=world.surf[Math.floor(clamp(m.x,0,W-1))]-3.2-Math.sin(m.ph*.5)*2;m.vy=clamp((surfY-m.y)*1.2,-3,3)+Math.sin(m.ph*2)*1.5}
 m.face=Math.sign(m.vx)||m.face;
 const ox=m.x,oy=m.y;m.x+=m.vx*dt;if(hits(m)){m.x=ox;m.dir*=-1}m.y+=m.vy*dt;if(hits(m)){m.y=oy}
 if(m.x<1||m.x>W-2)m.dir*=-1,m.x=clamp(m.x,1,W-2)}
function hitMob(m,ov){if(m.type==='villager'){hitPt=null;hitFire=false;m.talk=1.2;if(warnCd<=0){toast(`${vInfo(m).name}: Hey! Watch it!`,'#ffcf7a');warnCd=1.5}return}const tool=held();let dmg=ov||(tool&&tool.tool!=='bow'&&tool.dmg?tool.dmg:2);const pt=hitPt||{x:m.x+m.w/2,y:m.y+m.h/2};hitPt=null;const fire=hitFire||(!ov&&tool&&tool.id==='spear_sun');hitFire=false;
 if(fire){for(let i=0;i<6;i++)spark(pt.x*TS,pt.y*TS,i%2?'#ff6a1a':'#ffd84a');if(!(MOB[m.type]&&MOB[m.type].boss))dmg=Math.round(dmg*1.25)}
 if(MOB[m.type]&&MOB[m.type].boss){let [mul,lab]=bossMul(m,pt);if(fire&&m.type==='wraith'){if(lab==='WEAK SPOT!'){mul=4.5;lab='MELTED! WEAK SPOT!'}else{mul=Math.max(mul,1)*2.5;lab='MELTS!'}}if(!(isGuest()&&m.ghost))dmg=Math.max(1,Math.round(dmg*mul));if(lab)dmgText(pt.x,pt.y-.3,lab,mul>1?'#ffe66a':'#9aa8c0');if(mul<1){for(let i=0;i<4;i++)spark(pt.x*TS,pt.y*TS,'#9aa8c0');sfx('place')}if(mul>1&&SET.shake)shake=Math.max(shake,.12)}
 if(isGuest()&&m.ghost){netSend({t:'hit',id:m.id,dmg,fire,px:+pt.x.toFixed(2),py:+pt.y.toFixed(2)});m.hurt=.2;m.hpShow=3;sfx('hit');for(let i=0;i<5;i++)spark((m.x+m.w/2)*TS,(m.y+m.h/2)*TS,'#ffffff');return}m.hp-=dmg;m.hurt=.2;m.hpShow=3;const dir=Math.sign(m.x+m.w/2-(hitFromX!=null?hitFromX:P.x+P.w/2))||1;
 if(!MOB[m.type].boss){m.vx=dir*4;m.vy=-3.5;m.kb=.2}sfx('hit');for(let i=0;i<5;i++)spark((m.x+m.w/2)*TS,(m.y+m.h/2)*TS,'#ffffff');
 if(FOOD[m.type]||m.type==='bird')m.flee=4;else if(m.type==='bat')m.flee=.8;else{m.aggro=12;if(m.type==='wolf'){m.lt=Math.min(m.lt||1,1);mobs.forEach(o=>{if(o.type==='wolf'&&Math.abs(o.x-m.x)<14)o.aggro=12})}}
 if(m.hp<=0){if(!mobs.includes(m))return;mobs.splice(mobs.indexOf(m),1);for(let i=0;i<14;i++)spark((m.x+m.w/2)*TS,(m.y+m.h/2)*TS,m.type==='bird'?'#bfe8ff':'#eef0f4');
  const cx=m.x+m.w/2,cy=m.y+m.h/2;for(const [id,a,b] of DROPS[m.type]){const n=a+Math.floor(Math.random()*(b-a+1));if(n)spawnDrop(id,n,cx,cy)}
  if(MOB[m.type].dmg){const r=Math.random();const pd=r<.007?'potion_gold':r<.022?'potion_full':r<.062?'potion_half':r<.16?'potion_small':null;if(pd)spawnDrop(pd,1,cx,cy)}
  if(lootTo)netSend({t:'kill',to:lootTo,type:m.type});else onKill(m);if(MOB[m.type].boss)bossDead(m)}}
const PREY={fox:['hen'],leopard:['ram','penguin','sheep'],wolf:['ram','sheep','pig'],yeti:['ram','penguin','hen','sheep','cow','pig','fox','monkey'],gorilla:['monkey'],vinefang:['monkey','hen'],frostbitten:['cow','pig','sheep']};
function preyDir(m,dt){const L=PREY[m.type];if(!L)return 0;if(m.prey&&(m.prey.hp<=0||!mobs.includes(m.prey)||Math.abs(m.prey.x-m.x)>12))m.prey=null;
 if(!m.prey&&Math.random()<dt*.5)m.prey=mobs.find(o=>L.includes(o.type)&&!o.keep&&Math.abs(o.x-m.x)<9&&Math.abs(o.y-m.y)<3)||null;const q=m.prey;if(!q)return 0;
 if(overlapBox(q,m.x-.1,m.y-.1,m.w+.2,m.h+.2)&&m.cd<=0){m.cd=1.2;q.hp-=MOB[m.type].dmg||2;q.hurt=.2;q.flee=4;q.vx=Math.sign(q.x-m.x)*5;q.vy=-4;q.kb=.25;if(q.hp<=0){mobs.splice(mobs.indexOf(q),1);for(let i=0;i<8;i++)spark((q.x+q.w/2)*TS,(q.y+q.h/2)*TS,'#d84a4a');m.prey=null}}
 return Math.sign(q.x-m.x)||1}
