// Yeti: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.yeti=(m,R,lg,hurt)=>{R('#d6e2f0',-6+lg,-9,5,9);R('#d6e2f0',1-lg,-9,5,9);R('#9fb4cf',-6+lg,-2,5,2);R('#9fb4cf',1-lg,-2,5,2);
  R('#eef4fc',-9,-29,17,21);R('#d6e2f0',-9,-14,17,3);R('#eef4fc',-12+lg,-27,4,15);R('#eef4fc',7-lg,-27,4,15);R('#9fb4cf',-12+lg,-13,4,3);R('#9fb4cf',7-lg,-13,4,3);
  R('#eef4fc',-5,-36,12,9);R('#8aa0c0',0,-33,7,5);R('#1d2230',2,-32,1,1);R('#1d2230',5,-32,1,1);R('#f4f6fa',2,-29,4,1);R('#c9d6e6',-5,-37,3,2);R('#c9d6e6',4,-37,3,2)};
