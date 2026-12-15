// Beetle: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.beetle=(m,R,lg,hurt)=>{for(let i=0;i<3;i++){const o=(i%2?lg:-lg);R('#1a2a3a',-6+i*5+o,-3,1,3)}R('#2a3a5a',-7,-9,13,6);R('#6a5ad0',-6,-11,4,3);R('#a89cff',-2,-12,3,4);R('#6a5ad0',2,-11,3,3);R('#f0e8ff',-1,-12,1,1);R('#2a3a5a',5,-7,4,4);R('#ffd84a',7,-6,1,1);R('#c8ccd8',9,-5,2,1)};
