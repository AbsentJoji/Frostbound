// Battleships: explosions, splashes, burning wrecks, smoke and bubbles.
/* ---------- effects ---------- */
function boardPt(id,i){const r=$(id).getBoundingClientRect(),cs=r.width/N;return{x:r.left+(i%N+.5)*cs,y:r.top+((i/N|0)+.5)*cs,cs}}
function shellFly(from,to){
  if(RM)return sleep(150);
  return new Promise(res=>{
    const dx=to.x-from.x,dy=to.y-from.y,dist=Math.hypot(dx,dy),lift=Math.min(220,dist*.42),dur=Math.max(420,Math.min(760,dist*.9));
    const sh=document.createElement('div');sh.className='shell';
    const sd=document.createElement('div');sd.className='shadow';
    const fl=document.createElement('div');fl.className='flash';
    document.body.append(sd,sh,fl);
    fl.animate([{transform:`translate(${from.x}px,${from.y}px) scale(.2)`,opacity:1},{transform:`translate(${from.x}px,${from.y}px) scale(1.6)`,opacity:0}],{duration:280,easing:'ease-out'}).onfinish=()=>fl.remove();
    puff(document.body,from.x,from.y,true);
    const F=[],G=[];
    for(let k=0;k<=16;k++){const t=k/16,x=from.x+dx*t,y=from.y+dy*t-lift*4*t*(1-t),ang=Math.atan2(dy-lift*4*(1-2*t),dx)*180/Math.PI,sc=1+.7*4*t*(1-t);
      F.push({transform:`translate(${x}px,${y}px) rotate(${ang}deg) scale(${sc})`,offset:t});
      G.push({transform:`translate(${from.x+dx*t}px,${from.y+dy*t}px) scale(${1-.5*4*t*(1-t)})`,opacity:.25+.5*Math.abs(1-2*t),offset:t})}
    sd.animate(G,{duration:dur});
    sh.animate(F,{duration:dur}).onfinish=()=>{sh.remove();sd.remove();res()};
  });
}
function puff(parent,x,y,fixed){
  for(let k=0;k<4;k++){const p=document.createElement('div');Object.assign(p.style,{position:fixed?'fixed':'absolute',left:0,top:0,width:'26px',height:'26px',margin:'-13px',borderRadius:'50%',background:'radial-gradient(circle,rgba(200,205,210,.7),rgba(120,125,130,0) 70%)',pointerEvents:'none',zIndex:28});parent.appendChild(p);
    const vx=(Math.random()-.5)*50,vy=-20-Math.random()*30;
    p.animate([{transform:`translate(${x}px,${y}px) scale(.4)`,opacity:.9},{transform:`translate(${x+vx}px,${y+vy}px) scale(${1.8+Math.random()})`,opacity:0}],{duration:800+Math.random()*400,easing:'ease-out'}).onfinish=()=>p.remove()}
}
function fxEl(fx,css,frames,opt){const d=document.createElement('div');Object.assign(d.style,css);fx.appendChild(d);const a=d.animate(frames,opt);a.onfinish=()=>d.remove();return a}
function splash(fx,cx,cy,cs,big){
  for(let k=0;k<(big?3:2);k++)fxEl(fx,{width:cs*.5+'px',height:cs*.5+'px',margin:-cs*.25+'px',border:'2px solid rgba(235,248,255,.9)'},
    [{transform:`translate(${cx}px,${cy}px) scale(.3)`,opacity:1},{transform:`translate(${cx}px,${cy}px) scale(${big?3.4:2.6})`,opacity:0}],{duration:900+k*200,delay:k*160,easing:'ease-out',fill:'backwards'});
  const h=cs*(big?1.6:1.25);
  fxEl(fx,{width:cs*.55+'px',height:h+'px',marginLeft:-cs*.275+'px',marginTop:-h+'px',borderRadius:'45% 45% 30% 30%/70% 70% 30% 30%',background:'linear-gradient(rgba(255,255,255,.95),rgba(190,230,255,.85) 55%,rgba(120,200,250,0))',transformOrigin:'50% 100%'},
    [{transform:`translate(${cx}px,${cy+cs*.15}px) scale(.4,0)`,opacity:1},{transform:`translate(${cx}px,${cy+cs*.15}px) scale(1,1)`,opacity:1,offset:.35},{transform:`translate(${cx}px,${cy+cs*.15}px) scale(1.5,.3)`,opacity:0}],{duration:800,easing:'ease-out'});
  for(let k=0;k<(big?20:14);k++){const a=Math.random()*Math.PI*2,r=cs*(.5+Math.random()*.9),ex=Math.cos(a)*r,ey=Math.sin(a)*r*.6,up=cs*(.5+Math.random()*.9),s=3+Math.random()*4;
    fxEl(fx,{width:s+'px',height:s+'px',margin:-s/2+'px',background:Math.random()<.5?'#fff':'#bfe6ff'},
      [{transform:`translate(${cx}px,${cy}px)`,opacity:1},{transform:`translate(${cx+ex*.6}px,${cy-up}px)`,opacity:1,offset:.45},{transform:`translate(${cx+ex}px,${cy+ey}px)`,opacity:0}],{duration:650+Math.random()*350,easing:'cubic-bezier(.3,.6,.6,1)'})}
}
function explode(fx,cx,cy,cs,big){
  const m=big?1.9:1.45;
  fxEl(fx,{width:cs+'px',height:cs+'px',margin:-cs/2+'px',border:`${Math.max(3,cs*.08)}px solid rgba(255,220,160,.9)`,boxShadow:'0 0 20px rgba(255,160,60,.7)'},
    [{transform:`translate(${cx}px,${cy}px) scale(.2)`,opacity:1},{transform:`translate(${cx}px,${cy}px) scale(${big?5:3.6})`,opacity:0}],{duration:big?750:600,easing:'cubic-bezier(.1,.7,.3,1)'});
  for(let k=0;k<(big?8:5);k++){const a=Math.random()*Math.PI*2,r=cs*(1+Math.random()*1.6)*m,s=cs*(.08+Math.random()*.1);
    fxEl(fx,{width:s+'px',height:s+'px',margin:-s/2+'px',borderRadius:'2px',background:'#2a2f33'},
      [{transform:`translate(${cx}px,${cy}px) rotate(0)`,opacity:1},{transform:`translate(${cx+Math.cos(a)*r*.6}px,${cy+Math.sin(a)*r*.6-cs}px) rotate(${360+rand(360)}deg)`,opacity:1,offset:.5},{transform:`translate(${cx+Math.cos(a)*r}px,${cy+Math.sin(a)*r+cs*.4}px) rotate(${720}deg)`,opacity:0}],{duration:900+Math.random()*300,easing:'ease-out'})}
  fxEl(fx,{width:cs*1.3*m+'px',height:cs*1.3*m+'px',margin:-cs*.65*m+'px',background:'radial-gradient(circle,#fff 0 25%,rgba(255,240,200,.8) 45%,transparent 70%)'},
    [{transform:`translate(${cx}px,${cy}px) scale(.2)`,opacity:1},{transform:`translate(${cx}px,${cy}px) scale(1.5)`,opacity:0}],{duration:220,easing:'ease-out'});
  fxEl(fx,{width:cs*1.5*m+'px',height:cs*1.5*m+'px',margin:-cs*.75*m+'px',background:'radial-gradient(circle,#fff6c4 0 12%,#ffc23a 28%,#ff6a1f 48%,#c41f10 64%,transparent 70%)'},
    [{transform:`translate(${cx}px,${cy}px) scale(.15)`,opacity:1},{transform:`translate(${cx}px,${cy}px) scale(1.15)`,opacity:1,offset:.35},{transform:`translate(${cx}px,${cy-cs*.2}px) scale(1.4)`,opacity:0}],{duration:700,easing:'ease-out'});
  for(let k=0;k<(big?18:12);k++){const a=Math.random()*Math.PI*2,r=cs*(.6+Math.random()*1.1)*m,s=3+Math.random()*4;
    fxEl(fx,{width:s+'px',height:s+'px',margin:-s/2+'px',background:Math.random()<.5?'#ffd36b':'#ff7a2a',boxShadow:'0 0 6px #ffae40'},
      [{transform:`translate(${cx}px,${cy}px)`,opacity:1},{transform:`translate(${cx+Math.cos(a)*r}px,${cy+Math.sin(a)*r+cs*.3}px)`,opacity:0}],{duration:500+Math.random()*400,easing:'cubic-bezier(.1,.8,.4,1)'})}
  for(let k=0;k<(big?6:4);k++){const s=cs*(.5+Math.random()*.4),vx=(Math.random()-.5)*cs*.8;
    fxEl(fx,{width:s+'px',height:s+'px',margin:-s/2+'px',background:'radial-gradient(circle,rgba(70,70,75,.85),rgba(40,40,45,0) 70%)'},
      [{transform:`translate(${cx}px,${cy}px) scale(.4)`,opacity:0},{transform:`translate(${cx+vx*.3}px,${cy-cs*.2}px) scale(1)`,opacity:.9,offset:.2},{transform:`translate(${cx+vx}px,${cy-cs*1.2}px) scale(2.2)`,opacity:0}],{duration:1400+Math.random()*500,delay:150+k*70,easing:'ease-out',fill:'backwards'})}
}
function impact(which,i,res,ship){
  const board=$(which==='foe'?'boardFoe':'boardMe'),fx=$(which==='foe'?'fxFoe':'fxMe');
  const cs=board.clientWidth/N,cx=(i%N+.5)*cs,cy=((i/N|0)+.5)*cs;
  if(RM)return;
  if(res!=='miss'){const pt=boardPt(which==='foe'?'boardFoe':'boardMe',i);flashScr(pt.x,pt.y,res==='sunk'?.9:.5)}
  if(res==='miss'){splash(fx,cx,cy,cs,false);return}
  explode(fx,cx,cy,cs,false);splash(fx,cx,cy,cs*.7,false);
  shakeEl(board,false);
  if(res==='sunk'){
    ship.cells.forEach((c,k)=>setTimeout(()=>{explode(fx,(c%N+.5)*cs,((c/N|0)+.5)*cs,cs,true);splash(fx,(c%N+.5)*cs,((c/N|0)+.5)*cs,cs,true)},250+k*130));
    setTimeout(()=>{shakeEl(board,true);quake()},250);
    ship.cells.forEach((c,k)=>setTimeout(()=>{const pt=boardPt(which==='foe'?'boardFoe':'boardMe',c);flashScr(pt.x,pt.y,.45)},250+k*130));
    sinkShow(which,fx,board,cs,ship);
  }
}
/* the big finale when a ship goes down: chain blasts, shockwaves, geyser, ship snapping in two, oil slick, whirlpool */
function sinkShow(which,fx,board,cs,ship){
  const cells=ship.cells,at=c=>[(c%N+.5)*cs,((c/N|0)+.5)*cs],n=cells.length;
  const [mx,my]=[cells.reduce((a,c)=>a+at(c)[0],0)/n,cells.reduce((a,c)=>a+at(c)[1],0)/n];
  const horiz=n<2||cells[1]-cells[0]===1,span=cs*n;
  const sd=ship.d!=null?ship.d:(horiz?0:1);
  // 1. second wave of blasts after the first chain, plus shockwaves from the middle
  cells.forEach((c,k)=>setTimeout(()=>{const [x,y]=at(c);explode(fx,x,y,cs*1.25,true);for(let j=0;j<3;j++)flame(fx,x,y,cs*1.4)},700+k*110));
  for(let k=0;k<3;k++)fxEl(fx,{width:cs+'px',height:cs+'px',margin:-cs/2+'px',border:`${Math.max(3,cs*.1)}px solid rgba(255,${200-k*40},${120-k*30},.85)`,boxShadow:'0 0 24px rgba(255,140,40,.6)'},
    [{transform:`translate(${mx}px,${my}px) scale(.3)`,opacity:1},{transform:`translate(${mx}px,${my}px) scale(${span/cs*(1.1+k*.35)+2})`,opacity:0}],{duration:1100+k*250,delay:200+k*220,easing:'cubic-bezier(.15,.7,.3,1)',fill:'backwards'});
  // 2. geyser of water up the middle
  const gh=cs*(2.6+n*.3);
  fxEl(fx,{width:cs*1.1+'px',height:gh+'px',marginLeft:-cs*.55+'px',marginTop:-gh+'px',borderRadius:'45% 45% 20% 20%/70% 70% 20% 20%',background:'linear-gradient(rgba(255,255,255,.95),rgba(200,235,255,.85) 50%,rgba(120,200,250,0))',transformOrigin:'50% 100%'},
    [{transform:`translate(${mx}px,${my+cs*.3}px) scale(.3,0)`,opacity:1},{transform:`translate(${mx}px,${my+cs*.3}px) scale(1,1)`,opacity:1,offset:.3},{transform:`translate(${mx}px,${my+cs*.3}px) scale(1.9,.2)`,opacity:0}],{duration:1500,delay:500,easing:'ease-out',fill:'backwards'});
  for(let k=0;k<28;k++){const a=Math.random()*Math.PI*2,r=span*(.2+Math.random()*.55),s=4+Math.random()*6,up=cs*(1.5+Math.random()*2.2);
    fxEl(fx,{width:s+'px',height:s+'px',margin:-s/2+'px',background:Math.random()<.5?'#fff':'#bfe6ff'},
      [{transform:`translate(${mx}px,${my}px)`,opacity:1},{transform:`translate(${mx+Math.cos(a)*r*.5}px,${my-up}px)`,opacity:1,offset:.45},{transform:`translate(${mx+Math.cos(a)*r}px,${my+Math.sin(a)*r*.4}px)`,opacity:0}],{duration:900+Math.random()*500,delay:500+Math.random()*250,easing:'cubic-bezier(.3,.6,.6,1)',fill:'backwards'})}
  // 3. flying planks and scrap
  for(let k=0;k<22;k++){const [x,y]=at(cells[rand(n)]),a=Math.random()*Math.PI*2,r=cs*(1.2+Math.random()*2.6),w=cs*(.12+Math.random()*.28),h=Math.max(3,cs*.07);
    fxEl(fx,{width:w+'px',height:h+'px',margin:`${-h/2}px 0 0 ${-w/2}px`,borderRadius:'1px',background:Math.random()<.6?'#6b4a24':'#2a2f33'},
      [{transform:`translate(${x}px,${y}px) rotate(0)`,opacity:1},{transform:`translate(${x+Math.cos(a)*r*.6}px,${y+Math.sin(a)*r*.6-cs*1.6}px) rotate(${300+rand(300)}deg)`,opacity:1,offset:.5},{transform:`translate(${x+Math.cos(a)*r}px,${y+Math.sin(a)*r*.5+cs*.3}px) rotate(${800}deg)`,opacity:0}],{duration:1300+Math.random()*700,delay:300+Math.random()*500,easing:'ease-out',fill:'backwards'})}
  // 4. the ship snaps in two and each half rolls and slips under
  const wr=document.createElement('div');
  wr.style.cssText='position:absolute;inset:0;border-radius:0;display:grid;grid-template:repeat(10,1fr)/repeat(10,1fr);pointer-events:none';
  const fake={len:n,k:ship.k,sunkAt:0};
  const h=shipHTML(fake,cells,sd);
  wr.innerHTML=h+h;
  const [a,b]=wr.children;fx.appendChild(wr);
  a.style.clipPath=horiz?'inset(0 50% 0 0)':'inset(0 0 50% 0)';b.style.clipPath=horiz?'inset(0 0 0 50%)':'inset(50% 0 0 0)';
  a.style.animation=b.style.animation='none';
  const dir=horiz?[1,0]:[0,1],sink=(sign,rot,delay)=>[
    {transform:'none',filter:'brightness(1.5) saturate(1.5)',opacity:1},
    {transform:`translate(${-sign*dir[0]*cs*.25}px,${-sign*dir[1]*cs*.25-cs*.12}px) rotate(${sign*rot*.35}deg)`,filter:'brightness(1.1) sepia(.4)',opacity:1,offset:.22},
    {transform:`translate(${-sign*dir[0]*cs*.7}px,${-sign*dir[1]*cs*.7+cs*.35}px) rotate(${sign*rot}deg) scale(.92)`,filter:'brightness(.5) sepia(.6)',opacity:.95,offset:.62},
    {transform:`translate(${-sign*dir[0]*cs*1.1}px,${-sign*dir[1]*cs*1.1+cs*1.1}px) rotate(${sign*rot*1.5}deg) scale(.6)`,filter:'brightness(.25) blur(1px)',opacity:0}];
  a.style.transformOrigin=horiz?'100% 60%':'60% 100%';b.style.transformOrigin=horiz?'0% 60%':'60% 0%';
  a.animate(sink(1,-24,0),{duration:2700,easing:'cubic-bezier(.4,0,.7,1)',fill:'forwards'});
  b.animate(sink(-1,-34,0),{duration:2900,easing:'cubic-bezier(.4,0,.7,1)',fill:'forwards'}).onfinish=()=>wr.remove();
  // 5. oil slick, foam and a whirlpool where she went down
  const sw=span*(horiz?1.5:.9),sh=span*(horiz?.9:1.5);
  fxEl(fx,{width:sw+'px',height:sh+'px',margin:`${-sh/2}px 0 0 ${-sw/2}px`,background:'radial-gradient(ellipse,rgba(10,12,14,.75),rgba(10,12,14,.4) 55%,transparent 72%)'},
    [{transform:`translate(${mx}px,${my}px) scale(.2)`,opacity:0},{transform:`translate(${mx}px,${my}px) scale(1)`,opacity:1,offset:.35},{transform:`translate(${mx}px,${my}px) scale(1.25)`,opacity:0}],{duration:6500,delay:900,easing:'ease-out',fill:'backwards'});
  const wp=cs*2.6;
  fxEl(fx,{width:wp+'px',height:wp+'px',margin:-wp/2+'px',border:`${Math.max(2,cs*.06)}px dashed rgba(220,245,255,.75)`},
    [{transform:`translate(${mx}px,${my}px) rotate(0) scale(.4)`,opacity:0},{transform:`translate(${mx}px,${my}px) rotate(260deg) scale(1)`,opacity:.9,offset:.3},{transform:`translate(${mx}px,${my}px) rotate(720deg) scale(1.5)`,opacity:0}],{duration:3200,delay:1200,easing:'ease-out',fill:'backwards'});
  setTimeout(()=>{for(let k=0;k<n*3;k++){const [x,y]=at(cells[rand(n)]);bubble(fx,x,y,cs)}},1500);
  setTimeout(()=>{drawShips()},2800);
}
function shakeEl(el,big){el.classList.remove('shake','big');void el.offsetWidth;el.classList.add('shake');if(big)el.classList.add('big')}
function toast(id,txt,cls){const t=$(id);t.innerHTML=`<span class="${cls}">${txt}</span>`;clearTimeout(t._t);t._t=setTimeout(()=>t.innerHTML='',1100)}

function flashScr(x,y,o){if(RM)return;const d=document.createElement('div');d.className='flashscr';d.style.setProperty('--x',x+'px');d.style.setProperty('--y',y+'px');document.body.appendChild(d);d.animate([{opacity:o},{opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>d.remove()}
function quake(){const a=$('app');a.classList.remove('quake');void a.offsetWidth;a.classList.add('quake')}
function banner(title,sub,c,dur){const b=$('banner');b.innerHTML=`<div style="--c:${c}"><b>${title}</b><small>${sub}</small></div>`;clearTimeout(b._t);b._t=setTimeout(()=>b.innerHTML='',dur||1750)}
/* burning wrecks, smoke and bubbles */
function smoke(fx,cx,cy,cs,dark){const s=cs*(.45+Math.random()*.35),vx=(Math.random()-.3)*cs*.6;
  fxEl(fx,{width:s+'px',height:s+'px',margin:-s/2+'px',background:`radial-gradient(circle,${dark?'rgba(35,35,38,.8)':'rgba(120,120,125,.6)'},transparent 70%)`},
    [{transform:`translate(${cx}px,${cy}px) scale(.4)`,opacity:0},{transform:`translate(${cx+vx*.3}px,${cy-cs*.3}px) scale(1)`,opacity:.85,offset:.2},{transform:`translate(${cx+vx}px,${cy-cs*1.6}px) scale(2.4)`,opacity:0}],{duration:1800+Math.random()*800,easing:'ease-out'})}
function flame(fx,cx,cy,cs){const s=cs*(.35+Math.random()*.3);
  fxEl(fx,{width:s+'px',height:s*1.4+'px',margin:`${-s*.7}px 0 0 ${-s/2}px`,borderRadius:'50% 50% 40% 40%/60% 60% 40% 40%',background:'radial-gradient(circle at 50% 70%,#fff3b0 0 15%,#ffb020 35%,#ff4b1f 60%,transparent 72%)',mixBlendMode:'screen'},
    [{transform:`translate(${cx}px,${cy}px) scale(.5)`,opacity:1},{transform:`translate(${cx+(Math.random()-.5)*cs*.3}px,${cy-cs*.55}px) scale(1.1,1.3)`,opacity:0}],{duration:600+Math.random()*300,easing:'ease-out'})}
function bubble(fx,cx,cy,cs){const s=3+Math.random()*6;
  fxEl(fx,{width:s+'px',height:s+'px',margin:-s/2+'px',border:'1.5px solid rgba(220,245,255,.85)'},
    [{transform:`translate(${cx+(Math.random()-.5)*cs*.8}px,${cy+(Math.random()-.5)*cs*.6}px) scale(.3)`,opacity:0},{transform:`translate(${cx+(Math.random()-.5)*cs}px,${cy-cs*.2}px) scale(1)`,opacity:.9,offset:.6},{transform:`translate(${cx+(Math.random()-.5)*cs}px,${cy-cs*.4}px) scale(1.4)`,opacity:0}],{duration:900+Math.random()*600,easing:'ease-out'})}
let amb=0;
setInterval(()=>{
  if(!S||RM||document.hidden)return;amb++;
  const now=performance.now();
  for(const [side,bid,fid,showLive] of [[S.me,'boardMe','fxMe',true],[S.foe,'boardFoe','fxFoe',true]]){
    const fx=$(fid),cs=$(bid).clientWidth/N;if(!cs)continue;
    const at=i=>[(i%N+.5)*cs,((i/N|0)+.5)*cs];
    for(const s of side.ships){
      if(!s.sunk){ if(showLive&&s.hits&&amb%3===0){const hc=(s.cells||side.owner.map((o,c)=>o===s.i?c:-1).filter(c=>c>=0)).filter(c=>side.shot[c]===2);const [x,y]=at(hc[rand(hc.length)]);smoke(fx,x,y,cs,true)} continue}
      const age=now-(s.sunkAt||0),[x,y]=at(s.cells[rand(s.cells.length)]);
      if(age<4800){flame(fx,x,y,cs);if(amb%2===0)smoke(fx,x,y,cs,true);if(age>1500)for(let k=0;k<3;k++)bubble(fx,x,y,cs)}
      else if(amb%8===0)smoke(fx,x,y,cs,false);
    }
  }
},250);
