import {interiorEnemy} from './interior-combat.mjs?v=20270102-institution-bosses-1';
const room=(x,y,w,h,dx,dy,label,prop,text)=>({x,y,w,h,door:{x:dx,y:dy},label,prop,text});
const plans=[
 {title:'Admissions & the last timetable',rooms:[
 room(1,1,8,8,4,9,'School office',1,'The last timetable is pinned beneath a notice: REGISTER before LESSON. ASSEMBLY only after LESSON. Do not ring the evacuation bell; nobody was collected.'),
 room(10,2,11,7,14,9,'Staff room',1,'Five mugs stand beside six coat hooks. A note to the substitute: let the first bell take attendance. The lesson bell must not be first.'),
 room(22,1,9,8,26,9,'Medical / welfare',2,'Every scraped knee was recorded. The nurse has left one line blank: reason for returning. Someone has filled the blank with your name.'),
 room(1,15,9,9,4,14,'Cloakroom',3,'Coat pegs are numbered 1 through 24. Peg 25 has no number, just a rectangle where a name was removed. A blue ribbon is tied behind it.'),
 room(11,15,10,9,15,14,'Closed canteen',4,'A tray waits at the end of the serving hatch. The soup has dried into the shape of a small hand. The next tray is yours.'),
 room(22,15,9,9,26,14,'Caretaker / bell control',10,'The caretaker disconnected the collection bell after it rang from an empty building. Two circuits remain. The first must call the register, not the lesson.')],
 clue:{x:6,y:5,index:0},station:{id:'bell',x:28,y:20,label:'First bell selector',prop:10,text:'The timetable names the first event of the school day. Which bell should release the teaching stair?',options:['REGISTER','ASSEMBLY','LESSON'],answer:0,success:'REGISTER sounds once. A chair scrapes overhead. The teaching stair releases.'}},
 {title:'Classrooms & the missing place',rooms:[
 room(1,1,13,8,5,9,'Classroom 1 / roll call',4,'Twenty-four desks. The register says twenty-five present. The correction in red reads: count places, never shadows. Nobody has written ABSENT.'),
 room(15,1,16,8,25,9,'Art & object lesson',5,'The seating drawing has 24 names and a blue square labelled SPARE. There is a ribbon at that square. A margin note: reserve that place for the pupil with no peg.'),
 room(1,15,9,9,4,14,'Library',6,'Every borrowed book was returned with its reader’s name erased. The librarian kept a strip of blue cloth as a bookmark.'),
 room(11,15,9,9,14,14,'Music practice',5,'The instruments are packed away. Music stands face the wall, except one pointing toward the door. Its sheet says: wait for the answer, not the echo.'),
 room(21,15,10,9,25,14,'Substitute’s desk',1,'The class cannot be dismissed while the spare place is counted as occupied. Find the place for the pupil without a named peg, and mark it as reserved.')],
 clue:{x:27,y:5,index:1},station:{id:'place',x:27,y:20,label:'Seating correction',prop:1,text:'Use the art-room seating drawing and the coat pegs. Which place belongs to the pupil without a named peg?',options:['WINDOW DESK','TEACHER’S CHAIR','BLUE SPARE PLACE'],answer:2,success:'You mark the blue place RESERVED, not occupied. The total falls to twenty-four. The assembly stair unlocks.'}},
 {title:'Assembly & the uncollected register',rooms:[
 room(1,1,11,8,5,9,'Headteacher’s office',1,'A letter from Harren asks the school to stop sending revised rolls. Beneath it, an unsigned reply: we cannot close while somebody is still expected.'),
 room(13,1,18,8,25,9,'Attendance archive',6,'The same class is entered once for each day since closure. The names change. The total does not. The last entry is in the same hand as your delivery slip.'),
 room(1,15,20,9,6,14,'Assembly hall',4,'Rows face a lectern with no speaker. Twenty-four applause marks are pencilled on the floor. A twenty-fifth waits beyond the exit. The final instruction: bell, lesson, then home.'),
 room(22,15,9,9,26,14,'Projection / dispatch',10,'The school register is sealed for collection. The bell record, lesson roll and dismissal entry belong in one file. Nobody signed the final dismissal. Keep all three originals.')],
 clue:{x:8,y:20,index:2},station:null}
];
export const SCHOOL_STAGES=['bell','place'];
export const SCHOOL_SECRETS=['ribbon','letter'];
export function schoolState(v={}){return {stages:v.complete===true?[...SCHOOL_STAGES]:[...new Set((Array.isArray(v.stages)?v.stages:[]).filter(x=>SCHOOL_STAGES.includes(x)))],secrets:[...new Set((Array.isArray(v.secrets)?v.secrets:[]).filter(x=>SCHOOL_SECRETS.includes(x)))]};}
export function schoolPuzzleCorrect(id,index){return id==='bell'?index===0:id==='place'&&index===2;}
export function schoolFloor(n){
 const p=plans[n],cells=new Uint8Array(800),carve=(x,y,w,h)=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)cells[b*32+a]=1;};carve(1,10,30,4);for(const r of p.rooms){carve(r.x,r.y,r.w,r.h);carve(r.door.x,r.door.y,2,1);}
 const furniture=p.rooms.flatMap(r=>[{x:r.x+2,y:r.y+2,prop:r.prop},...(r.w>=10?[{x:r.x+6,y:r.y+2,prop:r.prop}]:[])]);
 if(n===1)for(const [x,y]of [[4,6],[8,6],[11,3],[11,6],[18,6],[22,6]])furniture.push({x,y,prop:4});
 if(n===2)for(const [x,y]of [[6,18],[10,18],[14,18],[6,22],[10,22],[14,22]])furniture.push({x,y,prop:4});
 const dressing=[[[6,7,0],[16,7,3],[25,6,1],[17,20,5]],[[6,4,0],[20,4,1],[25,7,2],[16,21,2],[28,17,3]],[[8,6,3],[16,6,0],[22,6,4],[10,19,5],[16,20,2]]][n];for(const [x,y,schoolProp]of dressing)furniture.push({x,y,schoolProp});
 const secret=n===0?{id:'ribbon',schoolProp:3,x:7,y:22,label:'Unnumbered coat peg',requires:'place',heading:'Secret found · the reserved place',text:'Behind the blue ribbon is an old collection label: ALIZA. No surname. On the reverse: she is not absent; she has not arrived yet. You copy the label without moving the ribbon.'}:n===2?{id:'letter',prop:1,x:9,y:7,label:'Unsent staff letter',requires:'place',heading:'Secret found · the substitute',text:'A letter in Harren’s handwriting: I taught them to leave room for corrections. I did not mean to teach them to erase each other. Please stop sending me a class I cannot remember. A second hand has added: you counted her first.'}:null;
 return {n,title:p.title,cells,rooms:p.rooms,furniture,clues:[p.clue],station:p.station,secret,stairRequires:SCHOOL_STAGES[n],stairHint:n===0?'The collection bell is disconnected. Read the office timetable and select the first bell in the caretaker’s room.':'The roll still counts a spare place as occupied. Compare the cloakroom pegs and art-room seating drawing.',
 stairsUp:n<2?{x:29,y:12}:null,stairsDown:n>0?{x:2,y:12}:null,exit:n===0?{x:2,y:12}:null,cabinet:n===2?{x:26,y:20}:null,
 enemies:[interiorEnemy('absentee',`${n}-hall`,18,12,n),...(n>0?[interiorEnemy('absentee',`${n}-room`,26,18,n)]:[])]};
}
export const SCHOOL_BEATS={'0:0':'The register opens at the page you were about to choose.','0:3':'A coat peg clicks against the wall. Nothing hangs from it.','1:0':'A chair scrapes in the next row. Every chair is tucked in.','1:3':'One note answers from inside a packed instrument case.','2:1':'Paper rustles behind the archive shelves. Then the sound stops.','2:2':'You hear applause once. It is one pair of hands.'};
