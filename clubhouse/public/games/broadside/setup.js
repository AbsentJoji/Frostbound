// Battleships: grid size, ship list, settings and shared helpers.
const $=id=>document.getElementById(id);
const N=10, ROWS='ABCDEFGHIJ';
const SHIPS=[
  {name:'Carrier',len:5,c:'#f08a24',k:'carrier'},
  {name:'Battleship',len:4,c:'#4f86e0',k:'battleship'},
  {name:'Cruiser',len:3,c:'#2fbf6e',k:'cruiser'},
  {name:'Submarine',len:3,c:'#a072ea',k:'sub'},
  {name:'Destroyer',len:2,c:'#ff5a4d',k:'destroyer'}];
const TOTAL=SHIPS.reduce((a,s)=>a+s.len,0);
const FOES=['Admiral Rook','Captain Vex','Commodore Grim','Captain Moss','Admiral Kade'];
const DIFFS=['Easy','Normal','Hard'], TIMES=[10,20,30];
const coord=i=>ROWS[i/N|0]+(i%N+1);
const rand=n=>Math.random()*n|0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const RM=false;

let cfg={diff:'Normal',secs:20,sound:true,music:true,side:null};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('broadside-cfg')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('broadside-cfg',JSON.stringify(cfg))}catch(e){}};
