// Floor topology stays authoritative. Rendering panels and object footprints share it.
import {interiorWallRuns,wallCutaway,wallOccludes} from './architectural-walls.mjs?v=20270102-street-perspective-1';
export const iso=(x,y)=>({x:(x-y)*32,y:(x+y)*16});
export function wallPanels(floor,maxLength=2){return interiorWallRuns(floor).flatMap(run=>{const panels=[];for(let from=run.from;from<run.to;from+=maxLength){const to=Math.min(run.to,from+maxLength);panels.push({...run,parent:run,id:run.id+':'+from,from,to,a:run.axis==='x'?{x:from,y:run.fixed}:{x:run.fixed,y:from},b:run.axis==='x'?{x:to,y:run.fixed}:{x:run.fixed,y:to}});}return panels;});}
const baseFootprints=[[1.15,.72],[1.15,.85],[.7,.65],[.72,.55],[.7,.72],[1.05,.4],[.85,.55],[1.05,.7],[1.1,.36],[.6,.45],[.7,.5],[1.1,.9]];
const clinicFootprints=[[.65,.45],[.62,.75],[.4,.4],[.65,.55],[1.1,.7],[.7,.6]];
export function propFootprint(p){const pair=Number.isInteger(p.civicProp)?baseFootprints[p.civicProp]:Number.isInteger(p.clinicProp)?clinicFootprints[p.clinicProp]:Number.isInteger(p.parkProp)?[[.85,.65],[.7,.6],[.85,.55],[.6,.4],[.85,.65],[.9,.65]][p.parkProp]:baseFootprints[p.prop??p.schoolProp??1];return pair??[.65,.65];}
export function propBlocks(p,x,y,pad=.14){const [w,d]=p.footprint??propFootprint(p);return Math.abs(x-p.x)<w+pad&&Math.abs(y-p.y)<d+pad;}
const inRoom=(r,p)=>p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h;
export function prepareFurniture(f){if(f.furniturePrepared)return f;f.furniturePrepared=true;const important=[...f.clues,f.station,f.secret,f.cabinet,...(f.looseKeys??[])].filter(Boolean),placed=[];
 for(const original of f.furniture){const room=f.rooms.find(r=>inRoom(r,original));if(!room)continue;const p={...original},[w,d]=propFootprint(p);p.footprint=[w,d];
  const clear=(x,y)=>x-w>room.x+.2&&x+w<room.x+room.w-.2&&y-d>room.y+.2&&y+d<room.y+room.h-.2&&important.every(q=>Math.hypot(q.x-x,q.y-y)>1.55+Math.max(w,d)*.35)&&placed.every(q=>{const [a,b]=q.footprint;return Math.abs(q.x-x)>w+a+.25||Math.abs(q.y-y)>d+b+.25;});
  let target=clear(p.x,p.y)?{x:p.x,y:p.y}:null;
  // Deterministic local placement, rather than moving furniture during gameplay.
  if(!target){const candidates=[];for(let y=room.y+1.5;y<room.y+room.h-1;y+=1)for(let x=room.x+1.5;x<room.x+room.w-1;x+=1)if(clear(x,y))candidates.push({x,y});candidates.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));target=candidates[0];}
  if(target){Object.assign(p,target);placed.push(p);}
 }f.furniture=placed;
 const free=(x,y)=>[[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]].every(([dx,dy])=>{const a=Math.floor(x+dx),b=Math.floor(y+dy);return a>=0&&a<32&&b>=0&&b<25&&(f.lightCells??f.cells)[b*32+a]===1&&!placed.some(p=>propBlocks(p,x+dx,y+dy));});
 for(const enemy of f.enemies??[]){if(free(enemy.x,enemy.y))continue;let found=null;for(let radius=.5;radius<=4&&!found;radius+=.5)for(let i=0;i<16;i++){const x=enemy.x+Math.cos(i*Math.PI/8)*radius,y=enemy.y+Math.sin(i*Math.PI/8)*radius;if(free(x,y)){found={x,y};break;}}if(found){Object.assign(enemy,found);enemy.home=found.x;enemy.homeY=found.y;}}
 return f;
}
export function sightClear(f,a,b){const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*8)),cells=f.lightCells??f.cells;for(let i=1;i<n;i++){const x=Math.floor(a.x+(b.x-a.x)*i/n),y=Math.floor(a.y+(b.y-a.y)*i/n);if(x<0||y<0||x>=32||y>=25||!cells[y*32+x])return false;}return true;}
// The visible side of a wall is sampled on the source side, never in the wall cell.
export function faceVisible(f,p,wall){const q={x:(wall.a.x+wall.b.x)/2,y:(wall.a.y+wall.b.y)/2};if(wall.axis==='x')q.y+=Math.sign(p.y-wall.fixed)*.55;else q.x+=Math.sign(p.x-wall.fixed)*.55;return sightClear(f,p,q);}
export function preparePropSprite(document,image,index,columns,rows){const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d'),sw=image.width/columns,sh=image.height/rows;g.drawImage(image,index%columns*sw,Math.floor(index/columns)*sh,sw,sh,0,0,192,192);
 const pixels=g.getImageData(0,0,192,192),a=pixels.data,queue=[],visited=new Uint8Array(192*192),matte=i=>a[i*4]>232&&a[i*4+1]>232&&a[i*4+2]>232;
 const add=i=>{if(i<0||i>=visited.length||visited[i]||!matte(i))return;visited[i]=1;queue.push(i);};for(let i=0;i<192;i++){add(i);add(191*192+i);add(i*192);add(i*192+191);}for(let i=0;i<queue.length;i++){const n=queue[i],x=n%192;add(n-192);add(n+192);if(x)add(n-1);if(x<191)add(n+1);}
 let x0=192,y0=192,x1=0,y1=0;for(let i=0;i<visited.length;i++){const k=i*4;if(visited[i]||a[k+3]<180)a[k+3]=0;else{a[k+3]=Math.min(255,(a[k+3]-180)*8);if(a[k+3]>40){const x=i%192,y=Math.floor(i/192);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}}g.putImageData(pixels,0,0);
 return{canvas:c,rect:{x:x0,y:y0,w:Math.max(1,x1-x0+1),h:Math.max(1,y1-y0+1)}};
}
export function propDrawRect(sprite,x,y){const r=sprite.rect,scale=112/192;return{x:x-r.w*scale/2,y:y-r.h*scale,w:r.w*scale,h:r.h*scale};}
export function wallLightFaces(f,p,walls){const doors=(f.doors??[]).filter(d=>d.state!=='open').map(d=>({door:true,axis:'x',fixed:d.y+.5,a:{x:d.x,y:d.y+.5},b:{x:d.x+2,y:d.y+.5}}));return [...walls,...doors].filter(w=>Math.hypot((w.a.x+w.b.x)/2-p.x,(w.a.y+w.b.y)/2-p.y)<9&&faceVisible(f,p,w)).sort((a,b)=>Math.hypot((a.a.x+a.b.x)/2-p.x,(a.a.y+a.b.y)/2-p.y)-Math.hypot((b.a.x+b.b.x)/2-p.x,(b.a.y+b.b.y)/2-p.y)).slice(0,32).map(w=>({...w,height:w.door?(wallOccludes(w,p,132)?62:132):wallCutaway(w.parent??w,p,f.rooms)?62:140}));}
// Only nearby foreground furniture fades; collision and light obstruction remain authoritative.
export function propOccludesPlayer(q,rect,player,screen){return q.x+q.y>player.x+player.y&&Math.hypot(q.x-player.x,q.y-player.y)<3.5&&screen.x>rect.x&&screen.x<rect.x+rect.w&&screen.y-30>rect.y&&screen.y-30<rect.y+rect.h;}
