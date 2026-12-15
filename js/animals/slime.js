// Slime: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.slime=(m,R,lg,hurt)=>{const sq=m.onGround?1:0,t=performance.now()/300;ctx.globalAlpha=.85;R('#1fa0a0',-7,-10+sq,14,10-sq);R('#3ae0d0',-6,-11+sq,12,10-sq);R('#8af8ec',-4,-10+sq,3,2);ctx.globalAlpha=1;R('#0a3a3a',1,-7+sq,2,2);R('#0a3a3a',4,-7+sq,2,2);R('#d8fff8',-2,-4,2,2)};
