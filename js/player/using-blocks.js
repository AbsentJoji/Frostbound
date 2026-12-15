// Player: right-click actions: doors, rope, placing blocks, eating, using items.
'use strict';
function toggleDoor(tx,ty){const id=tileAt(tx,ty),to=id===T.DOORC?T.DOORO:T.DOORC;
 let y0=ty;while(tileAt(tx,y0-1)===id&&y0>ty-3)y0--;
 const ys=[y0,y0+1,y0+2].filter(y=>tileAt(tx,y)===id);
 if(to===T.DOORC&&ys.some(y=>overlapBox(P,tx,y,1,1)))return;
 ys.forEach(y=>setTile(tx,y,to));sfx('door')}
function placeRope(tx,ty){const id=tileAt(tx,ty);if(id!==T.AIR&&id!==T.SNOWL)return true;const up=tileAt(tx,ty-1);if(!(BP[up].solid||up===T.ROPE)&&!solidAt(tx-1,ty)&&!solidAt(tx+1,ty)){if(warnCd<=0){toast('Hang rope from a block above or beside it');warnCd=2}return true}
 let n=0,y=ty;while(n<10&&y<H-1&&(tileAt(tx,y)===T.AIR||tileAt(tx,y)===T.SNOWL)){setTile(tx,y,T.ROPE);n++;y++}removeItem('rope',1);sfx('place');lightDirty=true;return true}
function canSupport(tx,ty){if(world.back[ty*W+tx])return true;return[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const n=tileAt(tx+a,ty+b);return n!==T.AIR&&n!==T.TORCH})}
function blockedByEnt(tx,ty){if(overlapBox(P,tx,ty,1,1))return true;return mobs.some(m=>overlapBox(m,tx,ty,1,1))}
function useAt(){if(P.hp<=0||invOpen||tradeOpen)return false;
 const {tx,ty}=cursorTile(),id=tileAt(tx,ty),near=inReach(tx,ty);
 if(near){if(id===T.DOORC||id===T.DOORO){toggleDoor(tx,ty);return true}
  if(id===T.CHEST){const k=ty*W+tx;if(!world.boxes[k])fillCache(tx,ty);toggleInv(true,{box:k});return true}
  if(id===T.CART){const k=ty*W+tx;if(!world.boxes[k])fillCart(tx,ty);toggleInv(true,{box:k});sfx('door');return true}
  if(id===T.ACHEST){const k=ty*W+tx;if(!world.boxes[k])fillAncient(tx,ty);toggleInv(true,{box:k});return true}
  if(id===T.TABLE){toggleInv(true,{table:true});return true}
  if(id===T.FURN){const k=ty*W+tx;if(!world.furn[k])world.furn[k]={in:null,fuel:null,out:null,prog:0,burn:0,burnMax:0};toggleInv(true,{furn:k});sfx('door');return true}
  if(id===T.FIRE){const s0=inv[sel];if(s0&&SMELT[s0.id]&&IT[SMELT[s0.id]].food){const out=SMELT[s0.id];removeItem(s0.id,1);addItem(out,1);sfx('eat');for(let i=0;i<6;i++)spark((tx+.5)*TS,ty*TS,'#ff9a2e');return true}if(warnCd<=0){toast('Hold raw food and right-click the campfire to cook it');warnCd=2}return true}
  if(id===T.BOX){const k=ty*W+tx;if(!world.boxes[k])world.boxes[k]=Array(27).fill(null);toggleInv(true,{box:k});sfx('door');return true}}
 const s=inv[sel],it=s?IT[s.id]:null;
 const mb=mobAtCursor();if(mb&&mb.type==='villager'&&Math.hypot(mb.x+mb.w/2-(P.x+P.w/2),mb.y+mb.h/2-(P.y+P.h/2))<5.6){openTrade(mb);return true}
 if(mb&&Math.hypot(mb.x+mb.w/2-(P.x+P.w/2),mb.y+mb.h/2-(P.y+P.h/2))<5.6){
  if(s&&s.id==='shears'&&(mb.type==='ram'||mb.type==='sheep')){if(mb.shorn>0||mb.baby){toast('No wool to shear yet');return true}mb.shorn=150;mb.keep=true;addItem('wool',1+(Math.random()*3|0));sfx('craft');for(let i=0;i<8;i++)spark((mb.x+mb.w/2)*TS,(mb.y+.3)*TS,'#ffffff');return true}
  const food=FOOD[mb.type];if(s&&food&&s.id===food){if(mb.baby){mb.grow-=40;removeItem(s.id,1);toast('The baby grows a little faster');return true}
   if(mb.bcd>0){toast('This animal needs a rest before breeding again');return true}if(mb.love>0)return true;
   mb.love=15;mb.keep=true;removeItem(s.id,1);sfx('eat');toast(`Fed the ${MNAME[mb.type]}! Feed another one nearby so they make a baby.`,'#ff9ad0');return true}}
 if(near&&id===T.BEDT){world.bed={x:tx,y:ty};if(isNight()){if(mobs.some(m=>MOB[m.type].dmg&&Math.hypot(m.x-P.x,m.y-P.y)<14)){toast('You cannot sleep now, monsters are nearby!','#ff8a8a')}else{time=.93;P.warm=Math.max(P.warm,70);toast('You slept through the storm. Spawn point set.','#ffd66b')}}else toast('Spawn point set to this bed. Sleep here at night to skip it.','#ffd66b');return true}
 if(!s)return false;
 if(s.id==='rod')return useRod();
 if(it.armor!=null){const old=armor[it.armor];armor[it.armor]={id:s.id,n:1};inv[sel]=old;invChanged();sfx('craft');toast(`Equipped ${it.name}`);return true}
 if(s.id==='bow'){startDraw();return true}
 if(s.id==='hook'){if(P.hook)P.hook=null;else fireHook();return true}
 if(s.id==='hoe'&&near){if((id===T.SNOW||id===T.DIRT||id===T.GRASS||id===T.JGRASS)&&(tileAt(tx,ty-1)===T.AIR||tileAt(tx,ty-1)===T.TGRASS)){if(tileAt(tx,ty-1)===T.TGRASS)breakTile(tx,ty-1);setTile(tx,ty,T.FARM);sfx('dig');return true}if(warnCd<=0){toast('Use the hoe on snow or dirt with open space above');warnCd=2}return true}
 if(s.id==='can'&&near){if(id===T.WATER){s.w=20;toast('Watering can filled (20 uses)','#7cc6ff');sfx('place');return true}
  const fy=isCrop(id)?ty+1:ty;if(tileAt(tx,fy)===T.FARM||tileAt(tx,fy)===T.FARMW){if(!s.w){toast('The can is empty. Right-click water to fill it.');return true}s.w--;setTile(tx,fy,T.FARMW);for(let i=0;i<5;i++)parts.push({x:(tx+Math.random())*TS,y:fy*TS-6,vx:0,vy:40,life:.3,c:'#7cc6ff',s:1});return true}return true}
 if(s.id==='bone_meal'&&near){if(isCrop(id)&&id<T.CROP3){setTile(tx,ty,Math.min(T.CROP3,id+2));removeItem('bone_meal',1);for(let i=0;i<8;i++)spark((tx+.5)*TS,(ty+.5)*TS,'#9fe08a');sfx('place')}else if(warnCd<=0){toast('Use bone meal on growing crops');warnCd=2}return true}
 if(s.id==='seeds'&&near){if((id===T.AIR)&&(tileAt(tx,ty+1)===T.FARM||tileAt(tx,ty+1)===T.FARMW)){setTile(tx,ty,T.CROP0);world.crops.push(ty*W+tx);removeItem('seeds',1);sfx('place');return true}if(warnCd<=0){toast('Plant seeds on tilled soil. Make it with a hoe.');warnCd=2}return true}
 if(s.id.startsWith('potion_')){if((P.potCd||0)>performance.now()){return true}const g=s.id==='potion_gold';if(!g&&P.hp>=P.maxhp){if(warnCd<=0){toast('You are already at full health');warnCd=1.5}return true}
  P.potCd=performance.now()+800;removeItem(s.id,1);sfx('eat');
  if(g){P.gold=Math.min(20,(P.gold||0)+8);toast('Golden hearts! +4 bonus hearts','#ffd24a');unlock('golden')}else{const h=s.id==='potion_small'?4+Math.floor(Math.random()*5):s.id==='potion_half'?Math.ceil(P.maxhp/2):P.maxhp;P.hp=Math.min(P.maxhp,P.hp+h);toast(`Healed ${Math.round(h/2)} hearts`,'#ff8a98')}
  for(let i=0;i<10;i++)spark((P.x+P.w/2)*TS,(P.y+.6)*TS,g?'#ffd24a':'#ff5a6a');unlock('potion');return true}
 if(s.id==='geode'){removeItem('geode',1);const r=Math.random(),g=r<.3?['moonstone',1+(Math.random()*2|0)]:r<.55?['glacite',1+(Math.random()*2|0)]:r<.75?['aurorite',1]:r<.92?['gold',2+(Math.random()*3|0)]:['opal',1];addItem(g[0],g[1]);sfx('break');for(let i=0;i<12;i++)spark((P.x+P.w/2)*TS,(P.y+.5)*TS,'#c8a0ff');toast(`The geode cracks open: ${IT[g[0]].name} x${g[1]}!`,'#c8a0ff');unlock('geode');return true}
 if(s.id==='spelunk'){removeItem('spelunk',1);P.spel=90;sfx('eat');toast('Your eyes tingle. Ores and treasure glow!','#ffd84a');return true}
 if(BSUM[s.id])return useSummon(s.id);
 if(s.id==='frost_heart'){if(P.maxhp>=40){if(warnCd<=0){toast('You already have the most hearts (20)');warnCd=1.5}return true}removeItem('frost_heart',1);P.maxhp+=2;P.hp+=2;sfx('craft');toast(`Max health up! You now have ${P.maxhp/2} hearts`,'#ff6a8a');for(let i=0;i<14;i++)spark((P.x+P.w/2)*TS,(P.y+.5)*TS,'#ff6a8a');unlock('heart');if(P.maxhp>=40)unlock('lionheart');return true}
 if(it.food){if(P.food<19.5||P.hp<P.maxhp){if(!P.eat)P.eat={id:s.id,slot:sel,t:0,need:1.2,nx:0}}else if(warnCd<=0){toast('You are full.');warnCd=2}return true}
 if(it.coat){if(warnCd<=0){toast('Coats work automatically while in your inventory');warnCd=2}return true}
 if(s.id==='rope'&&near)return placeRope(tx,ty);
 if(it.block==null||!near||(id!==T.AIR&&id!==T.WATER&&id!==T.TGRASS&&id!==T.SNOWL))return false;
 const b=it.block;
 if(b===T.DOORC){if(tileAt(tx,ty-1)!==T.AIR||tileAt(tx,ty-2)!==T.AIR||!solidAt(tx,ty+1)||blockedByEnt(tx,ty)||blockedByEnt(tx,ty-1)||blockedByEnt(tx,ty-2))return false;setTile(tx,ty,b);setTile(tx,ty-1,b);setTile(tx,ty-2,b)}
 else if(b===T.TORCH||b===T.FIRE){if(b===T.FIRE&&!solidAt(tx,ty+1))return false;if(!canSupport(tx,ty))return false;setTile(tx,ty,b)}
 else{if(!canSupport(tx,ty)||(BP[b].solid&&blockedByEnt(tx,ty)))return false;setTile(tx,ty,b)}
 world.wl[ty*W+tx]=0;removeItem(s.id,1);sfx('place');return true}
