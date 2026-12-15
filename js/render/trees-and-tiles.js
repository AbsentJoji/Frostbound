// Render: trees and how each block is drawn in the world.
'use strict';
function drawTrees(x0,x1,y0,y1){for(let x=Math.max(0,x0-4);x<=Math.min(W-1,x1+4);x++)for(let y=Math.max(1,y0-10);y<=Math.min(H-1,y1+9);y++){
  if(tileAt(x,y)!==T.LOG||tileAt(x,y-1)===T.LOG)continue;let th=0;while(tileAt(x,y+th)===T.LOG)th++;const gnd=tileAt(x,y+th);if(gnd!==T.SNOW&&gnd!==T.DIRT&&gnd!==T.GRASS&&gnd!==T.JGRASS)continue;const v=(hash2(x,3,7)*3)|0;
  if(gnd===T.GRASS){const c=oakCanopy(v,season());swayImg(c,x*TS+8-c.width/2,y*TS-c.height+22,x)}else if(gnd===T.JGRASS){const c=jungleCanopy(v);swayImg(c,x*TS+8-c.width/2,y*TS-c.height+26,x)}else
  swayImg(canopy(clamp(th,3,9),v),x*TS+8-56,(y-2)*TS,x);if(tileAt(x,y-1)===T.NEST)ctx.drawImage(TEX[T.NEST],x*TS,(y-1)*TS)}}
function drawTileAt(id,x,y,X,Y){
 if(id===T.WATER){const lv=world.wl[y*W+x],up=tileAt(x,y-1)===T.WATER,hh=up||lv>=8?16:Math.max(2,Math.round(lv/8*15));ctx.globalAlpha=1;ctx.drawImage(TEX[id],0,16-hh,16,hh,X,Y+16-hh,16,hh);
  if(!up){const n=performance.now()/400;ctx.fillStyle='rgba(200,235,255,.7)';for(let i=0;i<16;i+=2)ctx.fillRect(X+i,Y+16-hh+Math.round(Math.sin(n+(x*16+i)/5)),2,1)}return}
 if(id===T.LOG){let b=world.bio?world.bio[x]:0;if(b===3)b=1;ctx.drawImage(TRUNK[b*2+(tileAt(x,y+1)!==T.LOG?1:0)],X,Y);return}
 if(id===T.CACTUS){const top=tileAt(x,y-1)!==T.CACTUS;ctx.drawImage(top?CACTTOP:TEX[id],X,Y);if(!top&&tileAt(x,y+1)===T.CACTUS){const h=hash2(x,y,5);if(h<.55){const L=h<.27;ctx.fillStyle='#3f8a4a';ctx.fillRect(L?X+2:X+11,Y+9,3,3);ctx.fillRect(L?X+1:X+12,Y+3,3,8);ctx.fillStyle='#5fb86a';ctx.fillRect(L?X+2:X+13,Y+3,1,7);ctx.fillStyle='#2e6a38';ctx.fillRect(L?X+1:X+14,Y+4,1,7)}}return}
 if(id===T.BONES){ctx.drawImage(hash2(x,y,9)<.5?TEX[id]:RIBS,X,Y);return}
 if(TEXR[id]&&!BP[tileAt(x,y-1)].solid){const m=(!BP[tileAt(x-1,y)].solid?1:0)|(!BP[tileAt(x+1,y)].solid?2:0);if(m){const b=world.back[y*W+x];if(b)ctx.drawImage(BACK[b],X,Y);ctx.drawImage(TEXR[id][m],X,Y);return}}
 if(id===T.DOORC&&tileAt(x,y+1)===T.DOORC&&tileAt(x,y-1)!==T.DOORC)ctx.drawImage(DOORTOP,X,Y);
 else ctx.drawImage(TEX[id],X,Y);
 if(id===T.FIRE){const n=performance.now()/90;for(let i=0;i<4;i++){const h=5+Math.sin(n+i*1.7)*2+(i%2)*2;ctx.fillStyle=i%2?'#ffe07a':'#ff7a22';ctx.fillRect(X+4+i*2,Y+12-h,2,h)}}
 if(id===T.TORCH){const f=Math.sin(performance.now()/80+x)*0.6;ctx.fillStyle='rgba(255,200,80,.5)';ctx.fillRect(X+6,Y+2+f,4,2)}
}
const SKIN=['#f6d6b8','#eab88e','#c98d62','#9a623e','#64402a'],HAIRC=['#2a1d16','#6b4226','#c8873a','#f0d27a','#e4e8f0','#c0303a'],COATC=['#c0433a','#2f7fb8','#3a9a5a','#8a4ab8','#e08a2a','#3a3f4a'];
const AL={fur:['#b89470','#e6d3b4','#7d5f42','#f6efe2'],leather:['#8a5a34','#b07a48','#5a3a20','#e0b84a'],penguin:['#232a38','#3a4458','#141820','#ff9d2e'],
 iron:['#a8b0ba','#e6eaef','#6f7884','#d0383a'],glacite:['#3fc3e2','#b8f4ff','#1e7fa0','#e8fdff'],aurorite:['#3fbf6e','#b0ffcc','#1f7a44','#ffd24a']};
function shadeHex(h,a){const n=parseInt(h.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;if(a<0){r*=1+a;g*=1+a;b*=1+a}else{r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}return`rgb(${r|0},${g|0},${b|0})`}
const SPR={};
const HAIR_M=[
["......H.H...","...H.HHHH.H.","..HHHhhHHHH.","..HHhhHHHHHH","..HHHHHHHH.H","..HHHH.HHH..","..HHH...H...","..HH........","..Hd........","...d........"],
["......HHH...",".....HhhHH..","....HhHHHHH.","..ddHHHHHHH.","..dddHHHHHHH","..ddd...HH..","..dd........","..dd........","..d........."],
["............","...H.H.H.H..","..HhHHhHHhH.",".HHHHHHHHHHH",".HhHHhHHhHH.",".HHHH.H.H.H.",".HhH........",".HHH........","..Hd........"],
["............","............","............","...hHHHHH...","..HHHHHHHH..","..HHH.......","..HH........","..H........."],
["...HH.......","..HhH.......","...HHHHH....","..HHhhhHHH..","..HHHHHHHHH.","..HHHH......","..HH........","..Hd........"],
["............","....HHHHHH..","...HHhhhHHH.","..HHHHHHHHHH","..HHHHHHHHHH","..HHH..HHHH.","..HH.....H..","..Hd........","..d........."]];
const HAIR_F=[
["............","....HHHHH...","...HhhhHHH..","..HHHHHHHHH.",".HHHHHHHHHH.",".HHHHH.HHH..",".HHH........","HdHH........","dH.H........","Hd.d........","dH..........","Hd..........","dH..........",".r..........","Hd..........",".d.........."],
["...HH..HH...","..HhHHrHhH..","..rHHHHHHH..","..HHHhhHHHH.",".HHHHHHHHHH.",".HHHH.HHHH..",".HHH........",".HH.........",".Hd........."],
["............","....HHHHH...","...HhhhHHH..","..HHHHHHHHH.",".HHHHHHHHHHH",".HHHHHHH.HH.",".HHHH....H..","HHHH........","HHHh........",".HHH........","HHHh........","HHH.........",".Hd.........","..d........."],
["............","....HHHHH...","...HhhhHHH..","..HHHHHHHHH.",".rHHHHHHHHH.","HHHHHH.HHH..","HH.HH.......","HH.H........","Hd..........","HH..........",".d.........."],
["............","....HHHH....","...HhhhHH...","..HHHHHHHHH.","..HHHHHHHHHH","..HHHH.HH.H.","..HHH.......","..Hd........"],
["..HHH.......",".HHhH.......","HH.HHHHH....","H.HhhhHHHH..","H.HHHHHHHHH.","HHHHHHH.HH..","H.HHH.......",".HHHH.......","..Hd........"]];
const HELM={
glacite:["..G.........",".GaG..a.....","..GaBBaB....","..BBBlllBB..",".GBllBBBBBB.","..BBBBBBBBB.","..BBBdddddd.","..BBBGGGGGG.","..BBBdBBBBd.","..BBBBBBBB..","..BBd......."],
aurorite:["...ggg......","..gg.ggg....","...BBBBBg...","..BllllBBB..","..BlBBBBBBB.","..aaaaaaaaa.","..BBB...aB..","..BB.....a..","..Bd........"],
penguin:[".....dd.....","....dBBd....","...BBBBBB...","..BBlBBBBBB.","..BBBBBBBBB.","..BBwwwwwaaa","..BBw....a..","..BBw.......","..BBw.......","..BB........"],
fur:["..B......B..","..BB....BB..","..BlBBBBBB..","..BBBBBBBBB.","..BBBBBBBBBB","..BBlBBBBBBn","..BBa.......","..BBa.......","..BBa.......","..Ba........"],
leather:["............","....BBBB....","...BlllBB...","...BBBBBB...","...aaaaaa...","BBBBBBBBBBBB",".dddddddddd.","..HH........","..HH........","..Hd........"]};
const LEGO=[0,1,2,1,0,-1,-2,-1],LIFTF=[0,1,1,0,0,0,0,0],LIFTB=[0,0,0,0,0,1,1,0],BOB=[0,-1,0,0,0,-1,0,0];
function charSprite(ch,A,frame,run,air,hurt,cw){const key=[ch.g,ch.s,ch.h,ch.c,ch.hs||0,A.map(a=>a&&a.id).join('.'),frame,run,air,hurt,cw].join('|');if(SPR[key])return SPR[key];
 const Wd=28,Ht=44,ox=14,oy=40,c=mk(Wd,Ht),g=c.getContext('2d');const R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(ox+x,oy+y,w,h)};
 const girl=ch.g==='f',skin=SKIN[ch.s]??SKIN[1],skinD=shadeHex(skin,-.18),hair=HAIRC[ch.h]??HAIRC[0],hairL=shadeHex(hair,.22),hairD=shadeHex(hair,-.3),coat=COATC[ch.c]??COATC[0],coatL=shadeHex(coat,.2),coatD=shadeHex(coat,-.3);
 const mat=i=>A[i]&&IT[A[i].id]?IT[A[i].id].mat:null,hm=mat(0),cm=mat(1),bm=mat(2);
 const pants=girl?'#4a3f5c':'#36415a',pantsD=shadeHex(pants,-.3),boot=bm?AL[bm][0]:'#5c4030',bootD=bm?AL[bm][2]:'#3c2a1e',cuff=bm?AL[bm][1]:null;
 const k=run?1.5:1,lo=air?0:Math.round(LEGO[frame]*k),lf=air?2:LIFTF[frame]*(run?2:1),lb=air?0:LIFTB[frame]*(run?2:1),bob=air?0:BOB[frame];
 // cape
 if(cm==='aurorite'){const L=AL.aurorite;R(L[2],-6-(run?1:0),-16+bob,3,12+(frame%2));R(L[3],-6-(run?1:0),-16+bob,3,1)}
 // back arm (frame swing)
 const ba=air?-1:-Math.round(lo/2);const sleeve=cm?AL[cm][0]:coat;R(shadeHex(sleeve,-.32),-4+ba,-16+bob,2,6);R(skinD,-4+ba,-10+bob,2,2);
 // legs: upper half bends less than lower half
 const leg=(x,off,lift,pc,bc)=>{const fx=x+(air?(off>0?2:-1):off),mx=x+Math.round((air?(off>0?1:0):off)/2);R(pc,mx,-9+bob,3,3);R(pc,fx,-6-lift,3,4);R(bc,fx,-3-lift,4,3);if(cuff)R(cuff,fx,-3-lift,3,1)};
 leg(-3,air?-1:-lo,lb,pantsD,bootD);leg(0,air?1:lo,lf,pants,boot);
 // torso (slimmer)
 const ty=-17+bob;R(coat,-3,ty,6,8);R(coatL,-3,ty,1,8);R(coatD,2,ty,1,8);R(coatD,-3,ty+7,6,1);
 if(girl){R(coat,-4,ty+6,8,2);R(coatD,-4,ty+7,8,1)}else{R(coatD,0,ty+1,1,5)}
 R('#efe7d8',-2,ty,4,1);
 if(cm){const L=AL[cm];
  if(cm==='fur'){R(L[0],-3,ty,6,7);R(L[2],1,ty,2,7);R(L[3],-4,ty-1,8,2);for(const x of [-3,0])R(L[0],x,ty+7,2,1)}
  else if(cm==='leather'){R(L[0],-3,ty,6,7);R(L[1],-3,ty,1,7);for(let i=0;i<5;i++)R(L[2],-2+i,ty+1+i,1,1);R(L[2],-3,ty+6,6,1);R(L[3],0,ty+6,1,1)}
  else if(cm==='penguin'){R(L[0],-3,ty,6,8);R('#f4f6fa',-1,ty+1,3,6);R(L[3],0,ty,1,1)}
  else if(cm==='iron'){R(L[0],-3,ty,6,7);R(L[1],-2,ty+1,2,4);R(L[2],2,ty,1,7);R(L[2],-3,ty+6,6,1);R('#4a525e',-1,ty+2,1,1);R('#4a525e',1,ty+2,1,1)}
  else if(cm==='glacite'){R(L[0],-3,ty,6,7);R(L[1],-2,ty+1,1,5);R(L[1],0,ty+2,1,2);R(L[2],2,ty,1,7);R(L[3],-1,ty+4,1,1)}
  else if(cm==='aurorite'){R(L[0],-3,ty,6,7);R(L[1],-2,ty+1,2,4);R(L[3],-3,ty+6,6,1);R(L[3],-3,ty,6,1);R(L[3],-1,ty+2,2,2)}}
 // head (rounded)
 const hy=-26+bob;R(skin,-4,hy+1,8,7);R(skin,-3,hy,6,9);R(skinD,-4,hy+1,1,7);
 R('#1e2433',0,hy+4,1,2);R('#1e2433',2,hy+4,1,2);R('#ffffff',0,hy+4,1,1);R('#ffffff',2,hy+4,1,1);R(skinD,3,hy+5,1,1);R(shadeHex(skin,-.3),1,hy+7,2,1);
 if(girl)R('#f2a0a0',3,hy+6,1,1);
 const MAP=(rows,pal)=>rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const k=r[i];if(k!=='.'&&pal[k])R(pal[k],i-6,hy-3+j,1,1)}});
 if(!hm){const hs=(ch.hs||0)%6,hp={H:hair,h:hairL,d:hairD,r:'#ff6a8a'};MAP((girl?HAIR_F:HAIR_M)[hs],hp)}
 else{const L=AL[hm],pal={B:L[0],l:L[1],d:L[2],a:L[3],w:'#f4f6fa',n:'#2a1d16',g:['#5dff9e','#7ad8ff','#c08aff'][cw%3],G:'#8fd8ff',H:hair,h:hairL,D:hairD};
  if(hm==='iron'){R(L[0],-5,hy-2,10,10);R(L[1],-4,hy-2,4,1);R(L[1],-4,hy-1,1,6);R('#141820',0,hy+3,5,1);R(L[2],-5,hy+7,10,1);R(L[3],-2,hy-5,3,3);R(L[3],-4,hy-4,2,2)}
  else MAP(HELM[hm],pal)}
 // outline
 const sil=mk(Wd,Ht),sg=sil.getContext('2d');sg.drawImage(c,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle=hurt?'#7a1010':'#141826';sg.fillRect(0,0,Wd,Ht);
 const out=mk(Wd,Ht),og=out.getContext('2d');for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])og.drawImage(sil,dx,dy);og.drawImage(c,0,0);
 if(hurt){og.globalCompositeOperation='source-atop';og.fillStyle='rgba(255,60,60,.55)';og.fillRect(0,0,Wd,Ht)}
 const keys=Object.keys(SPR);if(keys.length>400)for(const kk of keys.slice(0,200))delete SPR[kk];
 return SPR[key]={c:out,ox,oy}}
const ARMSPR={};
function armSprite(sleeve,skin,metal,hurt){const key=sleeve+skin+metal+hurt;if(ARMSPR[key])return ARMSPR[key];const c=mk(6,12),g=c.getContext('2d');
 g.fillStyle=sleeve;g.fillRect(2,1,2,7);g.fillStyle=shadeHex(sleeve,.2);g.fillRect(2,1,1,7);if(metal){g.fillStyle=metal;g.fillRect(1,1,4,2)}g.fillStyle=skin;g.fillRect(2,8,2,2);
 const o=mk(6,12),og=o.getContext('2d'),sil=mk(6,12),sg=sil.getContext('2d');sg.drawImage(c,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle=hurt?'#7a1010':shadeHex(sleeve,-.55);sg.fillRect(0,0,6,12);
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])og.drawImage(sil,dx,dy);og.drawImage(c,0,0);if(hurt){og.globalCompositeOperation='source-atop';og.fillStyle='rgba(255,60,60,.55)';og.fillRect(0,0,6,12)}return ARMSPR[key]=o}
let HELDROT=.55,HGX=2.5,HGY=9.5;
