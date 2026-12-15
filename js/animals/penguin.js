// Penguin: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.penguin=(m,R,lg,hurt)=>{R('#ff9d2e',-3+lg,-1,3,1);R('#ff9d2e',1-lg,-1,3,1);R('#1f2533',-4,-13,8,12);R('#f4f6fa',-1,-11,5,9);R('#1f2533',-3,-15,6,4);R('#fff',1,-14,2,2);R('#111',2,-14,1,1);R('#ff9d2e',3,-13,3,1);R('#1f2533',-5,-10,2,6)};
