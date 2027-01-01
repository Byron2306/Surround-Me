const validState=s=>s==='open'||s==='closed';
export function sanitizeDoorRecord(record={}){return{keys:[...new Set((Array.isArray(record.keys)?record.keys:[]).filter(k=>['ward-key','service-key','locker-key'].includes(k)))],doors:Object.fromEntries(Object.entries(record.doors??{}).filter(([k,v])=>/^\d:[a-z0-9-]{1,40}$/.test(k)&&v&&typeof v==='object').slice(0,60).map(([k,v])=>[k,{state:validState(v.state)?v.state:'closed',unlocked:!!v.unlocked,tested:!!v.tested}]))};}
export function makeFloorDoors(f,building,record={}){
 const saved=sanitizeDoorRecord(record);f.doors=f.rooms.map((r,i)=>({id:f.n+':room-'+i,x:r.door.x,y:r.door.y,room:i,label:r.label??'Room '+(i+1),number:(f.n+1)*100+i+1,state:'closed',key:building==='clinic'&&f.n===0&&i===4?'ward-key':building==='clinic'&&f.n===1&&i===5?'service-key':building==='clinic'&&f.n===2&&i===2?'locker-key':null,...saved.doors[f.n+':room-'+i]}));
 // Stuck service entrances are additional doors, never the only route to a clue.
 if(building==='clinic')f.doors.push({id:f.n+':service-lift',x:f.n===1?21:20,y:9,room:-1,label:'Service lift · handle removed',number:'S'+(f.n+1),state:'closed',jammed:true,...saved.doors[f.n+':service-lift']},{id:f.n+':linen',x:12,y:14,room:-1,label:'Linen hatch · sealed from within',number:'L'+(f.n+1),state:'closed',jammed:true,...saved.doors[f.n+':linen']});
 f.looseKeys=building==='clinic'?[...(f.n===0?[{id:'ward-key',label:'Ward records key',x:18,y:6},{id:'service-key',label:'Hydrotherapy service key',x:28,y:19}]:[]),...(f.n===1?[{id:'locker-key',label:'Staff locker key',x:14,y:19}]:[])]:[];
 refreshDoorLight(f);return f.doors;
}
export function refreshDoorLight(f){f.lightCells??=new Uint8Array(f.cells.length);f.lightCells.set(f.cells);for(const d of f.doors??[])if(d.state!=='open')for(let x=d.x;x<d.x+2;x++){const y=d.y;if(x>=0&&x<32&&y>=0&&y<25)f.lightCells[y*32+x]=0;}f.doorRevision=(f.doorRevision??0)+1;}
export function doorBlocks(f,x,y){return(f.doors??[]).some(d=>d.state!=='open'&&x>d.x-.02&&x<d.x+2.02&&y>d.y-.02&&y<d.y+1.02);}
export function nearestDoor(f,p,range=2.15){return(f.doors??[]).filter(d=>Math.hypot(p.x-d.x-1,p.y-d.y-.5)<range).sort((a,b)=>Math.hypot(p.x-a.x-1,p.y-a.y-.5)-Math.hypot(p.x-b.x-1,p.y-b.y-.5))[0]??null;}
export function useDoor(f,door,p,keys,actors=[]){
 if(!door||Math.hypot(p.x-door.x-1,p.y-door.y-.5)>2.2)return{changed:false};door.tested=true;
 if(door.jammed)return{changed:false,message:door.label+'. It will not move.',sound:'latch'};
 const room=f.rooms[door.room],inside=room&&p.x>=room.x&&p.x<room.x+room.w&&p.y>=room.y&&p.y<room.y+room.h;
 if(door.state==='open'){
  if([p,...actors.filter(e=>(e.hp??e.health)>0&&!e.dead)].some(a=>a.x>door.x-.35&&a.x<door.x+2.35&&a.y>door.y-.35&&a.y<door.y+1.35))return{changed:false,message:'Something is in the doorway.'};
  door.state='closed';refreshDoorLight(f);return{changed:true,message:door.label+' · closed.',sound:'door'};
 }
 if(door.key&&!door.unlocked&&!keys.has(door.key)&&!inside)return{changed:false,message:door.label+' · locked. A '+door.key.replaceAll('-',' ')+' is needed.',sound:'latch'};
 if(door.key)door.unlocked=true;door.state='open';refreshDoorLight(f);return{changed:true,message:(door.key?'The key turns. ':'')+door.label+' · open.',sound:'door'};
}
export function doorSnapshot(f){return Object.fromEntries((f.doors??[]).filter(d=>d.tested||d.unlocked||d.state==='open').map(d=>[d.id,{state:d.state,unlocked:!!d.unlocked,tested:!!d.tested}]));}
export const FULL_INTERIOR_WALL=140,CUT_INTERIOR_WALL=62;
