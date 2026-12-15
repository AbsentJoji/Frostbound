// Hen: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.hen=(m,R,lg,hurt)=>{R('#e8a030',-2+lg,-3,1,3);R('#e8a030',1-lg,-3,1,3);R('#f4f6fa',-5,-10,9,7);R('#dfe5ee',-5,-8,4,3);R('#f4f6fa',1,-14,5,5);R('#d83a3a',2,-16,3,2);R('#e8a030',6,-12,2,1);R('#1d2230',4,-13,1,1);R('#d83a3a',5,-10,1,2);R('#cfd8e3',-6,-11,2,3)};
