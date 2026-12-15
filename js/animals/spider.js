// Spider: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.spider=(m,R,lg,hurt)=>{const k=Math.sin(m.walkT*20)*1.2;for(let i=0;i<4;i++){R('#3a2a30',-6+i*4+(i%2?k:-k),-4,1,4);R('#3a2a30',-7+i*4,-6,3,1)}R('#2a1e24',-7,-9,9,5);R('#4a3440',-6,-9,7,2);R('#2a1e24',2,-8,5,4);R('#ff3a4a',5,-7,1,1);R('#ff3a4a',3,-7,1,1);R('#c84a5a',-5,-8,2,1)};
