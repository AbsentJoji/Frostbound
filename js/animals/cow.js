// Cow: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.cow=(m,R,lg,hurt)=>{for(const [a,o] of [[-8,lg],[-5,-lg],[4,lg],[7,-lg]])R('#5a3e2b',a+o,-6,2,6);
  R('#f4f0ea',-10,-17,20,11);R('#3a2a20',-8,-16,6,5);R('#3a2a20',2,-12,5,4);R('#3a2a20',-3,-9,3,2);R('#f2b0b8',-2,-7,4,2);
  R('#f4f0ea',8,-20,7,7);R('#3a2a20',8,-20,3,3);R('#f2b0b8',12,-15,4,3);R('#1d2230',12,-18,1,1);R('#e8dcc4',8,-22,1,2);R('#e8dcc4',13,-22,1,2);R('#3a2a20',-11,-16,1,7)};
