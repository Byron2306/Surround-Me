// One presentation surface for independently authored districts. Collision and
// street admission remain owned by the original plans.
import {fringeStreetGround,alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-street-perspective-1';
const key=(x,y)=>`${x},${y}`;
export function refreshGateHomes(world,bounds){
 const changed=[];
 for(const [i,s]of world.structures.filter(s=>s.type==='governedHouseA').entries()){
  const b=bounds(s),door={x:s.x+(s.doorApproach?.x??0),y:b.maxY+.5};
  Object.assign(s,{id:s.id??`gate-home-${i+1}`,type:'townBuilding',asset:i%2?'townHouseBrick':'townHousePlaster',district:'gate',x:b.maxX,y:b.maxY,w:b.maxX-b.minX,d:b.maxY-b.minY,collisionBounds:{minX:b.minX-b.maxX,maxX:0,minY:b.minY-b.maxY,maxY:0},door,artStatus:'finished'});
  // Legacy approaches were anchor-relative; carry their world position forward.
  if(s.doorApproach)s.doorApproach={x:door.x-s.x,y:door.y-s.y};
  changed.push(s.id);
 }
 return changed;
}
// Remove overlapping district slabs only where the admitted union owns a cell.
// Horizontal runs avoid fragmenting broad foundations into hundreds of tiles.
export function outsideStreetSlabs(s,owned){
 const pieces=[];let touched=false;
 for(let y=Math.floor(s.y0+.5);y<=Math.floor(s.y1+.5-1e-8);y++){
  let start=null;const y0=Math.max(s.y0,y-.5),y1=Math.min(s.y1,y+.5);
  for(let x=Math.floor(s.x0+.5);x<=Math.floor(s.x1+.5-1e-8)+1;x++){
   const end=x>Math.floor(s.x1+.5-1e-8),cut=!end&&owned.has(key(x,y));
   if(cut)touched=true;
   if(!end&&!cut&&start===null)start=Math.max(s.x0,x-.5);
   if((cut||end)&&start!==null){pieces.push({...s,x0:start,x1:Math.min(s.x1,x-.5),y0,y1});start=null;}
  }
 }
 return touched?pieces:[s];
}
export function unifyTownGround(chunks,layout){
 const owned=new Set(layout.cells.map(c=>key(c.x,c.y))),merged=new Map();
 const add=(s,stage)=>{const x=Math.floor(s.x0/8)*8,y=Math.floor(s.y0/8)*8,k=`${stage}:${x},${y}`;if(!merged.has(k))merged.set(k,{x,y,stage,cells:[],slabs:[]});merged.get(k).slabs.push(s);};
 // Fill previously unauthored gaps, preserving the central forest and Holdfast.
 for(let x=3;x<98;x++)for(let y=5;y<98;y++)if(Math.hypot(x+.5-50,y+.5-50)>14)
  add({x0:x,y0:y,x1:x+1,y1:y+1,material:'dead_grass',fill:'#42473e'},0);
 for(const c of chunks)for(const s of c.slabs??[])for(const p of (c.stage??0)>0?outsideStreetSlabs(s,owned):[s])add(p,c.stage??0);
 for(const s of fringeStreetGround({...layout,lots:[]}))add(s,4);
 return [...merged.values()].filter(c=>c.slabs.length).sort((a,b)=>a.stage-b.stage).map(c=>({...c,altered:Object.fromEntries(['restraint','compulsion'].map(k=>[k,alteredFringeGround(c.slabs,{cells:[]},k)]))}));
}
