// Core: the main game loop (runs every frame).
'use strict';
function mobTarget(m,H0){if(!NET||!peers.size)return H0;let best=H0.hp>0?H0:null,bd=best?Math.hypot(H0.x-m.x,H0.y-m.y):1e9;const now=performance.now();for(const pe of peers.values()){if(pe.hp<=0||now-pe.seen>4000)continue;const d=Math.hypot(pe.x-m.x,pe.y-m.y);if(d<bd){bd=d;best=pe}}return best||H0}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;frame++;
 if(gameOn&&(!paused||NET)){
  const prevPhase=lastPhase;time+=dt/CYCLE;if(time>=1){time-=1;day++;toast(`Day ${day}`,'#ffd66b')}
  const ph=time<.57?'day':time<.68?'dusk':time<.93?'night':'dawn';
  if(ph!==prevPhase&&prevPhase){if(ph==='dusk')toast('The sun is setting. Get inside before the snowstorm!','#ffb057');if(ph==='night')toast('Night: snowstorm! Stay sheltered and warm.','#9cd0ff');if(ph==='dawn')toast('Dawn breaks. The storm is fading.','#ffd66b')}
  lastPhase=ph;
  if(hitHeld&&P.hp>0)aimHit();
  if(P.hp>0){updatePlayer(dt);updateWarmth(dt);updateMining(dt);revT-=dt;if(revT<=0){revT=.15;reveal()}
   if(mouse.r&&!invOpen){rT+=dt;const s=inv[sel];if(rT>.25){rT=0;if(s&&(IT[s.id].block!=null||s.id==='seeds'))useAt()}}
   if(P.draw>0&&!(inv[sel]&&inv[sel].id==='bow'))P.draw=0;}
  updateMobs(dt);villageTick(dt);netTick(dt);updateArrows(dt);if(frame%30===0){musicTick();ambientSounds()}nameT-=dt;tickT-=dt;if(tickT<=0){tickT=.25;worldTick()}
  saveT+=dt;if(saveT>20){saveT=0;save()}
 }
 if(gameOn){if(TITLE)TITLE=null;render(dt)}else if(TITLE&&!document.hidden){try{titleTick(dt);render(dt)}catch(e){TITLE=null;document.getElementById('title').classList.remove('scene')}}
 requestAnimationFrame(loop)}
