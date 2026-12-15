// Golf: what happens when you click the deck, discard pile or a card.
// ---------- human input ----------
function clickDeck(){
  if(!human()||S.phase!=='draw')return;
  if(ON)return move('deck');
  S.held=drawDeck();S.src='deck';S.phase='hold';addLog(S.players[0],`drew the ${nm(S.held)}`);render();
}
function clickDisc(){
  if(!human())return;
  if(ON){if(S.phase==='draw')move('pile');else if(S.phase==='hold')move(S.src==='pile'?'unpile':'discard');return}
  if(S.phase==='draw'&&S.discard.length){S.held=S.discard.pop();S.src='pile';S.phase='hold';render()}
  else if(S.phase==='hold'&&S.src==='pile'){S.discard.push(S.held);S.held=null;S.src=null;S.phase='draw';render()}
  else if(S.phase==='hold'&&S.src==='deck'){
    const c=S.held;S.discard.push(c);S.held=null;addLog(S.players[0],`discarded the ${nm(c)}`);
    if(downs(S.players[0]).length){S.phase='flip';render()}else endTurn();
  }
}
function clickCell(i){
  const p=S.players[0],x=p.grid[i];
  if(ON){if(S.phase==='flip2'&&!x.up&&S.flips>0)move('flip2',i);else if(human()&&S.phase==='hold')move('swap',i);else if(human()&&S.phase==='flip'&&!x.up)move('flip',i);return}
  if(S.phase==='flip2'&&!x.up&&S.flips>0){
    x.up=true;S.flips--;S.flash={p:0,i};
    if(!S.flips){
      S.phase='draw';addLog(null,human()?'Your move first.':`${S.players[S.turn].name} goes first.`);render();
      if(!human())setTimeout(botTurn,900);
    }else render();
    return;
  }
  if(!human())return;
  if(S.phase==='hold'){if(S.src==='pile')addLog(p,`took the ${nm(S.held)} from the discard`);swap(p,i);endTurn()}
  else if(S.phase==='flip'&&!x.up){x.up=true;S.flash={p:0,i};addLog(p,`flipped a ${nm(x.c)}`);endTurn()}
}
