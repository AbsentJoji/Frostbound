// Poker: the lobby (open your table or join a friend's), inviting friends, cashing out, and the rules pop-up.
async function showLobby(){clearInterval(TB.iv);TB.id=null;history.replaceState(null,'',location.pathname);
  $('table').hidden=true;$('lobby').hidden=false;$('inviteBtn').hidden=true;$('leaveBtn').hidden=true;$('host').textContent='';
  const L=$('lobby');L.innerHTML='<p class="empty">Loading tables…</p>';
  let d;try{d=await api('')}catch(e){L.innerHTML=`<div class="hero"><h1>Texas Hold'em</h1><p>${e.status===401?'Poker is played for chips, so you need to be signed in. Sign in at the Clubhouse, then come back.':esc(e.message)}</p></div>`;return}
  setBal(d.wallet.chips);
  const others=d.tables.filter(t=>t.host.id!==d.me);
  L.innerHTML=`<div class="hero"><h1>Texas Hold'em</h1><p>Poker with your friends. Buy in for ${d.rules.MIN_BUY} to ${d.rules.MAX_BUY} chips, blinds are ${d.rules.SB} and ${d.rules.BB}, and there's no house cut: every chip stays between friends. Cash out whenever you like.</p></div>
   <button class="big" type="button" data-open>${d.tables.some(t=>t.host.id===d.me)?'Back to my table':'Open my table'}</button>
   <div class="list"><div class="mono" style="text-align:center">FRIENDS' TABLES</div>
   ${others.map(t=>`<div class="trow">${avatarHTML(t.host.hero)}<div class="who"><b>${esc(t.host.name)}'s table</b><span>${t.players.map(p=>esc(p.name)).join(', ')||'nobody yet'}${t.playing?' · playing':''}</span></div><button class="btn pri" type="button" data-join="${t.id}" ${t.full&&!t.here?'disabled':''}>${t.here?'Back to table':t.full?'Full':'Join'}</button></div>`).join('')||'<p class="empty">No friends have a table open right now. Open yours and invite them.</p>'}</div>`}
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-open]')){try{const r=await api('',{});enter(r.id)}catch(err){toast(esc(err.message))}}
  const j=e.target.closest('[data-join]');if(j)enter(+j.dataset.join);
  const iv=e.target.closest('[data-inv]');if(iv){iv.disabled=true;try{await api('/'+TB.id+'/invite',{to:+iv.dataset.inv});iv.textContent='Invited'}catch(err){toast(esc(err.message));iv.disabled=false}}
});
$('inviteBtn').onclick=async()=>{modal('<h2>Invite friends</h2><p class="empty">Loading…</p>');
  let d;try{d=await fetch('/api/friends',{credentials:'same-origin'}).then(r=>r.json())}catch(_){d={friends:[]}}
  const seated=new Set((TB.v?TB.v.seats:[]).filter(s=>!s.left).map(s=>s.pid));
  modal(`<h2>Invite friends</h2>${(d.friends||[]).length?d.friends.map(f=>`<div class="row">${avatarHTML(f.hero)}<span>${esc(f.name)}</span>${seated.has(f.id)?'<span class="mono">at the table</span>':`<button class="btn pri" type="button" data-inv="${f.id}">Invite</button>`}</div>`).join(''):'<p>Add friends at the Clubhouse first, then invite them here.</p>'}<div style="text-align:end;margin-top:12px"><button class="btn" type="button" data-close>Done</button></div>`)};
$('leaveBtn').onclick=async()=>{if(!TB.id)return;const me=TB.v&&meSeat(TB.v);
  if(me&&me.inHand&&!me.folded&&!['waiting','showdown'].includes(TB.v.phase)&&!confirmLeave()){return}
  try{const r=await api('/'+TB.id+'/leave',{});toast(`Cashed out ${CHIP}<b>${fmt(r.cashed)}</b>`)}catch(_){}tellHub();showLobby()};
function confirmLeave(){if(TB.leaveArmed&&Date.now()-TB.leaveArmed<4000)return true;TB.leaveArmed=Date.now();toast('You are in this hand. Press Cash out again to fold and leave.');return false}
$('rulesBtn').onclick=()=>modal(`<h2>How to play</h2><ul>
 <li>Everyone gets 2 secret cards. Five shared cards come out in the middle: 3 (the flop), then 1 (the turn), then 1 (the river).</li>
 <li>Make the best 5-card hand from your 2 cards and the 5 shared ones.</li>
 <li>Each round you can <b>check</b> (nothing to pay), <b>call</b> (match the bet), <b>raise</b>, or <b>fold</b> (give up the hand).</li>
 <li>The two players after the dealer put in the small and big blinds to start the pot.</li>
 <li>Best hands, high to low: straight flush, four of a kind, full house, flush, straight, three of a kind, two pair, pair, high card.</li>
 <li>Your stack is yours: press <b>Cash out</b> to take it back to your wallet. You have 30 seconds a turn, or you check (or fold if there's a bet).</li></ul><div style="text-align:end"><button class="btn pri" type="button" data-close>Got it</button></div>`);
