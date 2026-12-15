// Player: inventory slots (add, remove, count items).
'use strict';
// ---------- inventory ----------
const invCap=()=>36+(hasAcc('big_pack')?18:hasAcc('backpack')?9:0);
function addItem(id,n,quiet){const it=IT[id];let left=n;const cap=invCap();
 for(let i=0;i<cap&&left>0;i++){const s=inv[i];if(s&&s.id===id&&s.n<it.max){const k=Math.min(left,it.max-s.n);s.n+=k;left-=k}}
 for(let i=0;i<cap&&left>0;i++){if(!inv[i]){const k=Math.min(left,it.max);inv[i]={id,n:k};left-=k}}
 if(n-left>0){got[id]=true;if(!quiet)feed(id,n-left)}
 if(left>0)toast('Inventory full!','#ff8a8a');
 invChanged();return left}
function countItem(id){let c=0;for(const s of inv)if(s&&s.id===id)c+=s.n;return c}
function removeItem(id,n){for(let i=inv.length-1;i>=0&&n>0;i--){const s=inv[i];if(s&&s.id===id){const k=Math.min(n,s.n);s.n-=k;n-=k;if(s.n<=0)inv[i]=null}}invChanged()}
function armorDef(){let d=0;for(const a of armor)if(a)d+=IT[a.id].def;return d}
function bestCoat(){let c=1;for(const s of inv)if(s&&IT[s.id].coat)c=Math.min(c,IT[s.id].coat);return c}
function held(){const s=inv[sel];return s?IT[s.id]:null}
function invChanged(){if(invOpen)renderInv();checkGoals()}
