// Art: block textures (pixel art drawn in code) and backgrounds.
'use strict';
// ---------- textures ----------
const TEX=[], BACK=[];
function dirtFill(g,r,base=[114,84,62]){const bl=[];for(let i=0;i<5;i++)bl.push([r()*16,r()*16,2+r()*3,(r()-.5)*.28]);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){let v=(r()-.5)*.07;for(const [bx,by,br,bv] of bl){let dx=Math.abs(x-bx),dy=Math.abs(y-by);dx=Math.min(dx,16-dx);dy=Math.min(dy,16-dy);if(dx*dx+dy*dy<br*br)v+=bv}g.fillStyle=rgb(base,v);g.fillRect(x,y,1,1)}
 for(let i=0;i<3;i++){const x=r()*14|0,y=r()*15|0;g.fillStyle='#8c7a68';g.fillRect(x,y,2,1);g.fillStyle='#b0a090';g.fillRect(x,y,1,1)}
 for(let i=0;i<6;i++){g.fillStyle=rgb(base,-.35);g.fillRect(r()*16|0,r()*16|0,1,1)}
 for(let i=0;i<3;i++){g.fillStyle='#cfe0ee';g.fillRect(r()*16|0,r()*16|0,1,1)}}
function makeTex(id){
 const c=mk(16,16),g=c.getContext('2d'),r=mulberry32(id*7919+13);
 const px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};
 const noisy=(base,v,skip=0)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){if(skip&&r()<skip)continue;px(x,y,rgb(base,(r()-.5)*v))}};
 const ore=(col,n,glow)=>{noisy([122,128,138],.28);for(let i=0;i<n;i++){const x=1+(r()*12|0),y=1+(r()*12|0);
  g.fillStyle=rgb(col,-.25);g.fillRect(x,y,3,2);g.fillStyle=rgb(col);g.fillRect(x,y,2,2);if(glow){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x,y,1,1)}}};
 switch(id){
  case T.SNOW: for(let y=0;y<16;y++)for(let x=0;x<16;x++)px(x,y,rgb(y<1?[250,252,255]:y>10?[224,236,249]:[238,245,252],(r()-.5)*.025));for(let i=0;i<3;i++){g.fillStyle='rgba(190,214,238,.55)';g.fillRect(r()*12|0,3+(r()*11|0),3+(r()*3|0),1)}for(let i=0;i<3;i++)px(r()*16|0,1+(r()*14|0),'#ffffff');break;
  case T.DIRT: dirtFill(g,r);break;
  case T.SAND: for(let y=0;y<16;y++)for(let x=0;x<16;x++){const rip=((x+y*3+(y>>2))%9===0)?-.06:0;px(x,y,rgb(y<1?[240,218,164]:[228,200,140],rip+(r()-.5)*.05))}for(let i=0;i<6;i++)px(r()*16|0,r()*16|0,'#c4a06a');for(let i=0;i<4;i++)px(r()*16|0,r()*16|0,'#f6e6bc');break;
  case T.SSTONE: for(let y=0;y<16;y++)for(let x=0;x<16;x++)px(x,y,rgb([212,172,110],(y%5===4?-.16:y%5===0?.05:0)+(r()-.5)*.05));for(let i=0;i<3;i++){g.fillStyle='rgba(120,80,40,.35)';g.fillRect(r()*13|0,r()*16|0,3,1)}break;
  case T.CACTUS: g.fillStyle='#3f8a4a';g.fillRect(5,0,6,16);g.fillStyle='#5fb86a';g.fillRect(6,0,1,16);g.fillRect(8,0,1,16);g.fillStyle='#2e6a38';g.fillRect(5,0,1,16);g.fillRect(10,0,1,16);g.fillStyle='#f0eacc';for(const [a,b] of [[4,3],[11,6],[4,10],[11,13]])g.fillRect(a,b,1,1);break;
  case T.BONES: g.fillStyle='#ece6d6';g.fillRect(3,10,6,4);g.fillRect(2,11,1,2);g.fillRect(9,11,3,2);g.fillRect(1,9,2,1);g.fillRect(0,8,1,1);g.fillRect(7,9,2,1);g.fillRect(9,8,1,1);g.fillStyle='#3a3028';g.fillRect(5,11,1,1);g.fillRect(10,12,1,1);g.fillStyle='#cfc6b0';g.fillRect(3,13,9,1);g.fillStyle='#ece6d6';g.fillRect(11,15,4,1);g.fillRect(10,14,1,1);g.fillRect(15,14,1,1);break;
  case T.HEARTC: g.fillStyle='#6a6e78';g.fillRect(3,13,10,3);g.fillStyle='#8a8f9a';g.fillRect(4,13,8,1);{const H=[".XX.XX.","XXXXXXX","XXXXXXX",".XXXXX.","..XXX..","...X..."];H.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='X'){g.fillStyle=(j<2&&i<3)?'#ffb0c0':i>4?'#c02848':'#ff4a6a';g.fillRect(4+i,6+j,1,1)}})}g.fillStyle='#ffffff';g.fillRect(5,6,1,1);g.fillStyle='rgba(255,120,150,.8)';g.fillRect(2,9,1,1);g.fillRect(13,5,1,1);break;
  case T.DBUSH: g.fillStyle='#8a6a44';g.fillRect(7,10,1,6);g.fillRect(5,8,1,3);g.fillRect(6,11,1,1);g.fillRect(10,9,1,3);g.fillRect(9,12,1,1);g.fillRect(3,7,1,2);g.fillRect(4,9,1,1);g.fillRect(12,7,1,2);g.fillRect(11,10,1,1);g.fillStyle='#b08a5a';g.fillRect(3,6,1,1);g.fillRect(12,6,1,1);g.fillRect(5,7,1,1);g.fillRect(10,8,1,1);break;
  case T.STONE: noisy([122,128,138],.28);for(let i=0;i<4;i++){const x=r()*14|0,y=r()*14|0;g.fillStyle='rgba(40,44,54,.5)';g.fillRect(x,y,2,1);g.fillRect(x+1,y+1,1,1)}break;
  case T.DEEP: noisy([64,72,104],.3);for(let i=0;i<5;i++){g.fillStyle='rgba(20,24,44,.6)';g.fillRect(r()*14|0,r()*15|0,3,1)}break;
  case T.COAL: ore([34,34,40],5);break;
  case T.IRON: ore([222,164,118],4);break;
  case T.GLAC: noisy([64,72,104],.3);for(let i=0;i<5;i++){const x=1+(r()*12|0),y=1+(r()*12|0);g.fillStyle='#2bb6dd';g.fillRect(x,y,3,3);g.fillStyle='#9ff3ff';g.fillRect(x,y,2,2);px(x,y,'#fff')}break;
  case T.OPAL: noisy([64,72,104],.3);[[255,170,235],[150,255,230],[255,240,150],[170,190,255]].forEach(cc=>{const x=1+(r()*12|0),y=1+(r()*12|0);g.fillStyle=rgb(cc);g.fillRect(x,y,3,3);px(x,y,'#fff')});break;
  case T.LOG: for(let y=0;y<16;y++)for(let x=0;x<16;x++)px(x,y,rgb([94,66,46],(x%4===0?-.3:0)+(r()-.5)*.2));break;
  case T.WLOG: for(let y=0;y<16;y++)for(let x=0;x<16;x++){const e=x===0||y===0||x===15||y===15;px(x,y,rgb(e?[70,48,32]:[104,74,50],(x%4===0&&!e?-.25:0)+(r()-.5)*.18))}break;
  case T.LEAF: for(let y=0;y<16;y++)for(let x=0;x<16;x++){if(r()<.13)continue;const top=y<4&&r()<.7;px(x,y,top?rgb([232,242,250],(r()-.5)*.08):rgb([36,82,72],(r()-.5)*.5))}
   for(let i=0;i<8;i++)px(r()*16|0,r()*16|0,'#eef6ff');break;
  case T.PLANK: for(let y=0;y<16;y++)for(let x=0;x<16;x++){const line=y%4===3,seam=((y>>2)%2?x===4:x===11);px(x,y,rgb([178,134,86],(line||seam?-.35:0)+(r()-.5)*.14))}break;
  case T.TABLE: for(let y=0;y<16;y++)for(let x=0;x<16;x++)px(x,y,rgb(y<4?[120,82,50]:[170,126,80],(y===3?-.3:0)+(r()-.5)*.14));
   g.fillStyle='#9aa3ad';g.fillRect(3,6,4,1);g.fillRect(4,6,1,6);g.fillStyle='#6b4a2c';g.fillRect(10,6,1,7);g.fillStyle='#c9ced4';g.fillRect(9,6,4,2);
   g.fillStyle='#5a3d24';g.fillRect(0,4,1,12);g.fillRect(15,4,1,12);break;
  case T.FURN: noisy([112,114,122],.25);g.fillStyle='#55585f';g.fillRect(0,0,16,2);g.fillStyle='#1d1614';g.fillRect(4,7,8,7);g.fillStyle='#ff8a2a';g.fillRect(5,11,6,3);g.fillStyle='#ffd36a';g.fillRect(6,12,4,2);break;
  case T.TORCH: g.fillStyle='#7a5032';g.fillRect(7,7,2,9);g.fillStyle='#ff9a2e';g.fillRect(6,3,4,5);g.fillStyle='#fff1a0';g.fillRect(7,4,2,3);break;
  case T.FIRE: g.fillStyle='#7b7f88';g.fillRect(1,13,3,3);g.fillRect(12,13,3,3);g.fillStyle='#6a4529';g.fillRect(2,12,12,2);g.fillStyle='#8a5a36';g.fillRect(3,14,10,2);break;
  case T.BRICK: for(let y=0;y<16;y++)for(let x=0;x<16;x++){const row=y>>2,mort=y%4===3||((x+(row%2?4:0))%8===7);px(x,y,mort?'#a8bfd6':rgb([222,234,245],(r()-.5)*.07))}break;
  case T.ICE: for(let y=0;y<16;y++)for(let x=0;x<16;x++)px(x,y,rgb([150,208,240],(r()-.5)*.08,.82));g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<5;i++)g.fillRect(3+i,10-i*2,1,2);g.fillRect(10,12,3,1);break;
  case T.BED: noisy([42,42,50],.6);break;
  case T.VOID: noisy([40,30,62],.35);for(let i=0;i<6;i++){g.fillStyle='rgba(150,110,255,.35)';g.fillRect(r()*15|0,r()*15|0,1,1)}break;
  case T.AUROR: noisy([40,30,62],.35);for(let i=0;i<5;i++){const x=1+(r()*12|0),y=1+(r()*12|0);g.fillStyle=i%2?'#3fdf7e':'#9effc0';g.fillRect(x,y,3,3);px(x,y,'#fff')}break;
  case T.COPPER: ore([214,124,72],4);break;
  case T.GOLD: noisy([64,72,104],.3);for(let i=0;i<4;i++){const x=1+(r()*12|0),y=1+(r()*12|0);g.fillStyle='#b8860b';g.fillRect(x,y,3,2);g.fillStyle='#ffd84a';g.fillRect(x,y,2,2);px(x,y,'#fff7c0')}break;
  case T.EMBER: noisy([40,30,62],.35);for(let i=0;i<4;i++){const x=1+(r()*12|0),y=1+(r()*12|0);g.fillStyle='#a0201a';g.fillRect(x,y,3,3);g.fillStyle='#ff5a2a';g.fillRect(x,y,2,2);px(x,y,'#ffd0a0')}break;
  case T.EMBERB: noisy([90,24,20],.3);g.fillStyle='#ff7a2a';for(let i=0;i<7;i++){const x=r()*14|0,y=r()*14|0;g.fillRect(x,y,2,1);g.fillRect(x+1,y+1,1,2)}g.fillStyle='#ffd36a';for(let i=0;i<4;i++)px(r()*16|0,r()*16|0,'#ffd36a');break;
  case T.LANTERN: g.fillStyle='#5a3a22';g.fillRect(7,0,2,3);g.fillStyle='#b8693a';g.fillRect(4,3,8,2);g.fillRect(4,13,8,2);g.fillRect(4,5,1,8);g.fillRect(11,5,1,8);g.fillStyle='#ffe08a';g.fillRect(5,5,6,8);g.fillStyle='#fff6d0';g.fillRect(6,7,4,4);break;
  case T.WATER: g.fillStyle='rgba(50,120,200,.62)';g.fillRect(0,0,16,16);g.fillStyle='rgba(150,210,255,.35)';for(let i=0;i<4;i++)g.fillRect(r()*12|0,r()*15|0,4,1);break;
  case T.GRASS: dirtFill(g,r);for(let x=0;x<16;x++){const h=3+(r()*3|0);for(let y=0;y<h;y++)px(x,y,rgb(y===0?[124,196,92]:[86,160,70],(r()-.5)*.2))}break;
  case T.JGRASS: dirtFill(g,r,[96,70,52]);for(let x=0;x<16;x++){const h=4+(r()*3|0);for(let y=0;y<h;y++)px(x,y,rgb(y===0?[70,170,80]:[40,124,58],(r()-.5)*.25))}g.fillStyle='#2a8a44';g.fillRect(r()*12|0,4,2,2);break;
  case T.SNOWL: for(let x=0;x<16;x++){const h=3+Math.round(Math.sin(x/3)*.8+.3);for(let y=16-h;y<16;y++)px(x,y,y===16-h?'#ffffff':y>13?'#dde9f5':'#eef5fc')}break;
  case T.CRYST: for(const [x,h,w] of [[3,9,3],[7,13,3],[11,8,3]]){g.fillStyle='#6a5ad0';g.fillRect(x,16-h,w,h);g.fillStyle='#b8acff';g.fillRect(x,16-h,1,h);g.fillStyle='#f4eeff';g.fillRect(x+1,16-h,1,2)}break;
  case T.MOSS: dirtFill(g,r,[70,62,84]);for(let x=0;x<16;x++){const h=3+(r()*3|0);for(let y=0;y<h;y++)px(x,y,rgb(y===0?[120,236,220]:[60,170,170],(r()-.5)*.25))}for(let i=0;i<3;i++)px(r()*16|0,4+(r()*10|0),'#7af0e0');break;
  case T.GLOWCAP: g.fillStyle='#d8f0f0';g.fillRect(7,9,2,7);g.fillRect(3,12,1,4);g.fillStyle='#3ae0d0';g.fillRect(3,5,10,4);g.fillRect(5,4,6,1);g.fillStyle='#a8fff4';g.fillRect(5,5,2,1);g.fillRect(9,6,1,1);g.fillStyle='#1fa0a0';g.fillRect(3,8,10,1);g.fillStyle='#ff7ae0';g.fillRect(1,10,4,2);g.fillStyle='#ffc8f4';g.fillRect(2,10,1,1);break;
  case T.CAPSTEM: for(let y=0;y<16;y++)for(let x=4;x<12;x++)px(x,y,rgb([206,226,232],(x===4||x===11?-.25:0)+(y%5===0?-.08:0)+(r()-.5)*.1));break;
  case T.CAPTOP: for(let y=0;y<16;y++)for(let x=0;x<16;x++)px(x,y,rgb(y<3?[120,250,236]:[50,196,200],(y>12?-.3:0)+(r()-.5)*.14));for(let i=0;i<4;i++){g.fillStyle='#d8fff8';g.fillRect(r()*13|0,3+(r()*8|0),2,2)}break;
  case T.MOON: noisy([70,78,110],.2);for(let i=0;i<5;i++){const x=1+(r()*12|0),y=1+(r()*12|0);g.fillStyle='#6a5acd';g.fillRect(x,y,3,3);g.fillStyle='#c8c0ff';g.fillRect(x,y,2,2);g.fillStyle='#ffffff';g.fillRect(x,y,1,1)}break;
  case T.WEB: g.strokeStyle='rgba(235,240,250,.75)';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(16,16);g.moveTo(8,0);g.lineTo(8,16);g.moveTo(0,8);g.lineTo(16,8);g.moveTo(16,0);g.lineTo(0,16);g.stroke();g.beginPath();g.arc(8,8,3,0,7);g.stroke();g.beginPath();g.arc(8,8,6,0,7);g.stroke();break;
  case T.ACHEST: g.fillStyle='#4a2a08';g.fillRect(1,4,14,12);g.fillStyle='#d8a030';g.fillRect(2,5,12,10);g.fillStyle='#ffd86a';g.fillRect(2,5,12,3);g.fillStyle='#4a2a08';g.fillRect(1,9,14,1);g.fillStyle='#7a4a1a';g.fillRect(4,10,2,5);g.fillRect(10,10,2,5);g.fillStyle='#8af0ff';g.fillRect(7,8,2,3);g.fillStyle='#ffffff';g.fillRect(7,8,1,1);break;
  case T.RAIL: g.fillStyle='#5a3a22';for(let x=1;x<16;x+=5)g.fillRect(x,13,3,3);g.fillStyle='#3a2414';for(let x=1;x<16;x+=5)g.fillRect(x,15,3,1);g.fillStyle='#9aa0aa';g.fillRect(0,12,16,1);g.fillStyle='#d8dce2';g.fillRect(0,11,16,1);break;
  case T.CART: g.fillStyle='#2a2c34';g.fillRect(1,4,14,9);g.fillStyle='#5a5e6a';g.fillRect(2,5,12,7);g.fillStyle='#7a7e8a';g.fillRect(2,5,12,2);g.fillStyle='#3a3c44';g.fillRect(2,8,12,1);g.fillStyle='#8a6440';g.fillRect(3,2,3,3);g.fillStyle='#c8873a';g.fillRect(6,2,3,3);g.fillStyle='#2a2a30';g.fillRect(9,1,4,4);g.fillStyle='#e0a060';g.fillRect(4,2,1,1);g.fillStyle='#1a1a20';g.fillRect(3,12,4,4);g.fillRect(9,12,4,4);g.fillStyle='#9aa0aa';g.fillRect(4,13,2,2);g.fillRect(10,13,2,2);break;
  case T.CRATE: g.fillStyle='#4a2e16';g.fillRect(0,0,16,16);g.fillStyle='#b07a44';g.fillRect(1,1,14,14);g.fillStyle='#c8925a';g.fillRect(1,1,14,2);g.fillStyle='#7a4e28';g.fillRect(1,5,14,1);g.fillRect(1,10,14,1);for(let i=0;i<12;i++){g.fillStyle='#6a4220';g.fillRect(2+i,2+i,2,1)}g.fillStyle='#4a2e16';g.fillRect(2,2,1,1);g.fillRect(13,2,1,1);g.fillRect(2,13,1,1);g.fillRect(13,13,1,1);break;
  case T.BEAM: for(let y=0;y<16;y++)for(let x=3;x<13;x++)px(x,y,rgb([112,74,42],(x===3||x===12?-.45:x===4?.15:x===11?-.2:0)+((x*3+y)%7===0?-.15:0)+(r()-.5)*.1));g.fillStyle='#3a2414';g.fillRect(3,0,10,1);g.fillStyle='#8a8e96';g.fillRect(6,5,2,2);g.fillRect(6,11,2,2);break;
  case T.CHAIN: for(let y=0;y<16;y+=4){g.fillStyle='#5a5e68';g.fillRect(7,y,2,3);g.fillStyle='#9aa0aa';g.fillRect(7,y,1,2)}break;
  case T.FENCE: for(let y=0;y<16;y++)for(let x=5;x<11;x++)px(x,y,rgb([118,82,52],(x===5||x===10?-.35:x===6?.12:0)+(y%5===0?-.12:0)+(r()-.5)*.12));g.fillStyle='#5a3a22';g.fillRect(4,3,8,2);g.fillRect(4,11,8,2);break;
  case T.ROPE: for(let y=0;y<16;y++){g.fillStyle=(y%4<2)?'#c8a468':'#9a7a44';g.fillRect(7+((y>>1)%2),y,2,1)}break;
  case T.TGRASS: for(let i=0;i<7;i++){const x=1+(r()*14|0),h=3+(r()*6|0);g.fillStyle=r()<.5?'#8fae7a':'#b8cc98';g.fillRect(x,16-h,1,h);g.fillStyle='#f2f8ff';g.fillRect(x,16-h,1,1)}break;
  case T.FARM: case T.FARMW: for(let y=0;y<16;y++)for(let x=0;x<16;x++)px(x,y,rgb(id===T.FARM?[110,84,64]:[70,52,44],(y%4===0?-.3:0)+(r()-.5)*.2));if(id===T.FARMW){g.fillStyle='rgba(90,150,220,.25)';g.fillRect(0,0,16,3)}break;
  case T.CROP0: g.fillStyle='#7fbf6a';g.fillRect(5,13,1,3);g.fillRect(10,12,1,4);g.fillRect(4,13,1,1);g.fillRect(11,12,1,1);break;
  case T.CROP1: g.fillStyle='#6fae5c';for(const x of [3,6,9,12]){g.fillRect(x,9,1,7);g.fillRect(x+1,10,1,1)}break;
  case T.CROP2: g.fillStyle='#5f9e50';for(const x of [2,5,8,11,13]){g.fillRect(x,5,1,11);g.fillRect(x-1,7,1,1)}g.fillStyle='#a9c26a';for(const x of [2,8,13])g.fillRect(x,4,1,2);break;
  case T.CROP3: g.fillStyle='#b89a3a';for(const x of [2,5,8,11,13])g.fillRect(x,5,1,11);g.fillStyle='#f0cf5a';for(const x of [2,5,8,11,13]){g.fillRect(x-1,2,3,4);g.fillStyle=x%2?'#ffe27a':'#f0cf5a'}break;
  case T.NEST: g.fillStyle='#6b4a2c';g.fillRect(2,12,12,3);g.fillRect(1,11,2,2);g.fillRect(13,11,2,2);g.fillStyle='#8a6440';g.fillRect(3,12,10,1);g.fillStyle='#d8f0ff';g.fillRect(5,9,3,4);g.fillRect(9,9,3,4);g.fillStyle='#8fb8d8';g.fillRect(6,10,1,1);g.fillRect(10,11,1,1);break;
  case T.BEDT: g.fillStyle='#5a3a22';g.fillRect(0,10,16,3);g.fillRect(0,13,2,3);g.fillRect(14,13,2,3);g.fillRect(0,6,2,7);g.fillStyle='#c0303a';g.fillRect(5,8,11,3);g.fillStyle='#e0505a';g.fillRect(5,8,11,1);g.fillStyle='#f4f6fa';g.fillRect(2,8,4,3);break;
  case T.BOX: g.fillStyle='#4a2f1a';g.fillRect(1,3,14,13);g.fillStyle='#a8743f';g.fillRect(2,4,12,11);g.fillStyle='#8a5a30';g.fillRect(2,8,12,1);g.fillRect(2,4,12,1);g.fillStyle='#d8d2c4';g.fillRect(7,7,2,3);g.fillStyle='#4a2f1a';g.fillRect(1,8,14,1);break;
  case T.GLASS: g.fillStyle='rgba(190,230,255,.28)';g.fillRect(1,1,14,14);g.fillStyle='#8a5a30';g.fillRect(0,0,16,1);g.fillRect(0,15,16,1);g.fillRect(0,0,1,16);g.fillRect(15,0,1,16);g.fillRect(7,0,2,16);g.fillRect(0,7,16,2);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(2,2,1,3);g.fillRect(10,2,1,3);break;
  case T.DOORC: for(let y=0;y<16;y++)for(let x=1;x<15;x++)px(x,y,rgb([128,86,50],(x===1||x===14?-.4:x%4===1?-.18:0)+(r()-.5)*.12));g.fillStyle='#3a3f48';g.fillRect(1,2,4,2);g.fillRect(1,12,4,2);g.fillStyle='#e0b84a';g.fillRect(11,7,2,3);g.fillStyle='#5a3a20';g.fillRect(1,0,14,1);break;
  case T.DOORO: g.fillStyle='rgba(10,8,6,.55)';g.fillRect(3,0,12,16);g.fillStyle='#5a3a20';g.fillRect(14,0,2,16);g.fillRect(3,0,13,1);for(let y=0;y<16;y++)for(let x=0;x<3;x++)px(x,y,rgb([150,104,62],(x===0?-.35:x===2?.15:0)+(r()-.5)*.12));g.fillStyle='#e0b84a';g.fillRect(1,8,1,2);break;
  case T.CHEST: g.fillStyle='#24476e';g.fillRect(1,4,14,12);g.fillStyle='#5f9fd4';g.fillRect(2,5,12,10);g.fillStyle='#8fc6ef';g.fillRect(2,5,12,3);
   g.fillStyle='#24476e';g.fillRect(1,9,14,1);g.fillStyle='#f2c24e';g.fillRect(7,8,2,3);g.fillStyle='#ffffff';g.fillRect(1,3,14,2);g.fillRect(3,2,4,1);break;
 }
 return c;
}
const DOORTOP=(()=>{const c=mk(16,16),g=c.getContext('2d');g.drawImage(makeTex(T.DOORC),0,0);g.fillStyle='#6a4426';g.fillRect(4,4,8,1);g.fillRect(4,4,1,8);g.fillRect(11,4,1,8);g.fillRect(4,11,8,1);return c})();
for(const k in T){TEX[T[k]]=makeTex(T[k])}
function makeBack(id){const c=mk(16,16),g=c.getContext('2d');g.drawImage(TEX[id],0,0);g.fillStyle='rgba(6,10,24,.62)';g.fillRect(0,0,16,16);return c}
BACK[1]=makeBack(T.DIRT);BACK[6]=makeBack(T.SSTONE);BACK[2]=makeBack(T.STONE);BACK[3]=makeBack(T.DEEP);BACK[4]=makeBack(T.BRICK);BACK[5]=makeBack(T.VOID);BACK[7]=makeBack(T.PLANK);BACK[9]=(()=>{const c=mk(16,16),g=c.getContext('2d');g.drawImage(BACK[3],0,0);g.fillStyle='rgba(40,120,140,.35)';g.fillRect(0,0,16,16);const r=mulberry32(99);for(let i=0;i<5;i++){g.fillStyle=r()<.5?'rgba(120,255,230,.55)':'rgba(200,160,255,.5)';g.fillRect(r()*15|0,r()*15|0,1,1)}return c})();
BACK[10]=(()=>{const c=mk(16,16),g=c.getContext('2d');g.drawImage(BACK[2],0,0);g.fillStyle='rgba(60,38,20,.85)';g.fillRect(0,9,16,5);g.fillStyle='rgba(110,72,40,.8)';g.fillRect(0,9,16,1);g.fillStyle='rgba(20,12,6,.8)';g.fillRect(0,13,16,1);g.fillRect(5,9,1,5);return c})();
BACK[8]=(()=>{const c=mk(16,16),g=c.getContext('2d');g.drawImage(BACK[7],0,0);g.fillStyle='#3a2616';g.fillRect(1,1,14,14);g.fillStyle='#8fc6ef';g.fillRect(2,2,12,12);g.fillStyle='#c8e6fa';g.fillRect(2,2,12,4);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(3,3,3,1);g.fillRect(3,4,1,3);g.fillStyle='#3a2616';g.fillRect(7,2,2,12);g.fillRect(2,7,12,2);return c})();
const TEXR={};for(const id of [T.SNOW,T.GRASS,T.JGRASS,T.SAND,T.DIRT]){TEXR[id]=[];for(let m=1;m<4;m++){const c=mk(16,16),g=c.getContext('2d');g.drawImage(TEX[id],0,0);if(m&1){g.clearRect(0,0,3,1);g.clearRect(0,1,2,1);g.clearRect(0,2,1,1)}if(m&2){g.clearRect(13,0,3,1);g.clearRect(14,1,2,1);g.clearRect(15,2,1,1)}TEXR[id][m]=c}}
const CACTTOP=(()=>{const c=mk(16,16),g=c.getContext('2d');g.drawImage(TEX[T.CACTUS],0,0);g.clearRect(0,0,16,3);g.fillStyle='#3f8a4a';g.fillRect(6,1,4,2);g.fillRect(7,0,2,1);g.fillStyle='#5fb86a';g.fillRect(7,1,1,2);g.fillStyle='#2e6a38';g.fillRect(5,2,1,1);g.fillRect(10,2,1,1);g.fillStyle='#ff7aa8';g.fillRect(7,0,2,1);return c})();
const RIBS=(()=>{const c=mk(16,16),g=c.getContext('2d');g.fillStyle='#ece6d6';g.fillRect(1,14,14,1);for(let i=0;i<5;i++){const x=3+i*2;g.fillRect(x,10+(i===0||i===4?1:0),1,4);g.fillRect(x+1,9+(i===0||i===4?1:0),1,1)}g.fillStyle='#cfc6b0';g.fillRect(1,15,14,1);g.fillStyle='#ece6d6';g.fillRect(13,12,2,2);return c})();
const TRUNK=(()=>{const out=[];const defs=[[[84,54,38],[124,84,56],5,6],[[110,78,52],[150,110,72],4,7],[[140,126,100],[176,164,136],5,5]];
 defs.forEach(([d,l,x0,w],k)=>{for(let base=0;base<2;base++){const c=mk(16,16),g=c.getContext('2d'),r=mulberry32(k*31+base*7+3);
  for(let y=0;y<16;y++){let a=x0,b=x0+w;if(base&&y>11){a-=y-11;b+=y-11}for(let x=a;x<b;x++){const e=x===a||x===b-1,hl=x===a+1;let col=e?mixc(d,[30,20,14],.35):hl?l:d;if(k!==2&&(x-a)%3===2&&!e)col=mixc(d,[30,20,14],.2);if(k===2&&y%5===0)col=mixc(d,[60,50,40],.4);g.fillStyle=rgb(col,(r()-.5)*.08);g.fillRect(x,y,1,1)}}
  if(k===1&&!base){g.fillStyle='rgba(50,30,18,.8)';g.fillRect(x0+3,6,2,2);g.fillStyle=rgb(l);g.fillRect(x0+3,5,2,1)}
  if(k===2){g.fillStyle='#3a8a44';for(let y=0;y<16;y+=1){const vx=x0+Math.round((Math.sin(y/2.5)+1)*(w-1)/2);if(y%2)g.fillRect(vx,y,1,1)}}
  if(k===0){g.fillStyle='rgba(30,20,14,.5)';for(let i=0;i<3;i++)g.fillRect(x0+1+(r()*(w-2)|0),r()*15|0,1,2)}
  out.push(c)}});return out})();
const CRACK=(()=>{const r=mulberry32(5),stages=[],pts=[];let x=8,y=8;for(let s=0;s<5;s++){for(let i=0;i<9;i++){x=clamp(x+(r()*3|0)-1,0,15);y=clamp(y+(r()*3|0)-1,0,15);pts.push([x,y]);if(r()<.3){x=4+(r()*8|0);y=4+(r()*8|0)}}stages.push(pts.slice())}return stages})();
