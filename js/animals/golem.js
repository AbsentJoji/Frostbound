// Ice golem: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.golem=(m,R,lg,hurt)=>{R('#5f9fc4',-7+lg,-10,5,10);R('#5f9fc4',2-lg,-10,5,10);R('#8fd0ee',-9,-30,18,21);R('#bfe9ff',-9,-30,18,2);R('#5f9fc4',-9,-12,18,3);R('#8fd0ee',-13+lg,-28,4,16);R('#8fd0ee',9-lg,-28,4,16);R('#5f9fc4',-13+lg,-14,4,3);R('#5f9fc4',9-lg,-14,4,3);
  R('#8fd0ee',-5,-38,11,8);R('#bfe9ff',-5,-38,11,1);R('#1a3a5a',1,-35,2,2);R('#1a3a5a',4,-35,2,2);R('#3fe0ff',1,-35,1,1);R('#3fe0ff',4,-35,1,1);R('#e8f8ff',-6,-24,3,3);R('#e8f8ff',3,-20,2,4)};
