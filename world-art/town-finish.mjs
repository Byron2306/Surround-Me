import {alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-playthrough-polish-1';
export const TOWN_LIMITS={west:1.6,east:98.3,north:4.2,south:98.3};
export function outsideTown(x,y){const b=TOWN_LIMITS;return x<b.west||x>b.east||y<b.north||y>b.south;}
const home=(id,label,x,y,w,d,path,asset='townHouseBrick')=>({id,label,x,y,w,d,path,door:path.at(-1),asset,type:'townBuilding',district:'finished',collisionBounds:{minX:-w,maxX:0,minY:-d,maxY:0}});
export function finishingLots(){return[
 home('westgate-lodgings','West Gate Lodgings',12,83,7,4,[{x:14,y:84.5},{x:8.5,y:84.5},{x:8.5,y:83.6}]),
 ...[77,82,87].map((x,i)=>home('reservoir-mews-'+i,(i+1)+' Reservoir Mews',x,9.5,3.75,3,[...(i===0?[{x:75.8,y:20},{x:75.8,y:16.8},{x:77.7,y:16.8}]:[{x:x+.7,y:20}]),{x:x+.7,y:10},{x:x-1.8,y:10}],i%2?'townHouseBrick':'townHousePlaster')),
 ...[50,56,62].map((x,i)=>{const side=[46,57.7,62.7][i];return home('birch-cottage-'+i,(i+1)+' Birch Cottages',x,29.2,3.5,2.1,[{x:side,y:20},{x:side,y:29.65},{x:x-1.75,y:29.65}],i%2?'townHousePlaster':'townHouseBrick');})
];}
const intersects=(a,b,pad=0)=>a.minX<b.maxX+pad&&a.maxX>b.minX-pad&&a.minY<b.maxY+pad&&a.maxY>b.minY-pad;
export function finishTown(world,bounds){
 // These service courts are north of the Holdfast wall; route from Ash,
 // never through the old painted road inside the closed institutional perimeter.
 const provision=world.structures.find(s=>s.id==='birch-provisions'),repair=world.structures.find(s=>s.id==='birch-repairs');
 if(provision)provision.path=[{x:46,y:20},{x:46,y:33},provision.door];
 if(repair)repair.path=[{x:62.7,y:20},{x:62.7,y:33},repair.door];
 const homes=[],rejected=[];for(const h of finishingLots()){
  const box=bounds(h);if(world.structures.some(s=>intersects(box,bounds(s),.3))){rejected.push(h.id);continue;}
  // A clear front door is part of the lot: do not strand an existing or new route.
  const paths=[...world.structures.flatMap(s=>s.path??[]),...h.path];
  if(paths.some(p=>p.x>box.minX-.26&&p.x<box.maxX+.26&&p.y>box.minY-.26&&p.y<box.maxY+.26)){rejected.push(h.id);continue;}
  world.structures.push(h);homes.push(h);
  for(const field of ['trees','props','fencePosts'])world[field]=world[field].filter(p=>{
   if(intersects(box,{minX:p.x-.8,maxX:p.x+.8,minY:p.y-.8,maxY:p.y+.8},.5))return false;
   for(let i=1;i<h.path.length;i++){const a=h.path[i-1],b=h.path[i],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)<1.1)return false;}
   return true;
  });
 }
 const edges=[],b=TOWN_LIMITS;
 const strip=(side,a,z,height)=>{const n=Math.ceil(Math.hypot(z.x-a.x,z.y-a.y)/4);for(let i=0;i<n;i++){
  const x=a.x+(z.x-a.x)*i/n,y=a.y+(z.y-a.y)*i/n,end={x:a.x+(z.x-a.x)*(i+1)/n,y:a.y+(z.y-a.y)*(i+1)/n,height};
  edges.push({side,x,y,height,end,angle:Math.atan2(-(end.x-x),end.y-y)});
 }};
 strip('reservoir',{x:b.west,y:b.north},{x:b.east,y:b.north},1.2);
 strip('quarry',{x:b.west,y:b.north},{x:b.west,y:b.south},2.7);
 strip('ridge',{x:b.east,y:b.north},{x:b.east,y:b.south},1.7);
 strip('railcut',{x:b.west,y:b.south},{x:b.east,y:b.south},1.8);
 const signs=[{x:29,y:6,text:'RESERVOIR ROAD · FLOODED'},{x:3.3,y:52,text:'QUARRY GATE · SEALED'},{x:97,y:61,text:'EASTBANK RIDGE · ROAD ENDS'},{x:78,y:97.4,text:'RAIL CUT · BRIDGE LOST'},{x:78,y:17.5,text:'RESERVOIR MEWS'},{x:44,y:33,text:'HOLDFAST WALL · ROAD ENDS'},{x:61,y:35,text:'EAST BIRCH · ASH ACCESS'},{x:13,y:84.8,text:'WEST GATE LODGINGS'}];
 const scenery=[];
 for(let i=0;i<23;i++)scenery.push({x:99.3+(i%3)*.25,y:6+i*4,art:i%4,size:170});
 for(let i=0;i<10;i++){scenery.push({x:.1,y:8+i*9.5,art:4,size:180});scenery.push({x:5+i*9,y:2.8,art:6,size:115});scenery.push({x:5+i*9,y:100.1,art:5,size:120});}
 for(const [x,y]of [[14,98.3],[44,4.2],[98.3,61],[1.6,52]])scenery.push({x,y,art:7,size:100});
 return{homes,edges,signs,rejected,scenery};
}
export function finishGround(plan){
 const chunks=new Map(),add=(s,stage)=>{const x=Math.floor(s.x0/8)*8,y=Math.floor(s.y0/8)*8,k=stage+':'+x+','+y;if(!chunks.has(k))chunks.set(k,{x,y,stage,cells:[],slabs:[]});chunks.get(k).slabs.push(s);};
 for(const h of plan.homes){for(let x=Math.floor(h.x-h.w-1);x<=Math.ceil(h.x+.5);x++)for(let y=Math.floor(h.y-h.d-.5);y<=Math.ceil(h.y+.7);y++){
  if(Math.abs(y-36)<2||Math.abs(x-14)<2||Math.abs(y-83)<1.1&&x>=13)continue;
  add({x0:x,y0:y,x1:x+1,y1:y+1,fill:'#454c42',material:'dead_grass'},0);
 }
 for(let i=1;i<h.path.length;i++){const a=h.path[i-1],b=h.path[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*4));for(let k=0;k<n;k++){
  const x=a.x+(b.x-a.x)*(k+.5)/n,y=a.y+(b.y-a.y)*(k+.5)/n;
  if(Math.abs(y-20)<1.7||Math.abs(y-36)<1.7||Math.abs(x-14)<1.7)continue;
  add({x0:x-.3,y0:y-.3,x1:x+.3,y1:y+.3,fill:'#777b71',material:'concrete'},2);
 }} }
 return [...chunks.values()].map(c=>({...c,altered:Object.fromEntries(['restraint','compulsion'].map(side=>[side,alteredFringeGround(c.slabs,{cells:[]},side)]))}));
}
export function drawBoundaryTerrain(g,project,cam,view,images={}){
 g.save();
 // Reservoir water and the severed railway continue beyond the closed parapets.
 const poly=(pts,colour)=>{g.beginPath();pts.forEach(([x,y],i)=>{const p=project(x,y);if(i)g.lineTo(p.x+cam.x,p.y+cam.y);else g.moveTo(p.x+cam.x,p.y+cam.y);});g.closePath();g.fillStyle=colour;g.fill();};
 // Continue real terrain beyond the closure; the town never ends at a black tile edge.
 poly([[-30,-25],[1.6,-25],[1.6,125],[-30,125]],'#343b36');
 poly([[98.3,-25],[130,-25],[130,125],[98.3,125]],'#333e35');
 const image=images.townDirt;
 if(image){const texture=g.createPattern(image,'repeat');if(texture){texture.setTransform(new DOMMatrix([128/image.width,64/image.width,-128/image.height,64/image.height,cam.x,cam.y]));g.save();g.globalAlpha=.3;
  for(const points of [[[-30,-25],[1.6,-25],[1.6,125],[-30,125]],[[98.3,-25],[130,-25],[130,125],[98.3,125]]]){g.beginPath();points.forEach(([x,y],i)=>{const p=project(x,y);if(i)g.lineTo(p.x+cam.x,p.y+cam.y);else g.moveTo(p.x+cam.x,p.y+cam.y);});g.closePath();g.fillStyle=texture;g.fill();}g.restore();}}
 const visible=(x,y)=>{const p=project(x,y);return p.x+cam.x>-500&&p.x+cam.x<view.width+500&&p.y+cam.y>-300&&p.y+cam.y<view.height+300;};
 for(let x=-24;x<124;x+=8){if(visible(x,2)){poly([[x,-25],[x+8,-25],[x+8,4.2],[x,4.2]],'#34484b');for(let i=0;i<5;i++){const a=project(x+1,3-i*1.8),b=project(x+5,3-i*1.8);g.strokeStyle='#6d818126';g.beginPath();g.moveTo(a.x+cam.x,a.y+cam.y);g.lineTo(b.x+cam.x,b.y+cam.y);g.stroke();}}
  if(visible(x,100)){poly([[x,98.3],[x+8,98.3],[x+8,125],[x,125]],'#263033');for(const y of [99.2,100.2]){const a=project(x,y),b=project(x+8,y);g.strokeStyle='#687274';g.lineWidth=2;g.beginPath();g.moveTo(a.x+cam.x,a.y+cam.y);g.lineTo(b.x+cam.x,b.y+cam.y);g.stroke();}}
 }
 g.restore();
}

const edgeSprites=new Map();
export function drawEdgeScenery(g,image,p,x,y){if(!image)return;const key=p.art+':'+p.size;let sprite=edgeSprites.get(key);if(!sprite){sprite=document.createElement('canvas');sprite.width=sprite.height=p.size*2;const c=sprite.getContext('2d'),w=image.width/4,h=image.height/2;c.drawImage(image,p.art%4*w,Math.floor(p.art/4)*h,w,h,0,0,sprite.width,sprite.height);edgeSprites.set(key,sprite);}g.drawImage(sprite,x-p.size/2,y-p.size*.94,p.size,p.size);}
