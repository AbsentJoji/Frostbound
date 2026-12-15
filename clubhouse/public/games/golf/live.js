// Golf: live match with a friend (?match=ID, run from the Clubhouse). Talks to the server, mirrors its view.
/* ---------- live match with a friend (?match=ID, run from the Clubhouse) ---------- */
const MID=new URLSearchParams(location.search).get('match');
const ON=MID&&/^\d+$/.test(MID)?{id:MID,n:0,v:null,iv:null,busy:false,done:false,log:[],lastKey:'',modal:''}:null;
async function api(path,body){const r=await fetch('/api/match/'+ON.id+(path&&path[0]!=='?'?'/':'')+path,{method:body?'POST':'GET',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Connection problem');return d}
function startOnline(){$('newBtn').hidden=true;ON.modal='wait';showModal('<h2>Live Golf</h2><p>Connecting to the table…</p>');ON.iv=setInterval(poll,1000);poll()}
async function poll(){if(ON.busy||ON.done)return;ON.busy=true;try{applyView(await api('?since='+ON.n))}catch(e){showModal(`<h2>Live Golf</h2><p>${e.message}</p>`);if(/over|exist|Sign in/.test(e.message))clearInterval(ON.iv)}ON.busy=false}
async function move(a,i){if(ON.done)return;try{applyView(await api('move',{a,i,since:ON.n}))}catch(e){addLog(null,e.message);render()}}
const tot=p=>p.holes.reduce((a,b)=>a+b,0);
function applyView(v){
  if(v.total<ON.n)return;
  ON.v=v;
  for(const e of v.events){if(e.n<ON.n)continue;ON.n=e.n+1;ON.log.unshift({w:e.by==='you'?'You':e.by==='foe'?v.opp.name:'',t:e.t})}
  ON.log.length=Math.min(ON.log.length,120);
  if(v.status==='invited'){ON.modal='wait';showModal(`<h2>Live Golf</h2><p>Waiting for <b>${v.opp.name}</b> to join…</p><p style="opacity:.7">The invite lasts 10 minutes.</p>`);return}
  if(v.status==='declined'||v.status==='expired'){clearInterval(ON.iv);ON.done=true;showModal(`<h2>${v.status==='declined'?'Invite declined':'Invite expired'}</h2><p>Go back to the Clubhouse to try again.</p>`);return}
  cfg.holes=v.holes;cfg.rows=false;
  const key=JSON.stringify([v.phase,v.turn,v.hole,v.me,v.foe,v.top,v.held,v.deck,v.status,ON.n]);
  const fresh=key!==ON.lastKey;ON.lastKey=key;
  const lastK=JSON.stringify(v.last);
  S={players:[{name:'You',bot:false,holes:v.me.holes,grid:v.me.grid},{name:v.opp.name,bot:true,live:true,hero:v.opp.hero,holes:v.foe.holes,grid:v.foe.grid}],
     hole:v.hole,dealer:0,log:ON.log,deck:{length:v.deck},discard:v.top?[v.top]:[],held:v.held,src:v.src,
     phase:v.phase==='wait'?'flip2':v.phase,flips:v.me.flips,turn:v.turn==='you'?0:1,closer:v.closer==null?null:v.closer==='you'?0:1,
     flash:v.last&&lastK!==ON.lastFlash?{p:v.last.by==='you'?0:1,i:v.last.i}:null};
  ON.lastFlash=lastK;
  if(v.phase==='flip2'&&!v.me.flips&&v.foe.flips)S.turn=1;
  if(fresh)render();
  $('who').textContent=`Live vs ${v.opp.name} · ${v.holes} holes · ${v.phase==='flip2'&&!v.me.flips&&v.foe.flips?`waiting for ${v.opp.name} to flip`:'40s per turn'}`;
  if(v.status==='over'||v.phase==='over')holeModal(v);else if(ON.modal){ON.modal='';hideModal()}
}
function holeModal(v){
  const P=S.players,last=v.status==='over',T=P.map(tot),low=Math.min(...T);
  const left=v.reason==='left';
  const title=left?(v.winner==='you'?`${v.opp.name} left`:'You left the match'):last?(v.winner==='you'?'You win!':v.winner==='foe'?`${v.opp.name} wins`:'Tie game!'):`Hole ${v.hole} done`;
  const sub=left?(v.winner==='you'?'The win is yours.':''):last?`Final totals: You ${fmt(T[0])}, ${v.opp.name} ${fmt(T[1])}.`:v.me.ready?`Waiting for ${v.opp.name}…`:`On to hole ${v.hole+1} of ${v.holes}.`;
  const k=[title,sub].join('|');if(ON.modal===k)return;ON.modal=k;
  if(last&&!ON.done){ON.done=true;clearInterval(ON.iv);try{parent!==window&&parent.postMessage({clubhouse:1,game:'golf',live:1,win:v.winner==='you',score:left&&!v.me.holes.length?null:T[0]},'*')}catch(e){}}
  const rows=v.phase==='over'||last&&!left?`<div class="res">${P.map((p,i)=>{const r=score(p.grid.every(x=>x.up)?p.grid:p.grid.map(x=>x),p.grid.every(x=>x.up)?null:0);
    return `<div class="rrow ${T[i]===low?'win':''}"><div class="ogrid">${p.grid.map((x,j)=>cardHTML(x.c,x.up,'mini'+(x.up&&r.z.has(j)?' z':'')+(x.up&&r.kk.has(j)?' kk':''))).join('')}</div><div class="oname">${p.name}</div><div class="rscore"><b>${p.holes.length?fmt(p.holes.at(-1)):'–'}</b>total ${fmt(T[i])}</div></div>`}).join('')}</div>`:'';
  showModal(`<h2>${title}</h2><p>${sub}</p>${rows}${last?`<button class="go" id="next">Rematch</button>`:v.me.ready?'':`<button class="go" id="next">Deal next hole</button>`}`);
  const b=$('next');if(!b)return;
  b.onclick=last?async()=>{b.disabled=true;try{const r=await fetch('/api/match',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({to:v.opp.id,game:'golf'})}).then(x=>x.json());if(!r.id)throw new Error(r.error);parent!==window?parent.postMessage({clubhouse:1,openMatch:r.id},'*'):location.search='?match='+r.id}catch(err){b.textContent=err.message||'Could not invite'}}
    :()=>{b.disabled=true;move('next')};
}
