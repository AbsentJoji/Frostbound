// Monkey: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.monkey=(m,R,lg,hurt)=>{R('#6a4426',-6,-12,2,8);R('#6a4426',-8,-14,3,2);R('#7a5232',-3+lg,-4,2,4);R('#7a5232',1-lg,-4,2,4);R('#7a5232',-4,-11,7,7);R('#d8b48a',-2,-9,4,4);
  R('#7a5232',-3,-16,7,6);R('#e8c8a0',0,-15,4,4);R('#1d2230',1,-14,1,1);R('#1d2230',3,-14,1,1);R('#7a5232',-4,-15,1,2);R('#7a5232',4,-15,1,2);R('#7a5232',3+lg,-10,2,5)};
