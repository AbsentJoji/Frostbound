// Puts the player's Clubhouse trooper into any element with data-mytrooper, and their name into data-myname.
(function(){
  function paint(hero,name){
    document.querySelectorAll('[data-mytrooper]').forEach(function(el){
      el.innerHTML=heroSVG(hero,'Your trooper');el.classList.add('trooper');el.setAttribute('style',heroBg(hero));});
    if(name)document.querySelectorAll('[data-myname]').forEach(function(el){el.textContent=el.dataset.myname.replace('%',name)});
  }
  function guest(){try{return localStorage.getItem('club_hero')||'trooper'}catch(_){return 'trooper'}}
  function go(){
    if(typeof heroSVG!=='function')return;
    paint(guest());
    fetch('/api/me',{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(d){if(d&&d.me)paint(d.me.hero||'trooper',d.me.name)}).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
