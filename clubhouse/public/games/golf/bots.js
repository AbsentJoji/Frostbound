// Golf: computer players (how bots choose moves).
// ---------- bots ----------
function bestMove(p,c){
  const base=score(p.grid,4.5).t;
  const opp=Math.min(...S.players.filter(q=>q!==p).map(q=>score(q.grid,4.5).t));
  let best=null;
  p.grid.forEach((x,i)=>{
    const g=p.grid.map(y=>({...y}));g[i]={c,up:true};
    let gain=base-score(g,4.5).t;
    if(g.every(y=>y.up)){gain+=score(g).t>opp?-25:2}
    if(!best||gain>best.gain)best={i,gain};
  });
  return best;
}
function botTurn(){
  if(!S||S.phase!=='draw'||human())return;
  const p=S.players[S.turn],top=S.discard.at(-1),m=bestMove(p,top);
  if(m.gain>=2.5){
    S.held=S.discard.pop();S.src='pile';addLog(p,`took the ${nm(top)} from the discard`);render();
    const G=S;setTimeout(()=>{if(S!==G)return;swap(p,m.i);endTurn()},850);
  }else{
    S.held=drawDeck();S.src='deck';addLog(p,'drew from the deck');render();
    const G=S;setTimeout(()=>{if(S!==G)return;
      const m2=bestMove(p,S.held);
      if(m2.gain>0.5)swap(p,m2.i);
      else{
        const c=S.held;S.discard.push(c);S.held=null;addLog(p,`discarded the ${nm(c)}`);
        const d=downs(p);
        if(d.length){const i=d[Math.random()*d.length|0];p.grid[i].up=true;S.flash={p:S.turn,i};addLog(p,`flipped a ${nm(p.grid[i].c)}`)}
      }
      endTurn();
    },950);
  }
}
