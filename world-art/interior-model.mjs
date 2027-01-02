import {BOSSES,bossFloor,bossState} from './institution-bosses.mjs?v=20270102-institution-bosses-1';
import {civicCaseFloor,civicState} from './civic-case-model.mjs?v=20270102-institution-bosses-1';
import {propBlocks} from './interior-scene.mjs?v=20270102-institution-bosses-1';
import {doorBlocks,sanitizeDoorRecord} from './hospital-doors.mjs?v=20270102-institution-bosses-1';
import {interiorEnemy} from './interior-combat.mjs?v=20270102-institution-bosses-1';
import {schoolFloor,schoolState} from './school-model.mjs?v=20270102-institution-bosses-1';
import {clinicFloor,clinicState} from './clinic-model.mjs?v=20270102-institution-bosses-1';
const def=(id,title,floors,entrance,props,words,riddle,reward=null)=>({id,title,floors,entrance,props,words,riddle,reward});
export const INTERIORS=Object.freeze({
 clinic:def('clinic','Eastbank Clinic',3,{x:86.25,y:50},[0,1,2,3,10,11],['DAWN','ROUND','REST'],'The ward wakes with dawn. The round follows waking. Rest comes after the last round. Arrange the cards as the ward once lived.','medicine'),
 school:def('school','Municipal School',3,{x:92.5,y:80.5},[4,5,3,1,10,11],['BELL','LESSON','HOME'],'First the sound that gathers them. Then what they came to learn. Last the place they should have reached.','records'),
 police:def('police','West Gate Police Station',2,{x:8,y:76.7},[6,7,8,3,10,11],['ARRIVAL','STATEMENT','RELEASE'],'No statement before arrival. No release before the statement. Put the custody entries back in order.','police'),
 firehouse:def('firehouse','South Row Firehouse',2,{x:8,y:93.7},[9,3,10,1,9,11],['CALL','WATER','SILENCE'],'The call breaks the silence. Water answers the call. Only after the water may silence return.','firehouse'),
 park:def('park','Lantern Pier Amusement Park',3,{x:8,y:10.7},[1,4,10,6],['TICKET','RIDE','HOME'],'A visit begins with the ticket. The ride follows admission. Home is where they should have returned. Put the original visitor cards in order.','park'),
 cbd:def('cbd','Meridian House',4,{x:53.5,y:16},[1,3,6,7,10,11],['IDENTITY','FLOOR','EXIT'],'The clerk asks who before where. The lift needs where before it can take you to the exit.'),
});
export const ROOMS=[{x:1,y:1,w:9,h:8,door:{x:5,y:9}},{x:11,y:1,w:10,h:8,door:{x:15,y:9}},{x:22,y:1,w:9,h:8,door:{x:25,y:9}},{x:1,y:15,w:9,h:9,door:{x:5,y:14}},{x:11,y:15,w:10,h:9,door:{x:15,y:14}},{x:22,y:15,w:9,h:9,door:{x:25,y:14}}];
const furnishings={
 clinic:[[1,3],[1,2],[0,2,3],[3,1],[0,0,0],[2,2,10]],school:[[4,4,4,5],[1,3],[6,4],[4,4,5],[4,4,4],[6,1]],
 police:[[7,3],[7,8],[6,6,6],[8,8],[3,7],[7,6]],firehouse:[[1,3],[9,9],[10,9],[4,4],[3,3,3],[1,6]],cbd:[[1,1],[1,1,3],[7,7],[6,6,6],[10,3],[1,6]],
};
export const ROOM_TEXT={
 clinic:['The intake carbon lists the parcel as admitted. The courier entry has been rubbed through.','A consultation sheet asks the patient to describe the person who brought them. The answer is your handwriting.','Fresh gauze covers a trolley. Nothing beneath it has left a shape.','The clock has no hands. Every appointment is marked RETURN.','Three beds. Four bedside charts. The fourth chart has never been folded.','The cabinet was sealed from this side. Someone left the latch within reach.'],
 school:['Each desk has a name taped beneath it. The same names appear on the staff board.','The last staff meeting ends with a motion to keep teaching until collected.','The lending register records children taking out their own admission files.','A drawing shows the town from above. Every window has been filled in except one.','Chairs face an empty lectern. One chair faces the exit.','The register has two totals: present, and returned. They are equal.'],
 police:['No missing-person report has been closed. The status column says HOUSED.','The interview transcript answers questions a line before they are asked.','Every evidence box contains a return half. No outgoing half was logged.','A prisoner signed for a key. The officer signed as the prisoner.','The night radio schedule lists one call: DO NOT COUNT THE SECOND ARRIVAL.','Release forms have no destination. The receiving signature belongs to the station.'],
 firehouse:['The watch changed at six seventeen. The next watch has the same signatures.','The hose is wet inside its sealed reel. There is no hydrant on the plan.','A pressure gauge has been marked with names instead of numbers.','Two plates are set beneath six coat hooks. Both plates are clean.','Every locker contains a spare coat in the same size.','The incident card describes a fire that was reported extinguished before the call.'],
 cbd:['The invoice charges the clinic for a delivery made to this office.','A staff list has a blank line between every name. The blanks have been promoted.','The meeting minutes approve a return route before approving the building.','All folders are addressed to the floor below. The ground floor uses the same address.','The lift inspection says the missing floor passed inspection.','Dispatch asked for a collector, not a courier. Your slip uses both words.'],
};
export function interiorFloor(config,n){
 if(BOSSES[config.id]&&n===config.floors)return bossFloor(config.id,n);
 if(config.id==='clinic')return clinicFloor(n);
 if(config.id==='school')return schoolFloor(n);
 if(['police','firehouse','park'].includes(config.id))return civicCaseFloor(config.id,n);
 const cells=new Uint8Array(32*25);const carve=(x,y,w,h)=>{for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)cells[b*32+a]=1;};carve(1,10,30,4);
 for(const r of ROOMS){carve(r.x,r.y,r.w,r.h);carve(r.door.x,r.door.y,2,1);}
 const clue=n===0?{x:5,y:5,index:0}:n===1?{x:25,y:5,index:1}:null;
 // Two-floor buildings keep the third card in the far ground-floor room.
 const clues=[...(clue?[clue]:[]),...(n===Math.min(2,config.floors-1)?[{x:5,y:18,index:2}]:[])];
 const furniture=ROOMS.flatMap((r,i)=>furnishings[config.id][i].map((prop,j)=>({prop,x:r.x+[2,5.5,2,5.5][j],y:r.y+[2,2,5,5][j]})));
 return{n,cells,clues,furniture,stairsUp:n<config.floors-1?{x:29,y:12}:null,stairsDown:n>0?{x:2,y:12}:null,exit:n===0?{x:2,y:12}:null,cabinet:n===config.floors-1?{x:26,y:19}:null,
 rooms:ROOMS.map((r,i)=>({...r,label:(config.id==='clinic'?['Reception','Consulting','Treatment','Waiting','Ward','Dispensary']:config.id==='school'?['Classroom','Staff room','Library','Art room','Assembly','Records']:config.id==='police'?['Front desk','Interview','Evidence','Cells','Duty room','Custody register']:config.id==='firehouse'?['Watch room','Equipment','Pump room','Mess','Lockers','Incident ledger']:['Accounts','Office','Meeting room','Archive','Lift service','Dispatch'])[i],prop:config.props[i]})),
 enemies:[interiorEnemy(n%2?'deferred':'rehearsed',`${n}-hall`,18,12,n),...(n>0?[interiorEnemy('drifting',`${n}-ward`,26,18,n)]:[])],};
}
export function interiorClear(floor,x,y){return [[0,0],[.2,0],[-.2,0],[0,.2],[0,-.2]].every(([dx,dy])=>{const a=Math.floor(x+dx),b=Math.floor(y+dy);return a>=0&&a<32&&b>=0&&b<25&&floor.cells[b*32+a]===1&&!doorBlocks(floor,x+dx,y+dy)&&!floor.furniture?.some(p=>p.footprint?propBlocks(p,x+dx,y+dy):Math.abs(x+dx-p.x)<.65&&Math.abs(y+dy-p.y)<.65);});}
export function puzzleSolved(order){return Array.isArray(order)&&order.length===3&&order.every((x,i)=>x===i);}
export function sanitizeInteriors(saved){const out={};for(const [id,c]of Object.entries(INTERIORS)){const v=saved?.[id];if(!v||typeof v!=='object')continue;out[id]={...(v.keys||v.doors?sanitizeDoorRecord(v):{}),clues:[...new Set(Array.isArray(v.clues)?v.clues.filter(i=>Number.isInteger(i)&&i>=0&&i<3):[])],complete:v.complete===true,...('bossUnlocked' in v||'bossDefeated' in v||'bossSupplied' in v?bossState(v):{}),...(['police','firehouse','park'].includes(id)?civicState(id,v):{}),...((id==='clinic'||id==='school')&&(v.stages||v.secrets)?(id==='clinic'?clinicState(v):schoolState(v)):{}),floor:Number.isInteger(v.floor)?Math.max(0,Math.min(c.floors-(BOSSES[id]&&v.bossUnlocked===true?0:1),v.floor)):0};}return out;}
