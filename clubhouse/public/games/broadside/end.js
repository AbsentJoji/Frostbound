// Battleships: end of game screen and the battle log.
/* ---------- end ---------- */
function end(win,why){
  S.phase='over';stopTimer();clearTimeout(bot);
  try{parent!==window&&parent.postMessage({clubhouse:1,game:'broadside',win:!!win,acc:S.st.shots?Math.round(100*S.st.hits/S.st.shots):null,diff:ON?'Live':cfg.diff},'*')}catch(e){}
  addLog('sys',win?`Victory! You sank ${S.foeName}'s whole fleet.`:`Defeat. ${S.foeName} sank your fleet.`);
  render();
  setTimeout(()=>{win?SFX.win():SFX.lose();
    const acc=S.st.shots?Math.round(100*S.st.hits/S.st.shots)+'%':'–';
    $('endBox').innerHTML=`<h2 class="${win?'':'lose'}">${win?'VICTORY':'DEFEAT'}</h2>
      <p>${why==='left'?(win?`${S.foeName} left the match.`:'You left the match.'):win?`${S.foeName}'s fleet is resting on the sea floor.`:`${S.foeName} had ${afloat(S.foe)} ship${afloat(S.foe)>1?'s':''} left afloat.`}</p>
      <div class="stats"><div class="stat"><small>SHOTS</small><b>${S.st.shots}</b></div><div class="stat"><small>HIT %</small><b>${acc}</b></div><div class="stat"><small>BEST STREAK</small><b>${S.st.best}</b></div></div>
      <div class="row2"><button class="ghostbtn" id="eView">View boards</button><button class="go" id="eAgain" style="padding:12px;font-size:18px">Play again</button></div>`;
    $('endM').hidden=false;
    $('eView').onclick=()=>{$('endM').hidden=true};
    $('eAgain').onclick=()=>newGame(true);
    if(ON){$('eAgain').textContent='Rematch';$('eAgain').onclick=async()=>{$('eAgain').disabled=true;try{const r=await fetch('/api/match',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({to:ON.v.opp.id,game:'broadside'})}).then(x=>x.json());if(!r.id)throw new Error(r.error);parent!==window?parent.postMessage({clubhouse:1,openMatch:r.id},'*'):location.search='?match='+r.id}catch(err){$('eAgain').textContent=err.message||'Could not invite'}}}
    $('eAgain').focus();
  },1400);
}

/* ---------- log ---------- */
function addLog(cls,html){S.log.unshift({cls,html});if(S.log.length>120)S.log.pop();drawLog()}
function drawLog(){$('logPane').innerHTML=S.log.map(l=>`<p class="${l.cls}">${l.html}</p>`).join('')}
