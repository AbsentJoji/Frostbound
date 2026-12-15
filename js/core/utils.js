// Core: small helpers, settings (SET), world size constants.
'use strict';
// ---------- utils ----------
const TS=16, W=480, H=300, BK=16/11;let CYCLE=480;
const SET=Object.assign({music:.5,sfx:.8,shake:true,goal:true,diff:'normal',daylen:'normal',mobile:false},(()=>{try{return JSON.parse(localStorage.getItem('frostbound_settings'))||{}}catch(e){return{}}})());
function saveSet(){try{localStorage.setItem('frostbound_settings',JSON.stringify(SET))}catch(e){}}
const diffMul=()=>({peaceful:0,easy:.6,normal:1,hard:1.5})[SET.diff];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function noise1(x,s){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash2(i,0,s),hash2(i+1,0,s),u)*2-1}
function noise2(x,y,s){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 return lerp(lerp(hash2(i,j,s),hash2(i+1,j,s),u),lerp(hash2(i,j+1,s),hash2(i+1,j+1,s),u),v)}
function fbm2(x,y,s){return noise2(x,y,s)*.65+noise2(x*2.1,y*2.1,s+31)*.35}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rgb=(c,k=0,a=1)=>`rgba(${clamp(c[0]*(1+k),0,255)|0},${clamp(c[1]*(1+k),0,255)|0},${clamp(c[2]*(1+k),0,255)|0},${a})`;
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
