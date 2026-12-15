// Render: draws one frame (world, creatures, player, particles, weather, vignettes).
'use strict';
function render(dt){
 const vw=VW/S/TS,vh=VH/S/TS;
 const fx=TITLE?TITLE.fx:P.x+P.w/2,fy=TITLE?TITLE.fy:P.y+P.h/2,tx=clamp(fx-vw/2,0,Math.max(0,W-vw)),ty=clamp(fy-vh/2,0,Math.max(0,H-vh));
 camX+=(tx-camX)*Math.min(1,dt*10);camY+=(ty-camY)*Math.min(1,dt*10);
 let sx=0,sy=0;if(shake>0){shake-=dt;sx=(Math.random()-.5)*.25;sy=(Math.random()-.5)*.25}
 const cX=camX+sx,cY=camY+sy;
 const dl=daylight();
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
 WIND=1.4+(1-dl)*1.4+shower()*1.6;drawSky(dl,time);
 const x0=Math.max(0,Math.floor(cX)),x1=Math.min(W-1,Math.ceil(cX+vw)),y0=Math.max(0,Math.floor(cY)),y1=Math.min(H-1,Math.ceil(cY+vh));
 if(lightDirty||frame%4===0){computeLight(x0,y0,x1,y1);lightDirty=false}
 ctx.setTransform(S,0,0,S,-Math.round(cX*TS*S),-Math.round(cY*TS*S));
 const t=world.t,bk=world.back;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const id=t[y*W+x],X=x*TS,Y=y*TS;
  if(!BP[id].full){const b=bk[y*W+x];if(b)ctx.drawImage(BACK[b],X,Y)}
  if(id)drawTileAt(id,x,y,X,Y)}
 drawTrees(x0,x1,y0,y1);
 drawFishes(dt,x0,x1,y0,y1);
 if(mining){const st=Math.min(4,Math.floor(mining.p*5));ctx.fillStyle='rgba(10,10,20,.75)';for(const [a,b] of CRACK[st])ctx.fillRect(mining.tx*TS+a,mining.ty*TS+b,1,1)}
 drawDrops();
 drawHazards();for(const m of mobs)drawMob(m);drawBossShots();drawDmgTexts(dt);
 if(P.draw>0){const m=mouseWorld(),sx=P.x+P.w/2,sy=P.y+.55,a=Math.atan2(m.y-sy,m.x-sx),sp=7+15*bowPower();let x=sx,y=sy,vx=Math.cos(a)*sp,vy=Math.sin(a)*sp;ctx.fillStyle='rgba(255,255,255,.55)';
  for(let i=0;i<40;i++){vy+=20*.03;x+=vx*.03;y+=vy*.03;if(solidAt(Math.floor(x),Math.floor(y)))break;if(i%2)ctx.fillRect(x*TS-.5,y*TS-.5,1.5,1.5)}
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect((P.x+P.w/2)*TS-8,(P.y)*TS-8,16,3);ctx.fillStyle=bowPower()>=1?'#ffd66b':'#9cc7ff';ctx.fillRect((P.x+P.w/2)*TS-8,(P.y)*TS-8,16*bowPower(),3)}
 if(P.hook){const h=P.hook;ctx.strokeStyle='#cfd6df';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo((P.x+P.w/2)*TS,(P.y+.6)*TS);ctx.lineTo(h.x*TS,h.y*TS);ctx.stroke();ctx.fillStyle='#e6eaef';ctx.fillRect(h.x*TS-2,h.y*TS-2,4,4)}
 for(const a of arrows){const l=Math.hypot(a.vx,a.vy)||1,ux=a.vx/l,uy=a.vy/l;if(a.fire&&!a.stuck&&Math.random()<.6)parts.push({x:a.x*TS,y:a.y*TS,vx:(Math.random()-.5)*20,vy:-20,life:.3,c:Math.random()<.5?'#ff6a1a':'#ffd84a',s:2});ctx.strokeStyle='#9a6a3a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x*TS,a.y*TS);ctx.lineTo(a.x*TS-ux*10,a.y*TS-uy*10);ctx.stroke();ctx.fillStyle='#c9ced6';ctx.fillRect(a.x*TS-1,a.y*TS-1,2,2);ctx.fillStyle='#fff';ctx.fillRect(a.x*TS-ux*10-1,a.y*TS-uy*10-1,2,2)}
 if(!TITLE&&NET)drawPeers();drawPlayer();
 if(P.fish){const f=P.fish,n=performance.now()/1000,a=P.rodAng||-1.3,c=Math.cos(a),sn=Math.sin(a),vx=22*Math.sin(2.15),vy=8-22*Math.cos(2.15),tx=1+vx*c-vy*sn,ty=-16+vx*sn+vy*c;
  const rx=(P.x+P.w/2)*TS+P.face*tx,ry=(P.y+P.h)*TS+ty;let bx=f.x*TS,by=f.y*TS+(f.bite>0?2+Math.sin(n*30)*1.5:Math.sin(n*3)*.6);
  if(f.cast>0){const k=1-f.cast/.5;if(k<.35){bx=rx;by=ry+3}else{const k2=(k-.35)/.65;bx=rx+(f.x*TS-rx)*k2;by=ry+(f.y*TS-ry)*k2-Math.sin(k2*Math.PI)*26}}
  ctx.strokeStyle='rgba(235,240,250,.85)';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(rx,ry);ctx.quadraticCurveTo((rx+bx)/2,Math.max(ry,by)+6,bx,by-1);ctx.stroke();
  ctx.fillStyle='#e8383a';ctx.fillRect(bx-1.5,by-2,3,2);ctx.fillStyle='#ffffff';ctx.fillRect(bx-1.5,by,3,1.5);
  if(f.bite>0){ctx.font='700 11px Fredoka,sans-serif';ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText('!',(P.x+P.w/2)*TS+.5,P.y*TS-15.5);ctx.fillStyle='#ffd24a';ctx.fillText('!',(P.x+P.w/2)*TS,P.y*TS-16);ctx.textAlign='left'}}
 for(let i=flyers.length-1;i>=0;i--){const fl=flyers[i];fl.t+=dt;const k=Math.min(1,fl.t/.6),px=(P.x+P.w/2)*TS,py=(P.y+.4)*TS,x=fl.x+(px-fl.x)*k,y=fl.y+(py-fl.y)*k-Math.sin(k*Math.PI)*28;if(ICON[fl.id])ctx.drawImage(ICON[fl.id],x-6,y-6,12,12);if(k>=1)flyers.splice(i,1)}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.s,p.s)}
 // light overlay
 const dw=x1-x0+1,dh=y1-y0+1;if(lc.width!==dw||lc.height!==dh){lc.width=dw;lc.height=dh}
 const img=lctx.createImageData(dw,dh),d=img.data;
 for(let j=0;j<dh;j++)for(let i=0;i<dw;i++){const l=lightAt(x0+i,y0+j),ti=x0+i-LR.x0;let a=world.seen[(y0+j)*W+x0+i]?Math.pow(1-l/15,1.15)*.975:1;if(ti>=0&&ti<LR.w&&y0+j<LR.top[ti])a=Math.min(a,.42);const k=(j*dw+i)*4;d[k]=4;d[k+1]=7;d[k+2]=20;d[k+3]=a*255}
 lctx.putImageData(img,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(lc,x0*TS,y0*TS,dw*TS,dh*TS);ctx.imageSmoothingEnabled=false;
 if(!TITLE){drawNameTag();drawSpel(x0,y0,x1,y1)}
 // leopard eyes glow
 for(const m of mobs)if((m.type==='leopard'||m.type==='wolf')&&m.st!=='retreat'&&world.seen[Math.floor(m.y)*W+Math.floor(m.x)]){const w=m.type==='wolf',ex=(m.x+m.w/2)*TS+(m.face>0?(w?11:10):(w?-12:-11)),ey=(m.y+m.h)*TS-(w?11:12);ctx.fillStyle=w?'#ffd24a':'#8ff6ff';ctx.fillRect(ex,ey,1,1)}
 // cursor
 if(!TITLE&&!invOpen&&P.hp>0){const c=cursorTile();if(inReach(c.tx,c.ty)){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1/S*2;ctx.strokeRect(c.tx*TS+.5,c.ty*TS+.5,TS-1,TS-1)}}
 // snow
 ctx.setTransform(1,0,0,1,0,0);
 const pb=bioAt(P.x+P.w/2),rain=pb===2||(pb===1&&season()!==0),storm=dl<1?1-dl:0,shw=shower(),inten=pb===3?0:pb===2?Math.max(storm*.5,shw*.7):rain?Math.max(storm*.8,shw*.7):Math.max(.12+.88*storm,shw*.6),nf=Math.floor(FLAKES.length*inten),wind=.25+storm*.9;
 ctx.fillStyle=rain?'rgba(150,190,240,.55)':`rgba(240,248,255,${.6+.3*storm})`;
 for(let i=0;i<nf;i++){const f=FLAKES[i];f.y+=f.v*dt*(.25+storm*.35);f.x+=wind*dt*.12*f.v;if(f.y>1){f.y-=1}if(f.x>1)f.x-=1;
  const px=f.x*VW,py=f.y*VH,wx=Math.floor(cX+px/S/TS),wy=Math.floor(cY+py/S/TS),ti=wx-LR.x0;
  if(ti<0||ti>=LR.w||wy>=LR.top[ti])continue;if(rain){f.y+=f.v*dt*1.2;ctx.fillRect(px,py,1,7)}else ctx.fillRect(px,py,f.s,f.s)}
 if(hitFlash>0){const a=hitFlash/.35*.45,g=ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.7);g.addColorStop(0,'rgba(255,40,40,0)');g.addColorStop(1,`rgba(200,20,30,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH)}
 // cold vignette
 if(P.warm<35){const a=(1-P.warm/35)*.6;const g=ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.3,VW/2,VH/2,Math.max(VW,VH)*.7);g.addColorStop(0,'rgba(180,220,255,0)');g.addColorStop(1,`rgba(200,235,255,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH)}
 if(P.inv>.3){ctx.fillStyle='rgba(255,40,40,.15)';ctx.fillRect(0,0,VW,VH)}
 if(!TITLE)drawHUD(dl);
}
