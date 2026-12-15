// UI: the goal hint at the top of the screen.
'use strict';
// ---------- goals ----------
const GOALS=[
 ['Hold left click on a pine tree to chop logs',()=>got.log],
 ['Press E. Craft Planks, then a Crafting Table',()=>got.table],
 ['Place the table (right-click) and craft a Wooden Pickaxe',()=>got.pick_wood],
 ['Mine Stone and craft a Stone Pickaxe',()=>got.pick_stone],
 ['Find Coal underground and craft Torches',()=>got.torch],
 ['Build a Furnace (8 Stone) and smelt Iron Ore',()=>got.iron],
 ['Craft an Iron Pickaxe',()=>got.pick_iron],
 ['Dig down to the deep blue layer and find glowing Diamond',()=>got.glacite],
 ['Craft a Diamond Pickaxe',()=>got.pick_glacite],
 ['Dig into the purple Voidrock layer and mine Emerald',()=>got.aurorite],
 ['Craft an Emerald Pickaxe',()=>got.pick_aurorite],
 ['Find a Frost Opal, the rarest gem on the planet',()=>got.opal],
];
function checkGoals(){let changed=false;while(goalIdx<GOALS.length&&GOALS[goalIdx][1]()){goalIdx++;changed=true}
 if(changed&&gameOn){toast(goalIdx<GOALS.length?'Goal complete!':'You beat every goal. Legend of the ice!','#ffd66b');sfx('craft')}
 const el=document.getElementById('goal');
 el.innerHTML=goalIdx<GOALS.length?`<div class="h">GOAL ${goalIdx+1} / ${GOALS.length}</div>${GOALS[goalIdx][0]}`:`<div class="h">ALL GOALS DONE</div>Keep exploring for Frozen Caches and rare loot.`}
