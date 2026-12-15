// Hub: shared helpers, the list of games (names, pictures, blurbs), and shared state. Loads first.
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RANKS=['Rookie','Regular','Shark','Ace','Legend'];
const lvl=xp=>{const l=Math.floor(xp/100)+1;return {l,rank:RANKS[Math.min(4,Math.floor((l-1)/3))],pct:xp%100}};
const ago=t=>{const s=(Date.now()-new Date(t))/1000;if(s<60)return 'just now';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';const d=Math.round(s/86400);return d+(d==1?' day ago':' days ago')};
const day=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const initial=n=>(String(n||'?').trim().charAt(0)||'?').toUpperCase();
const plural=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
const guestHero=()=>{try{return localStorage.getItem('club_hero')||'trooper'}catch(_){return 'trooper'}};
const heroOf=p=>(p&&p.hero)||(!p||p===ME?guestHero():'trooper');
const avatar=p=>{const h=heroOf(p);return `<span class="av" style="${heroBg(h)}">${heroSVG(h)}</span>`};
const HERO_NAME=h=>heroClass(h).name;
const tileHTML=(h,extra='')=>`<div class="tile" style="${heroBg(h)}">${heroSVG(h,true)}${extra}</div>`;
async function j(url,opt={}){const r=await fetch(url,{credentials:'same-origin',...opt,headers:{'Content-Type':'application/json'},body:opt.body?JSON.stringify(opt.body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(d.error||'Request failed'),{status:r.status});return d}
const G_LOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

const GAMES=[
 {id:'frostbound',url:'https://frostbound-tdph.onrender.com/',name:'Frostbound',tag:'Mine, craft and survive the ice.',color:'var(--fb)',img:'/img/frostbound-play.webp',title:'/img/frostbound-title.webp',
  text:'Chop pines, craft better tools, dig for diamonds and survive frozen nights. Co-op with friends.',meta:['survival','open-ended','co-op']},
 {id:'broadside',name:'Battleships',tag:'Naval combat on a 10 by 10 sea.',color:'var(--bs)',img:'/img/broadside-play.webp',title:'/img/broadside-title.webp',
  text:'Hide five warships, then trade timed shots with a computer admiral on Easy, Normal or Hard.',meta:['vs bots','10–15 min','strategy']},
 {id:'blackjack',casino:1,name:'Blackjack',tag:'Beat the dealer with your friends.',color:'#c99a3b',img:'/img/blackjack-play.webp',title:'/img/blackjack-play.webp',
  text:'Sit at a table with friends and play against the dealer for chips. Blackjack pays 3 to 2.',meta:['chips','with friends','cards']},
 {id:'poker',casino:1,name:'Poker',tag:"Texas Hold'em with your friends.",color:'#8a5cc9',img:'/img/poker-play.webp',title:'/img/poker-play.webp',
  text:'Buy in with your chips and play no-limit Hold\'em at a friend\'s table. No house cut: every chip stays between friends.',meta:['chips','with friends','cards']},
 {id:'golf',name:'Golf',tag:'The 9-card game. Lowest score wins.',color:'var(--golf)',img:'/img/golf-play.webp',title:'/img/golf-title.webp',
  text:'Flip, draw and swap across nine holes against computer players. Match a column to wipe it out.',meta:['vs bots','10–20 min','cards']},
 {id:'range',range:1,url:'/range.html',name:'Gun Range',tag:'Upload your targets. Closest to center wins.',color:'#c0392b',img:"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill='%2310181f'/%3E%3Ccircle cx='160' cy='90' r='78' fill='%23eee'/%3E%3Ccircle cx='160' cy='90' r='62' fill='%23222'/%3E%3Ccircle cx='160' cy='90' r='46' fill='%23eee'/%3E%3Ccircle cx='160' cy='90' r='30' fill='%23c0392b'/%3E%3Ccircle cx='160' cy='90' r='12' fill='%23ffd23f'/%3E%3C/svg%3E",title:'',
  text:'Pick the gun, snap a photo of each target and it gets scanned. Ranked by who landed closest to the bullseye.',meta:['with friends','photos','scoring']},
];
window.CLUB_GAMES=GAMES;

let CFG={clientId:'',ach:[]},ME=null,BOARD=null,NOTES=[],myAch=[];

const badge=i=>{const hue=['#1f5fa0','#2f8a63','#2f6fa8','#7a6a3a','#5b4a8a','#3d5f8f'][i%6];
 return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l18 8v13c0 12-8 20-18 23C14 43 6 35 6 23V10z" fill="${hue}" stroke="#1b0d08" stroke-width="1.5"/><path d="M24 7l13 6v10c0 9-6 15-13 18" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><path d="M24 13l3.4 7 7.6 1-5.5 5.2 1.4 7.6L24 30.2l-6.9 3.6 1.4-7.6L13 21l7.6-1z" fill="#bfe9ff" stroke="#0b2a44" stroke-width="1"/></svg>`};
