// Arctic fox: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.fox=(m,R,lg,hurt)=>{R('#f4f6fa',-11,-9,5,3);R('#dfe5ee',-13,-10,3,3);R('#e6ebf2',-6+lg,-4,2,4);R('#e6ebf2',-3-lg,-4,2,4);R('#e6ebf2',2+lg,-4,2,4);R('#e6ebf2',4-lg,-4,2,4);
  R('#eef2f7',-7,-9,13,5);R('#ffffff',-6,-5,11,1);R('#eef2f7',4,-12,5,5);R('#eef2f7',4,-14,2,2);R('#eef2f7',7,-14,2,2);R('#1d2230',9,-10,1,1);R('#1d2230',7,-11,1,1);R('#c9d2de',-7,-9,13,1)};
