// Pig: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.pig=(m,R,lg,hurt)=>{for(const [a,o] of [[-6,lg],[-3,-lg],[2,lg],[5,-lg]])R('#d88a94',a+o,-4,2,4);
  R('#f2a8b2',-8,-12,15,8);R('#f8c4cc',-7,-12,12,2);R('#f2a8b2',5,-13,6,7);R('#e0808c',10,-10,2,3);R('#9a4a58',11,-9,1,1);R('#1d2230',8,-11,1,1);R('#e0808c',5,-14,2,2);R('#e0808c',-9,-11,1,2)};
