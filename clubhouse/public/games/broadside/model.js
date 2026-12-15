// Battleships: board model (placing ships, checking shots) and game state.
/* ---------- model ---------- */
function makeSide(){return{ships:SHIPS.map((s,i)=>({...s,i,cells:null,d:0,hits:0,sunk:false})),owner:new Array(N*N).fill(-1),shot:new Uint8Array(N*N)}}
function cellsFor(r,c,len,h){const out=[];for(let k=0;k<len;k++){const rr=h?r:r+k,cc=h?c+k:c;if(rr>=N||cc>=N)return null;out.push(rr*N+cc)}return out}
function canPlace(side,cells,ignore=-1){return !!cells&&cells.every(i=>side.owner[i]===-1||side.owner[i]===ignore)}
function place(side,i,cells,d){const s=side.ships[i];unplace(side,i);s.cells=cells;s.d=d;cells.forEach(x=>side.owner[x]=i)}
function unplace(side,i){const s=side.ships[i];if(s.cells)s.cells.forEach(x=>side.owner[x]=-1);s.cells=null}
function randomFleet(side){for(let i=0;i<SHIPS.length;i++)unplace(side,i);for(const s of side.ships){for(let t=0;t<2000;t++){const d=rand(4),cells=cellsFor(rand(N),rand(N),s.len,d%2===0);if(canPlace(side,cells)){place(side,s.i,cells,d);break}}}}
function fire(side,i){
  if(side.shot[i])return null;
  const o=side.owner[i];
  if(o<0){side.shot[i]=1;return{res:'miss'}}
  side.shot[i]=2;const s=side.ships[o];s.hits++;
  if(s.hits>=s.len){s.sunk=true;s.sunkAt=performance.now();return{res:'sunk',ship:s}}
  return{res:'hit',ship:s};
}
const afloat=side=>side.ships.filter(s=>!s.sunk).length;
const hitsOn=side=>side.ships.reduce((a,s)=>a+s.hits,0);

/* ---------- state ---------- */
let S;
const T={dead:0,left:0,iv:null,pausedLeft:0,lastWhole:-1};
let bot=null;
let place_={sel:0,d:0,hover:-1};
