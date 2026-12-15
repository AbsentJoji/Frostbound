// Render: light from torches, lava and the sky.
'use strict';
// ---------- lighting ----------
const LR={x0:0,y0:0,w:0,h:0,L:new Uint8Array(1),Q:new Int32Array(1),top:new Int16Array(1)};
function lightAt(x,y){const i=x-LR.x0,j=y-LR.y0;if(i<0||j<0||i>=LR.w||j>=LR.h)return 0;return LR.L[j*LR.w+i]}
function computeLight(x0,y0,x1,y1){const M=15,t=world.t;
 const rx0=Math.max(0,x0-M),ry0=Math.max(0,y0-M),rx1=Math.min(W-1,x1+M),ry1=Math.min(H-1,y1+M),w=rx1-rx0+1,h=ry1-ry0+1,n=w*h;
 if(LR.L.length<n){LR.L=new Uint8Array(n);LR.Q=new Int32Array(n*5)}const L=LR.L,Q=LR.Q;L.fill(0,0,n);
 if(LR.top.length<w)LR.top=new Int16Array(w);const top=LR.top;
 const sky=Math.round(1+14*daylight()-(daylight()<.5&&moonPhase()===4?-1:0));let qh=0,qt=0;
 for(let i=0;i<w;i++){const x=rx0+i;let y=0;while(y<H&&!blocksSky(t[y*W+x]))y++;top[i]=y;
  for(let yy=ry0;yy<=ry1&&yy<y;yy++){const k=(yy-ry0)*w+i;L[k]=sky;Q[qt++]=k}}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const lv=BP[t[(ry0+j)*W+rx0+i]].light;const k=j*w+i;if(lv>L[k]){L[k]=lv;Q[qt++]=k}}
 {const pi=Math.floor(P.x+P.w/2)-rx0,pj=Math.floor(P.y+.5)-ry0;if(pi>=0&&pj>=0&&pi<w&&pj<h){const k=pj*w+pi;const pl=hasAcc('glow')?13:hasAcc('miner_helm')?12:8;if(L[k]<pl){L[k]=pl;Q[qt++]=k}}}
 while(qh<qt){const k=Q[qh++],l=L[k];if(l<=1)continue;const i=k%w,j=(k/w)|0;
  for(let d=0;d<4;d++){const ni=i+(d===0?1:d===1?-1:0),nj=j+(d===2?1:d===3?-1:0);if(ni<0||nj<0||ni>=w||nj>=h)continue;
   const nk=nj*w+ni,id=t[(ry0+nj)*W+rx0+ni],c=(BP[id].solid&&id!==T.LEAF&&id!==T.ICE&&id!==T.GLASS)?3:1,nl=l-c;
   if(nl>L[nk]){L[nk]=nl;if(qt<Q.length)Q[qt++]=nk}}}
 LR.x0=rx0;LR.y0=ry0;LR.w=w;LR.h=h;}
const lc=mk(1,1),lctx=lc.getContext('2d');
