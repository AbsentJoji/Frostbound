// Hub: Google sign-in button.
/* ---------- google ---------- */
let tokenClient=null,gLoad=null;
function loadGoogle(){if(gLoad)return gLoad;gLoad=new Promise(ok=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{try{tokenClient=google.accounts.oauth2.initTokenClient({client_id:CFG.clientId,scope:'openid profile',callback:onToken,error_callback:()=>busy(false)})}catch(_){}ok()};s.onerror=()=>ok();document.head.append(s)});return gLoad}
const gbtn=(label,cls='')=>CFG.clientId?`<button class="gbtn ${cls}" data-g>${'<span class="g">'+G_LOGO+'</span>'}${label}</button>`:`<span class="label">Google sign-in is almost ready</span>`;
function busy(b){document.querySelectorAll('[data-g]').forEach(x=>x.disabled=b)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-g]');if(!b)return;await loadGoogle();if(!tokenClient){toast('Google sign-in could not load. Try again.');return}busy(true);tokenClient.requestAccessToken({prompt:''})});
async function onToken(r){
  if(!r||!r.access_token){busy(false);return}
  try{await j('/api/auth/google',{method:'POST',body:{access_token:r.access_token}});await loadMe();toast(`Welcome, <b>${esc(ME.name)}</b>!`);loadBoard();
    if(ME&&!ME.xp&&!Object.keys(ME.games).length){location.hash='hero';toast('Pick your username and trooper')}}
  catch(e){toast(esc(e.message))}finally{busy(false)}
}
