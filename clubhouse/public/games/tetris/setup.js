// Block Battle: sizes, piece shapes and colours, the piece bag, and sound effects.
const W=10,H=20;
const SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
const COL={I:'#4cc9ff',O:'#b9a66a',T:'#8b7bc4',S:'#5fa88a',Z:'#b86a6f',J:'#3d8bff',L:'#c18a62',G:'#3a414f'};
const KEYS=Object.keys(SH);
const $=id=>document.getElementById(id);
const ROT={};KEYS.forEach(k=>{const size=k==='I'||k==='O'?4:3;let c=SH[k].map(a=>a.slice()),o=[];for(let r=0;r<4;r++){o.push(c);c=c.map(([x,y])=>[size-1-y,x])}ROT[k]=o});
const mkBag=()=>{let b=[];return()=>{if(!b.length){b=KEYS.slice();for(let i=6;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}}return b.pop()}};

/* sound */
let AC=null,muted=false;
function unlockAudio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();
  if(!unlockAudio.el){const a=new Audio('data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA');a.loop=true;a.volume=.01;unlockAudio.el=a;a.play().catch(()=>{unlockAudio.el=null})} // a silent clip keeps iPhones from muting Web Audio
  }catch(e){}}
['pointerdown','touchend','click','keydown'].forEach(ev=>addEventListener(ev,unlockAudio,{passive:true}));
function tone(f,d,type='square',v=.06,slide=0,delay=0){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();v*=2;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const SND={move:()=>tone(300,.04,'square',.03),rot:()=>tone(520,.06,'triangle',.05,200),land:()=>{tone(140,.14,'sine',.16,-80);tone(90,.1,'square',.04)},
 clear:n=>{[0,1,2,3].slice(0,Math.min(4,n+1)).forEach((i,k)=>tone(520*Math.pow(1.26,k+n-1),.16,'triangle',.09,0,k*.07))},
 garb:()=>tone(110,.25,'sawtooth',.07,-50),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.09,0,i*.12)),lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.25,'sawtooth',.06,0,i*.14))};
