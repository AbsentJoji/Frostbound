// Art: item icons and held sprites.
'use strict';
// ---------- icons ----------
const MAPS={
pick:["...HHHHHH...",".HHHHHHHHHH.","HHH....SSHHH","HH.....SS.HH","H.....SS...H",".....SS.....","....SS......","...SS.......","..SS........",".SS.........","SS..........","S..........."],
sword:["..........HH",".........HLH","........HLH.",".......HLH..","......HLH...",".....HLH....","..G.HLH.....","...GHH......","...SG.......","..S..G......",".S..........","S..........."],
stick:["..........SS",".........SS.","........SS..",".......SS...","......SS....",".....SS.....","....SS......","...SS.......","..SS........",".SS.........","SS.........."],
coal:["............","....DDDD....","..DDKDDDD...",".DDDDDDKDD..",".DKDDDDDDDD.",".DDDDKDDDDD.","..DDDDDDDKD.","..DDKDDDDD..","...DDDDDD...","....DDD....."],
ingot:["............","............","............","...LLLLLL...","..LHHHHHHL..",".LHHHHHHHHL.","LDDDDDDDDDDL","LDDDDDDDDDDL",".LLLLLLLLLL."],
gem:[".....L......","....LHL.....","...LHHHL....","..LHHHHHL...",".LHHHHHHHL..","LDDDDDDDDDL.",".LDDDDDDDL..","..LDDDDDL...","...LDDDL....","....LDL.....",".....L......"],
wool:["............","...WW.WW....","..WWWWWWWW..",".WWWLWWWWLW.","WWLWWWWWWWWW","WWWWWWLWWWWW",".WWWWWWWWWLW","..WLWWWWWWW.","...WW.WW.W.."],
meat:["............","....MMMMM...","...MMMMMMM..","..MMLMMMMMM.","..MMMMMMLMM.","..MMMMMMMMM.","...MMMMMMM..","....MMMMMB..",".......BB...","......BW....",".....WW.....","....WW......"],
coat:["...F....F...","..FFFCCFFF..",".CCCCCCCCCC.","CCCCCLCCCCCC","CC.CCLCCC.CC","CC.CCLCCC.CC","CC.CCLCCC.CC","...CCLCCC...","...CCLCCC...","...CCCCCC...","...FFFFFF..."],
pelt:["............","..PP....PP..",".PPPPPPPPPP.",".PKPPPPKPPP.","..PPPKPPPP..","..PPPPPPKP..","..PKPPPPPP..","..PPPPKPPP..",".PPPPPPPPPP.",".PP......PP."],
};
const HEADC={wood:'#b48450',stone:'#8b9098',iron:'#e3e6ea',glacite:'#5fe0ff',aurorite:'#5dff9e',fang:'#efe6d2',worm:'#8ea4d6'}, HEADL={wood:'#d8a870',stone:'#b5bac2',iron:'#ffffff',glacite:'#c8f8ff',aurorite:'#c8ffd8',fang:'#ffffff',worm:'#d8e4ff'};
function drawMap(g,map,pal,ox=2,oy=2){map.forEach((row,y)=>{for(let x=0;x<row.length;x++){const ch=row[x];if(ch!=='.'&&pal[ch]){g.fillStyle=pal[ch];g.fillRect(ox+x,oy+y,1,1)}}})}
const ICON={}, ICONURL={};
const FISHM=["............","....FF......","..BBBBBB.T..",".BBBBBBBBTT.","BBKBBBBBBBT.","BLLLLLLLBBTT","..LLLLLL.T..","............"],EELM=["............","............","...........T","BBBBBBBBBBTT","BKBBBBBBBBBT","LLLLLLLLLLL."],PUFM=["...S.S.S....","..BBBBBBB...","SBBBBBBBBB.T","BBKBBBBBBBTT","BBBBBBBBBBTT","SLLLLLLLLL.T","..LLLLLLL...","...S.S.S...."];
const FISHP={cod:['#9aa8b8','#e6ecf2','#6a7888'],salmon:['#e07a62','#f8c8b0','#b0503e'],cooked_cod:['#c8a070','#e8c898','#9a7040'],cooked_salmon:['#d08050','#f0b890','#a05a30'],koi:['#ff8a3a','#ffffff','#ff5a2a'],carp:['#ffd24a','#fff3b0','#e0a020'],puffer:['#e8e0a0','#fffbe0','#b8a860'],eel:['#6ad8e8','#d8fbff','#3a98b0']};
// ---- Icons v2: shaded pixel art with outlines, drawn at any size (icon 16px, held 24-26px) ----
const RAMP={wood:['#2e1c0e','#6e4a26','#9a6a3a','#c08a50','#e8b878'],stone:['#24262c','#5c6068','#858a92','#aab0b8','#d6dade'],iron:['#262c36','#7d8794','#b8c0ca','#e2e7ec','#ffffff'],
 glacite:['#0b2e3c','#1f8fb0','#3fd0ee','#a0f0ff','#ffffff'],aurorite:['#0b3019','#1f9a50','#3fdf7e','#a8ffc8','#ffffff'],moonstone:['#1a1440','#4a3ab0','#7a6ae8','#c8c0ff','#ffffff'],fang:['#3e3222','#a89878','#d8ccb0','#f4eee0','#ffffff'],
 worm:['#161c36','#4a5a8c','#7a90c8','#b0c4ee','#e8f0ff'],sun:['#3a1404','#c8501a','#ff8a2a','#ffd04a','#fff6d0'],
 copper:['#2e1206','#8a4220','#d2763e','#ffb07a','#ffe0c8'],opal:['#2e1238','#8a4aa0','#d07ad8','#ffb8f0','#fff3fb'],ember:['#2a0606','#8a1a10','#ff4a2a','#ffa070','#ffe0c0'],crystal:['#1c1440','#5a4ab0','#a89cff','#d8d0ff','#ffffff'],
 gold:['#3e2806','#b07a10','#f2c230','#ffe680','#fffbe0'],handle:['#2a1a0c','#5a3a1e','#8a5a32','#b07a48','#d09a60'],wrap:['#1e1410','#4a2e1c','#6e4428','#8e5a36','#b07a48']};
function pxN(N){return Array.from({length:N},()=>Array(N).fill(null))}
function outline(P,oc){const N=P.length,O=pxN(N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(P[y][x])continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<N&&Y<N&&P[Y][X]&&P[Y][X]!==oc){O[y][x]=oc;break}}}for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(O[y][x])P[y][x]=O[y][x];return P}
function paint(g,P){const N=P.length;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(P[y][x]){g.fillStyle=P[y][x];g.fillRect(x,y,1,1)}}
// diagonal space in "units": a = along (bottom-left -> top-right), c = across (+ is lower-right side). L = max along.
function diag(N,k,f){const P=pxN(N),L=(N-1)/k;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=(x-y)/k,c=(x+y-(N-1))/k;const col=f(a,c,L);if(col)P[y][x]=col}return P}
function swordP(m,N,k,o={}){const R=RAMP[m],Wr=RAMP.wrap,G=o.guard||RAMP.gold,wide=o.wide||1;
 return diag(N,k,(a,c,L)=>{const ac=Math.abs(c),p0=-L+.5,h0=p0+2.2,g0=h0+4.6,b0=g0+3,tip=L-.6;
  if(a>=b0&&a<=tip){const taper=a>tip-3?(tip-a)/3*(wide+1):wide+1;if(ac>taper)return null;if(ac>taper-1)return c<0?R[4]:R[1];if(ac<.5)return (Math.floor(a)%5===0)?R[4]:R[3];return c<0?R[3]:R[2]}
  if(a>=g0&&a<b0){if(ac<=4.2)return ac>3.3?G[1]:c<0?G[3]:G[2];return null}
  if(a>=h0&&a<g0){if(c>-.75&&c<1.25)return Math.floor(a*1.1)%2?Wr[c>.25?1:3]:Wr[c>.25?2:4];return null}
  if(a>=p0&&a<h0){if(ac<=1.3)return c<0?G[3]:G[2];return null}
  return null})}
function pickP(m,N,k){const R=RAMP[m],H=RAMP.handle;
 return diag(N,k,(a,c,L)=>{const ac=Math.abs(c),top=L-6.8;
  const ah=top-ac*ac/10.5,th=ac>=7?.9:ac>=5?1.4:1.9;
  if(ac<=8.6&&a>=ah-th&&a<=ah+th){const t=(a-(ah-th))/(2*th);return t>.72?R[4]:t>.45?R[3]:t>.2?R[2]:R[1]}
  if(a>=top-3.2&&a<=top-.2&&c>=-1.2&&c<=2.2)return a>top-1.2?R[3]:R[1];
  if(a>=-L+1&&a<=top&&c>-.75&&c<1.25)return c>.25?H[2]:H[3];
  return null})}
function axeP(m,N,k){const R=RAMP[m],H=RAMP.handle;
 return diag(N,k,(a,c,L)=>{const top=L-4.4,mid=top-4.2;
  const bc=c,du=a-mid;
  if(bc>=.5&&bc<=9){const half=2+bc*.5,edge=9-du*du/(half*half)*2.2;if(Math.abs(du)<=half&&bc<=edge){if(bc>edge-1.6)return R[4];if(bc>edge-3)return R[3];return du>0?R[2]:R[1]}}
  if(c>-2.1&&c<1.25&&a>=top-8.4&&a<=top)return c<-.75?R[3]:R[2];
  if(a>=-L+1&&a<top-8.4&&c>-.75&&c<1.25)return c>.25?H[2]:H[3];
  if(a>=top-8.4&&a<=top+1.5&&c>-.75&&c<1.25)return c>.25?H[2]:H[3];
  return null})}
function spearP(N,k){const R=RAMP.sun,H=RAMP.handle,G=RAMP.gold;return diag(N,k,(a,c,L)=>{const ac=Math.abs(c),h0=L-11;
  if(a>=h0&&a<=L){const w=a<h0+4?(a-h0+.6)*.75:(L-a)*.48;if(ac<=w+.01)return ac<=.5?(a>h0+2?R[4]:R[3]):c<0?R[3]:R[2]}
  if(a>=h0-3&&a<h0&&ac<=2)return ac>1.4?G[1]:G[3];
  if(a>=-L&&a<h0-3&&c>-.75&&c<1.25)return c>.25?H[2]:H[3];return null})}
const GEMP=["......44......",".....4433.....","....443322....","...44332221...","..4333222211..",".333322221111.","..1222221111..","...12221111...","....122111....",".....1111.....","......11......"];
const INGP=["....444444....","...43333332...","..4333333221..",".422222222111.","11111111111111",".111111111111."];
function mapP(map,R,ox,oy){const P=pxN(16);map.forEach((row,y)=>{for(let x=0;x<row.length;x++){const ch=row[x];if(ch!=='.')P[oy+y][ox+x]=R[+ch]}});return P}
// N = canvas size, k = pixels per unit (bigger k = chunkier pixels)
function toolArt(id,N,k){const it=IT[id],t=it.tool,m=id.split('_')[1];
 if(id==='spear_sun')return outline(spearP(N,k),RAMP.sun[0]);
 if(!RAMP[m])return null;
 if(t==='pick')return outline(pickP(m,N,k),RAMP[m][0]);
 if(t==='axe')return outline(axeP(m,N,k),RAMP[m][0]);
 if(t==='sword')return outline(swordP(m,N,k),RAMP[m][0]);
 return null}
function icon2(id){const it=IT[id];let P=null;
 if(['pick','axe','sword'].includes(it.tool))P=toolArt(id,16,1);
 else if(['glacite','aurorite','opal','ember','crystal'].includes(id))P=outline(mapP(GEMP,RAMP[id],1,2),RAMP[id][0]);
 else if(['iron','gold','copper'].includes(id))P=outline(mapP(INGP,RAMP[id],1,5),RAMP[id][0]);
 if(!P)return null;const c=mk(16,16);paint(c.getContext('2d'),P);return c}
// held sprites: bigger, and swords get extra blade length. grip = where the hand holds it (pixels)
const HELD={};
function heldArt(id){if(HELD[id]!==undefined)return HELD[id];const it=IT[id];let N,k;
 if(it.tool==='sword'){N=id==='spear_sun'?23:21;k=1.1}else if(it.tool==='pick'||it.tool==='axe'){N=19;k=1.12}else return HELD[id]=null;
 const P=toolArt(id,N,k);if(!P)return HELD[id]=null;const c=mk(N,N);paint(c.getContext('2d'),P);
 const L=(N-1)/k,ga=id==='spear_sun'?-L+9:it.tool==='sword'?-L+4.6:-L+L*.62,gc=.25;
 return HELD[id]={c,gx:(ga*k+gc*k+N-1)/2,gy:(gc*k-ga*k+N-1)/2}}
const ICONV2={};
const NICON={
 moonstone:[["................","......kkkk......",".....kCCWWk.....","....kCCCCWWk....","...kBCCCCCCWk...","..kBBCCCCCCCCk..","..kBBBCCCCCCCk..","..kBBBBCCCCCCk..","...kBBBBCCCCk...","....kBBBBCCk....",".....kBBBBk.....","......kkkk......"],{k:'#1a1440',B:'#4a3ab0',C:'#8a7af0',W:'#ffffff'}],
 silk:[["................","....WWWWWW......","...WGGGGGGW.....","..WG......GW....","..WG.WWWW.GW....","..WG.W..W.GW....","..WG.WWWW.GW....","..WG......GW....","...WGGGGGGWWW...","....WWWWWW..WW..",".............W.."],{W:'#f4f6fa',G:'#b8c0d0'}],
 glow_gel:[["................","................",".....kkkkk......","....kCCWCCk.....","...kCCWWCCCk....","..kCCCCCCCCCk...","..kCCCCCCCCCk...","..kBCCCCCCCBk...","...kBBBBBBBk....","....kkkkkkk....."],{k:'#0a4a48',B:'#1fa0a0',C:'#3ae0d0',W:'#d8fff8'}],
 geode:[["................","......kkkk......","....kkSSSSkk....","...kSSSSSSSSk...","..kSSkkkkkSSSk..","..kSkPPCPPkSSk..","..kSkPCWCPkSSk..","..kSkPPCPPkSk...","..kSSkkkkkSSk...","...kSSSSSSSk....","....kkkkkkk....."],{k:'#2a2a30',S:'#8a8e98',P:'#9a5ad8',C:'#c8a0ff',W:'#ffffff'}],
 spelunk:[["................","......kkk.......","......kWk.......","......kkk.......",".....kGGGk......","....kGYYYGk.....","...kGYYWYYGk....","...kGYYYYYGk....","...kGYYYYYGk....","....kGGGGGk.....",".....kkkkk......"],{k:'#2a2a30',W:'#e8e0d0',G:'#c89a30',Y:'#ffd84a'}],
 miner_helm:[["................","......kWWk......","......kYYk......","....kkkkkkkk....","...kOOOOOOOOk...","..kOOOOOOOOOOk..","..kOOOOOOOOOOk..","..kDDDDDDDDDDk..","kkkkkkkkkkkkkkkk","kDDDDDDDDDDDDDDk"],{k:'#2a2010',W:'#ffffff',Y:'#ffe06a',O:'#f0b030',D:'#b07a18'}],
 lucky_coin:[["................",".....kkkkkk.....","....kYYYYYYk....","...kYYGGGGYYk...","...kYGYYGYGYk...","...kYGGGGGGYk...","...kYYGYYGYYk...","...kYYGGGGYYk...","....kYYYYYYk....",".....kkkkkk....."],{k:'#5a3a08',Y:'#ffd04a',G:'#3fbf6e'}]};
function makeIcon(id){
 {const v=icon2(id);if(v){ICONV2[id]=1;return v}}
 const c=mk(16,16),g=c.getContext('2d'),it=IT[id];
 if(NICON[id]){drawMap(g,NICON[id][0],NICON[id][1],0,0);return c}
 if(id==='spear_sun'){g.strokeStyle='#8a5a32';g.lineWidth=2;g.beginPath();g.moveTo(2,14);g.lineTo(11,5);g.stroke();drawMap(g,["..FF.",".FYYF","FYWYF","FYYF.",".FF.."],{F:'#ff6a1a',Y:'#ffc83a',W:'#fff6d0'},10,0);g.fillStyle='#c9a640';g.fillRect(8,7,2,2)}
 else if(id==='fire_arrow'){drawMap(g,[".........FFF","........FYYF",".........FYF","........S..F",".......S....","......S.....",".....S......","....S.......","WW.S........","WWS.........",".WW........."],{S:'#9a6a3a',F:'#ff6a1a',Y:'#ffd84a',W:'#ffffff'})}
 else if(it.tool==='pick'||it.tool==='sword'){const k=id.split('_')[1];drawMap(g,MAPS[it.tool],{H:HEADC[k],L:HEADL[k],S:'#8a5a32',G:'#5a3d22'})}
 else if(id==='stick')drawMap(g,MAPS.stick,{S:'#8a5a32'});
 else if(id==='coal')drawMap(g,MAPS.coal,{D:'#2b2b31',K:'#62626e'});
 else if(id==='iron')drawMap(g,MAPS.ingot,{L:'#7d8590',H:'#f4f6f8',D:'#b9c0c8'});
 else if(id==='glacite')drawMap(g,MAPS.gem,{L:'#1a7fa0',H:'#d6faff',D:'#4fd3f2'});
 else if(id==='opal')drawMap(g,MAPS.gem,{L:'#8a4aa0',H:'#fff3fb',D:'#ff9fe0'});
 else if(id==='copper')drawMap(g,MAPS.ingot,{L:'#7a3d1e',H:'#ffb07a',D:'#d2763e'});
 else if(id==='gold')drawMap(g,MAPS.ingot,{L:'#8a6a10',H:'#fff3a0',D:'#f2c230'});
 else if(id==='ember')drawMap(g,MAPS.gem,{L:'#6a1010',H:'#ffd0a0',D:'#ff4a2a'});
 else if(id==='amulet'){g.fillStyle='#c9a640';g.fillRect(4,1,1,6);g.fillRect(11,1,1,6);g.fillRect(5,0,6,1);drawMap(g,MAPS.gem,{L:'#8a6a10',H:'#fffbe0',D:'#ffcc33'},2,5)}
 else if(id==='yeti_fur')drawMap(g,MAPS.pelt,{P:'#f4f8ff',K:'#9fb4cf'});
 else if(id==='coat_yeti')drawMap(g,MAPS.coat,{C:'#eef4ff',F:'#bcd3ef',L:'#7f97b8'});
 else if(id==='copper_ore'){g.drawImage(TEX[T.COPPER],2,2,12,12)}
 else if(id==='gold_ore'){g.drawImage(TEX[T.GOLD],2,2,12,12)}
 else if(id==='lantern'){g.drawImage(TEX[T.LANTERN],0,0)}
 else if(it.armor!=null){const M=[["..HHHHHHHH..",".HHHHHHHHHH.","HHLLLLLLLLHH","HHL......LHH","HH........HH","HH........HH","HH........HH"],["..HH....HH..",".HHHHHHHHHH.","HHHHLLLLHHHH","HHHHLLLLHHHH","HH.HHHHHH.HH","HH.HHHHHH.HH","...HHHHHH...","...HHHHHH...","...HHHHHH..."],["............","..HH....HH..","..HH....HH..","..HH....HH..","..HH....HH..",".HHH...HHH..","HHHH..HHHH..","HHHH..HHHH.."]][it.armor];
  const C={leather:['#9a6a3e','#c8925a'],penguin:['#2a3040','#ff9d2e'],fur:['#c9b48f','#f4efe4'],iron:['#b9c0c8','#ffffff'],glacite:['#3fc3e2','#c8f8ff'],aurorite:['#3fdf7e','#b0ffcc']}[it.mat];drawMap(g,M,{H:C[0],L:C[1]},2,3)}
 else if(id==='wings')drawMap(g,["............","W..........W","WW........WW","WWW......WWW",".WWWW..WWWW.","..WWWGGWWW..","...WWGGWW...","....W..W....","...........L","............"],{W:'#dff4ff',G:'#5fe0ff',L:'#fff'},2,3);
 else if(id==='claws')drawMap(g,["..C..C..C...","..C..C..C...",".CC.CC.CC...",".C..C..C....","LLLLLLLLL...","LLLLLLLLLL..","LBBBBBBBBL..","LLLLLLLLLL.."],{C:'#cfefff',L:'#7a5a3a',B:'#5a3e28'},2,3);
 else if(id==='swift')drawMap(g,["....BBBB....","....BBBB....","....BBBB....","....BBBBW...","..WBBBBBBW..",".WWBBBBBBBB.","..BBBBBBBBBB","..YYYYYYYYYY"],{B:'#3a6fd8',W:'#e8f6ff',Y:'#ffd84a'},2,3);
 else if(id==='glow')drawMap(g,["....YYYY....","..YYWWWWYY..",".YWWWWWWWWY.",".YWWWWWWWWY.",".YWWWWWWWWY.","..YYWWWWYY..","....YYYY...."],{Y:'#ffd84a',W:'#fffbe0'},2,4);
 else if(id==='lens')drawMap(g,["...GGGG.....","..GBBBBG....",".GBWBBBBG...",".GBBBBBBG...",".GBBBBBBG...","..GBBBBG....","...GGGGSS...","........SS..",".........SS."],{G:'#c9a640',B:'#7cc6ff',W:'#fff',S:'#6b4a2c'},2,3);
 else if(id==='hook')drawMap(g,["........GGG.","..........G.","....GG....G.","...G.....G..","...G...GG...","....GGG.....","....S.......","...S........","..S.........",".S..........","S..........."],{G:'#c9ced6',S:'#d8c8a8'});
 else if(id==='bow')drawMap(g,["....SS......","..SS..W.....",".S.....W....",".S......W...","S.......W...","S........W..","S........W..","S.......W...",".S......W...",".S.....W....","..SS..W.....","....SS......"],{S:'#9a6a3a',W:'#f4f6fa'});
 else if(id==='arrow')drawMap(g,[".........GGG","..........GG",".........S.G","........S...",".......S....","......S.....",".....S......","....S.......","WW.S........","WWS.........",".WW.........","............"],{S:'#9a6a3a',G:'#9aa3ad',W:'#ffffff'});
 else if(id==='seeds')drawMap(g,["............","...Y....Y...",".....Y......","..Y.....Y...","......Y.....","...Y.Y...Y..",".Y......Y...","....Y.Y.....","..Y......Y.."],{Y:'#d8b868'});
 else if(id==='grain')drawMap(g,["..Y..Y..Y...",".YYY.YY.YY..",".YY.YYY.YY..","..YYYYYYY...","...SSSSS....","...SSSSS....","....SSS.....","....SSS.....","...S.S.S....","..S..S..S...","..S..S..S..."],{Y:'#f0cf5a',S:'#b89a3a'});
 else if(id==='bread')drawMap(g,["............","...BBBBBB...",".BBLLBLLBBB.","BBLBBLBBLBBB","BBBBBBBBBBBB","BBBBBBBBBBBB",".DDDDDDDDDD."],{B:'#c8873a',L:'#f0c070',D:'#8a5420'},2,4);
 else if(id==='egg'||id==='cooked_egg'){if(id==='egg')drawMap(g,["....EEE.....","...EEEEE....","..EEEEDEE...","..EEEEEEE...","..EDEEEEE...","..EEEEEDE...","...EEEEE....","....EEE....."],{E:'#d8f0ff',D:'#8fb8d8'},2,3);else drawMap(g,["...WWWWW....","..WWWWWWWW..",".WWWYYYWWWW.",".WWYYYYYWWW.",".WWWYYYWWW..","..WWWWWWW...","....WWW....."],{W:'#ffffff',Y:'#ffc83a'},2,3)}
 else if(id==='poultry')drawMap(g,MAPS.meat,{M:'#f0b0a0',L:'#ffd8cc',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='cooked_poultry')drawMap(g,MAPS.meat,{M:'#c07a3a',L:'#e8a860',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='string')drawMap(g,["........WW..",".......W..W.","......W.....",".....W......","....W.......","...W........","..W..W......","..W.W.......","...W........"],{W:'#f4f6fa'},2,3);
 else if(id==='hoe')drawMap(g,MAPS.pick.map((r,i)=>i<2?r.replace(/H/g,i?'.':'H').slice(0,7)+'.....':r.replace(/H/g,'.')),{H:'#9aa3ad',S:'#8a5a32'}),drawMap(g,["HHHHH","HH..."],{H:'#9aa3ad'},2,2);
 else if(id==='can')drawMap(g,["............","...CCCC.....","..C....C....",".CCCCCCCC..S",".CCCCCCCC.S.",".CCLCCCCCS..",".CCLCCCCC...",".CCCCCCCC...",".CCCCCCCC..."],{C:'#d2763e',L:'#ffb07a',S:'#d2763e'},2,3);
 else if(id==='shears')drawMap(g,["..........G.",".........GG.","........GG..",".......GG...","......GG....",".....GG.....","..RRGG......",".R..RG......",".R..R.R.....","..RR..R.....","......R.....","....RR......"],{G:'#c9ced6',R:'#c0303a'});
 else if(id==='bed'){g.drawImage(TEX[T.BEDT],0,-2)}
 else if(id==='aurorite')drawMap(g,MAPS.gem,{L:'#1f7a44',H:'#d8ffe6',D:'#3fdf7e'});
 else if(id==='feather')drawMap(g,MAPS.stick,{S:'#cfeeff'}),drawMap(g,MAPS.stick,{S:'#ffffff'},3,1);
 else if(id==='charm'){drawMap(g,MAPS.gem,{L:'#6d7a8a',H:'#ffffff',D:'#dfe9f2'});g.fillStyle='#cfeeff';g.fillRect(1,6,3,1);g.fillRect(12,6,3,1)}
 else if(id==='wool')drawMap(g,MAPS.wool,{W:'#f4f6fa',L:'#c4ccda'});
 else if(id==='mutton')drawMap(g,MAPS.meat,{M:'#e0707a',L:'#f5b0b5',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='cooked')drawMap(g,MAPS.meat,{M:'#9c5a32',L:'#cf8a55',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='coat_wool')drawMap(g,MAPS.coat,{C:'#e3dccb',F:'#ffffff',L:'#a89f8c'});
 else if(id==='coat_fur')drawMap(g,MAPS.coat,{C:'#c4a986',F:'#ffffff',L:'#6d5a44'});
 else if(id==='pelt')drawMap(g,MAPS.pelt,{P:'#dfe3e8',K:'#4a4f5a'});
 else if(id==='iron_ore'){g.drawImage(TEX[T.IRON],2,2,12,12)}
 else if(id==='door'){g.drawImage(DOORTOP,3,0,10,8);g.drawImage(TEX[T.DOORC],3,8,10,8)}
 else if(id==='torch'){g.drawImage(TEX[T.TORCH],0,0)}
 else if(id==='campfire'){g.drawImage(TEX[T.FIRE],0,0);g.fillStyle='#ff8a2a';g.fillRect(5,6,6,6);g.fillStyle='#ffe07a';g.fillRect(6,8,4,4)}
 else if(id==='beef')drawMap(g,MAPS.meat,{M:'#c8404a',L:'#e8808a',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='steak')drawMap(g,MAPS.meat,{M:'#7a4426',L:'#b0703e',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='pork')drawMap(g,MAPS.meat,{M:'#f0a0a8',L:'#ffd0d4',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='cooked_pork')drawMap(g,MAPS.meat,{M:'#c08050',L:'#e8b070',B:'#f0e6d8',W:'#f6efe2'});
 else if(id==='leather')drawMap(g,MAPS.pelt,{P:'#9a6a3e',K:'#6a4426'});
 else if(id==='penguin_hide')drawMap(g,MAPS.pelt,{P:'#2a3040',K:'#f4f6fa'});
 else if(id==='bone')drawMap(g,MAPS.stick,{S:'#ece6d6'}),drawMap(g,["WW..........","WW.........."],{W:'#ece6d6'},1,9),drawMap(g,["..........WW","..........WW"],{W:'#ece6d6'},3,0);
 else if(id==='bone_meal')drawMap(g,["............","....WWW.....","..WWWWWWW...",".WWWLWWWWW..","WWWWWWWLWWW.","WWLWWWWWWWW.",".WWWWWWWWW.."],{W:'#f4f0e6',L:'#cfc8b6'},2,5);
 else if(id==='banana')drawMap(g,["..........B.",".........YB.","........YY..",".......YY...","......YYY...","....YYYY....","..YYYYY.....",".YYYY.......","..YY........"],{Y:'#ffd84a',B:'#6b4a2c'},2,3);
 else if(id==='apple')drawMap(g,[".....S......","....SL......","..RRRRRRR...",".RRWRRRRRR..",".RWRRRRRRR..",".RRRRRRRRR..",".RRRRRRRRR..","..RRRRRRR...","...RR.RR...."],{R:'#d8343e',W:'#ff9aa0',S:'#6b4a2c',L:'#4fae4a'},2,2);
 else if(id==='rope')drawMap(g,["....RR......","...R..R.....","...R..R.....","....RR......","....R.......",".....R......","....R.......",".....R......","....R.......",".....R......","....R.......",".....RR....."],{R:'#c8a468'},2,2);
 else if(id==='crystal')drawMap(g,MAPS.gem,{L:'#5a4ab0',H:'#f0e8ff',D:'#a89cff'});
 else if(id.startsWith('potion_')){const L={potion_small:['#ff5a6a','#ffb0b8'],potion_half:['#e8283e','#ff8a98'],potion_full:['#b0102a','#ff6a7a'],potion_gold:['#ffc83a','#fff0a0']}[id];drawMap(g,id==='potion_small'?["............","....CC......","...WWWW.....","....WW......","...WLLW.....","..WLHLLW....","..WLLLLW....","...WWWW....."]:id==='potion_half'?["....CC......","...WWWW.....","....WW......","...WLLW.....","..WLHLLW....",".WLLLLLLW...",".WLLLLLLW...","..WLLLLW....","...WWWW....."]:["....CC......","...WWWW.....","....WW......","....WW......","..WWLLWW....",".WLHLLLLW...","WLLLLLLLLW..","WLLLLLLLLW..",".WLLLLLLW...","..WWWWWW...."],{C:'#8a5a32',W:'#dfeefa',L:L[0],H:L[1]},2,id==='potion_small'?4:2)}
 else if(id==='frost_heart')drawMap(g,[".XX.XX.","XHXXXXX","XHXXXXD","XXXXXXD",".XXXXD.","..XXD..","...D..."],{X:'#ff4a6a',H:'#ffc0cc',D:'#c02848'},2.5,3);
 else if(FISHP[id]){const [b,l,t]=FISHP[id];drawMap(g,id==='eel'?EELM:id==='puffer'?PUFM:FISHM,{B:b,L:l,T:t,F:t,K:'#1d2230',S:'#8a8050'},2,4);if(id==='koi')drawMap(g,["...WW...","..WWW..."],{W:'#ffffff'},4,6)}
 else if(id==='rod')drawMap(g,["..........PP",".........PP.","........PP.L",".......PP..L","......PP...L",".....PP....L","....PP.....L","...PP......L","..RP.......L",".RRP.......B","PP.........B","P..........."],{P:'#8a5a32',L:'#e8eef4',B:'#e8383a',R:'#9aa3ad'});
 else if(id==='old_boot')drawMap(g,["............","..BBBB......","..BBBB......","..BlBB......","..BBBB......","..BBBBBBB...",".BBBBBBBBB..",".ddddddddd.."],{B:'#5a4a3a',l:'#7a6a5a',d:'#3a2a1e'},2,4);
 else if(id==='backpack'||id==='big_pack'){const P2=id==='big_pack'?{B:'#b89470',l:'#e6d3b4',d:'#7d5f42',a:'#c0c8d0',r:'#5a7aa8'}:{B:'#8a5a34',l:'#b07a48',d:'#5a3a20',a:'#e0b84a',r:'#8a5a34'};drawMap(g,["..rrrrrrr...","...dddd.....","..d....d....",".BBBBBBBBB..",".BllllllBB..",".BaaaaaaaB..",".BBBBaBBBB..",".BBBBBBBBB..",".BBddddBBB..",".BBdBBdBBB..",".BBddddBBB..",".BBBBBBBBB.."],P2,2,2)}
 else if(id==='cactus')drawMap(g,["....GG......","...GLGG.....","...GLGG..GG.","...GLGG..LG.","GG.GLGG..LG.","GL.GLGGGGGG.","GLGGLGG.....","GGGGLGG.....","...GLGG.....","...GLGG.....","...GLGG.....","...GGGG....."],{G:'#3f8a4a',L:'#5fb86a'},2,2);
 else if(id==='alpha_fang')drawMap(g,["...WWW......","..WWWWW.....","..WWWWLW....","...WWWWL....","...WWWWL....","....WWWL....","....WWL.....",".....WL.....",".....W......"],{W:'#f4efe0',L:'#c8bca0'},3,3);
 else if(id==='titan_core'){drawMap(g,MAPS.gem,{L:'#1a5a8a',H:'#ffffff',D:'#3fe0ff'});g.fillStyle='rgba(127,216,255,.5)';g.fillRect(1,7,2,2);g.fillRect(13,7,2,2);g.fillRect(7,1,2,2)}
 else if(id==='wraith_veil')drawMap(g,["...PPPPP....","..PPGGGPP...",".PPG...GPP..",".PG.....GP..",".GG.....GG..","GGA.....AGG.","GAA.....AAG.","AA.A...A.AA.","A...A.A...A."],{P:'#5a3a9a',G:'#3fbf9a',A:'#8affc8'},2,3);
 else if(id==='worm_scale')drawMap(g,["....BBBB....","..BBLLLLBB..",".BLLLLLLLLB.",".BLLBBBBLLB.","BLLB....BLLB","BLB......BLB",".B........B."],{B:'#5a6c9c',L:'#a8bce8'},2,4);
 else if(id==='horn')drawMap(g,["..........BB","........BBWB",".......BWWB.","......BWWB..","....BBWWB...","..BBWWWB....",".BWWWBB.....","BWWBB.......","BBB........."],{B:'#6a4a2a',W:'#e8dcc0'},2,3);
 else if(id==='titan_idol')drawMap(g,["...LLLLL....","...LCLCL....","...LLLLL....",".LLLLLLLLL..",".LL.LOL.LL..",".LL.LLL.LL..","...LLLLL....","...LL.LL....","..DDDDDDD..."],{L:'#8fd0ee',C:'#3fe0ff',O:'#e8fbff',D:'#4f7a9a'},2,3);
 else if(id==='aurora_lantern')drawMap(g,["....EEE.....","...EEWEE....","..EEWEELE...","..EEEELEE...",".EELEEEEEE..",".EEEEEELEE..",".EEEEEEEEE..","..EEEEEEE...","...EEEEE...."],{E:'#9fd8f4',W:'#ffffff',L:'#4a8ac0'},2,3);else if(false)drawMap(g,["....GGGG....","...G....G...","..GGGGGGGG..","..GAAPAAG...","..GAPPPAG...","..GAAPAAG...","..GGGGGGGG..","...GGGGGG..."],{G:'#c9a640',A:'#8affc8',P:'#d8a8ff'},2,4);
 else if(id==='worm_bait')drawMap(g,MAPS.meat,{M:'#c8404a',L:'#e8808a',B:'#ff7a2a',W:'#ffd08a'});
 else if(it.block!=null){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(2,2,13,13);g.drawImage(TEX[it.block],1,1,13,13)}
 return c;
}
// give the older hand-drawn icons the same look as the new ones: soft shading plus a dark outline
function polishIcon(c){const g=c.getContext('2d'),d=g.getImageData(0,0,16,16),A=d.data,al=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&A[(y*16+x)*4+3]>100;
 let r=0,gg=0,b=0,n=0;for(let i=0;i<256;i++)if(A[i*4+3]>100){r+=A[i*4];gg+=A[i*4+1];b+=A[i*4+2];n++}if(!n)return c;r/=n;gg/=n;b/=n;
 const O=new Uint8ClampedArray(A);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=(y*16+x)*4;
  if(al(x,y)){let k=0;if(!al(x-1,y)||!al(x,y-1))k=.22;else if(!al(x+1,y)||!al(x,y+1))k=-.22;if(k){for(let j=0;j<3;j++)O[i+j]=k>0?A[i+j]+(255-A[i+j])*k:A[i+j]*(1+k)}}
  else if(al(x-1,y)||al(x+1,y)||al(x,y-1)||al(x,y+1)){O[i]=r*.25;O[i+1]=gg*.25;O[i+2]=b*.3+8;O[i+3]=255}}
 d.data.set(O);g.putImageData(d,0,0);return c}
for(const id in IT){let c=makeIcon(id);if(!ICONV2[id]&&IT[id].block==null)c=polishIcon(c);ICON[id]=c;ICONURL[id]=c.toDataURL()}
const HEART=["XX.XX","XXXXX","XXXXX",".XXX.","..X.."];
