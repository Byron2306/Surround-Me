import {pointInPolygon} from './town-ground-fit.mjs?v=20270102-street-life-1';
// Static Town geometry is indexed once after world authoring, before encounters spawn.
// The narrow phase retains the engine's strict rectangle/circle boundary semantics.
export function indexTownCollision(world,bounds,cellSize=4,extraBounds=[]){
 const cells=new Map();let count=0;
 const add=(b,hit)=>{count++;for(let x=Math.floor(b.minX/cellSize);x<=Math.floor(b.maxX/cellSize);x++)
  for(let y=Math.floor(b.minY/cellSize);y<=Math.floor(b.maxY/cellSize);y++){
   const k=`${x},${y}`;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(hit);
  }};
 for(const b of extraBounds)add(b,(x,y)=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY);
 for(const s of world.structures??[]){if(!s)continue;const b=bounds(s);add(b,(x,y)=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY&&(!s.collisionPolygon||pointInPolygon({x:x-s.x,y:y-s.y},s.collisionPolygon)));}
 const circle=(p,r)=>add({minX:p.x-r,maxX:p.x+r,minY:p.y-r,maxY:p.y+r},(x,y)=>(x-p.x)**2+(y-p.y)**2<r*r);
 for(const p of world.props??[])if(p&&!p.passable&&!p.visualOnly&&!['haze','fog','hazePatch','fogPatch'].includes(p.type))circle(p,p.collisionRadius??.6*(p.scale||1));
 for(const p of world.trees??[])if(p)circle(p,p.collisionRadius??.6*(p.height||1));
 for(const p of world.fencePosts??[])if(p)circle(p,p.collisionRadius??.35);
 for(const p of world.wallSegments??[])if(p)circle(p,.6);
 for(const p of [world.gatePos?.leftPillar,world.gatePos?.rightPillar])if(p)circle(p,.8);
 return {count,blocked:(x,y)=>(cells.get(`${Math.floor(x/cellSize)},${Math.floor(y/cellSize)}`)??[]).some(hit=>hit(x,y))};
}
