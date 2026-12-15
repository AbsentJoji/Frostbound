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
    const g=T.map(r=>r.split(''));
    for(const [x,y,c] of (h.add||[]))g[y][x]=c;
    let r='';
    g.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(c==='.'){x++;continue}let w=1;while(row[x+w]===c)w++;r+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${pal[c]||'#f0f'}"/>`;x+=w}});
    cache[key]=r;
  }
  return `<svg viewBox="0 0 20 25" shape-rendering="crispEdges" ${label?`role="img" aria-label="${h.name} trooper"`:'aria-hidden="true"'}>${cache[key]}</svg>`;
}
function heroBg(hero){const o=parseHero(hero),b=BG[o.b]||BG[0];return `background:${b.bg};border-color:${b.bd}`}
function heroClass(hero){return (HEROES.find(x=>x.id===parseHero(hero).c)||HEROES[0])}
Object.assign(window,{HEROES,ARMOR,VISOR,ACCENT,BG,heroSVG,heroBg,heroClass,parseHero});
}
