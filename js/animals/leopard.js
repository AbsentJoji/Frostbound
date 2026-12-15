// Snow leopard: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.leopard=(m,R,lg,hurt)=>{R('#d9dde3',-14,-11,4,3);R('#d9dde3',-16,-15,3,5);R('#4a4f5a',-16,-17,3,2);
  R('#c9ced6',-8+lg,-5,2,5);R('#c9ced6',-4-lg,-5,2,5);R('#c9ced6',3+lg,-5,2,5);R('#c9ced6',6-lg,-5,2,5);
  R('#dfe3e8',-10,-11,18,7);R('#f2f4f7',-9,-6,16,2);
  for(const [a,b,c,d] of [[-8,-10,2,2],[-4,-9,2,2],[0,-10,2,2],[4,-9,2,2],[-6,-7,2,1],[2,-7,2,1]])R('#4a4f5a',a,b,c,d);
  R('#dfe3e8',7,-13,6,6);R('#dfe3e8',7,-15,2,2);R('#dfe3e8',11,-15,2,2);R('#c98a8a',13,-10,1,1);R('#4a4f5a',8,-12,1,1)};
