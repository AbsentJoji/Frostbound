// Online: the Frostbound account, stats sync and the in-game Friends panel.
'use strict';
const API='https://frostbound-api.onrender.com';let syncT=5;
const acct=()=>{try{return JSON.parse(localStorage.getItem('frostbound_acct')||'null')}catch(e){return null}};
async function api(path,opt={}){const a=acct(),ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),45000);try{const r=await fetch(API+path,{method:opt.method||'GET',headers:{'Content-Type':'application/json',...(a?{Authorization:'Bearer '+a.token}:{})},body:opt.body?JSON.stringify(opt.body):undefined,signal:ctl.signal});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Server error');return j}finally{clearTimeout(tm)}}
async function ensureAcct(){let a=acct();if(a)return a;const j=await api('/api/register',{method:'POST',body:{name:SET.name||'Explorer'}});a={token:j.token,code:j.code};localStorage.setItem('frostbound_acct',JSON.stringify(a));return a}
function statPack(){return{days:STATS.days||0,deepest:STATS.deepest||0,kills:STATS.kills||0,fish:STATS.fish||0,mined:STATS.mined||0,deaths:STATS.deaths||0,achievements:ACH.filter(a=>ACHS[a[0]]).length,hearts:STATS.hearts||10,playMin:Math.round((STATS.playSec||0)/60),bestTool:STATS.bestTool||'None yet'}}
async function syncStats(){try{if(!acct())return;await api('/api/me',{method:'POST',body:{name:SET.name||'Explorer',stats:statPack()}})}catch(e){}}
const ago=t=>{const m=(Date.now()-new Date(t))/60000;return m<3?'online now':m<60?Math.round(m)+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function statGrid(st){const S2=st||{};return `<div class="fstats">${[['Days',S2.days],['Deepest',(S2.deepest||0)+' m'],['Kills',S2.kills],['Fish',S2.fish],['Hearts',S2.hearts],['Achievements',(S2.achievements||0)+'/'+ACH.length],['Best tool',S2.bestTool],['Played',(S2.playMin||0)+' min']].map(([k,v])=>`<div><span>${k}</span><b>${esc(v??0)}</b></div>`).join('')}</div>`}
function panelOpen(html,back){const ov=document.getElementById('overlay');document.getElementById('ovbox').innerHTML=html+`<button class="btn alt" id="bBack">${back?'Back':'Close'}</button>`;ov.classList.remove('hidden');document.getElementById('bBack').onclick=()=>{if(back)back();else ov.classList.add('hidden')}}
async function openFriends(back){const draw=(body)=>panelOpen(`<div id="friends"><h2>Friends</h2>${body}</div>`,back);
 draw('<p class="fnote">Connecting to the friends server... (it can take up to 30 seconds to wake up)</p>');
 try{await ensureAcct();await syncStats();const j=await api('/api/friends');
  const list=j.friends.length?j.friends.map(f=>`<div class="fcard"><div class="fhead"><b>${esc(f.name)}</b><span>${ago(f.updated)}</span><button class="fdel" data-c="${esc(f.code)}" title="Remove">✕</button></div>${statGrid(f.stats)}</div>`).join(''):'<p class="fnote">No friends yet. Share your code, or type a friend\'s code above.</p>';
  draw(`<div class="fme">Your friend code<b>${esc(j.me.code)}</b><small>Playing as ${esc(j.me.name)}</small></div>${statGrid(statPack())}
   <div class="fadd"><input id="fCode" maxlength="6" placeholder="Friend's code"><button class="btn" id="fAdd">Add</button></div><p class="fnote" id="fMsg"></p><div class="flist">${list}</div>`);
  const msg=t=>document.getElementById('fMsg').textContent=t;
  document.getElementById('fAdd').onclick=async()=>{const c=document.getElementById('fCode').value.trim();if(!c)return;msg('Adding...');try{const r=await api('/api/friends',{method:'POST',body:{code:c}});unlock('friend');msg('Added '+r.added+'!');setTimeout(()=>openFriends(back),600)}catch(e){msg(e.message)}};
  document.querySelectorAll('.fdel').forEach(b=>b.onclick=async()=>{try{await api('/api/friends/'+b.dataset.c,{method:'DELETE'});openFriends(back)}catch(e){msg(e.message)}})}
 catch(e){draw(`<p class="fnote">Could not reach the friends server. ${location.protocol==='file:'||!location.hostname.includes('onrender')?'Friends work on the Frostbound website (frostbound-tdph.onrender.com).':'Check your internet and try again.'}</p><button class="btn" id="fRetry">Try again</button>`);document.getElementById('fRetry').onclick=()=>openFriends(back)}}
function openAch(back){const n=ACH.filter(a=>ACHS[a[0]]).length;panelOpen(`<div id="achp"><h2>Achievements ${n}/${ACH.length}</h2><div class="agrid">${ACH.map(([id,nm,d])=>`<div class="ach${ACHS[id]?' got':''}"><b>${ACHS[id]?'★ ':''}${esc(nm)}</b><span>${esc(d)}</span></div>`).join('')}</div></div>`,back)}
