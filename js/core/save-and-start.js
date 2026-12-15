// Core: saving/loading worlds, title screen menus, starting a game.
'use strict';
// ---------- save / start ----------
function b64(arr){let s='';for(let i=0;i<arr.length;i+=0x8000)s+=String.fromCharCode.apply(null,arr.subarray(i,i+0x8000));return btoa(s)}
function unb64(s){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function save(){if(!world||(TITLE&&!gameOn))return;if(world.guest){saveGuest();return}try{localStorage.setItem(KEY,JSON.stringify({v:1,ver:world.ver||1,seed:world.seed,t:b64(world.t),seen:b64(world.seen),wl:b64(world.wl),boxes:world.boxes,crops:world.crops,nests:world.nests,bed:world.bed,armor,acc,furn:world.furn,vl:(world.vill||[]).map(v=>v.on?1:0),pets:mobs.filter(m=>m.keep&&m.type!=='villager').map(m=>({type:m.type,x:m.x,y:m.y,baby:m.baby,grow:m.grow,shorn:m.shorn})),inv,got,goalIdx,time,day,meta:{name:SET.name||'',at:Date.now()},p:{x:P.x,y:P.y,hp:Math.max(1,P.hp),warm:P.warm,food:P.food,maxhp:P.maxhp,gold:P.gold||0},drops:drops.slice(-120).map(d=>({id:d.id,n:d.n,x:d.x,y:d.y})),hc:world.hc||0,ps:1}))}catch(e){}}
addEventListener('beforeunload',()=>{if(gameOn)save()});
function startGame(data){
 let origT=null;if(data){world=genWorld(data.seed,data.ver||1);origT=world.t;world.t=unb64(data.t);if(data.seen)world.seen=unb64(data.seen);if(data.wl)world.wl=unb64(data.wl);if(!data.ps)sealPonds(world.t,world.wl);world.boxes=data.boxes||{};world.crops=data.crops||[];world.nests=data.nests||{};world.bed=data.bed||null;inv=data.inv;while(inv.length<54)inv.push(null);got=data.got||{};goalIdx=data.goalIdx||0;time=data.time;day=data.day;P=newPlayer();Object.assign(P,data.p)}
 else{world=genWorld((Math.random()*2**31)|0,4);inv=Array(54).fill(null);got={};goalIdx=0;time=.04;day=1;P=newPlayer()}
 drops=(data&&data.drops||[]).map(d=>({...d,vx:0,vy:0,t:1,ph:Math.random()*6}));world.hc=(data&&data.hc)||0;if(!world.hc)placeHearts();mobs=[];bossShots=[];hazards=[];bossCd=300;parts=[];arrows=[];armor=(data&&data.armor)||[null,null,null];acc=(data&&data.acc)||[null,null,null];world.furn=(data&&data.furn)||world.furn||{};lastPhase='';initVillages(data,origT);origT=null;
 if(data&&data.pets)for(const p of data.pets){spawnMob(p.type,Math.floor(p.x),Math.floor(p.y)+1);const m=mobs[mobs.length-1];m.x=p.x;m.y=p.y;m.keep=true;m.shorn=p.shorn||0;if(p.baby)makeBaby(m,p.grow)}camX=P.x-VW/S/TS/2;camY=P.y-VH/S/TS/2;lightDirty=true;
 document.getElementById('title').classList.add('hidden');
 gameOn=true;paused=false;checkGoals();CYCLE=SET.daylen==='long'?900:480;document.getElementById('gear').classList.remove('hidden');applyMode();document.getElementById('goal').classList.toggle('hidden',!SET.goal);try{ac()}catch(e){}
 if(!data){toast('Welcome to Frostbound! Chop a tree to begin.','#ffd66b');setTimeout(()=>toast('Nights bring deadly snowstorms. Your igloo has a fire.','#9cd0ff'),3200);setTimeout(()=>toast('Right-click the door to open it.'),6400)}
 {const oh=P.h;P.w=.65*BK;P.h=1.75*BK;P.g=40;if(oh<P.h)P.y-=P.h-oh;for(let k=0;k<16&&hits(P);k++)P.y-=.25}
 {const sx=W>>1,g=world.surf[sx],k=(g-4)*W+sx+6;if((world.ver||1)>=3&&world.t[k]===T.AIR&&world.t[k-1]===T.BRICK&&world.t[k+1]===T.BRICK)world.t[k]=T.BRICK}
 spawnVillagers();
 save()}
function togglePause(){if(P.hp<=0)return;paused=!paused;const ov=document.getElementById('overlay');
 if(paused){document.getElementById('ovbox').innerHTML=`<h2>Paused</h2><button class="btn" id="bRes">Resume</button><button class="btn alt" id="bQuit">Save and quit to title</button>`;ov.classList.remove('hidden');
  document.getElementById('bRes').onclick=togglePause;document.getElementById('bQuit').onclick=()=>{save();location.reload()}}
 else ov.classList.add('hidden')}
const saved=(()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}})();
if(!SET.char)SET.char={g:'m',s:1,h:1,c:0};
function drawCharPreview(){const c=document.getElementById('cpv'),g=c.getContext('2d');g.clearRect(0,0,60,80);g.imageSmoothingEnabled=false;g.save();g.translate(30,72);g.scale(2,2);const t=performance.now()/1000;drawChar(g,{char:SET.char,ph:t*7,amt:.9,armAng:.12-Math.sin(t*7)*.6,backAng:-.12+Math.sin(t*7)*.6,t});g.restore();if(!document.getElementById('charPick').classList.contains('hidden'))requestAnimationFrame(drawCharPreview)}
function renderCharPick(){const C=SET.char;document.querySelectorAll('#cGen button').forEach(b=>b.classList.toggle('on',b.dataset.g===C.g));
 const sw=(id,arr,key)=>{document.getElementById(id).innerHTML=arr.map((c,i)=>`<button class="sw ${C[key]===i?'on':''}" data-k="${key}" data-i="${i}" style="background:${c}"></button>`).join('')};
 document.getElementById('cHs').innerHTML=(C.g==='f'?['Braid','Buns','Wavy','Pigtail','Pixie','High tail']:['Messy','Quiff','Curly','Buzz','Bun','Side part']).map((n,i)=>`<button class="${(C.hs||0)===i?'on':''}" data-k="hs" data-i="${i}">${n}</button>`).join('');sw('cSkin',SKIN,'s');sw('cHair',HAIRC,'h');sw('cCoat',COATC,'c')}
function showCharPick(){document.getElementById('modePick').classList.add('hidden');document.getElementById('worldPick').classList.add('hidden');document.getElementById('charPick').classList.remove('hidden');document.getElementById('cName').value=SET.name||'';renderCharPick();drawCharPreview()}
document.getElementById('charPick').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g)SET.char.g=b.dataset.g;else if(b.dataset.k)SET.char[b.dataset.k]=+b.dataset.i;else return;saveSet();renderCharPick()});
document.getElementById('cName').addEventListener('keydown',e=>e.stopPropagation());
document.getElementById('bCharOk').onclick=()=>{SET.name=document.getElementById('cName').value.trim().slice(0,16);saveSet();document.getElementById('charPick').classList.add('hidden');document.getElementById('worldPick').classList.remove('hidden')};
document.getElementById('bChar').onclick=showCharPick;document.getElementById('bFr0').onclick=()=>openFriends();document.getElementById('bJoin0').onclick=()=>openJoin();document.getElementById('bAch0').onclick=()=>openAch();
function pickMode(mob){SET.mobile=mob;saveSet();document.body.classList.toggle('mob',mob);document.getElementById('modePick').classList.add('hidden');if(!SET.name&&!SET.charDone){SET.charDone=1;saveSet();showCharPick()}else document.getElementById('worldPick').classList.remove('hidden');document.getElementById('pcHelp').classList.toggle('hidden',mob)}
document.getElementById('bPC').onclick=()=>pickMode(false);document.getElementById('bMob').onclick=()=>pickMode(true);
document.getElementById('bMode').onclick=()=>{document.getElementById('modePick').classList.remove('hidden');document.getElementById('worldPick').classList.add('hidden')};
if(matchMedia('(pointer:coarse)').matches)document.getElementById('bMob').style.borderColor='#ffd66b';
function openSettings(){if(!gameOn)return;if(invOpen)toggleInv(false);paused=true;const ov=document.getElementById('overlay');
 const sel2=(id,opts,v)=>`<select id="${id}">${opts.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${l}</option>`).join('')}</select>`;
 document.getElementById('ovbox').innerHTML=`<div id="settings"><h2>Settings</h2>
  <div class="row">Music volume<input type="range" id="sMus" min="0" max="1" step=".05" value="${SET.music}"></div>
  <div class="row">Sound volume<input type="range" id="sSfx" min="0" max="1" step=".05" value="${SET.sfx}"></div>
  <div class="row">Difficulty${sel2('sDiff',[['peaceful','Peaceful (no monsters)'],['easy','Easy'],['normal','Normal'],['hard','Hard']],SET.diff)}</div>
  <div class="row">Day length${sel2('sDay',[['normal','Normal (8 min)'],['long','Long (15 min)']],SET.daylen)}</div>
  <div class="row">Controls${sel2('sMob',[['pc','Computer'],['mob','Mobile touch']],SET.mobile?'mob':'pc')}</div>
  <div class="row">Screen shake${sel2('sShake',[['1','On'],['0','Off']],SET.shake?'1':'0')}</div>
  <div class="row">Show goals${sel2('sGoal',[['1','On'],['0','Off']],SET.goal?'1':'0')}</div>
  ${isGuest()?'':'<button class="btn" id="bInv" style="background:#2a8a7a">Play with friends</button>'}<div class="row2"><button class="btn alt" id="bFr">Friends</button><button class="btn alt" id="bAch">Achievements</button></div>
  <button class="btn" id="bRes">Resume</button><button class="btn alt" id="bQuit">${isGuest()?'Leave this world':'Save and quit to title'}</button></div>`;
 ov.classList.remove('hidden');const $=id=>document.getElementById(id);
 $('sMus').oninput=e=>{SET.music=+e.target.value;applyVol();saveSet()};$('sSfx').oninput=e=>{SET.sfx=+e.target.value;applyVol();saveSet()};
 $('sDiff').onchange=e=>{SET.diff=e.target.value;if(SET.diff==='peaceful')mobs=mobs.filter(m=>!MOB[m.type].dmg);saveSet()};
 $('sDay').onchange=e=>{SET.daylen=e.target.value;CYCLE=SET.daylen==='long'?900:480;saveSet()};
 $('sMob').onchange=e=>{SET.mobile=e.target.value==='mob';applyMode();saveSet()};
 $('sShake').onchange=e=>{SET.shake=e.target.value==='1';saveSet()};$('sGoal').onchange=e=>{SET.goal=e.target.value==='1';document.getElementById('goal').classList.toggle('hidden',!SET.goal);saveSet()};
 $('bRes').onclick=()=>{paused=false;ov.classList.add('hidden')};$('bFr').onclick=()=>openFriends(openSettings);$('bAch').onclick=()=>openAch(openSettings);if($('bInv'))$('bInv').onclick=openInvite;$('bQuit').onclick=()=>{save();location.reload()}}
document.getElementById('gear').onclick=openSettings;
function applyMode(){resize();document.body.classList.toggle('mob',SET.mobile);document.getElementById('touch').classList.toggle('hidden',!SET.mobile||!gameOn);
 const z=SET.mobile?Math.min(1,innerWidth/1180,innerHeight/680):1;document.querySelectorAll('#inv .mc,#map .mc').forEach(e=>e.style.zoom=z)}
addEventListener('resize',()=>{if(gameOn)applyMode();else if(TITLE){resize();titleCam()}});
