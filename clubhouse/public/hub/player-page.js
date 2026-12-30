// Hub: a player profile page (#player-ID).
/* ---------- player page ---------- */
async function showPlayer(id){const P=$('pBody');
  P.innerHTML='<a class="back" href="#">← BACK TO THE CLUBHOUSE</a><p class="mono">Loading player…</p>';
  let d;try{d=await j('/api/player/'+id)}catch(e){P.innerHTML=`<a class="back" href="#">← BACK TO THE CLUBHOUSE</a><p>${esc(e.message)}</p>`;return}
  const L=lvl(d.xp),G=d.games,gl=G.golf||{},bs=G.broadside||{},tt=G.tetris||{},fr=d.frost;
  let p=0,w=0;for(const k in G){p+=G[k].played;w+=G[k].wins}
  const rate=s=>s.played?Math.round(100*s.wins/s.played):0;
  const kv=a=>`<div class="kv">${a.map(([k,v])=>`<div><b>${esc(v)}</b><span>${k}</span></div>`).join('')}</div>`;
  const N=Object.fromEntries(GAMES.map(g=>[g.id,g.name]));
  const pg=(name,color,right,body)=>`<div class="box"><div style="height:3px;background:${color};border-radius:18px 18px 0 0"></div><div class="hd"><h3>${name}</h3><span class="mono">${right}</span></div><div class="bd">${body}</div></div>`;
  P.innerHTML=`<a class="back" href="#">← BACK TO THE CLUBHOUSE</a>
   <div class="box phead">${tileHTML(d.player.hero||'trooper')}<div><div class="mono">${esc(HERO_NAME(d.player.hero||'trooper')).toUpperCase()} · MEMBER SINCE ${day(d.player.created).toUpperCase()}</div><h2 style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${esc(d.player.name)}${friendBtn(d)}${ME&&ME.id===d.player.id?'<button type="button" class="btn" data-logout style="min-height:44px;touch-action:manipulation">Sign out</button>':''}</h2><div class="mono" style="margin:6px 0">LVL ${L.l} ${L.rank.toUpperCase()} · ${L.pct} / 100 XP</div><div class="xp" style="max-width:320px"><i style="width:${L.pct}%"></i></div></div>
   <div class="stats4"><div><b>${d.xp}</b><span>XP</span></div><div><b>${p}</b><span>games</span></div><div><b>${p?Math.round(100*w/p):0}%</b><span>win rate</span></div><div><b>${d.friends}</b><span>friends</span></div></div></div>
   ${chipsBox(d)}
   <div class="pgames">
    ${pg('Golf','var(--golf)',rate(gl)+'% wins',kv([['Played',gl.played||0],['Wins',gl.wins||0],['Best total',gl.best??'–'],['Avg total',gl.avg??'–']])+`<div class="bar"><i style="width:${rate(gl)}%"></i></div>`)}
    ${pg('Battleships','var(--bs)',rate(bs)+'% wins',kv([['Played',bs.played||0],['Wins',bs.wins||0],['Best accuracy',bs.best_acc!=null?bs.best_acc+'%':'–'],['Hard wins',bs.hard_wins||0]])+`<div class="bar"><i style="width:${rate(bs)}%"></i></div>`)}
    ${tt.played?pg('Block Battle','var(--bb)',rate(tt)+'% wins',kv([['Played',tt.played],['Wins',tt.wins||0],['Most lines',tt.best_lines??'–'],['Win rate',rate(tt)+'%']])+`<div class="bar"><i style="width:${rate(tt)}%"></i></div>`):''}
    ${pg('Frostbound','var(--fb)',fr?'~'+fr.play_min+' min':'not played',kv([['Most days',fr?fr.days:0],['Deepest',(fr?fr.deepest:0)+' m'],['Creatures',fr?fr.kills:0],['In-game badges',fr?fr.achievements:0]]))}
   </div>
   <div class="sec"><div class="sechd"><h2>Achievements</h2><span class="mono">${d.ach.length} / ${CFG.ach.length} unlocked</span></div><div class="achs">${achGrid(d.ach)}</div></div>
   <div class="sec box"><div class="hd"><h3>Recent games</h3></div><div class="hist" style="padding:8px 0">${d.recent.length?d.recent.map(r=>`<div><span>${r.win?'<span class="won">Won</span>':'Played'} ${esc(N[r.game]||r.game)}${r.game==='golf'&&r.score!=null?` · total ${r.score}`:''}${r.game==='broadside'&&r.acc!=null?` · ${r.acc}% accuracy${r.diff?' · '+esc(r.diff):''}`:''}</span><time>${ago(r.at)}</time></div>`).join(''):'<div><span class="mono">No Golf or Battleships games yet.</span></div>'}</div></div>`;fillChips(d)}
