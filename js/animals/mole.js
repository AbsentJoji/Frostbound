// Mole: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.mole=(m,R,lg,hurt)=>{R('#4a3a30',-5+lg,-2,2,2);R('#4a3a30',2-lg,-2,2,2);R('#5a4638',-6,-8,11,6);R('#6a5444',-5,-8,8,1);R('#5a4638',4,-7,3,4);R('#ff9aa8',7,-6,2,2);R('#e8d8c8',5,-2,3,1);R('#e8d8c8',-5,-2,2,1);R('#1d2230',5,-6,1,1)};
