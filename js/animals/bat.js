// Bat: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.bat=(m,R,lg,hurt)=>{const f=Math.sin(m.flap||0)>0;R('#3a4a6a',-2,-7,5,5);R('#8ff6ff',1,-6,1,1);R('#3a4a6a',-1,-9,1,2);R('#3a4a6a',1,-9,1,2);
  if(f){R('#55658a',-7,-9,5,3);R('#55658a',3,-9,5,3)}else{R('#55658a',-7,-5,5,2);R('#55658a',3,-5,5,2)}};
