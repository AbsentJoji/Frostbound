// Snowbird: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.bird=(m,R,lg,hurt)=>{const f=Math.sin(m.flap||0)>0;
  R('#e9f5ff',-4,-7,8,5);R('#bfe3ff',-5,-6,2,2);R('#ffffff',3,-8,4,4);R('#1d2230',5,-7,1,1);R('#ffb84a',7,-6,2,1);R('#9fd3ff',-6,-5,2,1);
  if(f){R('#a8dcff',-3,-11,6,4);R('#d6efff',-2,-10,4,2)}else{R('#a8dcff',-3,-3,6,3);R('#d6efff',-2,-3,4,1)}};
