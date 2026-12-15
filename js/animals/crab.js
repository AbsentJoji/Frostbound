// Crab: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.crab=(m,R,lg,hurt)=>{const k=Math.sin(m.walkT*16)*1;R('#5a3a8a',-7+k,-3,2,3);R('#5a3a8a',-3-k,-3,2,3);R('#5a3a8a',2+k,-3,2,3);R('#5a3a8a',5-k,-3,2,3);R('#6a4aa8',-8,-9,16,6);R('#8a6ad0',-7,-10,14,2);R('#c8c0ff',-5,-14,2,4);R('#ffffff',-5,-14,1,1);R('#a898ff',-1,-15,2,5);R('#c8c0ff',3,-13,2,3);R('#6a4aa8',8,-10,3,3);R('#8a6ad0',10,-12,3,2);R('#8a6ad0',10,-9,3,2);R('#111',4,-8,1,1);R('#111',6,-8,1,1)};
