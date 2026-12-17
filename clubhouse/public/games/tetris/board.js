// Block Battle: one player's grid (class P): moving pieces, locking, clearing lines, garbage, and drawing (with the fall animation).
class P{
  constructor(cv,bot){this.cv=cv;this.cx=cv.getContext('2d');this.bag=mkBag();this.bot=bot;this.fx=[];this.reset()}
  reset(){this.g=Array.from({length:H},()=>Array(W).fill(null));this.lines=0;this.garb=0;this.dead=false;this.clearing=null;this.fx=[];this.next=this.bag();this.held=null;this.spawn();this.acc=0;this.botT=0}
  spawn(k){this.k=k||this.next;if(!k)this.next=this.bag();this.r=0;this.x=3;this.y=0;this.vy=0;this.canHold=true;if(this.hit(this.x,this.y,this.r))this.dead=true}
  cells(x,y,r,k=this.k){return ROT[k][r].map(([a,b])=>[x+a,y+b])}
  hit(x,y,r,k=this.k){return this.cells(x,y,r,k).some(([a,b])=>a<0||a>=W||b>=H||(b>=0&&this.g[b][a]))}
  busy(){return this.dead||this.clearing}
  move(dx){if(this.busy())return false;if(!this.hit(this.x+dx,this.y,this.r)){this.x+=dx;return true}return false}
  rot(){if(this.busy())return false;const nr=(this.r+1)%4;for(const dx of [0,-1,1,-2,2]){if(!this.hit(this.x+dx,this.y,nr)){this.x+=dx;this.r=nr;return true}}return false}
  down(){if(this.busy())return false;if(!this.hit(this.x,this.y+1,this.r)){this.y++;return true}this.lock();return false}
  drop(){if(this.busy())return;let n=0;while(!this.hit(this.x,this.y+1,this.r)){this.y++;n++}this.vy=-n;this.lock()}
  hold(){if(this.busy()||!this.canHold)return;const h=this.held;this.held=this.k;if(h)this.spawn(h);else this.spawn();this.canHold=false}
  lock(){
    const cs=this.cells(this.x,this.y,this.r);
    for(const [a,b] of cs){if(b>=0)this.g[b][a]=this.k;else this.dead=true}
    this.landFlash=1;this.lastCells=cs;
    if(this.onSound)this.onSound('land');
    const rows=[];for(let y=0;y<H;y++)if(this.g[y].every(c=>c))rows.push(y);
    this.k=null;
    if(rows.length){this.clearing={rows,t:0};this.burst(rows);if(this.onSound)this.onSound('clear',rows.length)}
    else this.afterLock(0)
  }
  burst(rows){for(const y of rows)for(let x=0;x<W;x++){const c=COL[this.g[y][x]]||'#fff';for(let i=0;i<2;i++)this.fx.push({x:x+.5,y:y+.5,vx:(Math.random()-.5)*8,vy:-Math.random()*6-1,l:1,c})}}
  finishClear(){const rows=this.clearing.rows,n=rows.length;this.clearing=null;
    this.g=this.g.filter((_,y)=>!rows.includes(y));while(this.g.length<H)this.g.unshift(Array(W).fill(null));
    this.lines+=n;this.afterLock(n)}
  afterLock(n){ // 2 lines = 1 garbage, 3 = 2, 4 = 4; clears cancel incoming garbage first
    let out=n>=4?4:n===3?2:n===2?1:0;
    const c=Math.min(out,this.garb);this.garb-=c;out-=c;
    if(out&&this.onSend)this.onSend(out);
    if(!n&&this.garb){this.addGarbage(this.garb);this.garb=0}
    if(!this.dead)this.spawn()}
  addGarbage(n){if(this.onSound)this.onSound('garb');for(let i=0;i<n;i++){if(this.g[0].some(c=>c))this.dead=true;this.g.shift();const hole=Math.random()*W|0;this.g.push(Array.from({length:W},(_,x)=>x===hole?null:'G'))}}
  ghostY(){let y=this.y;while(!this.hit(this.x,y+1,this.r))y++;return y}
  boardStr(){let a=this.g.map(r=>r.map(c=>c||'.'));if(this.k&&!this.busy())for(const [x,y] of this.cells(this.x,this.y,this.r))if(y>=0&&y<H)a[y][x]=this.k;return a.map(r=>r.join('')).join('')}
  update(dt){
    if(this.clearing){this.clearing.t+=dt;if(this.clearing.t>=340)this.finishClear()}
    this.vy*=Math.pow(.0005,dt/1000);if(Math.abs(this.vy)<.01)this.vy=0; // smooth drop animation
    if(this.landFlash>0)this.landFlash=Math.max(0,this.landFlash-dt/250);
    for(const f of this.fx){f.l-=dt/700;f.x+=f.vx*dt/1000;f.y+=f.vy*dt/1000;f.vy+=22*dt/1000}
    this.fx=this.fx.filter(f=>f.l>0)}
  draw(){
    const c=this.cx,s=this.cv.width/W;c.clearRect(0,0,this.cv.width,this.cv.height);
    c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;
    for(let x=1;x<W;x++){c.beginPath();c.moveTo(x*s,0);c.lineTo(x*s,H*s);c.stroke()}
    for(let y=1;y<H;y++){c.beginPath();c.moveTo(0,y*s);c.lineTo(W*s,y*s);c.stroke()}
    const cell=(x,y,k,a=1)=>{c.globalAlpha=a;c.fillStyle=COL[k];c.fillRect(x*s+1,y*s+1,s-2,s-2);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x*s+1,y*s+1,s-2,3);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x*s+1,y*s+s-4,s-2,3);c.globalAlpha=1};
    const cl=this.clearing;
    for(let y=0;y<H;y++){const clr=cl&&cl.rows.includes(y);for(let x=0;x<W;x++)if(this.g[y][x]){
      if(clr){const w=(s-2)*(1-cl.t/340);c.fillStyle=(Math.floor(cl.t/60)%2)?'#fff':COL[this.g[y][x]];c.fillRect(x*s+1+(s-2-w)/2,y*s+1+(s-2-w)/2,w,w)}
      else cell(x,y,this.g[y][x])}}
    if(this.landFlash>0&&this.lastCells&&!cl){c.fillStyle='rgba(255,255,255,'+this.landFlash*.5+')';for(const [a,b] of this.lastCells)if(b>=0&&this.g[b]&&this.g[b][a])c.fillRect(a*s+1,b*s+1,s-2,s-2)}
    if(!this.dead&&this.k&&!cl){const gy=this.ghostY();for(const [a,b] of this.cells(this.x,gy,this.r))cell(a,b,this.k,.2);
      for(const [a,b] of this.cells(this.x,this.y,this.r))if(b>=-1)cell(a,b+this.vy,this.k)}
    for(const f of this.fx){c.globalAlpha=Math.max(0,f.l);c.fillStyle=f.c;c.fillRect(f.x*s-3,f.y*s-3,6,6)}c.globalAlpha=1;
    if(this.garb){c.fillStyle='#ff5d6c';const h=Math.min(this.garb,H)*s;c.fillRect(0,H*s-h,5,h)}
  }
}
// draw a rival's grid from the 200-letter board string the server relays
function drawBoardStr(cv,str){const c=cv.getContext('2d'),s=cv.width/W;c.clearRect(0,0,cv.width,cv.height);
  for(let i=0;i<str.length;i++){const ch=str[i];if(ch==='.')continue;const x=i%W,y=i/W|0;c.fillStyle=COL[ch]||'#fff';c.fillRect(x*s+1,y*s+1,s-2,s-2);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x*s+1,y*s+1,s-2,3)}}
function mini(cv,k){const c=cv.getContext('2d');c.clearRect(0,0,64,64);if(!k)return;const s=14,pts=ROT[k][0];const mx=Math.min(...pts.map(p=>p[0])),my=Math.min(...pts.map(p=>p[1])),Mx=Math.max(...pts.map(p=>p[0])),My=Math.max(...pts.map(p=>p[1]));
  const ox=(64-(Mx-mx+1)*s)/2,oy=(64-(My-my+1)*s)/2;c.fillStyle=COL[k];for(const [a,b] of pts)c.fillRect(ox+(a-mx)*s,oy+(b-my)*s,s-1,s-1)}
