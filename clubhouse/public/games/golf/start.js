// Golf: button wiring and starting the first game. Loads last.
$('deck').onclick=clickDeck;
$('disc').onclick=clickDisc;
$('mgrid').onclick=e=>{const b=e.target.closest('.cell');if(b&&S)clickCell(+b.dataset.i)};
$('newBtn').onclick=openSetup;
$('rulesBtn').onclick=()=>{showModal(`<h2>How to play</h2>${rulesHTML()}<button class="go" id="ok">Got it</button>`);$('ok').onclick=hideModal};
document.querySelector('.tabs').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;
  document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
  $('scorePane').hidden=tab!=='score';$('logPane').hidden=tab!=='log';
};
// draw a table behind the setup screen
S={players:[{name:'You',bot:false,holes:[]},...BOTS.slice(0,cfg.bots).map(n=>({name:'Bot '+n,bot:true,holes:[]}))],hole:1,dealer:0,log:[]};
if(ON){cfg.bots=1;cfg.holes=5;cfg.rows=false;S.players.length=2;S.players[1].name='Opponent';startHole();startOnline()}
else{startHole();openSetup()}
window.__g={get S(){return S},get ON(){return ON}};
