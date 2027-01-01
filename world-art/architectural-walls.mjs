// Continuous boundary runs, rather than a separate outlined panel per floor tile.
export function interiorWallRuns(floor){
 const groups=new Map(),open=(x,y)=>x>=0&&x<32&&y>=0&&y<25&&floor.cells[y*32+x]===1;
 const add=(axis,fixed,start,side,x,y)=>{const key=axis+':'+fixed+':'+side;if(!groups.has(key))groups.set(key,[]);const owner=floor.rooms.findIndex(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);groups.get(key).push({start,owner});};
 for(let y=0;y<25;y++)for(let x=0;x<32;x++)if(open(x,y)){
  if(!open(x,y-1))add('x',y,x,'north',x,y);
  if(!open(x,y+1))add('x',y+1,x,'south',x,y);
  if(!open(x-1,y))add('y',x,y,'west',x,y);
  if(!open(x+1,y))add('y',x+1,y,'east',x,y);
 }
 const runs=[];for(const [key,edges]of groups){const [axis,fixedText,side]=key.split(':'),fixed=Number(fixedText);edges.sort((a,b)=>a.start-b.start);let run=null;
  for(const e of edges){if(!run||e.start!==run.to){run={axis,fixed,side,from:e.start,to:e.start+1,owners:[e.owner]};runs.push(run);}else{run.to++;if(!run.owners.includes(e.owner))run.owners.push(e.owner);}}
 }
 return runs.map((r,id)=>({...r,id,a:r.axis==='x'?{x:r.from,y:r.fixed}:{x:r.fixed,y:r.from},b:r.axis==='x'?{x:r.to,y:r.fixed}:{x:r.fixed,y:r.to}}));
}
export function wallOccludes(run,player,height=140){
 const ax=(run.a.x-run.a.y)*32,bx=(run.b.x-run.b.y)*32,px=(player.x-player.y)*32;
 if(px<Math.min(ax,bx)-12||px>Math.max(ax,bx)+12||Math.abs(bx-ax)<.001)return false;
 const t=Math.max(0,Math.min(1,(px-ax)/(bx-ax))),depth=(run.a.x+run.a.y+(run.b.x+run.b.y-run.a.x-run.a.y)*t-player.x-player.y)*16;
 return depth>=0&&depth<height+3;
}
export function wallCutaway(run,player,rooms){
 if(wallOccludes(run,player))return true;
 if(!['south','east'].includes(run.side))return false;
 const owner=rooms.findIndex(r=>player.x>=r.x&&player.x<r.x+r.w&&player.y>=r.y&&player.y<r.y+r.h);
 if(owner>=0&&run.owners.includes(owner))return true;
 const dx=run.b.x-run.a.x,dy=run.b.y-run.a.y,l=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((player.x-run.a.x)*dx+(player.y-run.a.y)*dy)/l));
 return Math.hypot(player.x-run.a.x-t*dx,player.y-run.a.y-t*dy)<2.7;
}
const tileCache=new WeakMap();
function tile(image,columns,rows,index){
 if(!image)return null;let cache=tileCache.get(image);if(!cache){cache=new Map();tileCache.set(image,cache);}const key=columns+':'+rows+':'+index;
 if(!cache.has(key)){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.drawImage(image,index%columns*image.width/columns,Math.floor(index/columns)*image.height/rows,image.width/columns,image.height/rows,0,0,128,128);cache.set(key,c);}return cache.get(key);
}
function polygon(g,points){g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();}
export function texturedWallFace(g,a,b,ha,hb,image,{index=0,columns=2,rows=2,u=0,length=null,shade=0,clinical=false}={}){
 const width=length??Math.max(1,Math.hypot(b.x-a.x,b.y-a.y));
 g.save();polygon(g,[a,b,{x:b.x,y:b.y-hb},{x:a.x,y:a.y-ha}]);g.clip();g.transform((b.x-a.x)/width,(b.y-a.y)/width,0,1,a.x,a.y);
 const surface=tile(image,columns,rows,index),pattern=surface&&g.createPattern(surface,'repeat');g.translate(-u,0);g.fillStyle=pattern??'#68716a';g.fillRect(u-1,-Math.max(ha,hb)-1,width+2,Math.max(ha,hb)+3);
 if(shade){g.fillStyle=`rgba(6,14,15,${shade})`;g.fillRect(u-1,-Math.max(ha,hb)-1,width+2,Math.max(ha,hb)+3);}
 const damp=g.createLinearGradient(0,-64,0,0);damp.addColorStop(0,'#11221d00');damp.addColorStop(1,'#172a2280');g.fillStyle=damp;g.fillRect(u,-Math.max(ha,hb),width,Math.max(ha,hb));
 if(clinical){g.fillStyle='#4c675b88';g.fillRect(u,-26,width,7);g.fillStyle='#263832';g.fillRect(u,-4,width,4);}g.restore();
}
function coping(g,a,b,offset,image,u,length){
 const width=length??Math.hypot(b.x-a.x,b.y-a.y),depth=Math.max(1,Math.hypot(offset.x,offset.y));g.save();polygon(g,[a,b,{x:b.x+offset.x,y:b.y+offset.y},{x:a.x+offset.x,y:a.y+offset.y}]);g.clip();g.transform((b.x-a.x)/width,(b.y-a.y)/width,offset.x/depth,offset.y/depth,a.x,a.y);g.translate(-u,0);const surface=tile(image,2,2,3);g.fillStyle=surface?g.createPattern(surface,'repeat'):'#a0a294';g.fillRect(u-1,-1,width+2,depth+2);g.restore();
}
export function paintInteriorWall(g,run,project,height,image,kind){
 const a=project(run.a.x,run.a.y),b=project(run.b.x,run.b.y),front=['south','east'].includes(run.side),index=kind==='clinic'?5:kind==='firehouse'?7:6;
 texturedWallFace(g,a,b,height,height,image,{index,columns:4,rows:2,u:run.from*32,length:(run.to-run.from)*32,shade:front?.30:.12,clinical:kind==='clinic'});
 const inset=run.axis==='x'?{x:-4,y:2}:{x:4,y:2};polygon(g,[{x:a.x,y:a.y-height},{x:b.x,y:b.y-height},{x:b.x+inset.x,y:b.y-height+inset.y},{x:a.x+inset.x,y:a.y-height+inset.y}]);g.fillStyle=front?'#849087':'#a0a69a';g.fill();
 g.strokeStyle='#26332b88';g.lineWidth=1;g.beginPath();g.moveTo(a.x,a.y-height);g.lineTo(b.x,b.y-height);g.stroke();
}
export function paintDoorFrame(g,door,project,cut=false){
 const y=door.y+.5,a=project(door.x,y),b=project(door.x+2,y),h=cut?62:132,open=door.state===undefined||door.state==='open';
 g.save();g.lineCap='butt';g.strokeStyle='#26342f';g.lineWidth=8;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x,a.y-h);g.lineTo(b.x,b.y-h);g.lineTo(b.x,b.y);g.stroke();g.strokeStyle='#8c9b8a';g.lineWidth=2;g.stroke();
 const topA={x:a.x,y:a.y-h+5},topB={x:b.x,y:b.y-h+5};
 if(!open){polygon(g,[a,b,topB,topA]);g.fillStyle=door.jammed?'#343e39':'#53665d';g.fill();g.strokeStyle='#1a3027';g.lineWidth=1;g.stroke();
  const glassA={x:a.x+9,y:a.y-h+25},glassB={x:b.x-9,y:b.y-h+25};polygon(g,[glassA,glassB,{x:glassB.x,y:glassB.y+34},{x:glassA.x,y:glassA.y+34}]);g.fillStyle='#172929';g.fill();g.strokeStyle='#8a9b8d';g.stroke();g.fillStyle='#c2b88c';g.fillRect(b.x-12,b.y-40,3,8);
  if(door.jammed){g.strokeStyle='#9b9572';g.lineWidth=5;g.beginPath();g.moveTo(a.x+8,a.y-25);g.lineTo(b.x-8,b.y-h+20);g.moveTo(a.x+8,a.y-h+20);g.lineTo(b.x-8,b.y-25);g.stroke();}
 }else{const leaf={x:a.x+13,y:a.y-11};polygon(g,[a,leaf,{x:leaf.x,y:leaf.y-h+6},{x:a.x,y:a.y-h+6}]);g.fillStyle='#657568';g.fill();g.strokeStyle='#293b30';g.stroke();}
 g.fillStyle='#c5c9b1';g.font='9px monospace';g.fillText(String(door.number??''),a.x+16,a.y-h+17);g.restore();
}

const perimeterCache=new WeakMap();
export function drawPerimeterMasonry(g,sx,sy,w,project,image){
 if(!image)return false;let entry=perimeterCache.get(w);if(!entry){
  const origin=project(w.x,w.y),end=w.end??{x:w.x-Math.sin(w.angle)*.5,y:w.y+Math.cos(w.angle)*.5,height:w.height},target=project(end.x,end.y),a={x:0,y:0},b={x:target.x-origin.x,y:target.y-origin.y};
  const normal=project(Math.cos(w.angle)*.3,Math.sin(w.angle)*.3),ha=w.height*28,hb=end.height*28,length=Math.hypot(end.x-w.x,end.y-w.y)*32;
  const points=[a,b,{x:normal.x,y:normal.y},{x:b.x+normal.x,y:b.y+normal.y}],left=Math.floor(Math.min(...points.map(p=>p.x)))-3,right=Math.ceil(Math.max(...points.map(p=>p.x)))+3,top=Math.floor(Math.min(...points.map(p=>p.y))-Math.max(ha,hb))-4,bottom=Math.ceil(Math.max(...points.map(p=>p.y)))+4;
  const c=document.createElement('canvas');c.width=right-left;c.height=bottom-top;const p=c.getContext('2d');p.translate(-left,-top);
  const inner={a,b},outer={a:{x:normal.x,y:normal.y},b:{x:b.x+normal.x,y:b.y+normal.y}};const faces=normal.y>0?[inner,outer]:[outer,inner];
  for(const face of faces)texturedWallFace(p,face.a,face.b,ha,hb,image,{u:w.angle*15.5*32,length,shade:face===outer?.22:.10});
  coping(p,{x:0,y:-ha},{x:b.x,y:b.y-hb},normal,image,w.angle*15.5*32,length);p.strokeStyle='#626f60';p.lineWidth=.7;p.beginPath();p.moveTo(0,-ha);p.lineTo(b.x,b.y-hb);p.stroke();
  entry={canvas:c,left,top};perimeterCache.set(w,entry);
 }g.drawImage(entry.canvas,sx+entry.left,sy+entry.top);return true;
}
export function drawMasonryPier(g,x,y,h,image){
 texturedWallFace(g,{x:x-10,y:y-5},{x,y},h,h,image,{length:20,u:0,shade:.1});texturedWallFace(g,{x,y},{x:x+10,y:y-5},h,h,image,{length:20,u:20,shade:.32});coping(g,{x:x-12,y:y-h-5},{x,y:y-h-11},{x:12,y:6},image,0,16);
}
