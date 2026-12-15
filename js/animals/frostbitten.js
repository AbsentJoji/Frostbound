// Frostbitten (zombie): how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.frostbitten=(m,R,lg,hurt)=>{const a=Math.sin(m.walkT*10)*1.5;R('#2a3a4a',-3+lg,-11,3,11);R('#2a3a4a',0-lg,-11,3,11);R('#5a7088',-4,-20,8,10);R('#7a90a8',-4,-20,8,2);R('#3a4a5a',-4,-13,8,1);
  R('#9fc0d8',-4,-28,8,8);R('#c8e0f0',-4,-28,8,2);R('#0a2a3a',0,-25,2,2);R('#0a2a3a',3,-25,1,2);R('#7cf0ff',0,-25,1,1);R('#7cf0ff',3,-25,1,1);R('#5a7088',1,-22,3,1);
  R('#9fc0d8',2,-19+a,9,3);R('#9fc0d8',1,-16-a,9,3);R('#e8f6ff',-4,-29,3,1);R('#e8f6ff',2,-29,2,1)};
