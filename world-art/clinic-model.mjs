import {interiorEnemy} from './interior-combat.mjs?v=20270102-street-perspective-1';
// The clinic shares a bounded 32 × 25 shell, but each service has its own plan.
const room=(x,y,w,h,dx,dy,label,prop,text)=>({x,y,w,h,door:{x:dx,y:dy},label,prop,text});
const plans=[
 {title:'Admissions & emergency',rooms:[
 room(1,2,12,7,6,9,'Reception / triage',1,'A carbon admission slip names Aliza as both patient and next of kin. The time is tomorrow, 06:17.'),
 room(14,1,7,8,16,9,'Consulting',1,'A photograph corner is caught beneath the chart. The coat sleeve matches Iris’s photograph. Aliza: “She sat here. Somebody spoke to her.” The doctor has written: do not ask her to remember. Ask her who benefits when she forgets.'),
 room(22,3,9,6,26,9,'Emergency treatment',0,'A trolley has worn two grooves in the floor. Both tracks stop at the wall. The crash sheet reads: WARD supply only; CONSULT and THEATRE are condemned.'),
 room(1,15,19,9,6,14,'Public waiting hall',3,'The clock has no hands; every appointment is marked RETURN. Seventeen numbered tickets. Eighteen warm seats. The loudspeaker has called the same number since the evacuation.'),
 room(21,15,10,9,25,14,'Patient records',2,'The transfer ledger says: the patient without a bed was never discharged. A sealed carbon drawer is addressed to the person collecting her.')],
 clue:{x:9,y:5,index:0},station:{id:'power',x:28,y:6,label:'Emergency switchboard',text:'The crash sheet in emergency treatment names the only safe live circuit. Which supply should feed the stairwell release?',options:['CONSULT','WARD','THEATRE'],answer:1,success:'WARD holds. The stairwell release clicks above you. Somewhere a call bell starts ringing.'}},
 {title:'Night wards & observation',rooms:[
 room(1,1,7,8,3,9,'Ward A / beds 1–2',0,'Bed 1: DAWN, admitted. Bed 2: ROUND, observed. The sheets have been made around something too narrow to be a body.'),
 room(9,3,7,6,11,9,'Nurses’ station',1,'The night nurse left an instruction: release only the chart that has no bed. Never release a sleeping patient.'),
 room(17,1,6,8,19,9,'Isolation / bed 3',0,'Bed 3: REST, sleeping. The viewing glass is painted on the inside. A fingernail has scraped a small clear circle.'),
 room(24,2,7,7,27,9,'Observation',0,'The observation book records three occupied beds and four call bells. Bell four is labelled RETURN. There is no bed four.'),
 room(1,15,8,9,4,14,'Day room',3,'A television reflects this room with all the chairs occupied. Its screen has no glass.'),
 room(10,15,10,9,14,14,'Hydrotherapy',0,'The bath is dry. A wet outline reaches from its rim to the door, then stops beneath your feet.'),
 room(21,15,10,9,25,14,'Chart release',2,'Four charts hang from three hooks. The extra chart has a discharge signature in your handwriting.')],
 clue:{x:28,y:5,index:1},station:{id:'release',x:27,y:20,label:'Night discharge board',text:'The nurse says: release only the chart with no bed. Check the ward charts and observation book. Whose entry can safely leave?',options:['REST','RETURN','DAWN'],answer:1,success:'RETURN slides free. The service stair unlocks. Three bells stop. The fourth continues, somewhere below.'}},
 {title:'Archive & sealed dispensary',rooms:[
 room(1,1,19,8,7,9,'Closed archive',6,'In the margin, Iris has written: ALIZA — keep the original; I will meet you where the road returns. The first delivery was marked medicine. Each subsequent slip corrected the word to reminder. The final slip reads: do not let her collect herself.'),
 room(21,4,10,5,25,9,'Plant / sterilisation',10,'The steriliser is cold. Fresh condensation spells OUT on the inside of its inspection window.'),
 room(1,15,12,9,5,14,'Staff changing room',3,'All the uniforms fit you. A photograph has been cut around the same missing face eighteen times.'),
 room(14,15,17,9,25,14,'Sealed dispensary',2,'The cupboard breathes between the ticks of a stopped clock. Its shift cards must be returned to the order in which the ward lived.')],
 clue:{x:8,y:5,index:2},station:null}
];
export const CLINIC_STAGES=['power','release'];
export const CLINIC_SECRETS=['carbon'];
export function clinicState(value={}){return {stages:value.complete===true?[...CLINIC_STAGES]:[...new Set((Array.isArray(value.stages)?value.stages:[]).filter(x=>CLINIC_STAGES.includes(x)))],secrets:[...new Set((Array.isArray(value.secrets)?value.secrets:[]).filter(x=>CLINIC_SECRETS.includes(x)))]};}
export function clinicPuzzleCorrect(id,index){return CLINIC_STAGES.includes(id)&&index===1;}
export function clinicFloor(n){
 const plan=plans[n],cells=new Uint8Array(800),carve=(x,y,w,h)=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)cells[b*32+a]=1;};carve(1,10,30,4);
 for(const r of plan.rooms){carve(r.x,r.y,r.w,r.h);carve(r.door.x,r.door.y,2,1);}
 const furniture=plan.rooms.flatMap((r,i)=>[{x:r.x+2,y:r.y+2,prop:r.prop},...(r.w>=10?[{x:r.x+6,y:r.y+2,prop:r.prop}]:[])]);
 if(n===1)furniture.push({x:6,y:3,prop:0});
 const dressing=[
  [[4,7,1],[10,18,1],[15,20,5],[25,5,4],[17,6,3],[28,17,5]],
  [[5,6,0],[3,4,2],[21,6,2],[28,7,0],[4,20,1],[16,20,3],[28,17,5]],
  [[10,6,4],[16,4,5],[26,6,3],[5,20,0],[19,18,5],[28,22,2]]
 ][n];for(const [x,y,clinicProp]of dressing)furniture.push({x,y,clinicProp});
 return {n,stairRequires:CLINIC_STAGES[n],stairHint:n===0?'Emergency power has failed. Find the treatment-room crash sheet and restore the correct circuit.':'The night discharge board holds the service stair shut. Find the chart without a bed.',title:plan.title,cells,rooms:plan.rooms,furniture,clues:[plan.clue],station:plan.station,secret:n===0?{id:'carbon',x:28,y:21,label:'Sealed carbon drawer'}:null,
 stairsUp:n<2?{x:29,y:12}:null,stairsDown:n>0?{x:2,y:12}:null,exit:n===0?{x:2,y:12}:null,cabinet:n===2?{x:26,y:20}:null,
 enemies:[Object.assign(interiorEnemy(n===1?'deferred':'rehearsed',`${n}-hall`,18,12,n),n===0?{tell:1.4,recover:1.7}:{}),...(n>0?[interiorEnemy('drifting',`${n}-ward`,26,18,n)]:[])]};
}
