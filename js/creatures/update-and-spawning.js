// Creatures: moving every creature each frame and spawning them (day, night, caves).
'use strict';
function updateMobs(dt){
 if(isGuest()){cactusHurt();fishTick(dt);updateDrops(dt);achTick(dt);ghostTick(dt);bossTick(dt);return}
 const pcx=P.x+P.w/2,pcy=P.y+P.h/2,night=isNight();cactusHurt();fishTick(dt);updateDrops(dt);achTick(dt);bossTick(dt);
 const HP0=P;for(let i=mobs.length-1;i>=0;i--){P=mobTarget(mobs[i],HP0);curMob=mobs[i];try{const pcx=P.x+P.w/2,pcy=P.y+P.h/2;const m=mobs[i],mcx=m.x+m.w/2,dx=pcx-mcx,dy=pcy-(m.y+m.h/2),dist=Math.hypot(dx,dy);
  if((Math.abs(dx)>75&&!m.keep)||((m.type==='wolf'||m.type==='frostbitten')&&!night&&dist>18)||(SURFP[m.type]&&!m.keep&&m.y>world.surf[Math.floor(clamp(mcx,0,W-1))]+8&&dist>14)){mobs.splice(i,1);continue}
  if(m.keep&&Math.abs(dx)>60)continue;
  m.hurt-=dt;m.hpShow-=dt;m.cd-=dt;m.pcd-=dt;m.aggro-=dt;
  if(MOB[m.type].boss){bossAI(m,dt,dx,dy,dist);continue}
  if(m.type==='villager'){villagerAI(m,dt,dist);continue}
  const under=m.y>world.surf[Math.floor(clamp(mcx,0,W-1))]+6;
  let speed=MOB[m.type].speed,dir=m.dir;
  if(m.type==='vulture'){updateVulture(m,dt,dx,dy,dist);continue}
  if(m.type==='bird'||m.type==='owl'){updateBird(m,dt,dx,dy);continue}
  if(m.type==='bat'){updateBat(m,dt,dx,dy,dist);continue}
  if(FOOD[m.type]){m.bcd-=dt;if(m.shorn>0)m.shorn-=dt;if(m.baby){m.grow-=dt;if(m.grow<=0)growUp(m)}
   if(m.love>0){m.love-=dt;const mate=mobs.find(o=>o!==m&&o.type===m.type&&o.love>0&&!o.baby&&Math.abs(o.x-m.x)<10&&Math.abs(o.y-m.y)<4);
    if(mate){const ddx=mate.x-m.x;if(Math.abs(ddx)<1.1){m.love=mate.love=0;m.bcd=mate.bcd=60;spawnMob(m.type,Math.floor(m.x),Math.floor(m.y+m.h)+0);const b=mobs[mobs.length-1];b.keep=true;makeBaby(b,180);for(let k=0;k<10;k++)spark((m.x+m.w/2)*TS,m.y*TS,'#ff6fae');toast(`A baby ${MNAME[m.type]} was born!`,'#ff9ad0')}else{m.dir=Math.sign(ddx);m.timer=1}}}
   if(m.type==='hen'&&!m.baby){m.lay=(m.lay||60+Math.random()*90)-dt;if(m.lay<=0){m.lay=90+Math.random()*120;const x=Math.floor(m.x+m.w/2),y=Math.floor(m.y+m.h-.01);if(y<=world.surf[x]+2&&tileAt(x,y)===T.AIR&&solidAt(x,y+1)&&Object.keys(world.nests).length<30){setTile(x,y,T.NEST);world.nests[y*W+x]={t:150,type:'hen'}}}}}
  if(FOOD[m.type]){const pd=m.type==='fox'&&!m.keep&&m.flee<=0?preyDir(m,dt):0;if(pd){dir=pd;speed=3.4}else if(m.flee>0){m.flee-=dt;dir=-Math.sign(dx)||1;speed=m.type==='ram'?4.2:3}else{m.timer-=dt;if(m.timer<=0){m.timer=2+Math.random()*4;const r=Math.random();m.dir=r<.35?0:r<.67?-1:1}dir=m.dir;if(m.type==='monkey'&&m.onGround&&Math.random()<dt*.8)m.vy=-11.6}}
  else{const D=MOB[m.type],ty=m.type,hunt=(ty==='gorilla'?m.aggro>0:(ty==='vinefang'||ty==='beetle'||ty==='frostbitten')?true:(night||under||m.aggro>0))&&dist<(ty==='wolf'?22:ty==='vinefang'?10:16)&&P.hp>0;
   if(hunt&&m.type==='wolf'){wolfAI(m,dt,dx,dy,dist);continue}
   if(m.type==='slime'&&m.onGround&&Math.random()<dt*(hunt?1.6:.5)){m.vy=-9.5;m.vx=(hunt?Math.sign(dx):m.dir||1)*3;m.kb=.35}
   if(hunt){dir=Math.sign(dx);speed=D.run;
    if(m.type!=='yeti'&&m.type!=='golem'&&m.type!=='gorilla'&&m.type!=='frostbitten'&&m.onGround&&m.pcd<=0&&dist<4.5&&Math.abs(dy)<2.2){m.vy=-8.5;m.vx=dir*8.5;m.kb=.45;m.pcd=m.type==='wolf'?3+Math.random()*2:2.4}
    if(overlapBox(P,m.x-.1,m.y-.1,m.w+.2,m.h+.2)&&m.cd<=0&&losClear(m.x+m.w/2,m.y+m.h/2,P.x+P.w/2,P.y+P.h/2)){m.cd=1.1;hurtPlayer(D.dmg,D.why);if(P.hp>0){P.vx=dir*3.6;P.vy=Math.min(P.vy,-3);P.kb=.12}}}
   else{const pd=preyDir(m,dt);if(pd){dir=pd;speed=(D.run||2)*.8}else{m.timer-=dt;if(m.timer<=0){m.timer=2+Math.random()*4;const r=Math.random();m.dir=r<.4?0:r<.7?-1:1}dir=m.dir}}}
  if(FOOD[m.type]&&!m.love){const o=mobs.find(o=>o!==m&&o.type===m.type&&Math.abs(o.x-m.x)<.9&&Math.abs(o.y-m.y)<1);if(o&&m.flee<=0){dir=Math.sign(m.x-o.x)||1;speed=Math.max(speed,1)}}
  if(m.kb>0)m.kb-=dt;else m.vx+=(dir*speed-m.vx)*Math.min(1,dt*7);
  if(dir)m.face=dir;
  physics(m,dt);
  if(m.hitWall&&m.onGround&&m.kb<=0)m.vy=m.type==='ram'?-9.5:-10.2;
  if(m.onGround&&Math.abs(m.vx)>.2)m.walkT+=dt;
  if(m.y>H)mobs.splice(i,1);
 }finally{P=HP0;curMob=null}}
 spawnT-=dt;if(spawnT>0)return;spawnT=1.6;bossSpawnTick();if(mobs.filter(m=>!m.keep&&m.type!=='bat').length>=12)return;
 const cnt=t=>mobs.filter(m=>m.type===t).length,rams=mobs.filter(m=>m.type==='ram').length,leos=mobs.filter(m=>m.type==='leopard'),wolves=mobs.filter(m=>m.type==='wolf').length,birds=mobs.filter(m=>m.type==='bird').length;
 const surfLeo=leos.filter(m=>m.y<world.surf[Math.floor(clamp(m.x,0,W-1))]+6).length,caveLeo=leos.length-surfLeo;
 const side=()=>(Math.random()<.5?-1:1)*(24+Math.random()*20);
 const surfSpot=()=>{const x=Math.floor(clamp(pcx+side(),2,W-3));if(Math.abs(x-world.spawn.x)<22)return null;for(let y=0;y<H-1;y++){const id=tileAt(x,y);if(BP[id].solid){if(id===T.LEAF||id===T.BRICK||Math.abs(y-pcy)>40||y>world.surf[x]+3)return null;const a=tileAt(x,y-1),a2=tileAt(x+1,y-1);if((a===T.AIR||a===T.SNOWL||a===T.TGRASS)&&(a2===T.AIR||a2===T.SNOWL||a2===T.TGRASS)&&tileAt(x,y-2)===T.AIR)return{x,y,b:bioAt(x)};return null}}return null};
 const pUnder=pcy>world.surf[Math.floor(clamp(pcx,0,W-1))]+8;
 if(!pUnder&&!night&&rams<3&&Math.random()<.35){const s=surfSpot();if(s&&s.b===0)spawnMob('ram',s.x,s.y)}
 if(!pUnder&&!night&&Math.random()<.35){const s=surfSpot();if(s&&s.b===1){const ty=['sheep','cow','pig'][Math.random()*3|0];if(cnt(ty)<2)spawnMob(ty,s.x,s.y)}}
 if(!pUnder&&!night&&cnt('monkey')<3&&Math.random()<.3){const s=surfSpot();if(s&&s.b===2)spawnMob('monkey',s.x,s.y)}
 if(!pUnder&&cnt('gorilla')<1&&Math.random()<.05){const s=surfSpot();if(s&&s.b===2)spawnMob('gorilla',s.x,s.y)}
 if(!pUnder&&cnt('vinefang')<2&&Math.random()<(night?.25:.08)*diffMul()){const s=surfSpot();if(s&&s.b===2)spawnMob('vinefang',s.x,s.y)}
 if(!pUnder&&night&&cnt('frostbitten')<(fullMoon()?6:1)&&Math.random()<(fullMoon()?.5:.06)*diffMul()){const s=surfSpot();if(s&&s.b!==2)spawnMob('frostbitten',s.x,s.y)}
 if(cnt('mole')<2&&Math.random()<.12){const x=Math.floor(clamp(pcx+side()*.6,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*14,0,H-2));if(y>world.surf[x]+15&&tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&solidAt(x,y+1)&&solidAt(x+1,y+1))spawnMob('mole',x,y+1)}
 if(cnt('beetle')<2&&Math.random()<.12*diffMul()){const x=Math.floor(clamp(pcx+side()*.7,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*14,0,H-2));if(y>world.surf[x]+60&&tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&solidAt(x,y+1)&&solidAt(x+1,y+1)&&lightAt(x,y)<6)spawnMob('beetle',x,y+1)}
 if(night&&surfLeo<2&&Math.random()<.3){const s=surfSpot();if(s&&s.b===0)spawnMob('leopard',s.x,s.y)}
 if(night&&wolves<4&&Math.random()<.12*diffMul()){const s=surfSpot();if(s&&s.b<2){const n=2+(Math.random()*2|0);for(let k=0;k<n;k++){const x=s.x+k-1;let y=s.y;if(!solidAt(x,y)||solidAt(x,y-1))continue;spawnMob('wolf',x,y)}if(!wolfWarn){wolfWarn=1;toast('You hear wolves howling...','#ff8a8a')}}}
 if(!night)wolfWarn=0,moonWarn=0;else if(fullMoon()&&!moonWarn){moonWarn=1;toast('A full moon rises. The frozen dead are walking...','#c8d8ff')}
 if(!night&&cnt('hen')<3&&Math.random()<.2){const s=surfSpot();if(s&&s.b===1){spawnMob('hen',s.x,s.y);if(Math.random()<.4)spawnMob('hen',s.x,s.y)}}
 if(!pUnder&&!night&&cnt('vulture')<2&&Math.random()<.15){const s=surfSpot();if(s&&s.b===3){spawnMob('vulture',s.x,s.y-7);mobs[mobs.length-1].ph=Math.random()*6}}
 if(!night&&cnt('fox')<1&&Math.random()<.1){const s=surfSpot();if(s&&s.b===0)spawnMob('fox',s.x,s.y)}
 if(night&&cnt('owl')<2&&Math.random()<.1){const x=Math.floor(clamp(pcx+side(),2,W-3)),y=world.surf[x]-6;if(y>2&&tileAt(x,y)===T.AIR)spawnBird(x,y),mobs[mobs.length-1].type='owl',mobs[mobs.length-1].w=.7,mobs[mobs.length-1].h=.7}
 if(cnt('crawler')<3&&Math.random()<.2*diffMul()){const x=Math.floor(clamp(pcx+side()*.7,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*16,0,H-2));
  if(y>world.surf[x]+12&&tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&solidAt(x,y+1)&&solidAt(x+1,y+1)&&lightAt(x,y)<4)spawnMob('crawler',x,y+1)}
 if(cnt('golem')<1&&pcy>200&&Math.random()<.04*diffMul()){const x=Math.floor(clamp(pcx+side(),2,W-3));for(let y=Math.floor(pcy)-10;y<pcy+10;y++)if(tileAt(x,y)===T.AIR&&tileAt(x,y-1)===T.AIR&&tileAt(x,y-2)===T.AIR&&tileAt(x+1,y)===T.AIR&&solidAt(x,y+1)){spawnMob('golem',x,y+1);snd('roar');break}}
 if(!pUnder&&!night&&cnt('penguin')<2&&Math.random()<.2){const s=surfSpot();if(s&&s.b===0){spawnMob('penguin',s.x,s.y);if(Math.random()<.4)spawnMob('penguin',s.x,s.y)}}
 if(cnt('slime')<3&&Math.random()<.22*diffMul()){const x=Math.floor(clamp(pcx+side()*.6,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*14,0,H-2));if(y>world.surf[x]+12&&tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&solidAt(x,y+1)&&solidAt(x+1,y+1)&&lightAt(x,y)<7)spawnMob('slime',x,y+1)}
 if(cnt('spider')<2&&Math.random()<.16*diffMul()){const x=Math.floor(clamp(pcx+side()*.6,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*14,0,H-2));if(y>world.surf[x]+28&&tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&solidAt(x,y+1)&&solidAt(x+1,y+1)&&(tileAt(x,y+1)===T.PLANK||Math.random()<.35)&&lightAt(x,y)<8)spawnMob('spider',x,y+1)}
 if(cnt('crab')<3&&Math.random()<.3){const x=Math.floor(clamp(pcx+side()*.6,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*14,0,H-2));if(tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&tileAt(x,y+1)===T.MOSS&&solidAt(x+1,y+1))spawnMob('crab',x,y+1)}
 if(cnt('bat')<3&&Math.random()<.25){const x=Math.floor(clamp(pcx+side()*.7,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*16,0,H-2));
  if(y>world.surf[x]+10&&tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&lightAt(x,y)<5)spawnMob('bat',x,y+1)}
 if(cnt('yeti')<1){const deep=pcy>205;if((night&&Math.random()<.05)||(deep&&Math.random()<.08)){
  let s=null;if(deep){const x=Math.floor(clamp(pcx+side(),2,W-3));for(let y=Math.floor(pcy)-12;y<pcy+12;y++)if(tileAt(x,y)===T.AIR&&tileAt(x,y-1)===T.AIR&&tileAt(x,y-2)===T.AIR&&solidAt(x,y+1)){s={x,y:y+1};break}}else s=surfSpot();
  if(s){spawnMob('yeti',s.x,s.y);toast('A yeti roars somewhere nearby...','#ff8a8a')}}}
 if(!night&&birds<2&&pcy<world.surf[Math.floor(clamp(pcx,0,W-1))]+8&&Math.random()<.35){const x=Math.floor(clamp(pcx+side(),2,W-3)),y=world.surf[x]-8-Math.floor(Math.random()*8);if(y>2&&tileAt(x,y)===T.AIR)spawnBird(x,y)}
 if(caveLeo<2&&Math.random()<.3){const x=Math.floor(clamp(pcx+side()*.8,2,W-3)),y=Math.floor(clamp(pcy+(Math.random()-.5)*20,0,H-2));
  if(y>world.surf[x]+10&&tileAt(x,y)===T.AIR&&tileAt(x+1,y)===T.AIR&&solidAt(x,y+1)&&solidAt(x+1,y+1)&&lightAt(x,y)<4)spawnMob('leopard',x,y+1)}
}
