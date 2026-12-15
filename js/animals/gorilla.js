// Gorilla: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.gorilla=(m,R,lg,hurt)=>{R('#2a2a30',-8+lg,-9,6,9);R('#2a2a30',2-lg,-9,6,9);R('#3a3a42',-11,-28,22,20);R('#5a5a66',-9,-27,16,3);R('#6a6a78',-5,-22,9,8);
  R('#3a3a42',-15+lg,-26,6,24);R('#3a3a42',9-lg,-26,6,24);R('#1a1a20',-15+lg,-4,6,3);R('#1a1a20',9-lg,-4,6,3);
  R('#3a3a42',-4,-36,12,10);R('#5a5a66',0,-32,8,5);R('#1d2230',2,-33,1,1);R('#1d2230',5,-33,1,1);R('#2a2a30',-4,-37,12,2);if(m.aggro>0){R('#ff5a4a',2,-33,1,1);R('#ff5a4a',5,-33,1,1)}};
