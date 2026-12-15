// Battleships: sound effects and the generated naval march music.
/* ---------- sound ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='sine',v=.15,f2=null,delay=0){if(!cfg.sound)return;const a=ac();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.3,freq=1200,delay=0,type='lowpass'){if(!cfg.sound)return;const a=ac();if(!a)return;const t=a.currentTime+delay,len=a.sampleRate*d|0,b=a.createBuffer(1,len,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len)**2;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type=type;f.frequency.value=freq;g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start(t)}
const SFX={
  fire(){noise(.45,.55,500);tone(90,.3,'sine',.25,40);tone(1400,.5,'sine',.025,500,.1)},
  miss(){noise(.6,.3,900,0,'bandpass');noise(.4,.15,3000,.05,'highpass');tone(260,.3,'sine',.08,90)},
  hit(){noise(.7,.6,1800);tone(120,.45,'square',.12,40);noise(.5,.15,4000,.1,'highpass')},
  sunk(){noise(1.2,.7,1200);tone(200,.8,'sawtooth',.1,35);noise(.8,.4,600,.3);tone(330,.15,'square',.05,null,.6);tone(262,.25,'square',.05,null,.75)},
  tick(){tone(1000,.05,'square',.04)},
  click(){tone(520,.05,'triangle',.08)},
  place(){noise(.25,.12,700,0,'bandpass');tone(380,.08,'triangle',.1,520)},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,.25,'square',.07,null,i*.14))},
  lose(){[392,330,262,196].forEach((f,i)=>tone(f,.32,'triangle',.1,null,i*.2))},
  timeout(){tone(300,.4,'sawtooth',.08,150)},
  streak(n){[0,4,7,12].forEach((st,i)=>tone(440*2**((st+Math.min(n,6)*2)/12),.14,'square',.06,null,i*.07))}
};

/* ---------- music: generated naval march ---------- */
const MUS={on:false,next:0,step:0,iv:null,gain:null};
const NOTE=m=>440*2**((m-69)/12);
const ROOTS=[38,38,34,36]; // D, D, Bb, C (bass)
const MEL=[[62,0],[65,6],[69,8],[67,12],[65,16],[64,22],[62,24],[57,28],[58,32],[62,36],[65,40],[62,44],[60,48],[64,52],[67,56],[64,60]];
function mv(t,f,d,type,v,cut){const a=AC,o=a.createOscillator(),g=a.createGain(),fl=a.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(fl).connect(g).connect(MUS.gain);o.start(t);o.stop(t+d+.05)}
function mdrum(t,v,f0,f1,d){const a=AC,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(MUS.gain);o.start(t);o.stop(t+d+.02)}
function msnare(t,v){const a=AC,len=a.sampleRate*.12|0,b=a.createBuffer(1,len,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len)**3;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1800;g.gain.value=v;s.connect(f).connect(g).connect(MUS.gain);s.start(t)}
function musTick(){
  const a=AC,sp=60/104/4;
  while(MUS.next<a.currentTime+.15){
    const t=MUS.next,st=MUS.step%64,bar=st>>4,b=st%16,battle=S&&S.phase==='battle';
    const root=ROOTS[bar];
    if([0,3,6,8,11,14].includes(b))mv(t,NOTE(root),sp*2.2,'sawtooth',.11,420);
    if(b===0||b===8)mdrum(t,.5,120,42,.35);
    if(battle&&(b===4||b===12))msnare(t,.22);
    if(battle&&bar===3&&b>=13)msnare(t,.12);
    if(battle&&b%2===0)msnare(t,.025);
    if(b===0){[0,3,7].forEach(iv=>mv(t,NOTE(root+24+iv+(bar>=2&&iv===3?1:0)),sp*15,'triangle',.025,1200))}
    for(const [m,s0] of MEL)if(s0===st&&battle)mv(t,NOTE(m),sp*3.2,'square',.035,1600);
    MUS.next+=sp;MUS.step++;
  }
}
function musicSync(){
  const want=cfg.music;
  if(want&&!MUS.on){const a=ac();if(!a)return;if(!MUS.gain){MUS.gain=a.createGain();MUS.gain.connect(a.destination)}MUS.gain.gain.setValueAtTime(.55,a.currentTime);MUS.on=true;MUS.next=a.currentTime+.05;MUS.iv=setInterval(musTick,30)}
  else if(!want&&MUS.on){MUS.on=false;clearInterval(MUS.iv);MUS.gain.gain.setTargetAtTime(0,AC.currentTime,.05);MUS.gain=null}
  $('bMusic').classList.toggle('on',cfg.music);
}
addEventListener('pointerdown',()=>{if(cfg.music&&!MUS.on)musicSync()},{capture:true});
