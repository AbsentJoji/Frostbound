// Audio: sound effects, animal sounds and generated music.
'use strict';
// ---------- audio ----------
let AC=null,master=null,sfxGain=null,musicGain=null,NOISE=null;
function ac(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:1;master.connect(AC.destination);
 sfxGain=AC.createGain();sfxGain.gain.value=SET.sfx;sfxGain.connect(master);musicGain=window.musicGain=AC.createGain();musicGain.gain.value=SET.music*.5;musicGain.connect(master);
 const bf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=bf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;NOISE=bf}
 if(AC.state==='suspended')AC.resume();return AC}
function applyVol(){if(!AC)return;master.gain.value=muted?0:1;sfxGain.gain.value=SET.sfx;musicGain.gain.value=SET.music*.5}
const SFX={swing:[260,820,'sine',.04,.16],dig:[170,90,'square',.03,.05],break:[240,60,'triangle',.09,.13],pick:[660,990,'sine',.05,.08],hit:[220,70,'sawtooth',.07,.12],hurt:[320,110,'square',.08,.2],
 craft:[520,880,'triangle',.07,.14],chest:[440,1500,'sine',.08,.4],eat:[240,160,'square',.05,.12],door:[140,100,'triangle',.08,.08],place:[200,150,'triangle',.06,.06]};
function tone(type,f0,f1,dur,vol,t0=0,dest){const a=ac(),t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+Math.min(.03,dur/4));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||sfxGain);o.start(t);o.stop(t+dur+.05);return o}
function noiz(dur,vol,ft,freq,t0=0,q=1){const a=ac(),t=a.currentTime+t0,src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=NOISE;src.loop=true;f.type=ft;f.frequency.value=freq;f.Q.value=q;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(f);f.connect(g);g.connect(sfxGain);src.start(t);src.stop(t+dur+.05)}
function sfx(k){try{const c=SFX[k];tone(c[2],c[0],c[1],c[4],c[3])}catch(e){}}
function snd(k,m){try{let v=1;if(m){const d=Math.hypot(m.x-P.x,m.y-P.y);v=clamp(1-d/24,0,1);if(v<=0)return}
 switch(k){case 'bow':noiz(.12,.12,'bandpass',2200,0,2);tone('triangle',320,120,.12,.06);break;
  case 'moo':tone('sawtooth',150,110,.9,.05*v);tone('triangle',150,112,.9,.05*v);break;
  case 'oink':for(const t of [0,.16])tone('square',300,190,.12,.03*v,t);break;
  case 'ook':for(const t of [0,.12,.24])tone('triangle',420,700,.1,.04*v,t);break;
  case 'moan':tone('sawtooth',120,90,1.1,.035*v);noiz(1,.1*v,'lowpass',400);break;
  case 'growl':noiz(.8,.3*v,'lowpass',260);tone('sawtooth',72,58,.8,.05*v);break;
  case 'howl':tone('sine',380,620,.6,.07*v);tone('sine',620,470,1.1,.07*v,.6);break;
  case 'chirp':for(const t of [0,.12,.32])tone('sine',2400,3400,.08,.035*v,t);break;
  case 'baa':{const a=ac(),t=a.currentTime,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o.frequency.value=230;l.frequency.value=7;lg.gain.value=14;l.connect(lg);lg.connect(o.frequency);f.type='bandpass';f.frequency.value=1100;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07*v,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.65);o.connect(f);f.connect(g);g.connect(sfxGain);o.start(t);l.start(t);o.stop(t+.7);l.stop(t+.7)}break;
  case 'cluck':for(const t of [0,.13,.22])tone('square',540,420,.06,.025*v,t);break;
  case 'penguin':for(const t of [0,.25])tone('sawtooth',620,380,.2,.035*v,t);break;
  case 'snarl':noiz(.5,.28*v,'bandpass',700,0,2);break;
  case 'roar':noiz(1.3,.45*v,'lowpass',220);tone('sawtooth',58,44,1.3,.07*v);break;
  case 'squeak':for(const t of [0,.09])tone('sine',3600,4300,.05,.025*v,t);break;
  case 'yip':for(const t of [0,.14])tone('sine',900,1400,.08,.045*v,t);break;
  case 'hoot':for(const t of [0,.45])tone('sine',430,400,.28,.06*v,t);break;
  case 'hiss':noiz(.4,.14*v,'highpass',3000);break}}catch(e){}}
const MSND={sheep:'baa',cow:'moo',pig:'oink',monkey:'ook',gorilla:'roar',frostbitten:'moan',vinefang:'hiss',beetle:'hiss',ram:'baa',hen:'cluck',penguin:'penguin',bird:'chirp',wolf:'growl',leopard:'snarl',yeti:'roar',golem:'roar',bat:'squeak',fox:'yip',owl:'hoot',crawler:'hiss'},lastSnd={};
function ambientSounds(){const now=performance.now()/1000;for(const type in MSND){const near=mobs.filter(m=>m.type===type&&Math.hypot(m.x-P.x,m.y-P.y)<22);if(!near.length)continue;
 if(lastSnd[type]==null){lastSnd[type]=now-Math.random()*20;continue}if(now-lastSnd[type]<26+Math.random()*12)continue;lastSnd[type]=now;
 const m=near[Math.random()*near.length|0];snd(type==='wolf'&&isNight()&&Math.random()<.5?'howl':MSND[type],m)}}
// ---- generative music
let musT=0,musStep=0,melI=4;
function piano(freq,t,vol,dur){const a=AC,o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type='triangle';o2.type='sine';o.frequency.value=freq;o2.frequency.value=freq*2;
 f.type='lowpass';f.frequency.value=2400;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(vol*.35,t+.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 const g2=a.createGain();g2.gain.value=.25;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(f);f.connect(musicGain);o.start(t);o2.start(t);o.stop(t+dur+.1);o2.stop(t+dur+.1)}
function pad(freq,t,vol,dur){const a=AC,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+1.2);g.gain.linearRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(musicGain);o.start(t);o.stop(t+dur+.1)}
function musicTick(){if(!AC||muted||SET.music<=0||!gameOn)return;const now=AC.currentTime;if(musT<now)musT=now+.1;const night=isNight(),bpm=night?54:66;
 const base=146.83,sc=night?[0,2,3,5,7,8,10]:[0,2,4,7,9],prog=night?[0,8,3,10]:[0,7,9,5],hz=st=>base*Math.pow(2,st/12);
 while(musT<now+1.5){const t=musT,beat=musStep%8,bar=(musStep/8|0)%4,root=prog[bar];
  if(beat===0){piano(hz(root-12),t,.22,3.4);const third=night?(([0,8,3].includes(root))?(root===3?4:3):3):([9].includes(root)?3:4);pad(hz(root),t,.035,4);pad(hz(root+third),t,.03,4);pad(hz(root+7),t,.03,4)}
  if(beat%2===0&&beat&&Math.random()<.5)piano(hz(root+[0,7,12][Math.random()*3|0]),t,.07,1.6);
  if(Math.random()<(night?.38:.5)){melI=clamp(melI+[-2,-1,-1,0,1,1,2][Math.random()*7|0],0,sc.length*2-1);const st=sc[melI%sc.length]+12*(melI/sc.length|0)+12;piano(hz(st),t+(Math.random()<.2?.12:0),.1,2.2)}
  musT+=60/bpm/2*(beat%2?1.05:.95);musStep++}}
