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
const cache={};
function heroSVG(id,label){
  const h=HEROES.find(x=>x.id===id)||HEROES[0];
  if(!cache[h.id]){
    const g=T.map(r=>r.split(''));
    for(const [x,y,c] of (h.add||[]))g[y][x]=c;
    let r='';
    g.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(c==='.'){x++;continue}let w=1;while(row[x+w]===c)w++;r+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${h.pal[c]||'#f0f'}"/>`;x+=w}});
    cache[h.id]=r;
  }
  return `<svg viewBox="0 0 20 25" shape-rendering="crispEdges" ${label?`role="img" aria-label="${h.name}"`:'aria-hidden="true"'}>${cache[h.id]}</svg>`;
}
window.HEROES=HEROES;window.heroSVG=heroSVG;
}
