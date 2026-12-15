// Golf: deck, scoring, dealing, turns and end of hole/game.
const lines=()=>cfg.rows?[[0,3,6],[1,4,7],[2,5,8],[0,1,2],[3,4,5],[6,7,8]]:[[0,3,6],[1,4,7],[2,5,8]];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function makeDeck(){const d=[];for(const s in SUITS)for(const r of RANKS)d.push({r,s});return shuffle(d)}

// dv=null: score with every card real. dv=number: face-down cards count dv and never match.
function score(g,dv=null){
  const z=new Set(),kk=new Set();let bonus=0;
  for(const L of lines()){
    if(L.every(i=>dv===null||g[i].up)&&L.every(i=>g[i].c.r===g[L[0]].c.r)){
      L.forEach(i=>z.add(i));
      if(g[L[0]].c.r==='K'){bonus-=10;L.forEach(i=>kk.add(i))}
    }
  }
  let t=bonus;
  g.forEach((x,i)=>{if(!z.has(i))t+=(dv!==null&&!x.up)?dv:val(x.c)});
  return {t,z,kk};
}

function face(k,col,o={}){
  const L=o.line||'#222',sk=o.skin||'#f6cda5',G='#f7c531';
  const g=`stroke="${L}" stroke-width="2.4" stroke-linejoin="round"`;
  const eyes=`<circle cx="42" cy="54" r="2.8" fill="${L}"/><circle cx="58" cy="54" r="2.8" fill="${L}"/>`;
  const body=`<path ${g} fill="${col}" d="M6 112 Q10 80 50 78 Q90 80 94 112Z"/>`;
  if(k==='K')return `<svg viewBox="0 0 100 110">${body}<path ${g} fill="#fff" d="M26 84 Q50 98 74 84 L72 94 Q50 106 28 94Z"/><circle cx="40" cy="92" r="1.6" fill="${L}"/><circle cx="50" cy="96" r="1.6" fill="${L}"/><circle cx="60" cy="92" r="1.6" fill="${L}"/>
  <ellipse ${g} fill="${sk}" cx="50" cy="56" rx="20" ry="22"/>
  <path ${g} fill="#eee" d="M29 56 Q30 90 50 94 Q70 90 71 56 Q64 70 50 70 Q36 70 29 56Z"/>
  <path ${g} fill="#ddd" d="M37 67 Q44 61 50 65 Q56 61 63 67 Q56 71 50 68 Q44 71 37 67Z"/>${eyes}<path d="M48 58 Q50 63 52 58" fill="none" ${g}/>
  <path ${g} fill="${G}" d="M28 42 L25 14 L38 28 L50 6 L62 28 L75 14 L72 42Z"/><rect ${g} fill="#e0a91b" x="27" y="36" width="46" height="9" rx="2"/><circle cx="50" cy="40.5" r="3" fill="#e5483d"/><circle cx="25" cy="13" r="3" fill="#fff" ${g}/><circle cx="50" cy="6" r="3" fill="#fff" ${g}/><circle cx="75" cy="13" r="3" fill="#fff" ${g}/></svg>`;
  if(k==='Q')return `<svg viewBox="0 0 100 110"><path ${g} fill="${o.hair||'#7a3f1a'}" d="M26 58 Q22 28 50 28 Q78 28 74 58 L80 94 Q66 88 64 72 L36 72 Q34 88 20 94Z"/>${body}<path d="M36 86 Q50 96 64 86" fill="none" stroke="${G}" stroke-width="3"/><circle cx="50" cy="94" r="3.5" fill="${G}" ${g}/>
  <ellipse ${g} fill="${sk}" cx="50" cy="57" rx="18" ry="21"/>
  <path fill="${o.hair||'#7a3f1a'}" ${g} d="M31 52 Q34 34 50 33 Q66 34 69 52 Q60 40 50 44 Q40 40 31 52Z"/>${eyes}<path d="M39 50 L37 48 M61 50 L63 48" ${g}/><circle cx="40" cy="63" r="3.5" fill="#f19aa5"/><circle cx="60" cy="63" r="3.5" fill="#f19aa5"/><path fill="#d6455b" ${g} stroke-width="1.6" d="M44 68 Q50 73 56 68 Q50 66 44 68Z"/>
  <path ${g} fill="${G}" d="M33 36 L35 20 L42 28 L50 10 L58 28 L65 20 L67 36 Q50 31 33 36Z"/><path fill="#e5483d" ${g} stroke-width="1.6" d="M50 18 L54 24 L50 30 L46 24Z"/></svg>`;
  return `<svg viewBox="0 0 100 110">${body}<path ${g} fill="#fff" d="M32 82 L50 96 L68 82 L66 92 L50 102 L34 92Z"/>
  <ellipse ${g} fill="${sk}" cx="50" cy="58" rx="19" ry="21"/><path fill="#6b3b16" ${g} d="M31 52 Q32 40 40 40 L60 40 Q68 40 69 52 L66 48 L34 48Z"/>${eyes}<path d="M42 66 Q50 74 58 66" fill="none" ${g}/>
  <path ${g} fill="${col}" d="M24 44 Q26 20 52 18 Q74 20 76 44Z"/><rect ${g} fill="${G}" x="22" y="40" width="56" height="8" rx="3"/><path ${g} fill="#fff" d="M66 24 Q84 2 96 6 Q88 16 72 34Z"/></svg>`;
}

function jack(v,col){
  const L='#222',sk='#f6cda5',G='#f7c531',g=`stroke="${L}" stroke-width="2.4" stroke-linejoin="round"`;
  const body=`<path ${g} fill="${col}" d="M6 112 Q10 80 50 78 Q90 80 94 112Z"/>`;
  const fc=`<ellipse ${g} fill="${sk}" cx="50" cy="58" rx="19" ry="21"/>`;
  const eyes=(y=56)=>`<circle cx="42" cy="${y}" r="2.8" fill="${L}"/><circle cx="58" cy="${y}" r="2.8" fill="${L}"/>`;
  const smile=`<path d="M43 67 Q50 73 57 67" fill="none" ${g}/>`;
  const W=x=>`<svg viewBox="0 0 100 110">${x}</svg>`;
  if(v==='knight')return W(`${body}<circle ${g} fill="#c9d1dc" cx="20" cy="90" r="12"/><circle ${g} fill="#c9d1dc" cx="80" cy="90" r="12"/><path ${g} fill="${G}" d="M42 80 L50 92 L58 80Z"/>${fc}${eyes(58)}${smile}
    <path ${g} fill="#c9d1dc" d="M29 54 Q28 24 50 22 Q72 24 71 54 L66 54 Q64 42 50 42 Q36 42 34 54Z"/><path ${g} fill="#c9d1dc" d="M29 54 L34 54 L36 76 L30 72Z M71 54 L66 54 L64 76 L70 72Z"/><rect ${g} fill="#c9d1dc" x="48" y="42" width="4" height="18" rx="1"/><path ${g} fill="${G}" d="M30 46 H70" /><path ${g} fill="${col}" d="M50 22 Q44 4 64 0 Q58 10 68 12 Q56 14 55 22Z"/>`);
  if(v==='prince')return W(`${body}<path ${g} fill="#fff" d="M30 82 L36 90 L43 83 L50 91 L57 83 L64 90 L70 82 L66 96 Q50 102 34 96Z"/>${fc}<path ${g} fill="#e8b04a" d="M30 56 Q28 34 50 32 Q72 34 70 56 Q66 44 58 45 Q50 49 42 45 Q34 44 30 56Z"/>${eyes()}${smile}<path ${g} fill="${G}" d="M32 40 L34 28 L40 35 L45 26 L50 33 L55 26 L60 35 L66 28 L68 40 Q50 36 32 40Z"/><circle cx="50" cy="37" r="2.5" fill="#e5483d"/>`);
  if(v==='jester')return W(`${body}<path ${g} fill="${G}" d="M28 82 L36 94 L44 84 L50 96 L56 84 L64 94 L72 82 Q50 90 28 82Z"/>${fc}${eyes()}<path ${g} fill="#fff" d="M40 65 Q50 78 60 65Z"/><circle cx="38" cy="64" r="3" fill="#f19aa5"/><circle cx="62" cy="64" r="3" fill="#f19aa5"/>
    <path ${g} fill="${col}" d="M32 42 Q16 34 8 16 Q24 20 42 38Z"/><path ${g} fill="${G}" d="M40 40 Q42 16 50 4 Q58 16 60 40Z"/><path ${g} fill="${col}" d="M58 38 Q76 20 92 16 Q84 34 68 42Z"/><rect ${g} fill="${G}" x="28" y="38" width="44" height="9" rx="3"/><circle ${g} fill="${G}" cx="8" cy="16" r="4.5"/><circle ${g} fill="${col}" cx="50" cy="4" r="4.5"/><circle ${g} fill="${G}" cx="92" cy="16" r="4.5"/>`);
  if(v==='musketeer')return W(`<path ${g} fill="#5a3214" d="M30 50 Q24 78 34 86 L38 60Z M70 50 Q76 78 66 86 L62 60Z"/>${body}<path ${g} fill="#fff" d="M30 80 Q50 98 70 80 L68 90 Q50 104 32 90Z"/>${fc}${eyes()}<path ${g} fill="#5a3214" d="M38 67 Q44 61 50 65 Q56 61 62 67 Q56 66 50 68 Q44 66 38 67Z"/><path ${g} fill="#5a3214" d="M47 72 L50 81 L53 72Z"/>
    <path ${g} fill="#2b2b2b" d="M33 42 Q34 18 50 18 Q66 18 67 42Z"/><ellipse ${g} fill="#2b2b2b" cx="50" cy="42" rx="36" ry="7"/><rect fill="${G}" x="34" y="34" width="32" height="5"/><path ${g} fill="${col}" d="M58 30 Q82 4 99 14 Q86 18 70 38Z"/>`);
  if(v==='beret')return W(`${body}<path ${g} fill="#fff" d="M34 82 L50 94 L66 82 L64 92 L50 100 L36 92Z"/>${['30,50','28,60','70,50','72,60'].map(p=>`<circle ${g} fill="#c9792a" cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="7"/>`).join('')}${fc}${eyes()}${smile}<circle cx="40" cy="63" r="1" fill="#b5651d"/><circle cx="44" cy="65" r="1" fill="#b5651d"/><circle cx="56" cy="65" r="1" fill="#b5651d"/><circle cx="60" cy="63" r="1" fill="#b5651d"/>
    <path ${g} fill="${col}" d="M24 44 Q18 26 46 22 Q80 20 80 38 Q72 46 50 44 Q34 46 24 44Z"/><circle ${g} fill="${col}" cx="50" cy="20" r="3.5"/><path d="M70 30 Q78 30 82 36" stroke="#fff" stroke-width="3" fill="none"/>`);
  // squire
  return W(`<path d="M80 112 L96 30" stroke="#9aa3ad" stroke-width="6" stroke-linecap="round"/><path d="M80 112 L96 30" stroke="${L}" stroke-width="1.5"/><path ${g} fill="${G}" d="M76 58 L98 64 L97 68 L75 62Z"/>${body}<path ${g} fill="#fff" d="M32 82 Q50 92 68 82 L66 90 Q50 98 34 90Z"/>${fc}<path ${g} fill="#7a4520" d="M29 56 Q27 30 50 30 Q73 30 71 56 L71 48 L29 48Z"/>${eyes(57)}${smile}`);
}
function cardArt(c,col){
  if(c.r==='K'||c.r==='Q')return face(c.r,col);
  if(c.r==='J')return jack('jester',col);
  return `<svg viewBox="0 0 100 110"><text x="50" y="92" text-anchor="middle" font-size="96" fill="${col}">${SUITS[c.s].s}</text></svg>`;
}
function cardHTML(c,up,cls=''){
  if(!up)return `<div class="card back ${cls}"><span>GOLF</span></div>`;
  const s=SUITS[c.s];
  return `<div class="card face ${cls}" style="--c:${s.c}"><div class="L${c.r==='10'?' t':''}">${c.r}</div><div class="sy">${s.s}</div><div class="art">${cardArt(c,s.c)}</div><div class="pt">${fmt(val(c))}</div></div>`;
}

function addLog(p,t){S.log.unshift({w:p?p.name:'',t});S.log.length=Math.min(S.log.length,120)}

function newGame(){
  S={players:[{name:'You',bot:false,holes:[]},...BOTS.slice(0,cfg.bots).map(n=>({name:'Bot '+n,bot:true,holes:[]}))],hole:1,dealer:0,log:[]};
  startHole();
}
function startHole(){
  S.deck=makeDeck();
  for(const p of S.players)p.grid=Array.from({length:9},()=>({c:S.deck.pop(),up:false}));
  S.discard=[S.deck.pop()];
  Object.assign(S,{held:null,src:null,closer:null,flips:2,phase:'flip2',turn:(S.dealer+1)%S.players.length,flash:null});
  for(const p of S.players)if(p.bot)shuffle([...Array(9).keys()]).slice(0,2).forEach(i=>p.grid[i].up=true);
  addLog(null,`Hole ${S.hole} dealt. Everyone flips 2 cards.`);
  hideModal();render();
}
function drawDeck(){
  if(!S.deck.length){const top=S.discard.pop();S.deck=shuffle(S.discard);S.discard=[top];addLog(null,'Deck reshuffled from the discard pile.')}
  return S.deck.pop();
}
const human=()=>!S.players[S.turn].bot;
const downs=p=>p.grid.map((x,i)=>x.up?-1:i).filter(i=>i>=0);

function swap(p,i){
  const old=p.grid[i],c=S.held;
  p.grid[i]={c,up:true};S.discard.push(old.c);
  addLog(p,`swapped in the ${nm(c)} for ${old.up?'a':'a face-down'} ${nm(old.c)}`);
  S.held=null;S.flash={p:S.players.indexOf(p),i};
}
function endTurn(){
  const p=S.players[S.turn];S.held=null;S.src=null;
  if(S.closer===null&&p.grid.every(x=>x.up)){S.closer=S.turn;addLog(p,'flipped their last card. Everyone else gets one more turn!')}
  const n=(S.turn+1)%S.players.length;
  if(S.closer!==null&&n===S.closer){S.phase='over';render();const G=S;setTimeout(()=>{if(S===G)endHole()},1000);return}
  S.turn=n;S.phase='draw';render();
  if(S.players[n].bot)setTimeout(botTurn,950);
}
function endHole(){
  for(const p of S.players)p.grid.forEach(x=>x.up=true);
  const sc=S.players.map(p=>score(p.grid).t);
  S.players.forEach((p,i)=>p.holes.push(sc[i]));
  const best=Math.min(...sc);
  addLog(null,`Hole ${S.hole} scored: `+S.players.map((p,i)=>`${p.name} ${fmt(sc[i])}`).join(', '));
  render();
  const last=S.hole>=cfg.holes;
  const tot=S.players.map(p=>p.holes.reduce((a,b)=>a+b,0));
  const low=Math.min(...tot);
  const winners=S.players.filter((p,i)=>tot[i]===low).map(p=>p.name);
  if(last){try{const me=S.players.findIndex(p=>p.name==='You');parent!==window&&parent.postMessage({clubhouse:1,game:'golf',win:winners.length===1&&winners[0]==='You',score:me>=0?tot[me]:null},'*')}catch(e){}}
  const title=last?(winners.includes('You')&&winners.length===1?'You win!':winners.length>1?'Tie game!':`${winners[0]} wins`):`Hole ${S.hole} done`;
  const sub=last?`Final total: ${winners.join(' & ')} with ${fmt(low)}.`:`Lowest hole score: ${fmt(best)}. On to hole ${S.hole+1} of ${cfg.holes}.`;
  showModal(`<h2>${title}</h2><p>${sub}</p><div class="res">${S.players.map((p,i)=>{
    const r=score(p.grid);
    return `<div class="rrow ${(last?tot[i]===low:sc[i]===best)?'win':''}"><div class="ogrid">${p.grid.map((x,j)=>cardHTML(x.c,true,'mini'+(r.z.has(j)?' z':'')+(r.kk.has(j)?' kk':''))).join('')}</div><div class="oname">${p.name}</div><div class="rscore"><b>${fmt(sc[i])}</b>total ${fmt(tot[i])}</div></div>`}).join('')}</div>
    <button class="go" id="next">${last?'Play again':'Deal next hole'}</button>`);
  $('next').onclick=()=>{if(last){newGame()}else{S.hole++;S.dealer=(S.dealer+1)%S.players.length;startHole()}};
}
