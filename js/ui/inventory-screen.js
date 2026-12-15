// UI: inventory, crafting, furnace, chest and map screens.
'use strict';
// ---------- inventory UI ----------
let cursorStack=null,grid=Array(9).fill(null),gsize=2,openFurn=null,acc=[null,null,null];
const heldEl=document.getElementById('held'),ttip=document.getElementById('ttip');
function slotHTML(s){if(!s)return'';let h=`<img src="${ICONURL[s.id]}">${s.n>1?`<span class="n">${s.n}</span>`:''}`;if(s.id==='can')h+=`<span class="bar"><i style="width:${(s.w||0)/20*100}%"></i></span>`;return h}
function nearTile(types,r){const cx=Math.floor(P.x+P.w/2),cy=Math.floor(P.y+P.h/2);
 for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(types.includes(tileAt(x,y)))return true;return false}
const hasAcc=id=>acc.some(a=>a&&a.id===id);
const ACCPH=['charm','wings','claws'];
function arrOf(a){return a==='inv'?inv:a==='arm'?armor:a==='acc'?acc:a==='grid'?grid:a==='box'?world.boxes[openBox]:null}
function matchGrid(){const cnt={};let used=0;for(let i=0;i<gsize*gsize;i++){const s=grid[i];if(s){cnt[s.id]=(cnt[s.id]||0)+1;used++}}if(!used)return null;
 return RECIPES.find(r=>(r.st==='hand'||(r.st==='table'&&gsize===3))&&r.ins.length===Object.keys(cnt).length&&r.ins.every(([id,n])=>cnt[id]===n))||null}
function consumeGrid(){for(let i=0;i<9;i++){const s=grid[i];if(s){s.n--;if(!s.n)grid[i]=null}}}
function returnGrid(){for(let i=0;i<9;i++)if(grid[i]){addItem(grid[i].id,grid[i].n,true);grid[i]=null}}
function fillFromRecipe(r){returnGrid();const need=[];r.ins.forEach(([id,n])=>{for(let k=0;k<n;k++)need.push(id)});
 if(need.length>gsize*gsize){toast('Needs a crafting table (3x3 grid)');return}
 if(!r.ins.every(([id,n])=>countItem(id)>=n)){toast('Missing items for '+IT[r.out].name);return}
 need.forEach((id,i)=>{removeItem(id,1);grid[i]={id,n:1}});sfx('place')}
function itemDesc(id){const it=IT[id];if(ACCD[id])return ACCD[id];if(it.armor!=null)return `Armor +${it.def}`;if(it.food)return `Food: fills ${Math.round(it.food*1.5/2)} hunger`;if(it.coat)return 'Keeps you warm while carried';
 if(it.tool==='pick')return `Mining tier ${it.tier}, damage ${it.dmg}`;if(it.tool==='sword')return `Damage ${it.dmg}`;if(id==='bow')return 'Hold right-click to draw, release to shoot';if(id==='hook')return 'Right-click a block to swing to it';if(FUEL[id])return 'Furnace fuel';return ''}
let boxSent='',boxLocks={};
function boxSync(){if(!NET||openBox==null||!world.boxes[openBox])return;const j=JSON.stringify(world.boxes[openBox]);if(j!==boxSent){boxSent=j;netSend({t:'box',k:openBox,items:world.boxes[openBox]})}}
function boxBusy(k){const L=boxLocks[k];if(!L||!NET)return null;const me=NET.role==='host'?0:NET.pid;if(L.who===me||performance.now()-L.t>120000)return null;if(L.who!==0&&!peers.has(L.who))return null;return L}
function renderInv(){boxSync();
 const ms=(i,a)=>{const A=arrOf(a),s=A[i];let ph='';if(!s&&a==='arm')ph=`<img class="ph" src="${ICONURL[['helm_iron','chest_iron','boots_iron'][i]]}">`;if(!s&&a==='acc')ph=`<img class="ph" src="${ICONURL[ACCPH[i]]}">`;
  return`<div class="slot${a==='inv'&&i===sel?' selected':''}" data-a="${a}" data-i="${i}">${ph}${slotHTML(s)}</div>`};
 let h='';for(let i=0;i<3;i++)h+=ms(i,'arm');document.getElementById('armgrid').innerHTML=h;
 h='';for(let i=0;i<3;i++)h+=ms(i,'acc');document.getElementById('accgrid').innerHTML=h;
 const cg=document.getElementById('cgrid');cg.style.gridTemplateColumns=`repeat(${gsize},54px)`;h='';for(let i=0;i<gsize*gsize;i++)h+=ms(i,'grid');cg.innerHTML=h;
 document.getElementById('ctitle').textContent=gsize===3?'Crafting Table':'Crafting';
 document.getElementById('ctip').textContent=gsize===3?'Put items in the 3x3 grid, then take the result.':'Use a Crafting Table for the bigger 3x3 grid.';
 const r=matchGrid();document.getElementById('result').innerHTML=r?slotHTML({id:r.out,n:r.n}):'';
 document.getElementById('craftPane').classList.toggle('hidden',openBox!=null||openFurn!=null);
 document.getElementById('boxPane').classList.toggle('hidden',openBox==null);
 document.getElementById('furnPane').classList.toggle('hidden',openFurn==null);
 if(openBox!=null){h='';for(let i=0;i<27;i++)h+=ms(i,'box');document.getElementById('boxgrid').innerHTML=h;document.getElementById('boxtitle').textContent=tileAt(openBox%W,(openBox/W)|0)===T.CHEST?'Frozen Cache':'Storage Chest'}
 if(openFurn!=null){const F=world.furn[openFurn];document.getElementById('fin').innerHTML=slotHTML(F.in);document.getElementById('ffuel').innerHTML=slotHTML(F.fuel);document.getElementById('fout').innerHTML=slotHTML(F.out);updFurnUI()}
 h='';for(let i=9;i<invCap();i++)h+=ms(i,'inv');document.getElementById('bag').innerHTML=h;h='';for(let i=0;i<9;i++)h+=ms(i,'inv');document.getElementById('hotgrid').innerHTML=h;
 const coat=bestCoat(),ad=armorDef();document.getElementById('wear').textContent=`Armor ${ad} (blocks ${Math.round(ad*4)}% damage). `+(coat<1?`Coat: ${coat<.15?'Yeti Coat':coat<.3?'Fur Parka':'Wool Coat'} (warmth drains ${Math.round(1/coat)}x slower).`:'A coat in your bag keeps you warm at night.');
 renderBook();drawPreview();
 heldEl.innerHTML=slotHTML(cursorStack);heldEl.classList.toggle('hidden',!cursorStack)}
function updFurnUI(){if(openFurn==null)return;const F=world.furn[openFurn];document.getElementById('farrow').style.setProperty('--p',(F.prog/2.5*100)+'%');document.getElementById('fflame').style.setProperty('--b',(F.burnMax?F.burn/F.burnMax*100:0)+'%')}
let selRec=-1,ctab='All';
const rcat=id=>{const it=IT[id];if(it.armor!=null||it.acc||it.coat)return'Wear';if(it.tool||['rod','bow','arrow','hoe','can','shears','hook','rope'].includes(id))return'Tools';if(it.food)return'Food';if(it.block!=null||['table','furnace','chest','door','window','bed','torch','campfire','lantern'].includes(id))return'Blocks';return'Items'};
function haveN(id){return countItem(id)+grid.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0)}
function canCraft(r){return r.ins.every(([id,n])=>countItem(id)>=n)&&!(r.st==='table'&&gsize<3)}
function craftRecipe(r,times){let made=0;for(let k=0;k<times;k++){if(!canCraft(r))break;r.ins.forEach(([id,n])=>removeItem(id,n));const left=addItem(r.out,r.n,true);if(left){cursorStack=cursorStack&&cursorStack.id===r.out?{...cursorStack,n:cursorStack.n+left}:cursorStack||{id:r.out,n:left}}made++}
 if(made){got[r.out]=true;sfx('craft');toast(`Crafted ${IT[r.out].name}${made*r.n>1?' x'+made*r.n:''}`,'#9cffb8');checkGoals()}}
function renderBook(){const q=document.getElementById('rsearch').value.toLowerCase();let h='';
 document.getElementById('ctabs').innerHTML=['All','Tools','Blocks','Wear','Food','Items'].map(t=>`<button data-tab="${t}" class="${t===ctab?'on':''}">${t}</button>`).join('');
 const list=[];RECIPES.forEach((r,i)=>{if(r.st!=='hand'&&r.st!=='table')return;const name=IT[r.out].name;if(q&&!name.toLowerCase().includes(q))return;
  if(ctab!=='All'&&rcat(r.out)!==ctab)return;const known=r.ins.some(([id])=>got[id]);if(!known&&!q)return;list.push([r,i])});
 list.sort((A,B)=>canCraft(B[0])-canCraft(A[0]));
 for(const [r,i] of list)h+=`<div class="rtile ${canCraft(r)?'ok':'no'} ${i===selRec?'sel':''}" data-r="${i}" title="${IT[r.out].name}"><img src="${ICONURL[r.out]}">${r.n>1?`<span class="n">${r.n}</span>`:''}</div>`;
 document.getElementById('recipes').innerHTML=h||'<div class="tip" style="grid-column:1/-1">Pick up materials to discover recipes.</div>';
 if(selRec<0||!RECIPES[selRec]||(list.length&&!list.some(([,i])=>i===selRec)))selRec=list.length?list[0][1]:-1;
 const d=document.getElementById('cdetail');if(selRec<0){d.innerHTML='<div class="tip">Collect materials to unlock recipes.</div>';return}
 const r=RECIPES[selRec],ok=canCraft(r),needT=r.st==='table'&&gsize<3,ds=itemDesc(r.out);
 d.innerHTML=`<div class="big"><img src="${ICONURL[r.out]}"></div><div><div class="nm">${IT[r.out].name}${r.n>1?' x'+r.n:''}</div><div class="ds">${needT?'<b style="color:#ffcf7a">Needs a Crafting Table</b>':ds||'&nbsp;'}</div>
  <div class="ing">${r.ins.map(([id,n])=>`<span class="${countItem(id)>=n?'':'miss'}"><img src="${ICONURL[id]}">×${n}</span>`).join('')}</div>
  <button class="cbtn" data-craft="1" ${ok?'':'disabled'}>Craft</button><button class="cbtn" data-craft="10" ${ok?'':'disabled'}>Craft all</button></div>`}
document.getElementById('rsearch').addEventListener('input',renderBook);
document.getElementById('rsearch').addEventListener('keydown',e=>e.stopPropagation());
function toggleInv(v,opt={}){invOpen=v===undefined?!invOpen:v;
 if(invOpen&&opt.box!=null&&boxBusy(opt.box)){const L=boxBusy(opt.box),pe=peers.get(L.who);toast(`${L.who===0?(NET.hostName||'Your friend'):pe?pe.name:'Your friend'} is using this chest`,'#ffcf7a');invOpen=false;return}
 if(invOpen){openBox=opt.box!=null?opt.box:null;if(openBox!=null&&NET){boxSent=JSON.stringify(world.boxes[openBox]);netSend({t:'boxo',k:openBox,on:1})}openFurn=opt.furn!=null?opt.furn:null;gsize=opt.table?3:2}
 else{if(openBox!=null&&NET){boxSync();netSend({t:'boxo',k:openBox,on:0})}returnGrid();openBox=null;openFurn=null;ttip.classList.add('hidden')}
 document.getElementById('inv').classList.toggle('hidden',!invOpen);
 if(!invOpen&&cursorStack){addItem(cursorStack.id,cursorStack.n,true);cursorStack=null;heldEl.classList.add('hidden')}
 mouse.l=false;if(invOpen)renderInv()}
function canPut(a,i,st){if(!st)return true;const it=IT[st.id];if(a==='arm')return it.armor===i;if(a==='acc')return!!it.acc&&!acc.some((x,j)=>j!==i&&x&&x.id===st.id);if(a==='ffuel')return!!FUEL[st.id];if(a==='fin')return!!SMELT[st.id];if(a==='fout'||a==='res')return false;return true}
function quickMove(a,i){const A=a.startsWith('f')?null:arrOf(a);let s;
 if(A){s=A[i];if(!s)return;if(a==='acc'&&(s.id==='backpack'||s.id==='big_pack')){A[i]=null;const bad=inv.some((x,j)=>x&&j>=invCap());A[i]=s;if(bad){toast('Empty your backpack slots first','#ff8a8a');return}}}else{const F=world.furn[openFurn],k={fin:'in',ffuel:'fuel',fout:'out'}[a];s=F[k];if(!s)return;F[k]=null;addItem(s.id,s.n,true);return}
 const it=IT[s.id];
 if(a==='inv'){ if(openBox!=null){A[i]=null;const B=world.boxes[openBox];let left=s.n;for(let j=0;j<27&&left;j++){const b=B[j];if(b&&b.id===s.id&&b.n<it.max){const k=Math.min(left,it.max-b.n);b.n+=k;left-=k}}for(let j=0;j<27&&left;j++)if(!B[j]){B[j]={id:s.id,n:left,w:s.w};left=0}if(left)A[i]={id:s.id,n:left};return}
  if(openFurn!=null){const F=world.furn[openFurn],slot=SMELT[s.id]?'in':FUEL[s.id]?'fuel':null;if(slot&&(!F[slot]||F[slot].id===s.id)){const cur=F[slot]?F[slot].n:0,k=Math.min(s.n,64-cur);F[slot]={id:s.id,n:cur+k};s.n-=k;if(!s.n)A[i]=null}return}
  if(it.armor!=null){const o=armor[it.armor];armor[it.armor]=s;A[i]=o;return}
  if(it.acc){const j=acc.findIndex(x=>!x);if(j>=0&&!hasAcc(s.id)){acc[j]=s;A[i]=null;return}}
  const [lo,hi]=i<9?[9,invCap()]:[0,9];A[i]=null;let left=s.n;for(let j=lo;j<hi&&left;j++){const b=inv[j];if(b&&b.id===s.id&&b.n<it.max){const k=Math.min(left,it.max-b.n);b.n+=k;left-=k}}for(let j=lo;j<hi&&left;j++)if(!inv[j]){inv[j]={...s,n:left};left=0}if(left)A[i]={...s,n:left};return}
 A[i]=null;const left=addItem(s.id,s.n,true);if(left)A[i]={...s,n:left};const ni=inv.findIndex(x=>x&&x.id===s.id&&s.w!=null);if(ni>=0)inv[ni].w=s.w}
document.getElementById('inv').addEventListener('mousedown',e=>{
 const sl=e.target.closest('.slot');
 if(sl){const a=sl.dataset.a,i=+sl.dataset.i;
  if(a==='res'){const r=matchGrid();if(!r)return;
   if(e.shiftKey){let k=0;while(k<64){const m=matchGrid();if(m!==r)break;consumeGrid();if(addItem(r.out,r.n))break;k++}}
   else{if(cursorStack&&(cursorStack.id!==r.out||cursorStack.n+r.n>IT[r.out].max))return;consumeGrid();if(cursorStack)cursorStack.n+=r.n;else cursorStack={id:r.out,n:r.n};got[r.out]=true;checkGoals()}
   sfx('craft');renderInv();return}
  if(e.shiftKey&&e.button===0){quickMove(a,i);renderInv();checkGoals();return}
  let A,get,set;
  if(a.startsWith('f')){const F=world.furn[openFurn],k={fin:'in',ffuel:'fuel',fout:'out'}[a];get=()=>F[k];set=v=>F[k]=v}else{A=arrOf(a);get=()=>A[i];set=v=>A[i]=v}
  const s=get();
  if(a==='fout'){if(!s)return;if(!cursorStack){cursorStack=s;set(null)}else if(cursorStack.id===s.id){cursorStack.n+=s.n;set(null)}renderInv();return}
  if(!canPut(a,i,cursorStack)){toast(a==='arm'?'That armor goes in another slot':a==='acc'?'Only rare gear goes there':'That item does not go there');return}
  const max=a==='arm'||a==='acc'?1:64;
  if(e.button===2){if(!cursorStack&&s){const k=Math.ceil(s.n/2);cursorStack={...s,n:k};s.n-=k;if(!s.n)set(null)}
   else if(cursorStack&&(!s||(s.id===cursorStack.id&&s.n<Math.min(max,IT[s.id].max)))){if(!s)set({...cursorStack,n:0});get().n++;cursorStack.n--;if(!cursorStack.n)cursorStack=null}}
  else{if(cursorStack&&s&&s.id===cursorStack.id&&IT[s.id].max>1){const k=Math.min(cursorStack.n,IT[s.id].max-s.n);s.n+=k;cursorStack.n-=k;if(!cursorStack.n)cursorStack=null}
   else if(cursorStack&&cursorStack.n>max){return}else{const pc=cursorStack;set(cursorStack);cursorStack=s;if(a==='acc'&&inv.some((x,j)=>x&&j>=invCap())){set(s);cursorStack=pc;toast('Empty your backpack slots first','#ff8a8a');return}}}
  renderInv();checkGoals();return}
 const tb=e.target.closest('[data-tab]');if(tb){ctab=tb.dataset.tab;selRec=-1;renderBook();return}
 const rt=e.target.closest('.rtile');if(rt&&e.button===0){selRec=+rt.dataset.r;sfx('place');renderBook();return}
 const cb=e.target.closest('.cbtn');if(cb&&!cb.disabled&&selRec>=0){craftRecipe(RECIPES[selRec],+cb.dataset.craft===1?1:64);renderInv();return}
 if(e.target.id==='inv'&&cursorStack){if(e.button===2&&cursorStack.n>1){cursorStack.n--;tossItem(cursorStack.id,1,cursorStack.w)}else{tossItem(cursorStack.id,cursorStack.n,cursorStack.w);cursorStack=null;heldEl.classList.add('hidden')}renderInv();return}
 if(e.target.id==='inv'&&e.button===0)toggleInv(false);
});
document.getElementById('inv').addEventListener('mousemove',e=>{const sl=e.target.closest('.slot');let s=null;
 if(sl){const a=sl.dataset.a,i=+sl.dataset.i;if(a==='res'){const r=matchGrid();s=r&&{id:r.out}}else if(a.startsWith('f')){const F=world.furn[openFurn];s=F&&F[{fin:'in',ffuel:'fuel',fout:'out'}[a]]}else s=arrOf(a)[i]}
 if(s&&!cursorStack){const d=itemDesc(s.id);ttip.innerHTML=`${IT[s.id].name}${d?`<small>${d}</small>`:''}`;ttip.classList.remove('hidden');ttip.style.left=(e.clientX+16)+'px';ttip.style.top=(e.clientY+12)+'px'}else ttip.classList.add('hidden')});
document.getElementById('inv').addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{heldEl.style.left=(e.clientX-23)+'px';heldEl.style.top=(e.clientY-23)+'px'});
