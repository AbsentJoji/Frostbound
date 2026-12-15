// Hub: friend button on profiles and the Friends page (list, requests, challenges tab).
/* ---------- friend button on profiles ---------- */
function friendBtn(d){
  if(d.me)return `<a class="btn sm" href="#hero">Edit trooper</a>`;
  if(!ME)return '';
  const st=d.friend,id=d.player.id;
  if(st==='friends')return `<span class="pillf on">✓ Friends</span>`;
  if(st==='sent')return `<span class="pillf">Request sent</span>`;
  if(st==='incoming')return `<button class="btn sm pri" data-accept="${id}" type="button">Accept friend request</button>`;
  return `<button class="btn sm pri" data-addid="${id}" type="button">＋ Add friend</button>`;
}
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-addid]'),ac=e.target.closest('[data-accept]'),rm=e.target.closest('[data-remove]');
  try{
    if(a){a.disabled=true;const r=await j('/api/friends',{method:'POST',body:{id:+a.dataset.addid}});toast(r.status==='friends'?`You and <b>${esc(r.name)}</b> are now friends`:`Request sent to <b>${esc(r.name)}</b>`)}
    else if(ac){ac.disabled=true;await j(`/api/friends/${ac.dataset.accept}/accept`,{method:'POST'});toast('Friend added')}
    else if(rm){rm.disabled=true;await j(`/api/friends/${rm.dataset.remove}`,{method:'DELETE'});toast(rm.dataset.msg||'Removed')}
    else return;
  }catch(err){toast(esc(err.message))}
  loadNotes();loadFriendCounts();
  const h=location.hash.slice(1),pm=/^player-(\d+)$/.exec(h);
  if(pm)showPlayer(+pm[1]);else if(/^friends/.test(h))showFriends(FTAB);
});

/* ---------- friends page ---------- */
let FTAB='friends',FDATA=null;
async function loadFriendCounts(){
  if(!ME){setFriendBadge(0);return}
  try{FDATA=await j('/api/friends');setFriendBadge(FDATA.incoming.length)}catch(_){}
}
function setFriendBadge(n){const b=$('frBadge');if(b){b.textContent=n;b.classList.toggle('hide',!n)}}
async function showFriends(tab){
  FTAB=tab;const P=$('fBody');
  if(!ME){P.innerHTML=`<div class="box bd" style="text-align:center;padding:40px 20px"><h3 style="font-size:24px;margin-bottom:8px">Sign in to add friends</h3><p class="mono" style="margin:0 0 16px">Friends see each other's troopers, levels and records.</p>${gbtn('Continue with Google')}</div>`;return}
  if(!P.dataset.ready){P.dataset.ready=1;P.innerHTML=`
   <div class="sechd" style="margin-top:20px"><h2>Friends</h2><span class="mono">Your username: <b style="color:var(--ink)" id="myUser"></b></span></div>
   <div class="box"><div class="hd"><h3>Add a friend</h3><span class="mono">by username</span></div>
    <form class="bd addf" id="addForm" autocomplete="off"><div class="addrow"><input id="addIn" placeholder="Their username" maxlength="24" aria-label="Friend's username"><button class="btn pri" type="submit">Send request</button></div><div id="sugg" class="sugg"></div><p class="mono" id="addMsg" style="margin:8px 0 0"></p></form></div>
   <div class="tabs2" role="tablist" id="ftabs"></div>
   <div class="box" id="flist"></div>`;
   $('addForm').onsubmit=async e=>{e.preventDefault();const n=$('addIn').value.trim();if(!n)return;
     try{const r=await j('/api/friends',{method:'POST',body:{name:n}});$('addMsg').textContent=r.status==='friends'?`You and ${r.name} are now friends.`:`Request sent to ${r.name}.`;$('addIn').value='';$('sugg').innerHTML='';showFriends(r.status==='friends'?'friends':'outgoing')}
     catch(err){$('addMsg').textContent=err.message}};
   let tmr;$('addIn').oninput=()=>{clearTimeout(tmr);const q=$('addIn').value.trim();if(q.length<2){$('sugg').innerHTML='';return}
     tmr=setTimeout(async()=>{try{const r=await j('/api/users?q='+encodeURIComponent(q));$('sugg').innerHTML=r.users.map(u=>`<button type="button" data-fill="${esc(u.name)}">${avatar(u)}<span>${esc(u.name)}</span></button>`).join('')}catch(_){}},200)};
   $('sugg').onclick=e=>{const b=e.target.closest('[data-fill]');if(b){$('addIn').value=b.dataset.fill;$('sugg').innerHTML='';$('addIn').focus()}};
  }
  $('myUser').textContent=ME.name;
  try{FDATA=await j('/api/friends')}catch(err){$('flist').innerHTML=`<div class="empty">${esc(err.message)}</div>`;return}
  setFriendBadge(FDATA.incoming.length);
  let CHS=[];try{CHS=(await j('/api/challenges')).challenges}catch(_){}
  const openCh=CHS.filter(c=>c.status==='open');
  const tabs=[['friends','Friends',FDATA.friends.length],['incoming','Requests',FDATA.incoming.length],['outgoing','Sent',FDATA.outgoing.length],['challenges','Challenges',openCh.length]];
  const HREF={friends:'friends',incoming:'friends-requests',outgoing:'friends-sent',challenges:'friends-challenges'};
  $('ftabs').innerHTML=tabs.map(([k,l,n])=>`<a role="tab" href="#${HREF[k]}" aria-selected="${k===tab}">${l} (${n})</a>`).join('');
  if(tab==='challenges'){$('flist').innerHTML=CHS.length?CHS.map(c=>chalHTML(c,true)).join(''):`<div class="empty" style="padding:20px">No challenges yet. Open a game and press <b>Friends</b> to challenge someone to beat your best.</div>`;return}
  const list=FDATA[tab];
  const empty={friends:'No friends yet. Add someone by their username above.',incoming:'No requests right now.',outgoing:'No pending requests sent.'}[tab];
  $('flist').innerHTML=list.length?list.map(f=>{const L=lvl(f.xp),rate=f.played?Math.round(100*f.wins/f.played):0;
    const act=tab==='friends'?`<a class="btn sm" href="#player-${f.id}">Profile</a><button class="btn sm" type="button" data-remove="${f.id}" data-msg="Friend removed">Remove</button>`
      :tab==='incoming'?`<button class="btn sm pri" type="button" data-accept="${f.id}">Accept</button><button class="btn sm" type="button" data-remove="${f.id}" data-msg="Request declined">Decline</button>`
      :`<button class="btn sm" type="button" data-remove="${f.id}" data-msg="Request cancelled">Cancel</button>`;
    return `<div class="frow"><a href="#player-${f.id}">${avatar(f)}</a><div class="fmain"><a href="#player-${f.id}"><b>${esc(f.name)}</b></a><span class="mono">LVL ${L.l} ${L.rank.toUpperCase()} · ${plural(f.played,'game')} · ${rate}% wins · seen ${ago(f.seen)}</span></div><div class="fact">${act}</div></div>`}).join(''):`<div class="empty" style="padding:20px">${empty}</div>`;
}
