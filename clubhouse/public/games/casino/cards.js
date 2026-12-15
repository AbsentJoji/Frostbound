// Casino games (Blackjack, Poker): shared helpers, drawing a card, the chip icon, toasts, pop-ups and the API call. Loads first.
// The page sets CASINO = {api:'/api/bj', game:'blackjack'} before loading this file.
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CHIP='<img class="chipic" src="/img/chip.svg" alt="" aria-hidden="true">';
const fmt=n=>Number(n||0).toLocaleString();
const SUIT={s:'♠',h:'♥',d:'♦',c:'♣'};
function cardHTML(c,back){
  if(!c||c==='??')return `<div class="card back${back?' b-'+back:''}" aria-label="Face-down card"></div>`;
  const r=c.slice(0,-1).replace(/^T$/,'10'),s=c.slice(-1),red=s==='h'||s==='d';
  return `<div class="card${red?' red':''}" aria-label="${r} of ${({s:'spades',h:'hearts',d:'diamonds',c:'clubs'})[s]}"><span class="r">${r}<small>${SUIT[s]}</small></span><span class="s">${SUIT[s]}</span></div>`}
function avatarHTML(hero){return `<span class="av" style="${heroBg(hero||'trooper')}">${heroSVG(hero||'trooper')}</span>`}
// only touch the page when something changed (so cards don't re-deal on every poll)
function setHTML(el,h){if(typeof el==='string')el=$(el);if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
function toast(html){const t=document.createElement('div');t.className='toast';t.innerHTML=html;$('toasts').append(t);setTimeout(()=>t.remove(),4200)}
function modal(html){$('mbox').innerHTML=html;$('modal').hidden=false}
function closeModal(){$('modal').hidden=true}
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});
async function api(path,body){const r=await fetch(CASINO.api+path,{method:body?'POST':'GET',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(d.error||'Connection problem'),{status:r.status});return d}
function setBal(n){$('bal').innerHTML=n==null?'':`${CHIP}${fmt(n)}`}
// tell the Clubhouse page to refresh my balance in its top bar
function tellHub(){try{parent!==window&&parent.postMessage({clubhouse:1,game:CASINO.game,chips:1},location.origin)}catch(_){}}

// big "+N coins" win animation, drawn by the Clubhouse page
function coinWin(n){try{n>0&&parent!==window&&parent.postMessage({clubhouse:1,game:CASINO.game,coinWin:n},location.origin)}catch(_){}}
