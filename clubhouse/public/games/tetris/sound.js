// Block Battle: sound effects made with the browser's audio (move, rotate, land, line clear, garbage, win, lose).
let AC=null,muted=false;
function tone(f,d,type='square',v=.06,slide=0,delay=0){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const SND={move:()=>tone(300,.04,'square',.03),rot:()=>tone(520,.06,'triangle',.05,200),land:()=>{tone(140,.14,'sine',.16,-80);tone(90,.1,'square',.04)},
 clear:n=>{[0,1,2,3].slice(0,Math.min(4,n+1)).forEach((i,k)=>tone(520*Math.pow(1.26,k+n-1),.16,'triangle',.09,0,k*.07))},
 garb:()=>tone(110,.25,'sawtooth',.07,-50),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.09,0,i*.12)),lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.25,'sawtooth',.06,0,i*.14))};
