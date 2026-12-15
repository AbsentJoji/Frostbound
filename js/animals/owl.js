// Owl: how it looks. Pixel drawing, facing right, feet at (0,0); one unit = one pixel.
// R(color,x,y,w,h) paints a rectangle (turns red while hurt). lg = leg swing while walking. m = this animal (m.flap, m.walkT, m.st, m.baby...).
// Its stats (health, speed, damage) are in MOB in js/creatures/mobs.js.
'use strict';
MOB_ART.owl=(m,R,lg,hurt)=>{const f=Math.sin(m.flap||0)>0;R('#d8cfc0',-3,-9,7,8);R('#efe9df',-2,-7,5,5);R('#ffd24a',-2,-8,2,2);R('#ffd24a',1,-8,2,2);R('#1d2230',-1,-7,1,1);R('#1d2230',2,-7,1,1);R('#c9a640',0,-6,1,1);R('#8a7a64',-3,-10,1,2);R('#8a7a64',3,-10,1,2);
  if(f){R('#b8ab96',-8,-11,5,3);R('#b8ab96',4,-11,5,3)}else{R('#b8ab96',-7,-5,4,3);R('#b8ab96',4,-5,4,3)}};
