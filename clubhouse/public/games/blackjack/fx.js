// Blackjack: sound effects (Web Audio, no files), flying chips, and the card deal/flip bookkeeping. Loads before table.js.
const FX={ac:null,muted:localStorage.getItem('bjMute')==='1',state:null,next:{},anim:{},n:0,
  ctx(){if(!this.ac){try{this.ac=new(window.AudioContext||window.webkitAudioContext)()}catch(_){return null}}
    if(this.ac.state==='suspended')this.ac.resume();return this.ac},
  noise(t,dur,f0,f1,vol,type='bandpass',q=1){const a=this.ctx();if(!a||this.muted)return;
    const len=Math.max(1,a.sampleRate*dur|0),buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
    const s=a.createBufferSource();s.buffer=buf;const f=a.createBiquadFilter();f.type=type;f.Q.value=q;
    f.frequency.setValueAtTime(f0,a.currentTime+t);f.frequency.exponentialRampToValueAtTime(f1,a.currentTime+t+dur);
    const g=a.createGain();g.gain.setValueAtTime(vol,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t+dur);
    s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime+t)},
  tone(t,dur,f0,f1,vol,wave='sine'){const a=this.ctx();if(!a||this.muted)return;
    const o=a.createOscillator(),g=a.createGain(),T=a.currentTime+t;o.type=wave;o.frequency.setValueAtTime(f0,T);
    f1!==f0&&o.frequency.exponentialRampToValueAtTime(f1,T+dur);g.gain.setValueAtTime(vol,T);g.gain.exponentialRampToValueAtTime(.001,T+dur);
    o.connect(g);g.connect(a.destination);o.start(T);o.stop(T+dur+.02)},
  deal(t=0){this.noise(t,.16,1800,5200,.28,'bandpass',.8);this.noise(t+.12,.05,3000,1200,.1,'highpass')},        // card swish
  flip(t=0){this.noise(t,.04,4200,2600,.35,'highpass');this.tone(t,.05,900,500,.08,'triangle');this.noise(t+.14,.05,3600,2200,.3,'highpass')}, // snap
  clack(t=0){this.tone(t,.07,2400,1500,.12,'triangle');this.tone(t+.045,.06,3100,1900,.1,'triangle');this.noise(t,.04,5000,3000,.2,'highpass')}, // chip clack
  win(){[523,659,784,1047].forEach((f,i)=>{this.tone(i*.09,.35,f,f,.13,'triangle');this.tone(i*.09,.35,f*2,f*2,.04,'sine')});this.clack(.4);this.clack(.46)},
  bj(){this.win();[1319,1568].forEach((f,i)=>this.tone(.45+i*.1,.5,f,f,.1,'triangle'))},
  bust(){this.tone(0,.45,160,40,.4,'sine');this.noise(0,.25,400,80,.3,'lowpass')},
  lose(){this.tone(0,.3,300,150,.1,'triangle');this.tone(.14,.4,220,110,.1,'triangle')},
  push(){this.tone(0,.15,440,440,.08,'triangle');this.tone(.12,.2,440,440,.08,'triangle')},
  setMute(m){this.muted=m;localStorage.setItem('bjMute',m?'1':'0');const b=document.getElementById('muteBtn');if(b){b.textContent=m?'🔇 Sound off':'🔊 Sound on';b.setAttribute('aria-pressed',m)}},
  // card bookkeeping: which cards are new / just turned face up. key = hand id + position.
  card(key,label){const now=Date.now();let a=this.anim[key];
    if(a&&a.label!==label)a=null;
    if(!a&&this.state){const prev=this.state[key];
      if(prev===undefined){a={cls:'dealin',label,t:now,d:(this.n++%4)*.2};this.deal(a.d)}
      else if(prev==='back'&&label!=='back'){a={cls:'flip',label,t:now,d:this.n++%4*.15};this.flip(a.d+.15)}
      if(a)this.anim[key]=a}
    this.next[key]=label;
    if(!a)return'';const el=(now-a.t)/1000,dur=a.cls==='flip'?.7:.6;if(el>a.d+dur)return'';
    return` ${a.cls}" style="animation-delay:${(a.d-el).toFixed(2)}s`},
  commit(){this.state=this.next;this.next={};this.n=0;const now=Date.now();for(const k in this.anim)if(now-this.anim[k].t>3000)delete this.anim[k]},
  reset(){this.state=null;this.next={};this.anim={}},
  // flying chips between two elements
  fly(from,to,amt=3,color){if(!from||!to||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
    for(let i=0;i<amt;i++){const c=document.createElement('div');c.className='flychip';if(color)c.style.setProperty('--c',color);
      c.style.left=(a.left+a.width/2-14)+'px';c.style.top=(a.top+a.height/2-14)+'px';document.body.append(c);
      const dx=b.left+b.width/2-a.left-a.width/2+(Math.random()*30-15),dy=b.top+b.height/2-a.top-a.height/2+(Math.random()*16-8);
      const an=c.animate([{transform:'translate(0,0) scale(.9) rotate(0)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-40}px) scale(1.15) rotate(180deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.9) rotate(360deg)`,opacity:1}],{duration:600,delay:i*90,easing:'cubic-bezier(.3,.7,.4,1)',fill:'backwards'});
      setTimeout(()=>this.clack(),i*90+560);an.onfinish=()=>c.remove()}}};
document.addEventListener('pointerdown',()=>FX.ctx(),{once:true});
