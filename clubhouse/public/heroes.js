// Pixel sci-fi troopers. One 20x25 template, recoloured and decorated per hero.
{
const T=[
"....................",
"....................",
".......KKKKKK.......",
".....KKHHHHHHKK.....",
"....KHHHHHHHHHhK....",
"...KHHHHHHHHHHHhK...",
"...KHHHGGHHHHHHhK...",
"..KHHHHHHHHHHHHHhK..",
"..KHHKKKKKKKKKKHhK..",
"..KHKVVVVVVVVvvKhK..",
"..KHKVVVVVVVVVvKhK..",
"..KhHKKKKKKKKKKHhK..",
"...KhHHHdddddHHhK...",
"....KKhhhhhhhhKK....",
"...KSSKHHHHHHKSSK...",
"..KHHSKHHGGHHKSHHK..",
"..KHhSKHHGGHHKShhK..",
"..KHhKSSSSSSSSKhhK..",
"..KSSKBBBBBBBBKSSK..",
"..KGGKLLLLLLLLKGGK..",
"...KK.KLLLKLLLK.KK..",
"......KLLLKLLLK.....",
"......KhhhKhhhK.....",
".....KllllKllllK....",
".....KKKKKKKKKKK....",
];
const P=(o)=>Object.assign({K:'#07090d',H:'#e8edf2',h:'#aab4bf',d:'#6b7785',V:'#16202c',v:'#4cc9ff',S:'#2a3340',B:'#4a5361',L:'#d5dbe2',l:'#2a3340',G:'#3d8bff'},o);
// extra pixels: [x,y,colorKey]
const antenna=[[15,0,'K'],[15,1,'G'],[15,2,'K'],[14,3,'K']];
const crest=[[8,1,'K'],[9,1,'K'],[10,1,'K'],[11,1,'K'],[8,2,'G'],[9,2,'G'],[10,2,'G'],[11,2,'G'],[9,0,'K'],[10,0,'K']];
const ears=[[2,8,'G'],[2,9,'G'],[17,8,'G'],[17,9,'G']];
const fullVisor=[];for(let x=5;x<15;x++){fullVisor.push([x,9,'v']);}
const cross=[[9,14,'W'],[10,14,'W'],[8,15,'W'],[9,15,'W'],[10,15,'W'],[11,15,'W'],[8,16,'W'],[9,16,'W'],[10,16,'W'],[11,16,'W'],[9,17,'W'],[10,17,'W']];
const HEROES=[
 {id:'trooper',name:'Trooper',role:'Front line',pal:P({})},
 {id:'pilot',name:'Pilot',role:'Fast mover',pal:P({H:'#3b4352',h:'#2a303b',d:'#1d222a',L:'#5d6b54',S:'#4a5a42',l:'#22281f',G:'#e2a35c',v:'#ffb86b'}),add:ears},
 {id:'medic',name:'Medic',role:'Keeps you up',pal:P({G:'#c96a62',v:'#7fe3d6',W:'#c9524a'}),add:cross},
 {id:'engineer',name:'Engineer',role:'Builds things',pal:P({H:'#c7a24c',h:'#987a33',d:'#6d5823',G:'#4cc9ff',L:'#8a7a5a',S:'#3a342a',l:'#26221b'})},
 {id:'scout',name:'Scout',role:'Eyes forward',pal:P({H:'#5b7655',h:'#425a3d',d:'#2f412b',L:'#6e8467',S:'#2d3a2a',G:'#9bc26b',v:'#a8f0ff'}),add:antenna},
 {id:'android',name:'Android',role:'Never sleeps',pal:P({H:'#b9c5d2',h:'#8794a3',d:'#5d6875',V:'#1d6fa8',v:'#c9f3ff',S:'#39424e',G:'#4cc9ff'}),add:fullVisor},
 {id:'commander',name:'Commander',role:'Leads the squad',pal:P({H:'#273c5e',h:'#1b2b45',d:'#121d30',L:'#34507a',S:'#1b2433',G:'#d6ad55',v:'#7fb8ff'}),add:crest},
 {id:'phantom',name:'Phantom',role:'Unseen',pal:P({H:'#2b303a',h:'#1e222a',d:'#14171c',L:'#3a404c',S:'#181b21',l:'#101216',G:'#8b7bff',V:'#0c0e12',v:'#a99bff'})},
];
// Customisation palettes (index stored per player)
const ARMOR=[
 {n:'Snow',H:'#e8edf2',h:'#aab4bf',d:'#6b7785',L:'#d5dbe2'},
 {n:'Graphite',H:'#3b4352',h:'#2a303b',d:'#1d222a',L:'#4a5262'},
 {n:'Olive',H:'#5b7655',h:'#425a3d',d:'#2f412b',L:'#6e8467'},
 {n:'Sand',H:'#c7a24c',h:'#987a33',d:'#6d5823',L:'#b59a62'},
 {n:'Navy',H:'#273c5e',h:'#1b2b45',d:'#121d30',L:'#34507a'},
 {n:'Silver',H:'#b9c5d2',h:'#8794a3',d:'#5d6875',L:'#a5b1be'},
 {n:'Rust',H:'#8a4b3c',h:'#6a3529',d:'#4a241c',L:'#9a5c4b'},
 {n:'Teal',H:'#2f6f6a',h:'#22524e',d:'#173936',L:'#3d827c'},
 {n:'Violet',H:'#4b3f7a',h:'#372e5c',d:'#251f40',L:'#5c4f8f'},
 {n:'Shadow',H:'#2b303a',h:'#1e222a',d:'#14171c',L:'#3a404c'},
];
const VISOR=[
 {n:'Cyan',v:'#4cc9ff'},{n:'Amber',v:'#ffb86b'},{n:'Mint',v:'#7fe3d6'},{n:'Violet',v:'#a99bff'},
 {n:'Lime',v:'#b6e36b'},{n:'Rose',v:'#ff9db0'},{n:'White',v:'#f2f6fa'},{n:'Ice',v:'#c9f3ff'},
];
const ACCENT=[
 {n:'Blue',g:'#3d8bff'},{n:'Orange',g:'#e2a35c'},{n:'Red',g:'#c96a62'},{n:'Gold',g:'#d6ad55'},
 {n:'Green',g:'#9bc26b'},{n:'Purple',g:'#8b7bff'},{n:'Cyan',g:'#4cc9ff'},{n:'Silver',g:'#c3ccd6'},
];
const BG=[
 {n:'Blue',bg:'linear-gradient(#1f5fa0,#163e6b)',bd:'#4cc9ff'},
 {n:'Night',bg:'linear-gradient(#1a2233,#10151f)',bd:'#3d5a80'},
 {n:'Teal',bg:'linear-gradient(#1d5f63,#123e42)',bd:'#5fd6c9'},
 {n:'Violet',bg:'linear-gradient(#3e2f72,#271d4c)',bd:'#a99bff'},
 {n:'Olive',bg:'linear-gradient(#3c5a32,#263a20)',bd:'#9bc26b'},
 {n:'Ember',bg:'linear-gradient(#6a3328,#40201a)',bd:'#e2a35c'},
 {n:'Steel',bg:'linear-gradient(#45505e,#2b333d)',bd:'#c3ccd6'},
 {n:'Void',bg:'linear-gradient(#0e1015,#050608)',bd:'#4cc9ff'},
];

// ---- Shop gear (worn items live in the hero as x:[ids]); rarity gives the tile its border colour ----
const RAR={common:{n:'Common',c:'#9aa5b1'},rare:{n:'Rare',c:'#4c9aff'},epic:{n:'Epic',c:'#b06bff'},legendary:{n:'Legendary',c:'#ffc83d'}};
const RK=['common','rare','epic','legendary'];
const R=(x,y,w,h,f,e)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${e||''}/>`;
const AN=(a,v,d)=>`<animate attributeName="${a}" values="${v}" dur="${d}s" repeatCount="indefinite"/>`;
const pulse=(x,y,w,h,f,d)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}">${AN('opacity','1;.45;1',d||1.2)}</rect>`;
const sword=c=>`<g>${R(16,6,3,11,c[0],' opacity=".28"')}${R(17,6,1,11,c[1])}${R(17,5,1,1,c[1])}${R(15,17,5,1,'#6b7785')}${R(17,18,1,3,'#2a3340')}${R(17,21,1,1,c[0])}${pulse(16,6,3,11,c[0],.9)}</g>`;
// pal: recolours the trooper; back: drawn behind; front: drawn on top; wide: needs the roomy canvas
const GEAR={
 g_visor_orange:{r:'common',pal:{v:'#ff8a2b'}},
 g_visor_green:{r:'common',pal:{v:'#5dff7a'}},
 g_visor_pink:{r:'common',pal:{v:'#ff6bd6'}},
 g_blaster:{r:'common',wide:1,front:R(16,16,4,2,'#4a5361')+R(16,16,4,1,'#8794a3')+R(16,18,1,2,'#2a3340')+R(20,16,2,1,'#aab4bf')+R(22,16,1,1,'#ffb86b')},
 g_baton:{r:'common',wide:1,front:R(16,7,3,9,'#7ff0ff',' opacity=".25"')+R(17,7,1,9,'#c9f9ff')+R(16,16,3,1,'#6b7785')+R(17,17,1,4,'#2a3340')+pulse(16,7,3,9,'#7ff0ff',1)},
 g_flash:{r:'common',wide:1,front:'<polygon points="22,15 28,12 28,22 22,19" fill="#fff6b0" opacity=".3">'+AN('opacity','.15;.35;.15',1.6)+'</polygon>'+R(16,16,4,2,'#3a404c')+R(20,15,2,4,'#d5dbe2')+R(22,16,1,2,'#fff6b0')},
 g_plasma:{r:'rare',wide:1,front:R(13,17,3,2,'#2a3340')+R(15,16,8,2,'#3a4a66')+R(15,16,8,1,'#5a74a0')+R(23,16,3,1,'#6fe8ff')+R(16,18,1,2,'#2a3340')+pulse(18,15,4,1,'#34e5ff',.8)+pulse(24,15,2,1,'#34e5ff',.8)},
 g_ray:{r:'rare',wide:1,front:R(15,14,2,1,'#c9d3de')+R(16,15,5,3,'#c9d3de')+R(16,15,5,1,'#fff')+R(16,18,1,2,'#6b7785')+R(21,16,2,1,'#ff6bd6')+R(18,16,2,1,'#ff6bd6')+'<rect x="23" y="16" width="2" height="1" fill="#7dff6b">'+AN('x','23;28','.9')+AN('opacity','1;0','.9')+'</rect>'},
 g_jetpack:{r:'rare',wide:1,back:R(-1,12,2,8,'#6b7785')+R(18,12,2,8,'#6b7785')+R(-1,12,2,1,'#aab4bf')+R(18,12,2,1,'#aab4bf')+R(1,14,1,1,'#2a3340')+R(18,14,1,1,'#2a3340')+R(-1,20,2,1,'#2a3340')+R(18,20,2,1,'#2a3340')
  +['-1,21 1,21 0','18,21 20,21 19'].map(t=>{const[a,b,c]=t.split(' ');const[x1]=a.split(','),[x2]=b.split(','),cx=c;return `<polygon fill="#ff8a2b" points="${x1},21 ${x2},21 ${cx},25">${AN('points',`${x1},21 ${x2},21 ${cx},25;${x1},21 ${x2},21 ${cx},28;${x1},21 ${x2},21 ${cx},25`,.35)}</polygon><polygon fill="#ffe27a" points="${+x1+.5},21 ${+x2-.5},21 ${cx},23">${AN('points',`${+x1+.5},21 ${+x2-.5},21 ${cx},23;${+x1+.5},21 ${+x2-.5},21 ${cx},25.5;${+x1+.5},21 ${+x2-.5},21 ${cx},23`,.35)}</polygon>`}).join('')},
 g_sword_blue:{r:'epic',wide:1,front:sword(['#3d8bff','#bfe0ff'])},
 g_sword_red:{r:'epic',wide:1,front:sword(['#ff3d3d','#ffc4c4'])},
 g_sword_green:{r:'epic',wide:1,front:sword(['#3dff6a','#c8ffd4'])},
 g_sword_purple:{r:'epic',wide:1,front:sword(['#b06bff','#e6ccff'])},
 g_sword_gold:{r:'epic',wide:1,front:sword(['#ffc83d','#fff0b8'])},
 g_goldarmor:{r:'epic',wide:1,pal:{H:'#f2c94c',h:'#c99a2e',d:'#8a6a1c',L:'#e0b53f',S:'#b8892b'},
  back:'<polygon fill="#b3202e" points="5,13 15,13 17,20 12,26 4,25 -2,24">'+AN('points','5,13 15,13 17,20 12,26 4,25 -2,24;5,13 15,13 18,19 13,24 5,26 -4,22;5,13 15,13 17,20 12,26 4,25 -2,24',1.5)+'</polygon><polygon fill="#e0b53f" points="5,13 15,13 15,14 5,14"/>'},
 g_drone:{r:'epic',wide:1,front:'<g><animateTransform attributeName="transform" type="rotate" from="0 10 12" to="360 10 12" dur="4s" repeatCount="indefinite"/>'+R(21,10.5,4,3,'#c3ccd6')+R(22.2,11.5,1.6,1,'#ff4d4d')+'<rect x="20" y="9.5" width="6" height=".8" fill="#fff">'+AN('opacity','1;.3;1',.15)+'</rect></g>'},
 g_gravity:{r:'legendary',wide:1,front:R(11,15,10,4,'#2a2f3a')+R(11,15,10,1,'#4a5361')+R(14,19,1,2,'#14171c')+R(21,14,2,6,'#8b7bff')+'<g><circle cx="26" cy="17" r="2.3" fill="#000" stroke="#a99bff" stroke-width=".6"/><circle cx="26" cy="17" r="3.8" fill="none" stroke="#8b7bff" stroke-width=".5" stroke-dasharray="1.3 1.3"><animateTransform attributeName="transform" type="rotate" from="0 26 17" to="360 26 17" dur="1.6s" repeatCount="indefinite"/></circle></g>'},
 g_wings:{r:'legendary',wide:1,back:[0,1].map(m=>{const X=x=>m?20-x:x,P=[[3,13],[-1,6],[-6,-3],[-4,6],[-7,8],[-3,11],[-5,15],[0,15],[3,17]].map(([x,y])=>X(x)+','+y).join(' ');return `<g><animateTransform attributeName="transform" type="rotate" values="${m?'6':'-6'} ${X(3)} 13;${m?'-6':'6'} ${X(3)} 13;${m?'6':'-6'} ${X(3)} 13" dur="1.4s" repeatCount="indefinite"/><polygon points="${P}" fill="#7a1f2b" stroke="#ff6a3d" stroke-width=".6"/><line x1="${X(3)}" y1="13" x2="${X(-6)}" y2="-3" stroke="#ff6a3d" stroke-width=".4"/><line x1="${X(3)}" y1="13" x2="${X(-7)}" y2="8" stroke="#ff6a3d" stroke-width=".4"/></g>`}).join('')},
 g_aura:{r:'legendary',wide:1,back:'<circle cx="10" cy="12" r="13" fill="#ffd76a" opacity=".07"/><circle cx="10" cy="12" r="10" fill="#ffd76a" opacity=".1"/><circle cx="10" cy="12" r="7.5" fill="#ffe9a0" opacity=".12"/>'+[[-2,2],[22,5],[0,22],[21,20],[10,-3],[4,26],[16,-1]].map(([x,y],i)=>`<g transform="translate(${x} ${y})">${R(-.5,-1.5,1,3,'#fff3b0')}${R(-1.5,-.5,3,1,'#fff3b0')}${AN('opacity','1;.2;1',.8+i*.15)}</g>`).join('')},
};
const GEAR_RANK=x=>RK.indexOf((GEAR[x]||{}).r);
function heroGear(o){return (Array.isArray(o.x)?o.x:[]).filter(id=>GEAR[id])}
function heroRarity(hero){const g=heroGear(parseHero(hero));if(!g.length)return null;return RAR[RK[Math.max(...g.map(GEAR_RANK))]]}
function parseHero(h){
  if(h&&typeof h==='object')return h;
  if(typeof h==='string'&&h[0]==='{'){try{return JSON.parse(h)}catch(_){}}
  return {c:HEROES.some(x=>x.id===h)?h:'trooper'};
}
const cache={};
function heroSVG(hero,label){
  const o=parseHero(hero),h=HEROES.find(x=>x.id===o.c)||HEROES[0];
  const key=JSON.stringify(o);
  if(!cache[key]){
    const pal=Object.assign({},h.pal);
    if(ARMOR[o.a]){const A=ARMOR[o.a];Object.assign(pal,{H:A.H,h:A.h,d:A.d,L:A.L})}
    if(VISOR[o.v])pal.v=VISOR[o.v].v;
    if(ACCENT[o.g])pal.G=ACCENT[o.g].g;
    const gear=heroGear(o);let back='',front='',wide=false;
    for(const id of gear){const G=GEAR[id];if(G.pal)Object.assign(pal,G.pal);back+=G.back||'';front+=G.front||'';if(G.wide)wide=true}
    const g=T.map(r=>r.split(''));
    for(const [x,y,c] of (h.add||[]))g[y][x]=c;
    let r='';
    g.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(c==='.'){x++;continue}let w=1;while(row[x+w]===c)w++;r+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${pal[c]||'#f0f'}"/>`;x+=w}});
    cache[key]={r:back+r+front,wide};
  }
  const C=cache[key];
  return `<svg viewBox="${C.wide?'-8 -5 36 34':'0 0 20 25'}" shape-rendering="crispEdges" ${label?`role="img" aria-label="${h.name} trooper"`:'aria-hidden="true"'}>${C.r}</svg>`;
}
function heroBg(hero){const o=parseHero(hero),b=BG[o.b]||BG[0],r=heroRarity(o);return `background:${b.bg};border-color:${r?r.c:b.bd}${r&&r!==RAR.common?`;box-shadow:0 0 ${r===RAR.legendary?18:10}px ${r.c}`:''}`}
function heroClass(hero){return (HEROES.find(x=>x.id===parseHero(hero).c)||HEROES[0])}
Object.assign(window,{RAR,RK,GEAR,heroRarity,HEROES,ARMOR,VISOR,ACCENT,BG,heroSVG,heroBg,heroClass,parseHero});
}
