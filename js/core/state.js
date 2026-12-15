// Core: game state variables, canvas and screen resize.
'use strict';
// ---------- state ----------
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
let VW=0,VH=0,S=2;
function resize(){VW=cv.width=innerWidth;VH=cv.height=innerHeight;{const n=SET.mobile?Math.max(2,Math.round(Math.min(VW/(16*TS),VH/(9.5*TS))*2)/2):Math.max(1,Math.round(Math.min(VW/(38*TS),VH/(22*TS))));S=Math.max(11,Math.round(n*11))/16}}
addEventListener('resize',resize);resize();
let armor=[null,null,null],arrows=[],openBox=null,world=null,P=null,inv=null,got={},mobs=[],parts=[],time=.05,day=1,gameOn=false,paused=false,invOpen=false,sel=0,muted=false,goalIdx=0;
let camX=0,camY=0,mining=null,atkCd=0,swingT=0,heat=0,heatT=0,freezeT=0,regenT=0,lightDirty=true,frame=0,saveT=0,spawnT=0,rT=0,nameT=0,warnCd=0,lastPhase='';
let slot=+(localStorage.getItem('frostbound_slot')||1);const slotKey=n=>n===1?'frostbound_save_v3':'frostbound_save_v3_'+n;let KEY=slotKey(slot);
const tileAt=(x,y)=>(x<0||x>=W||y<0||y>=H)?T.BED:world.t[y*W+x];
const setTile=(x,y,v)=>{world.t[y*W+x]=v;lightDirty=true;if(NET)netQueueTile(x,y,v)};
const solidAt=(x,y)=>{if(x<0||x>=W||y>=H)return true;if(y<0)return false;return BP[world.t[y*W+x]].solid};
