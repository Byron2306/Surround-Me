const overlaps=(a,b,p=.24)=>a.minX<b.maxX+p&&a.maxX>b.minX-p&&a.minY<b.maxY+p&&a.maxY>b.minY-p;
const hit=(a,b,r,p=.35)=>{const count=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*6));for(let i=0;i<=count;i++){const t=i/count,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;if(x>r.minX-p&&x<r.maxX+p&&y>r.minY-p&&y<r.maxY+p)return true;}return false;};
export function broadenTownFrontages(world,bounds,roads=[],reserved=[]){const changes=[];
 for(const s of world.structures){if(s.type!=='townBuilding'||s.asset?.startsWith('townTower')||!s.id||!s.district||s.w>=3.6)continue;let choice=null;
  for(const w of [3.6,3.4,3.2]){if(w<=s.w+.1)continue;for(const shift of [.5,0,1]){const x=s.x+(w-s.w)*shift,r={minX:x-w,maxX:x,minY:s.y-s.d,maxY:s.y};
   if(r.minX<3||r.maxX>97||world.structures.some(other=>other!==s&&overlaps(r,bounds(other)))||roads.some(road=>hit(road.from,road.to,r,(road.halfWidth??0)+.65))||reserved.some(p=>p.x>r.minX-.3&&p.x<r.maxX+.3&&p.y>r.minY-.3&&p.y<r.maxY+.3)||world.structures.some(other=>other!==s&&(other.path??[]).slice(1).some((p,i)=>hit(other.path[i],p,r,.3))))continue;
   choice={x,w,r};break;}if(choice)break;}
  if(!choice)continue;changes.push({id:s.id,before:s.w,after:choice.w});s.x=choice.x;s.w=choice.w;s.collisionBounds={minX:-s.w,maxX:0,minY:-s.d,maxY:0};
  // Existing door/path sockets remain valid within the broader frontage.
 }
 for(const field of ['props','trees','fencePosts'])if(world[field])world[field]=world[field].filter(p=>!changes.some(c=>{const s=world.structures.find(s=>s.id===c.id),r=bounds(s);return p.x>r.minX-.35&&p.x<r.maxX+.35&&p.y>r.minY-.35&&p.y<r.maxY+.35;}));
 return changes;
}
// Service courts and verges finish the west without new movement blockers.
export function westernCourtSlabs(structures,bounds,roads=[]){const slabs=[];
 const roadAt=(x,y)=>roads.some(r=>{const dx=r.to.x-r.from.x,dy=r.to.y-r.from.y,t=Math.max(0,Math.min(1,((x-r.from.x)*dx+(y-r.from.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-r.from.x-t*dx,y-r.from.y-t*dy)<(r.halfWidth??0)+1.5;});
 for(const s of structures.filter(s=>s.id&&s.x<18)){const b=bounds(s),front=Math.min(b.maxY+4,Math.max(b.maxY+.9,...(s.path??[]).map(p=>p.y))-.6);for(let x=Math.floor(b.minX-.75);x<b.maxX+.5;x++)for(let y=Math.floor(b.minY-.75);y<Math.max(b.maxY+.9,front);y++){if(x<2.8||y<5||roadAt(x+.5,y+.5))continue;slabs.push({x0:x,y0:y,x1:x+1,y1:y+1,material:'service_brick',fill:'#565950'});}}
 // The quarry verge has a deliberate maintained lip before the fractured boundary.
 for(let y=6;y<97;y++){if(roadAt(3,y+.5))continue;slabs.push({x0:2.8,y0:y,x1:3.6,y1:y+1,material:'service_brick',fill:'#53594d'});}
 return slabs;
}
