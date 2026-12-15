// Blackjack: the lobby (open your table or join a friend's), inviting friends, leaving, and the rules pop-up.
async function showLobby(){clearInterval(TB.iv);TB.id=null;history.replaceState(null,'',location.pathname);
  $('table').hidden=true;$('lobby').hidden=false;$('inviteBtn').hidden=true;$('leaveBtn').hidden=true;$('host').textContent='';
  const L=$('lobby');L.innerHTML='<p class="empty">Loading tables…</p>';
  let d;try{d=await api('')}catch(e){L.innerHTML=`<div class="hero"><h1>Blackjack</h1><p>${e.status===401?'Blackjack is played for chips, so you need to be signed in. Sign in at the Clubhouse, then come back.':esc(e.message)}</p></div>`;return}
  setBal(d.wallet.chips);
  const others=d.tables.filter(t=>t.host.id!==d.me);
  L.innerHTML=`<div class="hero"><h1>Blackjack</h1><p>Play against the dealer with your friends at the same table. Bets are ${d.rules.MIN} to ${d.rules.MAX} chips, and blackjack pays 3 to 2.</p></div>
   <button class="big" type="button" data-open>${d.tables.some(t=>t.host.id===d.me)?'Back to my table':'Open my table'}</button>
   <div class="list"><div class="mono" style="text-align:center">FRIENDS' TABLES</div>
   ${others.map(t=>`<div class="trow">${avatarHTML(t.host.hero)}<div class="who"><b>${esc(t.host.name)}'s table</b><span>${t.players.map(p=>esc(p.name)).join(', ')||'empty'}</span></div><button class="btn pri" type="button" data-join="${t.id}" ${t.full&&!t.here?'disabled':''}>${t.here?'Back to table':t.full?'Full':'Join'}</button></div>`).join('')||'<p class="empty">No friends are at a table right now. Open yours and invite them.</p>'}</div>`}
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-open]')){try{const r=await api('',{});enter(r.id)}catch(err){toast(esc(err.message))}}
  const j=e.target.closest('[data-join]');if(j)enter(+j.dataset.join);
  const iv=e.target.closest('[data-inv]');if(iv){iv.disabled=true;try{await api('/'+TB.id+'/invite',{to:+iv.dataset.inv});iv.textContent='Invited'}catch(err){toast(esc(err.message));iv.disabled=false}}
});
$('inviteBtn').onclick=async()=>{modal('<h2>Invite friends</h2><p class="empty">Loading…</p>');
  let d;try{d=await fetch('/api/friends',{credentials:'same-origin'}).then(r=>r.json())}catch(_){d={friends:[]}}
  const seated=new Set((TB.v?TB.v.seats:[]).map(s=>s.pid));
  modal(`<h2>Invite friends</h2>${(d.friends||[]).length?d.friends.map(f=>`<div class="row">${avatarHTML(f.hero)}<span>${esc(f.name)}</span>${seated.has(f.id)?'<span class="mono">at the table</span>':`<button class="btn pri" type="button" data-inv="${f.id}">Invite</button>`}</div>`).join(''):'<p>Add friends at the Clubhouse first, then invite them here.</p>'}<div style="text-align:end;margin-top:12px"><button class="btn" type="button" data-close>Done</button></div>`)};
$('leaveBtn').onclick=async()=>{if(!TB.id)return;try{await api('/'+TB.id+'/leave',{})}catch(_){}tellHub();showLobby()};
$('rulesBtn').onclick=()=>modal(`<h2>How to play</h2><ul>
 <li>Get closer to 21 than the dealer without going over. Number cards count their number, J Q K count 10, an Ace counts 1 or 11.</li>
 <li>Pick your bet with the chips, then press <b>Place bet</b>. Cards come out when everyone has bet, or after 15 seconds.</li>
 <li><b>Hit</b> takes a card. <b>Stand</b> keeps your hand. <b>Double</b> doubles your bet for exactly one more card. <b>Split</b> turns a pair into two hands (costs another bet).</li>
 <li>The dealer draws until 17 or more. Beat the dealer to win your bet back twice. A tie is a push and you get your bet back.</li>
 <li><b>Blackjack</b> (an Ace and a 10-card as your first two) pays 3 to 2.</li>
 <li>You have 30 seconds a turn, or you stand automatically.</li></ul><div style="text-align:end"><button class="btn pri" type="button" data-close>Got it</button></div>`);
