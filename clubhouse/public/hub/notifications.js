// Hub: notifications bell.
/* ---------- notifications bell ---------- */
let NOTE_DATA={notes:[],unread:0};
const NICON={request:'＋',friend:'✓',badge:'★',level:'▲',challenge:'⚔',match:'⚡'};
async function loadNotes(){if(!ME){NOTE_DATA={notes:[],unread:0};renderBell();return}try{NOTE_DATA=await j('/api/notifications')}catch(_){}renderBell()}
function renderBell(){const b=$('bell');if(!b)return;b.classList.toggle('hide',!ME);
  const d=$('bellDot');d.textContent=NOTE_DATA.unread>9?'9+':NOTE_DATA.unread;d.classList.toggle('hide',!NOTE_DATA.unread);
  $('bellList').innerHTML=NOTE_DATA.notes.length?NOTE_DATA.notes.map(n=>`<a class="nitem${n.read?'':' unread'}" href="${/^#[a-z0-9-]+$/.test(n.link||'')?n.link:'#'}"><span class="nic">${NICON[n.kind]||'•'}</span><span>${esc(n.text)}<time>${ago(n.at)}</time></span></a>`).join(''):'<div class="empty">Nothing yet. Friend requests, badges and level-ups show up here.</div>'}
document.addEventListener('click',async e=>{
  const bell=e.target.closest('#bellBtn'),panel=$('bellPanel');if(!panel)return;
  if(bell){const open=panel.classList.toggle('hide')===false;bell.setAttribute('aria-expanded',open);
    if(open&&NOTE_DATA.unread){try{await j('/api/notifications/read',{method:'POST'})}catch(_){}setTimeout(()=>{NOTE_DATA.notes.forEach(n=>n.read=true);NOTE_DATA.unread=0;renderBell()},1500);$('bellDot').classList.add('hide')}
    return}
  if(!e.target.closest('#bellPanel')||e.target.closest('.nitem'))panel.classList.add('hide');
});
setInterval(()=>{if(ME&&!document.hidden){loadNotes();loadFriendCounts()}},30000);
