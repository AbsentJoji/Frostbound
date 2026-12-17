// Block Battle: keys, buttons and lobby wiring, then starts the page. Loads last.
addEventListener('keydown',e=>{const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'rot',ArrowDown:'d',' ':'drop',c:'hold',C:'hold',x:'rot',z:'rot'}[e.key];if(m){e.preventDefault();act(m)}});
document.querySelectorAll('#ctl button').forEach(b=>{let iv;const a=b.dataset.a;
  const go=e=>{e.preventDefault();act(a);if(a==='l'||a==='r'||a==='d'){clearTimeout(iv);clearInterval(iv);iv=setTimeout(()=>{iv=setInterval(()=>act(a),70)},220)}};
  const stop=()=>{clearTimeout(iv);clearInterval(iv)};
  b.addEventListener('pointerdown',go);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop))});
$('side').addEventListener('click',()=>act('hold'));
$('go').onclick=()=>{if(NET.on){$('msg').classList.add('hide');$('lobby').classList.remove('hide');running=false;renderLobby();return}try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}start()};
$('restart').onclick=()=>{if(NET.on)return leaveRoom();$('msg').classList.remove('hide');$('mt').textContent='Block Battle';running=false;$('go').textContent='Play'};
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'🔇':'🔊'};
if(inFrame){post({op:'hello'})}else{$('friends').disabled=true;$('fnote').textContent='Open Block Battle from the Clubhouse to play friends.'}
$('friends').onclick=()=>{NET.seen.clear();lobbyShow()};
$('create').onclick=()=>{const c=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');openRoom(c,true)};
$('join').onclick=()=>{const c=$('code').value.trim().toUpperCase();if(c.length===4)openRoom(c,false)};
$('leave').onclick=()=>{if(NET.on)leaveRoom();else{$('lobby').classList.add('hide');$('msg').classList.remove('hide')}};
$('startOnline').onclick=()=>{const list=peers().slice(0,3);if(!list.length)return;NET.startAt=Date.now();NET.seen.clear();startOnline(NET.round+1,list)};
setup();requestAnimationFrame(loop);
window.__t={tick,get players(){return players},start,act,get over(){return over}};
