// Block Battle: computer players. Each bot tries every spot for its piece and picks the neatest one.
function heights(g){const hs=[];for(let x=0;x<W;x++){let h=0;for(let y=0;y<H;y++)if(g[y][x]){h=H-y;break}hs.push(h)}return hs}
function evalBoard(g){let holes=0,bump=0,agg=0;const hs=heights(g);
  for(let x=0;x<W;x++){let seen=false;for(let y=0;y<H;y++){if(g[y][x])seen=true;else if(seen)holes++}agg+=hs[x];if(x)bump+=Math.abs(hs[x]-hs[x-1])}
  return agg*.5+holes*3.5+bump*.6+Math.max(...hs)*.5}
function botMove(p,skill){
  if(p.busy())return;let best=null;
  for(let r=0;r<4;r++)for(let x=-2;x<W;x++){
    if(p.hit(x,0,r))continue;let y=0;while(!p.hit(x,y+1,r))y++;
    const g=p.g.map(row=>row.slice());for(const [a,b] of p.cells(x,y,r))if(b>=0)g[b][a]=p.k;
    let n=0;const g2=g.filter(row=>{if(row.every(c=>c)){n++;return false}return true});while(g2.length<H)g2.unshift(Array(W).fill(null));
    const sc=evalBoard(g2)-[0,6,12,18,28][n];if(!best||sc<best.sc)best={sc,x,r}}
  if(!best)return;
  if(Math.random()<(skill>=900?.22:skill>=520?.07:0))best.x+=Math.random()<.5?-1:1; // easier bots slip up
  p.r=best.r;p.x=best.x;if(p.hit(p.x,p.y,p.r)){p.x=3;p.r=0}p.drop()}
