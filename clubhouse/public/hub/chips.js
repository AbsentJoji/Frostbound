// Hub: chips (the gold planet coin): balance in the top bar, weekly chips leaderboard, how to earn, my chip history.
const CHIP='<img class="chipic" src="/img/chip.svg" alt="" aria-hidden="true">';
const fmt=n=>Number(n||0).toLocaleString();
const chipAmt=(n,sign)=>`<span class="camt">${CHIP}${sign&&n>0?'+':''}${fmt(n)}</span>`;
let WEEK=null;
async function loadWeek(){try{WEEK=await j('/api/chips/week')}catch(_){WEEK=null}renderWeek()}
function untilPayout(t){const s=(new Date(t)-Date.now())/1000;if(s<=0)return 'paying out now';const d=Math.floor(s/86400),h=Math.floor(s%86400/3600);return d?`pays out in ${d}d ${h}h`:`pays out in ${h}h ${Math.floor(s%3600/60)}m`}
function renderWeek(){const el=$('weekList');if(!el)return;
  if(!WEEK){el.innerHTML='<div class="empty">Loading…</div>';return}
  const pz=WEEK.prizes||[];
  $('weekWhen').textContent=untilPayout(WEEK.ends).toUpperCase();
  el.innerHTML=WEEK.rows.length?WEEK.rows.slice(0,10).map((x,i)=>`<a class="row${i===0?' p1':''}${ME&&x.id===ME.id?' mine':''}" href="#player-${x.id}"><span class="n">${String(i+1).padStart(2,'0')}</span>${avatar(x)}<span class="nm">${esc(x.name)}<small>${pz[i]?`PRIZE ${fmt(pz[i])} CHIPS`:'&nbsp;'}</small></span><span class="w">${chipAmt(x.won,1)}<small>WON</small></span></a>`).join('')
   :'<div class="empty">Nobody has won chips this week yet. Win a game to take first.</div>';
  if($('weekMe'))$('weekMe').innerHTML=ME&&WEEK.me?`You: ${chipAmt(WEEK.me.week,1)} this week · balance ${chipAmt(WEEK.me.chips)}`:'Sign in to get chips and join the race.'}
function renderEarn(){const el=$('earnList');if(!el)return;const c=CFG.chips;if(!c){el.innerHTML='';return}
  const r=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  el.innerHTML=r('Weekly allowance (every Monday)',chipAmt(c.ALLOWANCE))+r('Win vs a bot (Easy / Normal / Hard)',`${CHIP}${c.BOT_WIN.Easy} / ${c.BOT_WIN.Normal} / ${c.BOT_WIN.Hard}`)
   +r(`Live match: pay ${c.LIVE_ENTRY}, winner gets`,chipAmt(c.LIVE_PRIZE))+r('Frostbound: each day beyond your record',chipAmt(c.FROST_DAY))
   +r('New badge',chipAmt(c.BADGE))+r("Beat a friend's challenge",chipAmt(c.CHALLENGE))
   +r('Weekly top 3',`${CHIP}${c.WEEKLY.map(fmt).join(' / ')}`)+r(`Broke? Once a day, under ${c.BROKE}`,chipAmt(c.BAILOUT))}
function giftToasts(gifts){for(const g of gifts||[]){
  if(g.kind==='start')toast(`Welcome! You got ${chipAmt(g.amount)} <b>chips</b> to play with`);
  if(g.kind==='allowance')toast(`Weekly allowance: ${chipAmt(g.amount,1)}`);
  if(g.kind==='bailout')toast(`Running low? Here's ${chipAmt(g.amount,1)} to keep playing`)}}
// Chip box on a player page; my own history below it.
function chipsBox(d){const p=d.player;if(p.chips==null)return '';
  return `<div class="box sec chipsbox" id="chips"><div class="hd"><h3>${CHIP} Chips</h3><a class="mono" href="#board-chips">Weekly board →</a></div><div class="bd"><div class="stats4 s3"><div><b>${chipAmt(p.chips)}</b><span>balance</span></div><div><b>${chipAmt(p.chips_earned)}</b><span>earned all-time</span></div><div><b id="cWeek">–</b><span>won this week</span></div></div>
   ${d.me?'<div class="hist" id="cHist" style="margin:12px -20px -18px"><div><span class="mono">Loading history…</span></div></div>':''}</div></div>`}
async function fillChips(d){
  const wk=WEEK&&WEEK.rows.find(x=>x.id===d.player.id);if($('cWeek'))$('cWeek').innerHTML=chipAmt(wk?wk.won:0,1);
  if(!d.me||!$('cHist'))return;let h;try{h=await j('/api/chips')}catch(_){return}
  if($('cWeek'))$('cWeek').innerHTML=chipAmt(h.wallet.week,1);
  $('cHist').innerHTML=h.history.length?h.history.map(x=>`<div><span>${esc(x.label)}${x.note?` <span class="mono">· ${esc(x.note)}</span>`:''}</span><span class="cr"><b class="${x.amount<0?'neg':'pos'}">${x.amount>0?'+':''}${fmt(x.amount)}</b><time>${ago(x.at)}</time></span></div>`).join(''):'<div><span class="mono">No chips moved yet.</span></div>'}

// Big "+N coins" win animation (shared by every game that pays chips; games post {clubhouse:1,coinWin:N} or the hub calls it after a payout).
function coinWin(n){n=Math.floor(+n||0);if(n<=0)return;const old=document.getElementById('coinwin');if(old)old.remove();
  const el=document.createElement('div');el.id='coinwin';el.setAttribute('role','status');
  let rain='';for(let i=0;i<22;i++)rain+=`<img src="/img/chip.svg" alt="" style="left:${Math.random()*100}%;animation-delay:${(Math.random()*.9).toFixed(2)}s;animation-duration:${(1.6+Math.random()*1.2).toFixed(2)}s;width:${28+Math.random()*28|0}px">`;
  el.innerHTML=`<div class="rain" aria-hidden="true">${rain}</div><div class="burst"><img src="/img/chip.svg" alt=""><b>+${fmt(n)}</b><span>${n===1?'COIN':'COINS'}</span></div>`;
  document.body.append(el);const done=()=>el.remove();el.onclick=done;setTimeout(done,3600)}
