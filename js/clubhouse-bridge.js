// Carter's Clubhouse bridge: lets the Clubhouse hub open this world to a friend or join a friend's world. Keep this file.
'use strict';
// --- Carter's Clubhouse bridge: the hub can open this world to a friend, or join a friend's world, by username ---
{const HUB='https://carters-clubhouse.onrender.com';
 const reply=o=>{try{parent.postMessage(Object.assign({clubhouse:1,game:'frostbound'},o),HUB)}catch(_){}};
 addEventListener('message',async e=>{if(e.origin!==HUB||e.source!==parent)return;const m=e.data;if(!m||m.clubhouse!==1||!m.cmd)return;
  if(m.cmd==='host'){
   if(!gameOn||!world||world.guest){reply({coop:'needWorld'});return}
   if(!(NET&&NET.role==='host')){if(NET){reply({coop:'error',msg:"You're in a friend's world right now."});return}
    try{await netConnect('host',null,netMsg,netLost);toast(`Your world is open! Friends join with code ${NET.code}`,'#9cf0ff')}catch(err){reply({coop:'error',msg:err.message});return}}
   reply({coop:'hosting',code:NET.code});return}
  if(m.cmd==='join'&&/^[A-Z0-9]{6}$/.test(m.code||'')){
   if(NET){reply({coop:'error',msg:'You are already playing with friends.'});return}
   toast(`Joining ${m.name?escapeHtml(m.name)+"'s":'your friend\'s'} world...`,'#9cf0ff');
   try{await netConnect('join',m.code,netMsg,netLost);reply({coop:'joined'})}catch(err){toast(err.message,'#ff9a8a');reply({coop:'error',msg:err.message})}}
 });
 if(parent!==window)reply({ready:1});}
