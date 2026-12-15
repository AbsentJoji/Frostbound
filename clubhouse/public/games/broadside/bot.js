// Battleships: the computer admiral (Easy, Normal, Hard).
/* ---------- bot ---------- */
function botPick(){
  const sd=S.me,open=[];
  for(let i=0;i<N*N;i++)if(!sd.shot[i])open.push(i);
  const sunkCell=i=>sd.owner[i]>=0&&sd.ships[sd.owner[i]].sunk;
  const live=[];for(let i=0;i<N*N;i++)if(sd.shot[i]===2&&!sunkCell(i))live.push(i);
  if(cfg.diff==='Easy'){
    if(live.length&&Math.random()<.55){const nb=neighbours(live[rand(live.length)]).filter(x=>!sd.shot[x]);if(nb.length)return nb[rand(nb.length)]}
    return open[rand(open.length)];
  }
  if(cfg.diff==='Normal'&&!live.length){
    const par=open.filter(i=>((i/N|0)+i%N)%2===0);
    const pool=par.length?par:open;return pool[rand(pool.length)];
  }
  const score=new Float64Array(N*N);
  for(const s of sd.ships){if(s.sunk)continue;
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const h of [true,false]){
      const cells=cellsFor(r,c,s.len,h);if(!cells)continue;
      let ok=true,hc=0;
      for(const x of cells){if(sd.shot[x]===1||(sd.shot[x]===2&&sunkCell(x))){ok=false;break}if(sd.shot[x]===2)hc++}
      if(!ok||(live.length&&!hc))continue;
      const w=hc?Math.pow(12,hc):1;
      for(const x of cells)if(!sd.shot[x])score[x]+=w;
    }}
  let best=-1,pick=[];
  for(const i of open){const v=score[i]+Math.random()*.01;if(v>best){best=v;pick=[i]}}
  return best>0.02?pick[0]:open[rand(open.length)];
}
function neighbours(i){const r=i/N|0,c=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(c>0)o.push(i-1);if(c<N-1)o.push(i+1);return o}
