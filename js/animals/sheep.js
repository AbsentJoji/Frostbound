// Sheep: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.sheep=(m,R,lg,hurt)=>{for(const [a,o] of [[-6,lg],[-3,-lg],[2,lg],[5,-lg]])R('#3a3436',a+o,-4,2,4);
  if(m.shorn>0){R('#e8ddd0',-7,-10,13,6)}else{R('#f4f2ee',-8,-12,15,8);R('#ffffff',-7,-13,12,2);R('#e2ded6',-6,-8,2,2);R('#e2ded6',1,-10,2,2)}
  R('#3a3436',5,-13,5,5);R('#3a3436',4,-12,2,2);R('#f4f2ee',5,-14,3,1);R('#ffffff',8,-12,1,1)};
