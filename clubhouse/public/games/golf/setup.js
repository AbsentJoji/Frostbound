// Golf: card names, values, settings and shared helpers.
const $=id=>document.getElementById(id);
const SUITS={h:{s:'♥',n:'Hearts',c:'#e5483d'},d:{s:'♦',n:'Diamonds',c:'#f08a24'},c:{s:'♣',n:'Clubs',c:'#2e9d5b'},s:{s:'♠',n:'Spades',c:'#2f62b5'}};
const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const RN={A:'Ace','2':'Two','3':'Three','4':'Four','5':'Five','6':'Six','7':'Seven','8':'Eight','9':'Nine','10':'Ten',J:'Jack',Q:'Queen',K:'King'};
const BOTS=['Ava','Max','Rio'];
const val=c=>({A:1,J:10,Q:-2,K:0})[c.r]??+c.r;
const nm=c=>c.r+SUITS[c.s].s;
const fmt=v=>v<0?'−'+(-v):''+v;
let cfg={bots:2,holes:9,rows:false};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('golf-cfg')||'{}'))}catch(e){}
let S=null,tab='score';
