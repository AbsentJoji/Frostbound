// Blackjack: small shared helpers, drawing a card, the chip icon, toasts and pop-ups. Loads first.
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CHIP='<img class="chipic" src="/img/chip.svg" alt="" aria-hidden="true">';
const fmt=n=>Number(n||0).toLocaleString();
const SUIT={s:'♠',h:'♥',d:'♦',c:'♣'};
function cardHTML(c){
  if(!c||c==='??')return '<div class="card back" aria-label="Face-down card"></div>';
  const r=c.slice(0,-1),s=c.slice(-1),red=s==='h'||s==='d';
  return `<div class="card${red?' red':''}" aria-label="${r} of ${({s:'spades',h:'hearts',d:'diamonds',c:'clubs'})[s]}"><span class="r">${r}<small>${SUIT[s]}</small></span><span class="s">${SUIT[s]}</span></div>`}
function avatarHTML(hero){return `<span class="av" style="${heroBg(hero||'trooper')}">${heroSVG(hero||'trooper')}</span>`}
function toast(html){const t=document.createElement('div');t.className='toast';t.innerHTML=html;$('toasts').append(t);setTimeout(()=>t.remove(),4200)}
function modal(html){$('mbox').innerHTML=html;$('modal').hidden=false}
function closeModal(){$('modal').hidden=true}
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});
async function api(path,body){const r=await fetch('/api/bj'+path,{method:body?'POST':'GET',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(d.error||'Connection problem'),{status:r.status});return d}
function setBal(n){$('bal').innerHTML=n==null?'':`${CHIP}${fmt(n)}`}
// tell the Clubhouse page to refresh my balance in its top bar
function tellHub(){try{parent!==window&&parent.postMessage({clubhouse:1,game:'blackjack',chips:1},location.origin)}catch(_){}}
