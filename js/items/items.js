// Items: every item (IT): names, tools, weapons, armor, food, accessories.
'use strict';
// ---------- items ----------
const IT={};
function item(id,o){IT[id]=Object.assign({id,name:id,max:64},o)}
item('log',{name:'Pine Log',block:T.WLOG});item('planks',{name:'Planks',block:T.PLANK});item('stick',{name:'Stick'});
item('table',{name:'Crafting Table',block:T.TABLE});item('furnace',{name:'Furnace',block:T.FURN});
item('torch',{name:'Torch',block:T.TORCH});item('campfire',{name:'Campfire',block:T.FIRE});item('door',{name:'Door',block:T.DOORC});
item('snow',{name:'Snow',block:T.SNOW});item('crystal',{name:'Glow Crystal',block:T.CRYST});item('rope',{name:'Rope'});item('rail',{name:'Rail',block:T.RAIL});item('crate',{name:'Crate',block:T.CRATE});item('moonstone',{name:'Moonstone'});item('moss',{name:'Glowmoss',block:T.MOSS});item('glowcap',{name:'Glowcap',block:T.GLOWCAP,food:2});item('silk',{name:'Spider Silk'});item('glow_gel',{name:'Glow Gel'});item('geode',{name:'Geode',max:16});item('spelunk',{name:'Spelunker Potion',max:16});item('miner_helm',{name:"Miner's Helmet",max:1,acc:1});item('lucky_coin',{name:'Lucky Coin',max:1,acc:1});
item('leather',{name:'Leather'});item('penguin_hide',{name:'Penguin Hide'});item('bone',{name:'Bone'});item('bone_meal',{name:'Bone Meal'});
item('beef',{name:'Raw Beef',food:3});item('steak',{name:'Steak',food:8});item('pork',{name:'Raw Pork',food:3});item('cooked_pork',{name:'Cooked Pork',food:8});
item('banana',{name:'Banana',food:4});item('apple',{name:'Apple',food:4});item('dirt',{name:'Permafrost',block:T.DIRT});item('stone',{name:'Stone',block:T.STONE});
item('deepstone',{name:'Deepstone',block:T.DEEP});item('ice',{name:'Ice',block:T.ICE});item('brick',{name:'Snow Brick',block:T.BRICK});
item('coal',{name:'Coal'});item('iron_ore',{name:'Iron Ore'});item('iron',{name:'Iron Ingot'});
item('glacite',{name:'Diamond'});item('opal',{name:'Frost Opal'});item('aurorite',{name:'Emerald'});item('voidrock',{name:'Voidrock',block:T.VOID});
item('chest',{name:'Storage Chest',block:T.BOX});item('window',{name:'Window',block:T.GLASS});item('feather',{name:'Ice Feather'});
item('copper_ore',{name:'Copper Ore'});item('copper',{name:'Copper Ingot'});item('gold_ore',{name:'Sungold Ore'});item('gold',{name:'Sungold Ingot'});
item('ember',{name:'Emberstone'});item('ember_block',{name:'Ember Block',block:T.EMBERB});item('lantern',{name:'Lantern',block:T.LANTERN});
item('amulet',{name:'Sun Amulet',max:1,acc:1});
item('wings',{name:'Gale Charm',max:1,acc:1});item('claws',{name:'Frost Claws',max:1,acc:1});item('swift',{name:'Swiftrunner Anklet',max:1,acc:1});item('glow',{name:'Glow Charm',max:1,acc:1});item('lens',{name:"Miner's Lens",max:1,acc:1});item('hook',{name:'Grappling Hook',max:1});
const ACCD={miner_helm:'Gear: a lamp lights the way and you mine 20% faster',lucky_coin:'Gear: 25% chance of an extra ore when mining',spelunk:'Right-click: glowing outlines on ores and treasure near you for 90 seconds',geode:'Right-click: crack it open for a random gem',charm:'Gear: no fall damage',amulet:'Gear: lose warmth 2x slower',wings:'Gear: jump again in mid-air',claws:'Gear: cling to and climb walls (push into a wall and hold jump)',swift:'Gear: run 35% faster',glow:'Gear: you glow and light up caves',lens:'Gear: mine 40% faster',potion_small:'Heals 2 to 4 hearts',potion_half:'Heals half your health',potion_full:'Heals all your health',potion_gold:'Gives 4 golden bonus hearts',frost_heart:'Use it to gain +1 max heart (up to 20)',backpack:'Gear: +9 inventory slots, worn on your back',titan_core:'Gear: take 20% less damage',wraith_veil:'Gear: hold jump while falling to glide',horn:'Blow it on the surface to call the Alpha Wolf',titan_idol:'Use it deep underground to wake the Glacier Titan',aurora_lantern:'Hatch it outside at night to summon the Frost Wyrm (end-game boss)',spear_sun:'Fire weapon: triple damage to the Frost Wyrm and melts its ice',fire_arrow:'Fire arrows: triple damage to the Frost Wyrm. Your bow uses them first',worm_bait:'Drop it underground to lure the Frost Worm',alpha_fang:'Dropped by the Alpha Wolf. Craft a Fang Blade',worm_scale:'Dropped by the Frost Worm. Craft a Wormscale Drill',big_pack:'Gear: +18 inventory slots, worn on your back'};
item('seeds',{name:'Frostwheat Seeds'});item('grain',{name:'Frostwheat'});item('bread',{name:'Bread',food:6});
item('egg',{name:'Egg',food:2});item('cooked_egg',{name:'Fried Egg',food:5});item('poultry',{name:'Raw Hen',food:2});item('cooked_poultry',{name:'Roast Hen',food:6});
item('string',{name:'String'});item('bow',{name:'Bow',max:1,tool:'bow',dmg:1});item('arrow',{name:'Arrow'});
item('hoe',{name:'Hoe',max:1});item('can',{name:'Watering Can',max:1});item('shears',{name:'Shears',max:1});item('bed',{name:'Bed',block:T.BEDT});
const ARM=[['fur','Fur',['pelt'],[1,2,1]],['leather','Leather',['leather'],[1,3,1]],['penguin','Penguin',['penguin_hide'],[1,3,1]],['iron','Iron',['iron'],[2,5,2]],['glacite','Diamond',['glacite'],[3,7,3]],['aurorite','Emerald',['aurorite'],[4,9,4]]],ASLOT=['helm','chest','boots'],ANAME=['Helmet','Chestplate','Boots'],ACOST=[5,8,4];
ARM.forEach(([k,n,,def])=>ASLOT.forEach((sl,i)=>item(sl+'_'+k,{name:(k==='fur'?['Fur Hood','Fur Vest','Fur Boots'][i]:n+' '+ANAME[i]),max:1,armor:i,def:def[i],mat:k})));item('yeti_fur',{name:'Yeti Fur'});item('coat_yeti',{name:'Yeti Coat',max:1,coat:.1});item('charm',{name:'Feather Charm',max:1,acc:1});
item('wool',{name:'Wool'});item('pelt',{name:'Fur Pelt'});
item('mutton',{name:'Raw Mutton',food:2});item('cooked',{name:'Cooked Mutton',food:7});
item('coat_wool',{name:'Wool Coat',max:1,coat:.5});
item('sand',{name:'Sand',block:T.SAND});item('sandstone',{name:'Sandstone',block:T.SSTONE});item('cactus',{name:'Cactus',block:T.CACTUS});
item('rod',{name:'Fishing Pole',max:1,tool:'rod'});item('cod',{name:'Snowfin Cod',food:2});item('salmon',{name:'Glacier Salmon',food:3});item('cooked_cod',{name:'Cooked Cod',food:6});item('cooked_salmon',{name:'Cooked Salmon',food:8});
item('puffer',{name:'Frost Puffer',food:1});item('eel',{name:'Crystal Eel',food:5});item('koi',{name:'Aurora Koi',food:9});item('carp',{name:'Sungold Carp',food:14});item('old_boot',{name:'Soggy Boot'});
item('backpack',{name:'Backpack',max:1,acc:1});
item('potion_small',{name:'Small Health Potion',max:16});item('potion_half',{name:'Health Potion',max:16});item('potion_full',{name:'Greater Health Potion',max:16});item('potion_gold',{name:'Golden Heart Potion',max:16});item('frost_heart',{name:'Frost Heart',max:16});item('big_pack',{name:"Explorer's Pack",max:1,acc:1});item('coat_fur',{name:'Fur Parka',max:1,coat:.22});
const TIERS=['','Wooden','Stone','Iron','Diamond','Emerald','Moonstone'], TK=['','wood','stone','iron','glacite','aurorite','moonstone'];
[[1,2,2],[2,3.4,3],[3,5.2,4],[4,8,5],[5,11,6],[6,15,7]].forEach(([t,sp,d])=>item('pick_'+TK[t],{name:TIERS[t]+' Pickaxe',max:1,tool:'pick',tier:t,speed:sp,dmg:d}));
[[1,2,3],[2,3.4,4],[3,5.2,5],[4,8,7],[5,11,9],[6,15,11]].forEach(([t,sp,d])=>item('axe_'+TK[t],{name:TIERS[t]+' Hatchet',max:1,tool:'axe',tier:t,speed:sp*1.7,dmg:d}));
[[1,4],[2,5],[3,7],[4,10],[5,14],[6,18]].forEach(([t,d])=>item('sword_'+TK[t],{name:TIERS[t]+' Sword',max:1,tool:'sword',tier:t,speed:1,dmg:d}));
item('alpha_fang',{name:'Alpha Fang'});item('titan_core',{name:'Titan Core',max:1,acc:1});item('wraith_veil',{name:'Wyrm Wing Cape',max:1,acc:1});item('worm_scale',{name:'Worm Scale'});
item('horn',{name:'Howling Horn',max:8});item('titan_idol',{name:'Glacier Idol',max:8});item('aurora_lantern',{name:'Frozen Dragon Egg',max:8});item('worm_bait',{name:'Worm Bait',max:8});
item('sword_fang',{name:'Alpha Fang Blade',max:1,tool:'sword',tier:4,speed:1,dmg:12});item('pick_worm',{name:'Wormscale Drill',max:1,tool:'pick',tier:5,speed:16,dmg:7});item('spear_sun',{name:'Sunfire Spear',max:1,tool:'sword',tier:5,speed:1,dmg:16});item('fire_arrow',{name:'Fire Arrow'});

const RECIPES=[
 ['planks',4,[['log',1]],'hand'],['stick',4,[['planks',2]],'hand'],['table',1,[['planks',4]],'hand'],
 ['torch',4,[['coal',1],['stick',1]],'hand'],['brick',2,[['snow',2]],'hand'],
 ['pick_wood',1,[['planks',3],['stick',2]],'table'],['axe_wood',1,[['planks',2],['stick',2]],'table'],['sword_wood',1,[['planks',2],['stick',1]],'table'],
 ['pick_stone',1,[['stone',3],['stick',2]],'table'],['axe_stone',1,[['stone',2],['stick',2]],'table'],['sword_stone',1,[['stone',2],['stick',1]],'table'],
 ['furnace',1,[['stone',8]],'table'],['campfire',1,[['log',2],['stick',3],['coal',1]],'table'],['door',1,[['planks',6]],'table'],
 ['coat_wool',1,[['wool',5]],'table'],['coat_fur',1,[['pelt',3],['wool',3]],'table'],
 ['pick_iron',1,[['iron',3],['stick',2]],'table'],['axe_iron',1,[['iron',2],['stick',2]],'table'],['sword_iron',1,[['iron',2],['stick',1]],'table'],
 ['pick_glacite',1,[['glacite',3],['iron',2],['stick',2]],'table'],['axe_glacite',1,[['glacite',2],['iron',1],['stick',2]],'table'],['sword_glacite',1,[['glacite',2],['iron',1],['stick',1]],'table'],
 ['pick_aurorite',1,[['aurorite',3],['glacite',2],['stick',2]],'table'],['axe_aurorite',1,[['aurorite',2],['glacite',1],['stick',2]],'table'],['sword_aurorite',1,[['aurorite',2],['glacite',1],['stick',1]],'table'],
 ['chest',1,[['planks',8]],'table'],['window',2,[['planks',2],['ice',2]],'table'],['charm',1,[['feather',4],['iron',1]],'table'],
 ['lantern',2,[['copper',1],['torch',1]],'table'],['ember_block',1,[['ember',4]],'table'],['amulet',1,[['gold',4],['glacite',1]],'table'],['coat_yeti',1,[['yeti_fur',4],['pelt',2]],'table'],
 ['string',3,[['wool',2]],'hand'],['bow',1,[['stick',3],['string',3]],'table'],['arrow',6,[['stick',1],['feather',1],['stone',1]],'table'],
 ['horn',1,[['bone',6],['pelt',2],['iron',1]],'table'],['titan_idol',1,[['ice',12],['glacite',2],['stone',10]],'table'],['aurora_lantern',1,[['aurorite',3],['glacite',4],['frost_heart',2]],'table'],['fire_arrow',4,[['arrow',4],['ember',1]],'table'],['spear_sun',1,[['alpha_fang',1],['titan_core',1],['worm_scale',6],['gold',4],['ember',4]],'table'],['worm_bait',1,[['beef',3],['bone',4],['ember',1]],'table'],['sword_fang',1,[['alpha_fang',1],['iron',2],['stick',1]],'table'],['pick_worm',1,[['worm_scale',10],['aurorite',2],['stick',2]],'table'],
 ['hoe',1,[['planks',2],['stick',2]],'table'],['can',1,[['copper',3]],'table'],['shears',1,[['copper',2]],'table'],['bed',1,[['wool',3],['planks',3]],'table'],
 ...ARM.flatMap(([k,,[m]])=>ASLOT.map((sl,i)=>[sl+'_'+k,1,[[m,k==='fur'?[3,5,2][i]:ACOST[i]]],'table'])),
 ['bread',1,[['grain',3]],'table'],['bone_meal',3,[['bone',1]],'hand'],['rope',3,[['string',3]],'hand'],['rope',3,[['silk',2]],'hand'],['spelunk',1,[['glow_gel',2],['glowcap',2]],'table'],['miner_helm',1,[['iron',3],['glow_gel',3],['glowcap',2]],'table'],['pick_moonstone',1,[['moonstone',4],['aurorite',1],['stick',2]],'table'],['axe_moonstone',1,[['moonstone',3],['aurorite',1],['stick',2]],'table'],['sword_moonstone',1,[['moonstone',3],['aurorite',1],['stick',1]],'table'],['lantern',2,[['glowcap',2],['iron',1]],'table'],['rope',2,[['wool',2]],'hand'],['glow',1,[['crystal',4],['gold',2]],'table'],['rod',1,[['stick',3],['string',2]],'table'],['backpack',1,[['leather',6],['string',2]],'table'],['big_pack',1,[['backpack',1],['pelt',4],['iron',2]],'table'],['leather',1,[['old_boot',1]],'hand'],['sandstone',1,[['sand',4]],'hand'],
].map(([out,n,ins,st])=>({out,n,ins,st}));
const SMELT={iron_ore:'iron',copper_ore:'copper',gold_ore:'gold',mutton:'cooked',beef:'steak',pork:'cooked_pork',poultry:'cooked_poultry',egg:'cooked_egg',snow:'ice',stone:'brick',cod:'cooked_cod',salmon:'cooked_salmon',sand:'window'},FUEL={coal:8,log:3,planks:1.5,stick:.5,ember:20,ember_block:80};
const STN={hand:'Hand crafting',table:'Crafting Table',furnace:'Furnace',fire:'Campfire or Furnace'};
