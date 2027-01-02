import {drawEvidence} from './field-evidence.mjs?v=20270102-street-perspective-1';
// Opening direction is flag-driven, never a wall-clock wait or a global slow-motion rule.
export const FIRST_WALK_OBJECTIVES=[
 {id:'holdfast-gate',title:'Through the Holdfast gate',x:41,y:63,requires:['briefing'],opening:true,automatic:true,action:'Leave through the stone gate toward Chapel Road',note:'The gate falls quiet behind you. The photograph rests against your ribs. Iris asked you to come; somebody here expected you. Keep to the road around the south wall.',reward:{}},
 {id:'chapel-road',title:'Around the south wall',x:44,y:67,requires:['holdfast-gate'],opening:true,automatic:true,action:'Join Chapel Road outside the wall',note:'Chapel Road follows the outside of the wall. Market Street lies beyond its eastern turn.',reward:{}},
 {id:'market-turn',title:'The turn onto Market Street',x:72,y:67,requires:['chapel-road'],opening:true,automatic:true,action:'Follow Chapel Road east to the Market Street turn',note:'Turn north onto Market Street. A bag lies beyond the corner.',reward:{}},
 {id:'delivery-bag',title:'A delivery already collected',x:74,y:61,requires:['market-turn'],opening:true,action:'Examine the delivery bag on Market Street',
 note:'The canvas is damp. Inside: one clinic delivery slip. ALIZA — COLLECTED. Beneath it is your signature, pressed hard enough to tear the paper. You cannot remember signing this. A water stain matches the one on Iris’s envelope. A second line reads: IF SHE ASKS, SEND HER BACK.',reward:{}},
 {id:'clinic-threshold',title:'The second set of footprints',x:90,y:52,requires:['delivery-bag'],opening:true,action:'Examine the clinic entrance from the east approach',
 note:'Wet footprints lead toward the clinic. Halfway along the path, a second set begins inside the first. Both pairs face the door. The intake slate reads: ONE ARRIVAL. TWO RETURNS. Something shifts beyond the entrance. You can draw it into the avenue; you do not have to stand your ground.',reward:{}},
 {id:'first-return',title:'Ask who sent the delivery',x:50,y:60,requires:['medicine'],opening:true,action:'Bring the supplies and signed delivery slip back to the Keeper',
 note:'The Keeper turns the slip over. “We have not sent a delivery in weeks.” He covers the signature with his thumb. “You came back. Keep that part.” He gives you a clean place to sit. The clinic carbon carries a school seal beneath its stamp. “Mara kept the original excursion register,” he says. “Find it at the school. Compare the escort’s name before anyone corrects yours again.” It can wait until you are ready.',reward:{insight:30,skillPoints:1}},
];
export const openingActive=j=>j.firstWalk&&!j.flags.has('first-return');
export function openingAllows(j,id){
 if(!j.firstWalk)return !FIRST_WALK_OBJECTIVES.some(o=>o.id===id);
 if(!openingActive(j))return true;
 if(id==='briefing')return true;
 if(id==='holdfast-gate')return j.flags.has('briefing');
 if(id==='chapel-road')return j.flags.has('holdfast-gate');
 if(id==='market-turn')return j.flags.has('chapel-road');
 if(id==='delivery-bag')return j.flags.has('market-turn');
 if(id==='clinic-threshold')return j.flags.has('delivery-bag');
 if(id==='medicine')return j.flags.has('clinic-threshold');
 if(id==='first-return')return j.flags.has('medicine');
 return false;
}
export function openingEncounterAllows(j,id){
 if(!openingActive(j))return true;
 // The gate stays quiet; other neighbourhoods retain their authored population.
 if(['ash-lingering-west','ash-watchful','birch-rehearsed','birch-huddled-one','birch-huddled-two','cedar-lingering','east-ash-drifting','east-ash-deferred','south-row-lingering','south-row-deferred','roxy-lingering'].includes(id))return true;
 if(['market-watchful','market-drifting'].includes(id))return j.flags.has('market-turn');
 return id==='clinic-lingering'&&j.flags.has('clinic-threshold');
}
export function openingTactics(j,e,snapshot){
 return openingActive(j)&&e.encounterId==='clinic-lingering'?{...snapshot,firstWalk:true}:snapshot;
}
export const FIRST_WALK_ROUTE=[{x:50,y:60},{x:39,y:61},{x:41,y:63},{x:42,y:67},{x:44,y:67},{x:72,y:67},{x:72,y:61},{x:74,y:61},{x:94,y:61},{x:94,y:52},{x:90,y:52},{x:86.25,y:50}];
export function drawFirstWalkProps(ctx,j,project,cam,image=null){
 if(!j.firstWalk||!j.flags.has('briefing'))return;
 const p=project(74,61),x=p.x+cam.x,y=p.y+cam.y;
 if(image){drawEvidence(ctx,image,2,x,y,38);}else{ctx.save();ctx.translate(x,y);ctx.fillStyle='#202722';ctx.beginPath();ctx.ellipse(0,2,13,5,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#6b6755';ctx.beginPath();ctx.moveTo(-10,-3);ctx.lineTo(-1,-9);ctx.lineTo(11,-4);ctx.lineTo(2,3);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#303b34';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#c0b99e';ctx.fillRect(-2,-7,6,5);
 ctx.strokeStyle='#9b947a';ctx.beginPath();ctx.moveTo(-8,-6);ctx.quadraticCurveTo(-3,-15,3,-9);ctx.stroke();ctx.restore();}
 // Sparse marks, drawn without additional textures, lights, particles or colliders.
 if(j.flags.has('delivery-bag')){ctx.save();ctx.fillStyle='rgba(35,44,40,.65)';
  for(let i=0;i<8;i++){const q=project(90-i*.4,52-i*.08);ctx.beginPath();ctx.ellipse(q.x+cam.x,q.y+cam.y,3,1.4,-.4,0,Math.PI*2);ctx.fill();}
  ctx.restore();}
}

export const firstWalkSaveKey=(key,separate)=>separate?key+':first-walk':key;
// The return compass follows the same traversable streets instead of pointing through the wall.
export function returnGuide(j,player,state){
 if(!openingActive(j)||!j.flags.has('medicine'))return null;
 const route=FIRST_WALK_ROUTE.slice().reverse();
 if(state.returnRouteIndex==null){let best=Infinity;for(let i=0;i<route.length;i++){const d=Math.hypot(player.x-route[i].x,player.y-route[i].y);if(d<best){best=d;state.returnRouteIndex=i;}}}
 while(state.returnRouteIndex<route.length-1&&Math.hypot(player.x-route[state.returnRouteIndex].x,player.y-route[state.returnRouteIndex].y)<1.1)state.returnRouteIndex++;
 return {...route[state.returnRouteIndex],title:state.returnRouteIndex===route.length-1?'Ask who sent the delivery':'Return by the gate · follow the road'};
}
