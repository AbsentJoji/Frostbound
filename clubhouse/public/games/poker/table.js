// Poker: the table screen. Polls the server once a second; draws the board, pot, seats and your betting buttons.
const TB={id:null,v:null,iv:null,busy:false,off:0,raise:0,buy:200,hand:0};
async function enter(id){TB.id=id;history.replaceState(null,'','?table='+id);
  try{showTable(await api('/'+id))}catch(e){toast(esc(e.message));showLobby()}}
function showTable(v){$('lobby').hidden=true;$('table').hidden=false;$('inviteBtn').hidden=false;
  clearInterval(TB.iv);TB.iv=setInterval(poll,1000);apply(v)}
async function poll(){if(TB.busy||!TB.id)return;TB.busy=true;
  try{apply(await api('/'+TB.id))}catch(e){if(e.status===404||e.status===403){clearInterval(TB.iv);TB.id=null;toast(esc(e.message));showLobby()}}
  TB.busy=false}
async function send(path,body){try{apply(await api('/'+TB.id+path,body))}catch(e){toast(esc(e.message))}}
function apply(v){TB.off=v.now-Date.now();
  if(v.results&&v.hand!==TB.shown){TB.shown=v.hand;const mine=v.results.find(r=>v.seats.find(s=>s.me&&s.pid===r.pid));
    const top=v.results.filter(r=>r.won>0).map(r=>{const s=v.seats.find(x=>x.pid===r.pid);return `<b>${esc(s?s.name:'?')}</b> wins ${CHIP}${fmt(r.won)}${r.hand?' with '+esc(r.hand.toLowerCase()):''}`});
    if(top.length)toast(top.join('<br>'));if(mine){tellHub();if(mine.won>0)coinWin(mine.won)}}
  TB.v=v;setBal(v.bal);$('leaveBtn').hidden=!v.seated;render()}
const meSeat=v=>v.seats.find(s=>s.me&&!s.left);
const isMyTurn=v=>v.turn>=0&&v.seats[v.turn]&&v.seats[v.turn].me&&!['waiting','showdown'].includes(v.phase);
const STREET={preflop:'Pre-flop',flop:'The flop',turn:'The turn',river:'The river'};
function render(){const v=TB.v;if(!v)return;$('table').className='felt f-'+(v.host.felt||'felt_navy');
  $('host').textContent=v.mine?'Your table':`${v.host.name}'s table`;
  $('blinds').textContent=`Blinds ${v.rules.SB} / ${v.rules.BB} · buy in ${v.rules.MIN_BUY} to ${v.rules.MAX_BUY}`;
  const pot=v.pot;setHTML('pot',pot?`${CHIP}Pot ${fmt(pot)}`:'');
  const comm=v.board.map(cardHTML);while(comm.length<5)comm.push('<div class="slot"></div>');setHTML('comm',comm.join(''));
  const turn=v.turn>=0&&v.seats[v.turn];
  $('msg').textContent=v.phase==='waiting'?(v.started?'Next hand soon…':v.seats.length<2?'Waiting for players to sit down':v.mine?'Press Deal when everyone is in':`Waiting for ${v.host.name} to deal`)
    :v.phase==='showdown'?'Showdown':isMyTurn(v)?`${STREET[v.phase]} · your turn`:turn?`${STREET[v.phase]} · ${turn.name}'s turn`:STREET[v.phase];
  setHTML('seats',v.seats.map((s,i)=>{if(s.left&&!s.inHand)return '';const r=v.results&&v.results.find(x=>x.pid===s.pid);
    return `<div class="seat${s.me?' me':''}${v.turn===i&&!['waiting','showdown'].includes(v.phase)?' turn':''}${s.folded?' folded':''}${s.left?' left':''}">
     <div class="shead">${avatarHTML(s.hero)}<b>${esc(s.name)}${s.me?' (you)':''}</b><span class="stack">${CHIP}${fmt(s.stack)}</span></div>
     <div class="hand">${s.cards.length?s.cards.map(c=>cardHTML(c,s.back)).join(''):'<span class="wait">sitting out</span>'}</div>
     <div class="tags">${v.button===i&&v.phase!=='waiting'?'<span class="tagd btn-d">DEALER</span>':''}${s.put?`<span class="put">bet ${fmt(s.put)}</span>`:''}${s.allIn?'<span class="tagd allin">ALL IN</span>':''}${s.folded&&s.inHand?'<span class="tagd">FOLDED</span>':''}${s.best?`<span class="tagd">${esc(s.best)}</span>`:''}${r&&r.won?`<span class="tagd won">+${fmt(r.won)}</span>`:''}${s.left?'<span class="tagd">LEFT</span>':''}</div></div>`}).join(''));
  renderControls(v);tickClock()}
function renderControls(v){const me=meSeat(v),c=$('controls');let h='';
  if(!me){const max=Math.min(v.rules.MAX_BUY,v.bal);TB.buy=Math.max(v.rules.MIN_BUY,Math.min(TB.buy,max));
    h=max<v.rules.MIN_BUY?`<span class="wait">You need ${v.rules.MIN_BUY} chips to sit down. Win some in the other games, or come back Monday.</span>`
     :`<div class="buy"><label for="buyR">Buy in</label><input id="buyR" type="range" min="${v.rules.MIN_BUY}" max="${max}" step="5" value="${TB.buy}"><span class="betamt">${CHIP} <span id="buyV">${fmt(TB.buy)}</span></span><button class="act main" type="button" data-buy>Sit down</button></div>`}
  else if(isMyTurn(v)){const owe=v.bet-me.put,maxTo=me.put+me.stack,minTo=Math.min(maxTo,v.bet+v.minRaise);
    TB.raise=Math.max(minTo,Math.min(TB.raise||minTo,maxTo));
    const pot=v.pot,pre=(x)=>Math.max(minTo,Math.min(maxTo,x));
    h=`<button class="act" type="button" data-a="fold">Fold</button>${owe>0?`<button class="act main" type="button" data-a="call">${owe>=me.stack?'All in '+fmt(me.stack):'Call '+fmt(owe)}</button>`:`<button class="act main" type="button" data-a="check">Check</button>`}`
     +(maxTo>v.bet?`<div class="raise"><input id="raiseR" type="range" min="${minTo}" max="${maxTo}" step="1" value="${TB.raise}" aria-label="Raise amount"><span class="amt">to <span id="raiseV">${fmt(TB.raise)}</span></span>
       <button class="mini" type="button" data-to="${pre(v.bet+Math.round(pot/2))}">½ pot</button><button class="mini" type="button" data-to="${pre(v.bet+pot)}">Pot</button><button class="mini" type="button" data-to="${maxTo}">All in</button>
       <button class="act" type="button" data-raise>${v.bet?'Raise':'Bet'}</button></div>`:'')}
  else if(v.phase==='waiting'&&v.mine&&!v.started)h=`<button class="act main" type="button" data-start ${v.seats.filter(s=>s.stack>0).length<2?'disabled':''}>Deal</button><span class="wait">Invite friends, then deal when everyone has sat down.</span>`;
  else if(['waiting','showdown'].includes(v.phase)&&me.stack<v.rules.MAX_BUY&&v.bal>0)h=`<span class="wait">${me.stack?'':'You are out of chips at this table. '}</span><button class="btn" type="button" data-top>Add chips</button>`;
  else h=`<span class="wait">${me.folded?'You folded. Wait for the next hand.':me.inHand?'Waiting for the others…':'You join from the next hand.'}</span>`;
  if(c.dataset.h!==h){c.innerHTML=h;c.dataset.h=h}}
function tickClock(){const v=TB.v;if(!v)return;const len=v.phase==='showdown'?v.rules.SHOW_MS:v.rules.TURN_MS;
  const left=v.deadline&&v.phase!=='waiting'?Math.max(0,v.deadline-(Date.now()+TB.off)):0;$('clock').style.width=(left?100*left/len:0)+'%'}
setInterval(tickClock,250);
document.addEventListener('input',e=>{if(e.target.id==='raiseR'){TB.raise=+e.target.value;$('raiseV').textContent=fmt(TB.raise)}
  if(e.target.id==='buyR'){TB.buy=+e.target.value;$('buyV').textContent=fmt(TB.buy)}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!TB.v)return;
  if(b.dataset.a){b.disabled=true;send('/act',{a:b.dataset.a})}
  else if(b.dataset.to){TB.raise=+b.dataset.to;const r=$('raiseR');if(r){r.value=TB.raise;$('raiseV').textContent=fmt(TB.raise)}}
  else if(b.hasAttribute('data-raise')){b.disabled=true;TB.raise=+$('raiseR').value;send('/act',{a:'raise',amount:TB.raise})}
  else if(b.hasAttribute('data-buy')){b.disabled=true;send('/buyin',{amount:TB.buy}).then(tellHub)}
  else if(b.hasAttribute('data-start'))send('/start',{});
  else if(b.hasAttribute('data-top')){const v=TB.v,me=meSeat(v),room=v.rules.MAX_BUY-me.stack,max=Math.min(room,v.bal);
    modal(`<h2>Add chips</h2><p>Your stack can go up to ${fmt(v.rules.MAX_BUY)}.</p><div class="buy"><input id="topR" type="range" min="1" max="${max}" value="${max}"><span class="betamt" id="topV">${fmt(max)}</span></div><div style="text-align:end;margin-top:12px;display:flex;gap:8px;justify-content:flex-end"><button class="btn" type="button" data-close>Cancel</button><button class="btn pri" type="button" data-topok>Add</button></div>`);
    $('topR').oninput=()=>{$('topV').textContent=fmt($('topR').value)}}
  else if(b.hasAttribute('data-topok')){const n=+$('topR').value;closeModal();send('/buyin',{amount:n}).then(tellHub)}});
