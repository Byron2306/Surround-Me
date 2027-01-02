// Whole cutouts only. Camera perspective belongs to source artwork; runtime
// rendering may translate and uniformly scale, never bend roofs or facades.
export const TOWN_PERSPECTIVE={};
export const groundOffset=()=>0;
export function projectedGeometry(p,cal,scale,anchorX=p.pinX,anchorY=p.pinY,targetX=0,targetY=0){
 const project=(x,y)=>({x:(x-anchorX)*scale+targetX,y:(y-anchorY)*scale+targetY}),a=project(p.x,p.y),b=project(p.x+p.w,p.y+p.h);
 return{profile:p,cal:null,scale,anchorX,anchorY,targetX,targetY,offset:0,project,left:2-a.x,right:2+b.x,top:2-a.y,bottom:2+b.y,width:p.w*scale,height:p.h*scale};
}
export const projectionCacheStats={bakes:0,bytes:0,entries:0};
const frames=new Map(),ids=new WeakMap();let nextId=0;
function paint(g,image,q,ox,oy,resolution=1){const p=q.profile,a=q.project(p.x,p.y);g.drawImage(image,p.x,p.y,p.w,p.h,(a.x+ox)*resolution,(a.y+oy)*resolution,q.width*resolution,q.height*resolution);}
export function drawProjectedCutout(g,x,y,image,q,key){
 if(typeof document==='undefined'){paint(g,image,q,x,y);return;}
 if(!ids.has(image))ids.set(image,++nextId);key=ids.get(image)+':'+key;let entry=frames.get(key);
 if(!entry){const c=document.createElement('canvas');c.width=Math.ceil((q.left+q.right)*2);c.height=Math.ceil((q.top+q.bottom)*2);const a=c.getContext('2d');a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';paint(a,image,q,q.left,q.top,2);entry={canvas:c,bytes:c.width*c.height*4};frames.set(key,entry);projectionCacheStats.bakes++;projectionCacheStats.bytes+=entry.bytes;
  while(frames.size>80||projectionCacheStats.bytes>80*1024*1024){const first=frames.keys().next().value;if(first===key&&frames.size===1)break;projectionCacheStats.bytes-=frames.get(first).bytes;frames.delete(first);}
 }else{frames.delete(key);frames.set(key,entry);}projectionCacheStats.entries=frames.size;g.drawImage(entry.canvas,x-q.left,y-q.top,entry.canvas.width/2,entry.canvas.height/2);
}

export const CIVIC_PERSPECTIVE={};
export const CITY_PERSPECTIVE=[];
