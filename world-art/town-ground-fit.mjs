import {TOWN_PLACEMENT,townPlacementKey} from './town-placement.mjs?v=20270102-street-life-1';
import {inCityFracture} from './city-fractures.mjs?v=20270102-street-life-1';
import {intactBuildingGeometry} from './intact-buildings.mjs?v=20270102-street-life-1';
const unproject=p=>({x:(p.x/32+p.y/16)/2,y:(p.y/16-p.x/32)/2});
export function artGroundPolygon(s){if(s.type!=='townBuilding')return null;const q=intactBuildingGeometry(s),points=q.profile.ground;if(!points)return null;return points.map(([x,y])=>{const p=unproject(q.project(x,y));return{x:s.x+p.x,y:s.y+p.y};});}
export const polygonBounds=p=>({minX:Math.min(...p.map(q=>q.x)),maxX:Math.max(...p.map(q=>q.x)),minY:Math.min(...p.map(q=>q.y)),maxY:Math.max(...p.map(q=>q.y))});
export function polygonsOverlap(a,b,pad=0){for(const p of[a,b])for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],dx=q.y-p[i].y,dy=p[i].x-q.x,l=Math.hypot(dx,dy)||1,n={x:dx/l,y:dy/l},aa=a.map(p=>p.x*n.x+p.y*n.y),bb=b.map(p=>p.x*n.x+p.y*n.y);if(Math.max(...aa)<=Math.min(...bb)+pad||Math.max(...bb)<=Math.min(...aa)+pad)return false;}return true;}
export function roadPolygons(layout){return new Map(layout.cells.filter(c=>c.role==='road').map(c=>[c.x+','+c.y,[{x:c.x-.5,y:c.y-.5},{x:c.x+.5,y:c.y-.5},{x:c.x+.5,y:c.y+.5},{x:c.x-.5,y:c.y+.5}]]));}
export function groundRoadHits(poly,roads){const b=polygonBounds(poly),hits=[];for(let y=Math.floor(b.minY-.5);y<=Math.ceil(b.maxY+.5);y++)for(let x=Math.floor(b.minX-.5);x<=Math.ceil(b.maxX+.5);x++){const r=roads.get(x+','+y);if(r&&polygonsOverlap(poly,r,.025))hits.push(x+','+y);}return hits;}
export function auditTownGround(world,layout){const roads=roadPolygons(layout),entries=world.structures.map(s=>{const polygon=artGroundPolygon(s);if(!polygon)return null;return{id:s.id??s.label??s.type,asset:s.asset,polygon,bounds:polygonBounds(polygon),roads:groundRoadHits(polygon,roads)};}).filter(Boolean);return{checked:entries.length,roadCells:roads.size,violations:entries.filter(e=>e.roads.length),entries};}
export function pointInPolygon(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;}
const square=(p,r)=>[{x:p.x-r,y:p.y-r},{x:p.x+r,y:p.y-r},{x:p.x+r,y:p.y+r},{x:p.x-r,y:p.y+r}];
export function prepareTownGroundFit(world,layout,{reserved=[],routes=[],solids=[]}={}){
 const roads=roadPolygons(layout),placed=solids.map(b=>({bounds:b,poly:[{x:b.minX,y:b.minY},{x:b.maxX,y:b.minY},{x:b.maxX,y:b.maxY},{x:b.minX,y:b.maxY}]})),adjusted=[],failed=[],protectedPoints=[...reserved,...(world.npcs??[])].filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
 const routePoints=[];for(const line of routes)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*3);for(let k=0;k<=n;k++)routePoints.push({x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n});}
 const fixed=protectedPoints.map(p=>({bounds:{minX:p.x-.32,maxX:p.x+.32,minY:p.y-.32,maxY:p.y+.32},poly:square(p,.32)}));
 for(const p of routePoints)fixed.push({bounds:{minX:p.x-.45,maxX:p.x+.45,minY:p.y-.45,maxY:p.y+.45},poly:square(p,.45)});
 for(const w of world.wallSegments??[])fixed.push({bounds:{minX:w.x-.7,maxX:w.x+.7,minY:w.y-.7,maxY:w.y+.7},poly:square(w,.7)});
 const entries=world.structures.map((s,index)=>({s,index,poly:artGroundPolygon(s)})).filter(e=>e.poly),priority=s=>['clinic','school','police-station','firehouse'].includes(s.id)?0:['townTowerOffice','townTowerApartments','townChapel','townRoxy','townHall'].includes(s.asset)?1:s.district==='holdfast'?2:/infill|frontage|kiosk|arcade/.test(s.id??'')?5:3;
 entries.sort((a,b)=>priority(a.s)-priority(b.s)||a.index-b.index);
 for(const s of world.structures.filter(s=>s.type!=='townBuilding')){const b=s.collisionBounds;if(b){const bounds={minX:s.x+b.minX,maxX:s.x+b.maxX,minY:s.y+b.minY,maxY:s.y+b.maxY};placed.push({bounds,poly:[{x:bounds.minX,y:bounds.minY},{x:bounds.maxX,y:bounds.minY},{x:bounds.maxX,y:bounds.maxY},{x:bounds.minX,y:bounds.maxY}]});}}
 const overlap=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minY<b.maxY&&a.maxY>b.minY;
 for(const e of entries){const s=e.s,id=s.id??s.label??s.type,range=priority(s)===0?1.6:priority(s)===5?36:18;let selected=null;
  const valid=(x,y)=>{const poly=e.poly.map(p=>({x:p.x+x,y:p.y+y})),b=polygonBounds(poly);if(b.minX<1.7||b.maxX>98.1||b.minY<4.3||b.maxY>98.1||poly.some(p=>inCityFracture(p.x,p.y))||groundRoadHits(poly,roads).length)return null;
   if(placed.some(p=>overlap(b,p.bounds)&&polygonsOverlap(poly,p.poly,0)))return null;
   if(fixed.some(p=>overlap(b,p.bounds)&&polygonsOverlap(poly,p.poly)))return null;
   return{poly,bounds:b,x,y};};
  const authored=TOWN_PLACEMENT[townPlacementKey(s)];selected=authored?valid(...authored):null;
  selected??=valid(0,0);
  if(!selected){for(let radius=.25;radius<=range&&!selected;radius+=.25){const candidates=[];for(let y=-radius;y<=radius+.01;y+=.25)for(let x=-radius;x<=radius+.01;x+=.25){if(Math.abs(x)<radius-.01&&Math.abs(y)<radius-.01||Math.hypot(x,y)>range)continue;const q=valid(x,y);if(q)candidates.push(q);}candidates.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y));selected=candidates[0];}}
  if(!selected){failed.push(id);selected={poly:e.poly,bounds:polygonBounds(e.poly),x:0,y:0};}
  if(selected.x||selected.y){s.artShift={x:selected.x,y:selected.y};adjusted.push({id,x:selected.x,y:selected.y});}
  s.artCenter={x:selected.poly.reduce((a,p)=>a+p.x,0)/selected.poly.length,y:selected.poly.reduce((a,p)=>a+p.y,0)/selected.poly.length};s.renderDepthY=Math.max(...selected.poly.map(p=>(p.x+p.y)*16));
  s.collisionPolygon=selected.poly.map(p=>({x:p.x-s.x,y:p.y-s.y}));s.collisionBounds={minX:selected.bounds.minX-s.x,maxX:selected.bounds.maxX-s.x,minY:selected.bounds.minY-s.y,maxY:selected.bounds.maxY-s.y};placed.push(selected);
 }
 // Tree and prop collision must not remain embedded in a moved facade.
 for(const field of ['trees','props','fencePosts'])if(world[field])world[field]=world[field].filter(p=>!placed.some(b=>p.x>b.bounds.minX&&p.x<b.bounds.maxX&&p.y>b.bounds.minY&&p.y<b.bounds.maxY&&pointInPolygon(p,b.poly)));
 return{...auditTownGround(world,layout),adjusted,failed};
}
export function rerouteTownApproaches(world,layout,{solids=[]}={}){
 const N=201,mask=new Uint8Array(N*N),road=new Uint8Array(N*N),polys=world.structures.filter(s=>s.collisionPolygon).map(s=>({s,poly:s.collisionPolygon.map(p=>({x:s.x+p.x,y:s.y+p.y}))}));
 const stamp=(b,hit)=>{for(let y=Math.max(0,Math.floor(b.minY*2));y<=Math.min(N-1,Math.ceil(b.maxY*2));y++)for(let x=Math.max(0,Math.floor(b.minX*2));x<=Math.min(N-1,Math.ceil(b.maxX*2));x++)if(hit(x/2,y/2))mask[y*N+x]=1;};
 for(const b of solids)stamp(b,(x,y)=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY);
 for(const s of world.structures.filter(s=>!s.collisionPolygon)){const b=s.collisionBounds;if(b)stamp({minX:s.x+b.minX,maxX:s.x+b.maxX,minY:s.y+b.minY,maxY:s.y+b.maxY},()=>true);}
 for(const p of polys){const b=polygonBounds(p.poly);stamp({minX:b.minX-.24,maxX:b.maxX+.24,minY:b.minY-.24,maxY:b.maxY+.24},(x,y)=>pointInPolygon({x,y},p.poly)||p.poly.some((a,i)=>{const b=p.poly[(i+1)%p.poly.length],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)<.24;}));}
 for(const p of [...world.trees??[],...world.props??[],...world.fencePosts??[],...world.wallSegments??[]]){if(p.visualOnly||p.passable||['fog','haze','hazePatch'].includes(p.type))continue;const r=(p.collisionRadius??.65)+.22;stamp({minX:p.x-r,maxX:p.x+r,minY:p.y-r,maxY:p.y+r},(x,y)=>Math.hypot(x-p.x,y-p.y)<r);}
 for(const c of layout.cells)if(c.role==='road')for(let y=c.y*2-1;y<=c.y*2+1;y++)for(let x=c.x*2-1;x<=c.x*2+1;x++)if(x>=0&&x<N&&y>=0&&y<N)road[y*N+x]=1;
 const failed=[],updated=[],seen=new Int32Array(N*N),queue=new Int32Array(N*N);
 for(const {s,poly}of polys){if(!s.artShift||Math.hypot(s.artShift.x,s.artShift.y)<.5||s.asset==='townClinic'||s.asset==='townSchool'||s.asset==='townPolice'||s.asset==='townFirehouse')continue;const q=intactBuildingGeometry(s),point=q.profile.entry??[q.profile.pinX,q.profile.pinY],v=unproject(q.project(...point)),entry={x:s.x+v.x,y:s.y+v.y},seeds=[];
  for(let y=Math.max(4,Math.floor(entry.y*2)-4);y<=Math.min(N-5,Math.ceil(entry.y*2)+4);y++)for(let x=Math.max(4,Math.floor(entry.x*2)-4);x<=Math.min(N-5,Math.ceil(entry.x*2)+4);x++)if(!mask[y*N+x])seeds.push({i:y*N+x,d:Math.hypot(x/2-entry.x,y/2-entry.y)});seeds.sort((a,b)=>a.d-b.d);const seed=seeds[0]?.i;if(seed==null){failed.push(s.id??s.label);continue;}seen.fill(-2);let head=0,tail=0,end=-1;for(const p of seeds){if(p.d>1.6)continue;seen[p.i]=-1;queue[tail++]=p.i;}if(!tail){seen[seed]=-1;queue[tail++]=seed;}
  while(head<tail){const a=queue[head++],x=a%N,y=Math.floor(a/N);if(road[a]){end=a;break;}for(const [dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,b=ny*N+nx;if(nx<3||nx>N-4||ny<9||ny>N-5||seen[b]!==-2||mask[b])continue;seen[b]=a;queue[tail++]=b;}}
  if(end<0){failed.push(s.id??s.label);continue;}const path=[];for(let a=end;a!==-1;a=seen[a])path.push({x:(a%N)/2,y:Math.floor(a/N)/2});const simple=path.filter((p,i)=>!i||i===path.length-1||(path[i-1].x-p.x)*(p.y-path[i+1].y)!==(path[i-1].y-p.y)*(p.x-path[i+1].x));s.path=simple;s.door={...simple.at(-1)};updated.push(s.id??s.label);
 }
 return{updated,failed};
}
export function rigidTownGround(world){const slabs=[];for(const s of world.structures){if(!s.collisionPolygon)continue;const poly=s.collisionPolygon.map(p=>({x:s.x+p.x,y:s.y+p.y})),b=polygonBounds(poly);slabs.push({x0:b.minX-.1,y0:b.minY-.1,x1:b.maxX+.1,y1:b.maxY+.1,material:'service_brick',fill:'#55564b'});if(s.artShift&&Math.hypot(s.artShift.x,s.artShift.y)>=.5)for(let i=1;i<(s.path?.length??0);i++){const a=s.path[i-1],b=s.path[i];slabs.push({x0:Math.min(a.x,b.x)-.24,y0:Math.min(a.y,b.y)-.24,x1:Math.max(a.x,b.x)+.24,y1:Math.max(a.y,b.y)+.24,material:'concrete',fill:'#77796c'});}}return[{stage:2,slabs,altered:{restraint:slabs,compulsion:slabs}}];}
