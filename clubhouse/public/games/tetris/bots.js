// Block Battle: the computer players (they pick where each piece lands).
function heights(g){const hs=[];for(let x=0;x<W;x++){let h=0;for(let y=0;y<H;y++)if(g[y][x]){h=H-y;break}hs.push(h)}return hs}
function evalBoard(g){let holes=0,bump=0,agg=0;const hs=heights(g);
  for(let x=0;x<W;x++){let seen=false;for(let y=0;y<H;y++){if(g[y][x])seen=true;else if(seen)holes++}agg+=hs[x];if(x)bump+=Math.abs(hs[x]-hs[x-1])}
  return agg*.5+holes*3.5+bump*.6+Math.max(...hs)*.5}
// How each skill plays: wait to "think", then rotate/slide one step at a time like a person pressing keys, then drop.
const BOT={900:{think:1100,key:260,settle:500,mist:.3,pick:5,hard:false},   // Easy
           520:{think:500,key:130,settle:200,mist:.09,pick:3,hard:true},     // Normal
           300:{think:300,key:80,settle:90,mist:.02,pick:2,hard:true}};      // Hard
function botPlan(p,cfg){ // look at every spot for this piece, then usually pick the neatest (sometimes a worse one, like a person)
  const all=[];
  for(let r=0;r<4;r++)for(let x=-2;x<W;x++){
    if(p.hit(x,0,r))continue;let y=0;while(!p.hit(x,y+1,r))y++;
    const g=p.g.map(row=>row.slice());for(const [a,b] of p.cells(x,y,r))if(b>=0)g[b][a]=p.k;
    let n=0;const g2=g.filter(row=>{if(row.every(c=>c)){n++;return false}return true});while(g2.length<H)g2.unshift(Array(W).fill(null));
    all.push({sc:evalBoard(g2)-[0,5,11,17,26][n],x,r})}
  if(!all.length)return null;all.sort((a,b)=>a.sc-b.sc);
  const k=Math.random()<cfg.mist?1+(Math.random()*(cfg.pick-1)|0):0;
  return all[Math.min(k,all.length-1)]}
function botStep(p,dt,skill){
  if(p.busy())return;
  const cfg=BOT[skill]||BOT[520];
  p.acc+=dt;const gi=Math.max(110,800-p.lines*25);if(p.acc>=gi){p.acc=0;p.down();if(p.busy())return} // same gravity as you
  if(!p.plan||p.plan.pid!==p.pid){ // a new piece: think first
    p.botT+=dt;if(p.botT<cfg.think*(.8+Math.random()*.4))return;
    p.botT=0;const pl=botPlan(p,cfg);if(!pl)return;pl.pid=p.pid;pl.w=0;p.plan=pl;p.keyT=0;return}
  p.keyT+=dt;if(p.keyT<cfg.key)return;p.keyT=0;const pl=p.plan;
  if(p.r!==pl.r){if(!p.rot())pl.r=p.r;return}
  if(p.x!==pl.x){if(!p.move(p.x<pl.x?1:-1))pl.x=p.x;return}
  pl.w+=cfg.key;if(pl.w<cfg.settle)return;
  if(cfg.hard)p.drop();else{p.down();p.down()}}
