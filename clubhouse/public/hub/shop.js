// Hub: the shop page (#shop): card backs and table felts for Blackjack and Poker, bought with chips.
async function showShop(){const P=$('sBody');if(!P)return;
  P.innerHTML='<p class="mono">Loading the shop…</p>';
  let d;try{d=await j('/api/shop')}catch(e){P.innerHTML=`<p>${esc(e.message)}</p>`;return}
  renderShop(d)}
function renderShop(d){const P=$('sBody'),own=new Set(d.owned),eq=d.equipped,bal=d.wallet?d.wallet.chips:null;
  const card=it=>{const has=own.has(it.id),on=eq[it.kind]===it.id;
    const look=it.kind==='back'?`<div class="shopprev"><div class="card back b-${it.id}"></div><div class="card back b-${it.id}"></div></div>`:`<div class="shopprev felt f-${it.id}"><span>${CHIP}</span></div>`;
    const btn=!ME?`<span class="mono">Sign in to buy</span>`:on?`<span class="owned">Using it</span>`:has?`<button class="btn sm" type="button" data-equip="${it.id}">Use</button>`
      :`<button class="btn sm pri" type="button" data-buy="${it.id}" ${bal<it.price?'disabled':''}>Buy ${chipAmt(it.price)}</button>`;
    return `<div class="box shopitem${on?' on':''}">${look}<div class="bd"><b>${esc(it.name)}</b><span>${esc(it.blurb)}</span><div class="shoprow"><span class="mono">${it.price?chipAmt(it.price):'Free'}</span>${btn}</div></div></div>`};
  P.innerHTML=`<a class="back" href="#">← BACK TO THE CLUBHOUSE</a>
   <div class="sechd"><h2>Shop</h2><span class="mono">${ME&&bal!=null?`You have ${chipAmt(bal)}`:'Sign in to spend chips'}</span></div>
   <p class="lead" style="max-width:720px;margin:0 0 18px">Spend your chips on looks for the casino tables. Everyone at the table sees them.</p>
   <h3 class="shoph">Card backs <span class="mono">your face-down cards at Blackjack and Poker</span></h3>
   <div class="shopgrid">${d.items.filter(i=>i.kind==='back').map(card).join('')}</div>
   <h3 class="shoph">Table felts <span class="mono">your table when you host Blackjack or Poker</span></h3>
   <div class="shopgrid">${d.items.filter(i=>i.kind==='felt').map(card).join('')}</div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-buy],[data-equip]');if(!b||!$('sBody'))return;
  b.disabled=true;const buying=!!b.dataset.buy;
  try{const r=await j(buying?'/api/shop/buy':'/api/shop/equip',{method:'POST',body:{id:b.dataset.buy||b.dataset.equip}});
    if(ME&&r.wallet){ME.wallet=r.wallet;renderAcct()}
    if(buying)toast('Bought and equipped. It shows at your next table.');
    renderShop({...(await j('/api/shop'))})}
  catch(err){toast(esc(err.message));b.disabled=false}});
