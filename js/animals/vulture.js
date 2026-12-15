// Vulture: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.vulture=(m,R,lg,hurt)=>{const f=Math.sin(m.flap||0)>.3;R('#3a281e',-7,-7,3,2);R('#4a3528',-5,-8,10,4);R('#5a4030',-4,-8,7,1);R('#e8e0d0',3,-9,3,2);R('#d88a7a',5,-11,3,3);R('#e8d8a0',8,-10,2,1);R('#1d1d1d',6,-11,1,1);
  if(f){R('#3a281e',-6,-14,10,6);R('#5a4030',-4,-13,7,3);R('#2a1d16',-9,-15,4,2);R('#2a1d16',-8,-13,2,1)}else{R('#3a281e',-8,-7,13,3);R('#5a4030',-6,-7,9,1);R('#2a1d16',-11,-6,4,2)}};
