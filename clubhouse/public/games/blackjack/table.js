// Blackjack: the table screen. Polls the server once a second and draws the dealer, seats, timer and your buttons.
const CLR={5:'#d63a3a',10:'#2f6fe0',25:'#1f9d57',50:'#8a3fd6',100:'#1b1b24'};
const bjSuit={s:'spades',h:'hearts',d:'diamonds',c:'clubs'};
// one card with deal/flip animation (key = hand id + position)
function bjCard(c,back,key){
  if(!c||c==='??')return `<div class="card back${back?' b-'+back:''}${FX.card(key,'back')}" aria-label="Face-down card"></div>`;
  const r=c.slice(0,-1).replace(/^T$/,'10'),s=c.slice(-1),red=s==='h'||s==='d',idx=`<span class="r">${r}<small>${SUIT[s]}</small></span>`;
  return `<div class="card${red?' red':''}${FX.card(key,c)}" aria-label="${r} of ${bjSuit[s]}">${idx}<span class="pip">${SUIT[s]}</span>${idx.replace('class="r"','class="r br"')}<i class="cv card back${back?' b-'+back:''}"></i></div>`}
function bjStack(n){let h='',left=n;for(const d of [100,50,25,10,5])while(left>=d&&h.length<900){left-=d;h+=`<i style="--c:${CLR[d]};--e:${d===100?'#ffd76a':'#fff'}"></i>`}return `<span class="ministack">${h}</span>`}
const TB={id:null,v:null,iv:null,busy:false,bet:0,side:0,off:0,phase:'',round:0,last:''};
const LEN={betting:15000,playing:30000,done:6000};
const OUT={blackjack:'Blackjack!',win:'Win',push:'Push',lose:'Lose',bust:'Bust'};
async function enter(id){
  try{const v=await api('/'+id+'/sit',{});TB.id=id;history.replaceState(null,'','?table='+id);showTable(v)}
  catch(e){toast(esc(e.message));showLobby()}}
function showTable(v){$('lobby').hidden=true;$('table').hidden=false;$('inviteBtn').hidden=false;$('leaveBtn').hidden=false;
  clearInterval(TB.iv);TB.iv=setInterval(poll,1000);FX.reset();apply(v)}
async function poll(){if(TB.busy||!TB.id)return;TB.busy=true;
  try{apply(await api('/'+TB.id))}catch(e){if(e.status===404){clearInterval(TB.iv);TB.id=null;toast('That table has closed.');showLobby()}}
  TB.busy=false}
async function send(path,body){try{apply(await api('/'+TB.id+path,body))}catch(e){toast(esc(e.message))}}
function apply(v){
  TB.off=v.now-Date.now();
  const me=v.seats.find(s=>s.me);
  // a round just ended: show my result once
  if(v.phase==='done'&&TB.phase!=='done'&&me&&me.side)toast(me.sidePay?`Tie bet hit! You won ${CHIP}<b>${fmt(me.sidePay-me.side)}</b> (10 to 1)`:`Tie bet lost (${CHIP}${fmt(me.side)})`);
  if(v.phase==='done'&&TB.phase!=='done'&&me&&me.hands.length){const won=me.hands.reduce((a,h)=>a+h.pay,0),bet=me.hands.reduce((a,h)=>a+h.bet,0);
    toast(won>bet?`You won ${CHIP}<b>${fmt(won-bet)}</b>`:won===bet?'Push. Your bet comes back.':`Dealer takes ${CHIP}${fmt(bet-won)}`);tellHub();if(won>bet)coinWin(won-bet);
    const bj=me.hands.some(h=>h.result==='blackjack'),bust=me.hands.every(h=>h.result==='bust');
    setTimeout(()=>{if(won>bet){bj?FX.bj():FX.win();FX.fly($('dCards'),document.querySelector('.seat.me .shead'),5,'#ffd76a')}else if(won===bet)FX.push();else{bust?FX.bust():FX.lose();FX.fly(document.querySelector('.seat.me .shead'),$('dCards'),4)}},700)}
  if(v.phase==='betting'&&TB.phase!=='betting'){TB.bet=Math.min(TB.bet,v.bal||0);if(TB.bet+TB.side>(v.bal||0))TB.side=0}
  TB.phase=v.phase;TB.v=v;setBal(v.bal);render()}
function myTurn(v){return v.phase==='playing'&&v.turn&&v.seats.some(s=>s.me&&s.pid===v.turn.pid)}
function render(){const v=TB.v;if(!v)return;$('table').className='felt f-'+(v.host.felt||'felt_navy');
  $('host').textContent=v.mine?'Your table':`${v.host.name}'s table`;
  setHTML('dCards',v.dealer.cards.map((c,i)=>bjCard(c,v.host.back,'d'+i)).join('')||'<div class="card back" style="opacity:.15"></div>');
  $('dTotal').textContent=v.dealer.cards.length?(v.phase==='playing'?v.dealer.total+' showing':v.dealer.total):'';
  const turnSeat=v.turn&&v.seats.find(s=>s.pid===v.turn.pid),me=v.seats.find(s=>s.me);
  $('msg').textContent=v.phase==='betting'?(v.seats.some(s=>s.bet)?'Bets are going in…':'Place your bets')
    :v.phase==='playing'?(myTurn(v)?'Your turn':turnSeat?`${turnSeat.name}'s turn`:'Dealing…')
    :`Dealer ${v.dealer.total>21?'busts with '+v.dealer.total:'has '+v.dealer.total}`;
  setHTML('seats',v.seats.map(s=>{const isTurn=v.turn&&v.turn.pid===s.pid;
    return `<div class="seat${s.me?' me':''}${isTurn?' turn':''}${s.left?' left':''}"><div class="shead">${avatarHTML(s.hero)}<b>${esc(s.name)}${s.me?' (you)':''}</b>${s.bet?`<span class="betchip">${CHIP}${fmt(s.hands.reduce((a,h)=>a+h.bet,0)||s.bet)}</span>`:''}${s.side?`<span class="betchip tiechip${s.sidePay?' hit':''}" title="Tie bet, pays 10 to 1">TIE ${fmt(s.side)}</span>`:''}</div>
     ${s.hands.length?`<div class="hands">${s.hands.map((h,i)=>`<div class="hwrap${h.result==='win'||h.result==='blackjack'?' won':h.result==='lose'?' lost':h.result==='bust'?' lost bustd':''}${isTurn&&v.turn.hand===i?' on':''}"><div class="hand">${h.cards.map((c,ci)=>bjCard(c,s.back,'s'+s.pid+'-'+i+'-'+ci)).join('')}</div><span class="tot">${h.bj?'BJ':h.total}${h.soft&&h.total<21&&!h.done?' soft':''}</span>${h.result?`<span class="res ${h.result}">${OUT[h.result]}${h.pay>h.bet?' +'+fmt(h.pay-h.bet):''}</span>`:''}</div>`).join('')}</div>`
      :`<span class="wait">${s.left?'left the table':v.phase==='betting'?(s.bet?'bet placed':'choosing a bet…'):'sitting out this hand'}</span>`}</div>`}).join(''));
  renderControls(v,me);FX.commit();tickClock()}
function renderControls(v,me){const c=$('controls');let h='';
  if(!me||me.left)h=`<button class="act main" type="button" data-sit>Sit down</button>`;
  else if(v.phase==='betting'&&!me.bet){const bal=v.bal||0;
    h=[5,10,25,50,100].map(n=>`<button class="chipbtn c${n}" type="button" data-add="${n}" ${TB.bet+n>v.max||TB.bet+n+TB.side>bal?'disabled':''} aria-label="Add ${n}"><span>${n}</span></button>`).join('')
     +`<span class="betamt" id="betamt">${TB.bet?bjStack(TB.bet):CHIP} ${fmt(TB.bet)}</span><button class="btn sidebtn${TB.side?' on':''}" type="button" data-side title="Side bet: wins 10 to 1 if your hand ties the dealer">Tie 10:1 <b>${TB.side?fmt(TB.side):'off'}</b></button><button class="btn" type="button" data-clear ${TB.bet?'':'disabled'}>Clear</button><button class="act main" type="button" data-bet ${TB.bet>=v.min&&TB.bet+TB.side<=bal?'':'disabled'}>Place bet</button>`
     +(bal<v.min?`<span class="wait">You need ${v.min} chips to bet. Win some in the other games, or come back Monday.</span>`:'')}
  else if(v.phase==='betting')h=`<span class="wait">Bet placed. The cards come out when everyone has bet or the timer runs out.</span>`;
  else if(myTurn(v)){const hd=me.hands[v.turn.hand],two=hd.cards.length===2,pair=two&&me.hands.length===1&&val(hd.cards[0])===val(hd.cards[1]),afford=(v.bal||0)>=hd.bet;
    h=`<button class="act main" type="button" data-a="hit">Hit</button><button class="act" type="button" data-a="stand">Stand</button>`
     +(two?`<button class="act" type="button" data-a="double" ${afford?'':'disabled'}>Double</button>`:'')+(pair?`<button class="act" type="button" data-a="split" ${afford?'':'disabled'}>Split</button>`:'')}
  else if(v.phase==='playing')h=`<span class="wait">${me.hands.length?'Waiting for the other players…':'You are sitting out this hand. Bet on the next one.'}</span>`;
  else h=`<span class="wait">Next hand in a moment…</span>`;
  if(c.dataset.h!==h){c.innerHTML=h;c.dataset.h=h}}
const val=c=>{const r=c.slice(0,-1);return r==='A'?11:'JQK'.includes(r)?10:+r};
function tickClock(){const v=TB.v;if(!v)return;const len=LEN[v.phase]||1;
  const left=v.deadline?Math.max(0,v.deadline-(Date.now()+TB.off)):0;$('clock').style.width=(v.deadline?100*left/len:0)+'%'}
setInterval(tickClock,250);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!TB.v)return;
  if(b.dataset.add){FX.clack();TB.bet+=+b.dataset.add;FX.fly(b,$('betamt'),1,CLR[b.dataset.add]);render()}
  else if(b.hasAttribute('data-clear')){FX.clack();TB.bet=0;TB.side=0;render()}
  else if(b.hasAttribute('data-side')){FX.clack();const o=[0,...(TB.v.sides||[5,10,25])];let n=o[(o.indexOf(TB.side)+1)%o.length];while(n&&TB.bet+n>(TB.v.bal||0)&&n!==0)n=0;TB.side=n;render()}
  else if(b.hasAttribute('data-bet')){b.disabled=true;FX.fly($('betamt')||b,document.querySelector('.seat.me .shead')||$('msg'),Math.min(6,Math.ceil(TB.bet/25)+1),'#ffd76a');send('/bet',{amount:TB.bet,side:TB.side}).then(()=>tellHub())}
  else if(b.dataset.a){b.disabled=true;send('/act',{a:b.dataset.a})}
  else if(b.hasAttribute('data-sit'))send('/sit',{})});
