// Hub: loading my profile, badges and the scoreboard; boot().
/* ---------- data ---------- */
async function loadMe(){let gifts=[];try{const d=await j('/api/me');ME=d.me;gifts=d.gifts}catch(_){ME=null}giftToasts(gifts);loadWeek();await loadAch();renderAll();loadNotes();loadFriendCounts();loadInvites();if(TB.ready)tbHello()}
async function loadAch(){if(!ME){myAch=[];return}try{myAch=(await j('/api/player/'+ME.id)).ach}catch(_){myAch=[]}renderAch()}
async function loadBoard(){try{BOARD=await j('/api/board')}catch(_){BOARD={top:[],feed:[],games:0,players:0}}renderBoard()}
async function boot(){renderAll();route();
  const [c,n]=await Promise.all([j('/api/config').catch(()=>null),fetch('/notes.json').then(r=>r.json()).catch(()=>[])]);
  if(c)CFG=c;NOTES=n;renderAll();
  await Promise.all([loadMe(),loadBoard(),loadWeek()]);route();
  if(CFG.clientId)loadGoogle();
}
