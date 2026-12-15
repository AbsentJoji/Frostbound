// Ram: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.ram=(m,R,lg,hurt)=>{R('#4a4a52',-7+lg,-4,2,4);R('#4a4a52',-3-lg,-4,2,4);R('#4a4a52',2+lg,-4,2,4);R('#4a4a52',5-lg,-4,2,4);
  if(m.shorn>0){R('#d8cfc4',-8,-10,14,6);R('#e8e0d6',-8,-10,14,2)}else{R('#e9eaee',-9,-11,16,7);R('#f6f6f4',-8,-13,14,9);R('#dcdfe6',-6,-11,2,2);R('#dcdfe6',0,-9,2,2);R('#dcdfe6',-3,-7,2,1)}
  R('#e6e2da',5,-15,5,6);R('#cfc6b8',9,-13,2,3);R('#222',7,-13,1,1);R('#8f8576',3,-17,5,2);R('#8f8576',2,-16,2,5);R('#8f8576',3,-12,3,1);};
