// UI: on-screen HUD (hearts, food, armor, hotbar).
'use strict';
const BUN=[".hhh.","hhBBB","BBBBB","BBBBB",".DDD."],BUNC={h:'#f8d898',B:'#d8962e',D:'#9a5a1e'};
function drawFood(x,y,f){const sc=3;for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(BUN[j][i]!=='.'){ctx.fillStyle='#1a0e08';ctx.fillRect(x+i*sc-1,y+j*sc-1,sc+2,sc+2)}
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){const k=BUN[j][i];if(k==='.')continue;const on=f>=1||(f>0&&i<2.5);ctx.fillStyle=on?BUNC[k]:'#3a2a30';ctx.fillRect(x+i*sc,y+j*sc,sc,sc)}}
function drawHeart(x,y,fill,gold){const sc=3;for(let j=0;j<HEART.length;j++)for(let i=0;i<5;i++)if(HEART[j][i]==='X'){ctx.fillStyle='#2a0d14';ctx.fillRect(x+i*sc-1,y+j*sc-1,sc+2,sc+2)}
 for(let j=0;j<HEART.length;j++)for(let i=0;i<5;i++)if(HEART[j][i]==='X'){const on=fill>=1||(fill>0&&i<3);ctx.fillStyle=on?(gold?(j===0&&i%3===0?'#fff4b0':'#ffc83a'):(j===0&&i%3===0?'#ff9aa5':'#ff3d55')):'#4a2a34';ctx.fillRect(x+i*sc,y+j*sc,sc,sc)}}
function hotbarGeo(){const sz=SET.mobile?42:58;return{sz,hx:Math.round(VW/2-sz*4.5),hy:VH-sz-(SET.mobile?30:14)}}
function drawArmorIcon(x,y,f){const C=f>=1?['#cfd5dc','#f4f6f8','#7d8590']:f>0?['#cfd5dc','#f4f6f8','#7d8590']:['#3a4252','#4a5366','#2a303c'];
 ctx.fillStyle='#14181f';ctx.fillRect(x-1,y-1,17,15);ctx.fillStyle=C[0];ctx.fillRect(x,y,15,13);ctx.fillStyle=C[1];ctx.fillRect(x+2,y+1,4,5);ctx.fillStyle=C[2];ctx.fillRect(x,y+10,15,3);ctx.fillStyle='#14181f';ctx.fillRect(x+5,y,5,3);
 if(f>0&&f<1){ctx.fillStyle='#3a4252';ctx.fillRect(x+8,y,7,13)}}
function drawHUD(dl){
 ctx.font='600 16px Fredoka,sans-serif';ctx.textBaseline='top';drawBossBar();ctx.font='600 16px Fredoka,sans-serif';
 const nH=Math.ceil(P.maxhp/2),nG=Math.ceil((P.gold||0)/2),rows=Math.ceil((nH+nG)/10);for(let i=0;i<nH;i++)drawHeart(16+(i%10)*19,14+Math.floor(i/10)*19,clamp(P.hp/2-i,0,1));for(let k=0;k<nG;k++){const i=nH+k;drawHeart(16+(i%10)*19,14+Math.floor(i/10)*19,clamp(P.gold/2-k,0,1),1)}
 let ry=14+rows*19+2;const ad=armorDef();if(ad){for(let i=0;i<10;i++)drawArmorIcon(16+i*19,ry,clamp(ad/2-i,0,1));ry+=20}
 for(let i=0;i<10;i++)drawFood(16+i*19,ry,clamp(P.food/2-i,0,1));const by=ry+22;
 const bx=16,bw=186;ctx.fillStyle='rgba(8,14,32,.7)';ctx.fillRect(bx-2,by-2,bw+4,14);
 const g=ctx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'#7cc6ff');g.addColorStop(1,'#ffb057');ctx.fillStyle=g;ctx.fillRect(bx,by,bw*P.warm/100,10);
 ctx.fillStyle='#eaf3ff';ctx.fillText('Warmth',bx+bw+10,by-3);
 const sh=sheltered();let st,col='#cfe0f7';
 if(heat>0){st='By a fire: warming up';col='#ffcf7a'}else if(P.warm<=0){st='FREEZING! Get inside or near a fire';col='#ff8a8a'}
 else if(P.food<=0){st='STARVING! Eat something';col='#ff8a8a'}else if(P.food<5){st='Hungry: eat soon';col='#ffcf7a'}else if(isNight()&&!sh){st='Outside in the snowstorm: getting cold';col='#9cd0ff'}else if(isNight()){st='Sheltered from the snow';col='#cfe0f7'}else st='';
 if(st){ctx.fillStyle=col;ctx.fillText(st,bx,by+15)}
 document.getElementById('goal').style.top=(by+38)+'px';
 const phase=time<.6?'Day':time<.68?'Sunset':time<.93?'Night':'Dawn';
 const depth=Math.max(0,Math.floor(P.y+P.h)-world.surf[Math.floor(clamp(P.x,0,W-1))]);
 ctx.textAlign='right';ctx.font='600 20px Fredoka,sans-serif';ctx.fillStyle='#fff';ctx.fillText(`Day ${day} · ${phase}`,VW-66,12);
 ctx.font='600 16px Fredoka,sans-serif';ctx.fillStyle=SEASONC[season()];ctx.fillText(SEASONS[season()],VW-66,35);ctx.fillStyle='#bcd3f0';ctx.fillText(depth>1?`Depth ${depth} m`:'Surface',VW-66,54);ctx.textAlign='left';
 const {sz,hx,hy}=hotbarGeo(),isz=Math.round(sz*.72),off=Math.round((sz-2-isz)/2);
 ctx.fillStyle='rgba(10,16,36,.55)';ctx.fillRect(hx-4,hy-4,sz*9+6,sz+6);
 for(let i=0;i<9;i++){const x=hx+i*sz;ctx.fillStyle='rgba(20,28,52,.85)';ctx.fillRect(x,hy,sz-2,sz-2);ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(x,hy,sz-2,3);
  ctx.strokeStyle=i===sel?'#ffd66b':'#4a6090';ctx.lineWidth=i===sel?3:2;ctx.strokeRect(x+1,hy+1,sz-4,sz-4);
  const s=inv[i];if(s){ctx.drawImage(ICON[s.id],x+off,hy+off,isz,isz);if(s.id==='can'){ctx.fillStyle='#0b1229';ctx.fillRect(x+6,hy+sz-10,sz-14,4);ctx.fillStyle='#7cc6ff';ctx.fillRect(x+6,hy+sz-10,(sz-14)*(s.w||0)/20,4)}
   if(s.n>1){ctx.font=`600 ${sz>50?17:15}px Fredoka,sans-serif`;ctx.textAlign='right';ctx.fillStyle='#000';ctx.fillText(s.n,x+sz-4,hy+sz-21);ctx.fillStyle='#fff';ctx.fillText(s.n,x+sz-5,hy+sz-22);ctx.textAlign='left'}}
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.font='11px monospace';ctx.fillText(i+1,x+4,hy+3)}
 if(nameT>0&&inv[sel]){ctx.globalAlpha=Math.min(1,nameT);ctx.textAlign='center';ctx.font='600 18px Fredoka,sans-serif';ctx.fillStyle='#000';ctx.fillText(IT[inv[sel].id].name,VW/2+1,hy-27);ctx.fillStyle='#fff';ctx.fillText(IT[inv[sel].id].name,VW/2,hy-28);ctx.textAlign='left';ctx.globalAlpha=1}
}
