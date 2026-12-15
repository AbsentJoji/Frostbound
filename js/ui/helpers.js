// UI: toasts and small screen helpers.
'use strict';
// ---------- ui helpers ----------
function toast(msg,color){const d=document.createElement('div');d.textContent=msg;if(color){d.style.borderColor=color;d.style.color=color}
 const box=document.getElementById('toasts');box.appendChild(d);while(box.children.length>3)box.firstChild.remove();
 setTimeout(()=>d.style.opacity=0,2600);setTimeout(()=>d.remove(),3200)}
const feedMap={};
function feed(id,n){const box=document.getElementById('feed');let f=feedMap[id];
 if(f&&f.el.isConnected){f.n+=n;clearTimeout(f.t1);clearTimeout(f.t2);f.el.style.opacity=1}else{const el=document.createElement('div');box.appendChild(el);f=feedMap[id]={el,n}}
 f.el.innerHTML=`<img src="${ICONURL[id]}">+${f.n} ${IT[id].name}`;
 while(box.children.length>6)box.firstChild.remove();
 f.t1=setTimeout(()=>f.el.style.opacity=0,2200);f.t2=setTimeout(()=>{f.el.remove();delete feedMap[id]},2700)}
