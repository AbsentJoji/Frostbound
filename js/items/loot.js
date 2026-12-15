// Items: what animals eat (taming/breeding food), what creatures drop, chest loot tables.
'use strict';
const FOOD={ram:'grain',penguin:'grain',hen:'seeds',fox:'poultry',sheep:'grain',cow:'grain',pig:'apple',monkey:'banana',mole:'seeds'},MNAME={ram:'snow ram',penguin:'penguin',hen:'hen',fox:'arctic fox',sheep:'sheep',cow:'cow',pig:'pig',monkey:'monkey',mole:'cave mole'};
const SURFP={ram:1,penguin:1,hen:1,fox:1,sheep:1,cow:1,pig:1,monkey:1};
const DROPS={slime:[['glow_gel',1,3]],spider:[['silk',1,2]],crab:[['moonstone',0,1],['glow_gel',0,2],['geode',0,1]],vulture:[['feather',1,2],['bone',0,1]],ram:[['wool',1,2],['mutton',1,2]],sheep:[['wool',1,2],['mutton',1,2]],cow:[['beef',1,3],['leather',1,2]],pig:[['pork',1,3]],monkey:[['banana',0,2],['leather',0,1]],gorilla:[['leather',2,4],['beef',1,3]],frostbitten:[['bone',1,2],['ice',0,1]],vinefang:[['string',1,3]],mole:[['leather',1,1],['pork',0,1]],beetle:[['crystal',1,2],['glacite',0,1]],leopard:[['pelt',1,1],['leather',0,1],['mutton',0,1]],wolf:[['pelt',1,1],['mutton',0,1]],bird:[['feather',1,2],['poultry',0,1]],penguin:[['penguin_hide',1,2],['feather',0,1]],hen:[['feather',1,2],['poultry',1,1]],fox:[['pelt',1,1]],owl:[['feather',2,3]],crawler:[['string',1,3]],golem:[['glacite',2,4],['iron',2,4]],bat:[['coal',0,1]],yeti:[['yeti_fur',2,3],['mutton',1,2]]};
const RAR={Common:'#cfd8e3',Uncommon:'#6ee07a',Rare:'#4fb0ff',Epic:'#c77dff',Legendary:'#ffb02e'},RORD=['Common','Uncommon','Rare','Epic','Legendary'];
const LOOT0={Common:[['coal',3,7],['torch',4,8],['stick',3,6],['mutton',1,3]],Uncommon:[['copper',2,4],['iron_ore',2,5],['iron',1,3],['cooked',2,4],['wool',2,4]],
 Rare:[['hook',1,1],['swift',1,1],['gold',2,4],['lantern',2,4],['iron',4,7],['glacite',1,2],['coat_wool',1,1],['pelt',1,2],['feather',3,5]],Epic:[['wings',1,1],['claws',1,1],['glow',1,1],['lens',1,1],['ember',2,4],['amulet',1,1],['glacite',3,5],['pick_iron',1,1],['sword_iron',1,1],['coat_fur',1,1]],
 Legendary:[['coat_yeti',1,1],['opal',1,1],['sword_glacite',1,1],['pick_glacite',1,1],['aurorite',2,4],['charm',1,1]]};
function rollTier(depth){const r=Math.random(),b=Math.min(1,depth/200),leg=.006+.02*b,ep=.03+.07*b,ra=.1+.12*b;
 if(r<leg)return'Legendary';if(r<leg+ep)return'Epic';if(r<leg+ep+ra)return'Rare';if(r<leg+ep+ra+.32)return'Uncommon';return'Common'}
const LOOT=(()=>{const L=JSON.parse(JSON.stringify(LOOT0)),add=(t,e)=>{if(L[t])L[t].push(e)};add('Uncommon',['glow_gel',2,4]);add('Rare',['geode',1,2]);add('Rare',['spelunk',1,2]);add('Epic',['geode',2,3]);add('Epic',['miner_helm',1,1]);add('Epic',['lucky_coin',1,1]);add('Legendary',['moonstone',3,6]);add('Common',['potion_small',1,2]);add('Uncommon',['potion_small',1,3]);add('Uncommon',['potion_half',1,1]);add('Rare',['potion_half',1,2]);add('Rare',['frost_heart',1,1]);add('Epic',['potion_full',1,2]);add('Epic',['frost_heart',1,2]);add('Legendary',['potion_gold',1,2]);add('Legendary',['frost_heart',2,3]);return L})();
function fillCart(tx,ty){const box=Array(27).fill(null),put=(id,n)=>{let j;do{j=Math.random()*27|0}while(box[j]);box[j]={id,n}};const L=[['coal',6,14],['iron_ore',4,9],['copper_ore',4,9],['iron',2,5],['gold',1,4],['torch',4,10],['rail',4,10],['geode',1,2],['glacite',1,2]];
 for(let i=0,n=3+(Math.random()*3|0);i<n;i++){const [a,lo,hi]=L[Math.random()*L.length|0];put(a,lo+(Math.random()*(hi-lo+1)|0))}world.boxes[ty*W+tx]=box;sfx('chest');toast('Mine cart: ore haul!','#c8d0dc')}
function fillAncient(tx,ty){const box=Array(27).fill(null),put=(id,n)=>{let j;do{j=Math.random()*27|0}while(box[j]);box[j]={id,n}};
 const pool=[['miner_helm',1],['lucky_coin',1],['geode',3],['spelunk',2],['moonstone',4],['aurorite',3],['potion_full',2],['opal',1],['glacite',3],['gold',6],['frost_heart',1]];
 for(let i=0;i<5;i++){const [id,n]=pool[Math.random()*pool.length|0];put(id,n)}put('geode',1);
 world.boxes[ty*W+tx]=box;sfx('chest');for(let i=0;i<24;i++)spark((tx+.5)*TS,(ty+.5)*TS,i%2?'#ffd040':'#8af0ff');toast('Ancient Chest opened: LEGENDARY loot!','#ffb02e');unlock('ancient')}
function fillCache(tx,ty){const depth=ty-world.surf[tx],box=Array(27).fill(null);let best=0;const rolls=4+(Math.random()*3|0);
 for(let i=0;i<rolls;i++){const tier=rollTier(depth),list=LOOT[tier],[id,a,b]=list[Math.random()*list.length|0];let j;do{j=Math.random()*27|0}while(box[j]);box[j]={id,n:a+Math.floor(Math.random()*(b-a+1))};best=Math.max(best,RORD.indexOf(tier))}
 world.boxes[ty*W+tx]=box;
 const tn=RORD[best];sfx('chest');for(let i=0;i<16;i++)spark((tx+.5)*TS,(ty+.5)*TS,RAR[tn]);
 toast(`Frozen Cache opened: ${tn.toUpperCase()} loot!`,RAR[tn])}
