// Hub: messages from games (results, Block Battle rooms, Frostbound progress) and XP/level-up toasts.
/* ---------- results from games ---------- */
let lastRes=0;
addEventListener('message',async e=>{
  if(e.source!==$('frame').contentWindow)return;{const g=GAMES.find(x=>x.id===cur),ok=g&&g.url?new URL(g.url).origin:location.origin;if(e.origin!==ok)return}
  const m=e.data;if(!m||m.clubhouse!==1)return;
  if(m.net===1){handleNet(m);return}
  if(m.openMatch){location.hash='match-'+(+m.openMatch);return}
  if(m.game==='frostbound'&&m.ready){FB.ready=true;if(FB.pending){const f=FB.pending;FB.pending=null;f()}return}
  if(m.game==='frostbound'&&m.coop){const w=FB.wait;FB.wait=null;if(w)w(m);return}
  if(m.game==='frostbound'&&m.progress){if(!ME)return;try{after(await j('/api/frost',{method:'POST',body:{progress:m.progress}}),0)}catch(_){}return}
  if(m.coinWin&&ME){coinWin(m.coinWin)}
  if(m.chips&&ME){try{ME.wallet=(await j('/api/chips')).wallet;renderAcct()}catch(_){}return} // a casino game moved my chips
  if(!['golf','broadside','tetris'].includes(m.game))return;
  if(Date.now()-lastRes<3000)return;lastRes=Date.now();
  const gain=10+(m.win?25:0);
  if(!ME){toast(m.win?'Nice win! <b>Sign in</b> to put it on the board.':'Game over. <b>Sign in</b> to track your games.');return}
  try{after(await j('/api/result',{method:'POST',body:{game:m.game,win:!!m.win,score:m.score,acc:m.acc,diff:m.diff,live:!!m.live}}),gain)}
  catch(err){toast(esc(err.message||'Could not save that result.'))}
});
function after(r,gain){const before=ME?lvl(ME.xp).l:1;
  if(gain)toast(`<b>+${gain} XP</b> ${gain>10?'for the win':'for finishing'}`);
  if(ME&&r.stats){Object.assign(ME,r.stats);if(lvl(ME.xp).l>before)toast(`<b>Level up!</b> You are now level ${lvl(ME.xp).l}`)}
  if(r.chips>0&&(gain>10||!gain))coinWin(r.chips);
  if(r.chips)toast(`${chipAmt(r.chips,1)} <b>chips</b> ${gain>10?'for the win':'from Frostbound'}`);
  for(const a of r.fresh||[])toast(`Achievement unlocked: <b>${esc(a.name)}</b>${a.chips?' '+chipAmt(a.chips,1):''}`);
  for(const c of r.beaten||[])toast(`Challenge beaten! You topped <b>${esc(c.from)}</b>'s ${c.game==='broadside'?c.target+'%':c.target}${c.chips?' '+chipAmt(c.chips,1):''}`);
  if(ME&&r.wallet){ME.wallet=r.wallet;renderAcct()}
  if(r.beaten&&r.beaten.length&&!$('fside').classList.contains('hide'))loadSide();
  if(r.fresh&&r.fresh.length)loadAch();renderCard();renderGames()}
