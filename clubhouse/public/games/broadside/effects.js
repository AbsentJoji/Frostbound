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
  }
}
function shakeEl(el,big){el.classList.remove('shake','big');void el.offsetWidth;el.classList.add('shake');if(big)el.classList.add('big')}
function toast(id,txt,cls){const t=$(id);t.innerHTML=`<span class="${cls}">${txt}</span>`;clearTimeout(t._t);t._t=setTimeout(()=>t.innerHTML='',1100)}

function flashScr(x,y,o){if(RM)return;const d=document.createElement('div');d.className='flashscr';d.style.setProperty('--x',x+'px');d.style.setProperty('--y',y+'px');document.body.appendChild(d);d.animate([{opacity:o},{opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>d.remove()}
function quake(){const a=$('app');a.classList.remove('quake');void a.offsetWidth;a.classList.add('quake')}
function banner(title,sub,c){const b=$('banner');b.innerHTML=`<div style="--c:${c}"><b>${title}</b><small>${sub}</small></div>`;clearTimeout(b._t);b._t=setTimeout(()=>b.innerHTML='',1750)}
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
