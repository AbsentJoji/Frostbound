// Crawler: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.crawler=(m,R,lg,hurt)=>{for(let i=0;i<4;i++){const o=(i%2?lg:-lg);R('#2a3048',-7+i*4+o,-3,1,3);R('#2a3048',-8+i*4+o,-1,1,1)}R('#3c4566',-6,-7,10,4);R('#55608a',-5,-7,8,1);R('#3c4566',3,-6,5,4);R('#9ff3ff',6,-5,1,1);R('#9ff3ff',4,-5,1,1);R('#6fd8f0',-3,-6,1,1);R('#6fd8f0',0,-6,1,1)};
