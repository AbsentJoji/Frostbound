// Vinefang: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.vinefang=(m,R,lg,hurt)=>{for(let i=0;i<4;i++){const o=(i%2?lg:-lg);R('#2a5a2a',-8+i*4+o,-5,1,5);R('#1a3a1a',-9+i*4+o,-1,2,1)}R('#3a7a3a',-6,-9,11,5);R('#5aaa4a',-5,-9,8,1);R('#3a7a3a',4,-8,5,4);R('#ff4a4a',7,-7,1,1);R('#ff4a4a',5,-7,1,1);R('#e8e0a0',8,-5,1,2);R('#2a5a2a',-4,-7,1,1);R('#2a5a2a',0,-8,1,1)};
