// Wolf: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.wolf=(m,R,lg,hurt)=>{if(m.st==='crouch')ctx.translate(0,2);R('#5d6a7e',-12,-11,4,2);R('#5d6a7e',-14,-12,3,2);R('#e6ecf3',-15,-13,2,2);
  R('#46515f',-7+lg,-5,2,5);R('#46515f',-4-lg,-5,2,5);R('#46515f',2+lg,-5,2,5);R('#46515f',5-lg,-5,2,5);
  R('#6f7d92',-9,-11,15,6);R('#8d9bb0',-9,-12,11,2);R('#c9d3df',-8,-6,13,1);
  R('#6f7d92',5,-13,5,5);R('#6f7d92',9,-11,3,3);R('#2a2f38',11,-11,1,1);R('#6f7d92',5,-15,2,2);R('#6f7d92',8,-15,2,2);R('#e8f1fa',9,-9,3,1)};
