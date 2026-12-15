// Hub: the shop page (#shop): card backs and table felts for Blackjack and Poker, plus trooper gear, bought with chips.
async function showShop(){const P=$('sBody');if(!P)return;
  P.innerHTML='<p class="mono">Loading the shop…</p>';
  let d;try{d=await j('/api/shop')}catch(e){P.innerHTML=`<p>${esc(e.message)}</p>`;return}
  renderShop(d)}
let CART=new Set(),SHOPD=null;
function renderShop(d){SHOPD=d;const P=$('sBody'),own=new Set(d.owned),eq=d.equipped,bal=d.wallet?d.wallet.chips:null;
  const card=it=>{const has=own.has(it.id);const on=eq[it.slot||it.kind]===it.id;
    const gear=it.kind==='gear',slot=gear?it.slot:it.kind;
    const look=gear?`<div class="shopprev gear"><div class="tile" style="${heroBg({c:'trooper',b:1,x:[it.id]})}">${heroSVG({c:'trooper',b:1,x:[it.id]})}</div></div>`:it.kind==='back'?`<div class="shopprev"><div class="card back b-${it.id}"></div><div class="card back b-${it.id}"></div></div>`:`<div class="shopprev felt f-${it.id}"><span>${CHIP}</span></div>`;
    const btn=!ME?`<span class="mono">Sign in to buy</span>`:on?(gear?`<button class="btn sm" type="button" data-unequip="${it.id}">Take off</button>`:`<span class="owned">Using it</span>`):has?`<button class="btn sm" type="button" data-equip="${it.id}">Use</button>`
      :CART.has(it.id)?`<button class="btn sm" type="button" data-uncart="${it.id}">In cart ✓ Remove</button>`:`<button class="btn sm pri" type="button" data-cart="${it.id}">Add to cart</button>`;
    return `<div class="box shopitem${on?' on':''}">${look}<div class="bd">${gear?`<span class="rar r-${it.rarity}">${RAR[it.rarity].n}</span>`:''}<b>${esc(it.name)}</b><span>${esc(it.blurb)}</span><div class="shoprow"><span class="mono">${it.price?chipAmt(it.price):'Free'}</span>${btn}</div></div></div>`};
  const cartItems=d.items.filter(i=>CART.has(i.id)&&!own.has(i.id)),total=cartItems.reduce((a,i)=>a+i.price,0);
  const cartBar=`<div class="box cartbar"><b>Your cart</b> <span class="mono">${cartItems.length?cartItems.map(i=>esc(i.name)).join(', '):'empty'}</span><span class="mono">Total ${chipAmt(total)}</span><button class="btn pri" type="button" id="cartBuy" ${!ME||!cartItems.length||bal<total?'disabled':''}>Purchase${ME&&cartItems.length&&bal<total?' (not enough chips)':''}</button></div>`;
  P.innerHTML=`<a class="back" href="#">← BACK TO THE CLUBHOUSE</a>
   <div class="sechd"><h2>Shop</h2><span class="mono">${ME&&bal!=null?`You have ${chipAmt(bal)}`:'Sign in to spend chips'}</span></div>
   <p class="lead" style="max-width:720px;margin:0 0 18px">Spend your chips on looks for the casino tables. Everyone at the table sees them.</p>
   ${cartBar}
   <h3 class="shoph">Trooper gear <span class="mono">shown on your trooper everywhere, with a border for its rarity</span></h3>
   ${RK.map(r=>`<h4 class="rarh r-${r}">${RAR[r].n}</h4><div class="shopgrid">${d.items.filter(i=>i.kind==='gear'&&i.rarity===r).map(card).join('')}</div>`).join('')}
   <h3 class="shoph">Card backs <span class="mono">your face-down cards at Blackjack and Poker</span></h3>
   <div class="shopgrid">${d.items.filter(i=>i.kind==='back').map(card).join('')}</div>
   <h3 class="shoph">Table felts <span class="mono">your table when you host Blackjack or Poker</span></h3>
   <div class="shopgrid">${d.items.filter(i=>i.kind==='felt').map(card).join('')}</div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-buy],[data-equip],[data-unequip]');if(!b||!$('sBody'))return;
  b.disabled=true;const buying=!!b.dataset.buy;
  try{const r=await j(buying?'/api/shop/buy':b.dataset.unequip?'/api/shop/unequip':'/api/shop/equip',{method:'POST',body:{id:b.dataset.buy||b.dataset.equip||b.dataset.unequip}});
    if(ME)await loadMe();
    if(ME&&r.wallet){ME.wallet=r.wallet;renderAcct()}
    if(buying)toast(b.closest('.shopitem').querySelector('.rar')?'Bought and equipped. It is on your trooper now.':'Bought and equipped. It shows at your next table.');
    renderShop({...(await j('/api/shop'))})}
  catch(err){toast(esc(err.message));b.disabled=false}});

document.addEventListener('click',async e=>{const b=e.target.closest('[data-cart],[data-uncart],#cartBuy');if(!b||!$('sBody')||!SHOPD)return;
  if(b.dataset.cart)CART.add(b.dataset.cart);else if(b.dataset.uncart)CART.delete(b.dataset.uncart);
  else{b.disabled=true;let n=0;
    for(const id of [...CART]){try{const r=await j('/api/shop/buy',{method:'POST',body:{id}});CART.delete(id);n++;if(ME&&r.wallet)ME.wallet=r.wallet}catch(err){toast(esc(err.message));break}}
    if(ME){await loadMe();renderAcct()}
    if(n)toast('Purchased '+n+' item'+(n>1?'s':'')+'. Bought items are equipped.');
    return renderShop(await j('/api/shop'))}
  renderShop(SHOPD)});
