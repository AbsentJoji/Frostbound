// Block Battle: shared constants (grid size, piece shapes, colors) and tiny helpers.
const W=10,H=20;
const SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
const COL={I:'#4cc9ff',O:'#ffd23f',T:'#b78cff',S:'#5cc08a',Z:'#ff5d6c',J:'#3d8bff',L:'#ff9a3c',G:'#5a6678'};
const KEYS=Object.keys(SH);
const $=id=>document.getElementById(id);
const ROT={};KEYS.forEach(k=>{const size=k==='I'||k==='O'?4:3;let c=SH[k].map(a=>a.slice()),o=[];for(let r=0;r<4;r++){o.push(c);c=c.map(([x,y])=>[size-1-y,x])}ROT[k]=o});
const mkBag=()=>{let b=[];return()=>{if(!b.length){b=KEYS.slice();for(let i=6;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}}return b.pop()}};
const NAMES=['You','Rusty','Pip','Bolt'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
