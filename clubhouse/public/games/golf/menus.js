// Golf: pop-ups (new game setup, rules, end of hole).
// ---------- modals ----------
function showModal(html){$('box').innerHTML=html;$('modal').hidden=false;$('box').querySelector('button')?.focus()}
function hideModal(){$('modal').hidden=true}
function sample(){return [{r:'Q',s:'h'},{r:'K',s:'s'},{r:'J',s:'c'},{r:'A',s:'d'}].map(c=>cardHTML(c,true)).join('')}
function rulesHTML(){return `<p><b>Goal:</b> lowest score after all the holes. Each hole you get a 3×3 grid of face-down cards and flip any 2.</p>
<p><b>Your turn:</b> draw from the deck or take the top discard, then swap it into your grid (the old card goes to the discard). If you drew from the deck you can toss it instead, then you must flip one face-down card.</p>
<p><b>Scoring:</b> A = 1, 2–10 face value, J = 10, Q = −2, K = 0. Three matching cards in a column score 0. Three Kings in a line score −10.</p>
<p><b>Going out:</b> once someone has all 9 cards face up, everyone else gets one last turn, then every card is revealed.</p>`}
function setupHTML(){
  const seg=(key,opts)=>`<div class="seg" data-k="${key}">${opts.map(([v,l])=>`<button data-v="${v}" class="${cfg[key]===v?'on':''}">${l}</button>`).join('')}</div>`;
  return `<h2>Golf</h2><p>The 9-card game. Lowest score wins.</p><div class="mini-sample">${sample()}</div>
  <div class="opt"><span>Opponents</span>${seg('bots',[[1,'1 bot'],[2,'2 bots'],[3,'3 bots']])}</div>
  <div class="opt"><span>Holes</span>${seg('holes',[[1,'1'],[3,'3'],[5,'5'],[9,'9']])}</div>
  <div class="opt"><span>Matches count in</span>${seg('rows',[[false,'Columns'],[true,'Rows & columns']])}</div>
  <button class="go" id="deal">Deal</button>`;
}
function openSetup(){
  showModal(setupHTML());
  $('box').querySelectorAll('.seg').forEach(sg=>sg.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const k=sg.dataset.k;
    cfg[k]=k==='rows'?b.dataset.v==='true':+b.dataset.v;
    sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  });
  $('deal').onclick=()=>{try{localStorage.setItem('golf-cfg',JSON.stringify(cfg))}catch(e){}newGame()};
}
