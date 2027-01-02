import {INTACT_BUILDINGS} from './intact-building-profiles.mjs?v=20270102-institution-bosses-1';
// Art is a complete cutout, never a source of independently stretched walls.
// One scale applies to both axes, even on the shallowest admitted parcel.
export const BUILDING_HEIGHTS={townHouseBrick:270,townHousePlaster:270,townCornerShop:310,townPharmacy:250,townHardware:250,townLaundrette:250,townChapel:350,townClinic:360,townSchool:360,townPolice:360,townFirehouse:350,townTowerOffice:650,townTowerApartments:620};
const geometries=new WeakMap();
export function intactBuildingGeometry(s){
 const old=geometries.get(s),dx=s.door?.x,dy=s.door?.y;
 if(old&&old.asset===s.asset&&old.x===s.x&&old.y===s.y&&old.w===s.w&&old.d===s.d&&old.dx===dx&&old.dy===dy)return old.geometry;
 const p=INTACT_BUILDINGS[s.asset];if(!p)throw Error('Missing intact building profile: '+s.asset);
 // Three modest frontage bands; parcel depth never compresses a storey.
 const band=s.w<3.1?.96:s.w>6?1.04:1,scale=(BUILDING_HEIGHTS[s.asset]??p.maxHeight)*band/p.h;
 let left=(p.pinX-p.x)*scale+2,top=(p.pinY-p.y)*scale+2;
 if(p.door&&s.door){const dx=s.door.x-s.x,dy=s.door.y-s.y;left=(p.door[0]-p.x)*scale-(dx-dy)*32+2;top=(p.door[1]-p.y)*scale-(dx+dy)*16+2;}
 const geometry={profile:p,scale,cacheKey:s.asset+':'+band,left,top,right:p.w*scale-left+4,bottom:p.h*scale-top+4,width:p.w*scale,height:p.h*scale};
 geometries.set(s,{asset:s.asset,x:s.x,y:s.y,w:s.w,d:s.d,dx,dy,geometry});return geometry;
}
export const intactBuildingStats={bakes:0,bytes:0,entries:0};
const cache=new Map(),imageIds=new WeakMap();let nextImage=0;
const MAX_BYTES=80*1024*1024,MAX_ENTRIES=80;
export function drawIntactBuilding(g,x,y,s,image,event={}){
 if(!image)return;
 const q=intactBuildingGeometry(s),p=q.profile;
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(event.intensity>.001&&event.polarity==='restraint')g.filter=`saturate(${1-event.intensity*.65})`;
 if(event.intensity>.001&&event.polarity==='compulsion')g.filter=`sepia(${event.intensity*.45})`;
 if(typeof document==='undefined'){g.drawImage(image,p.x,p.y,p.w,p.h,x-q.left+2,y-q.top+2,q.width,q.height);g.restore();return;}
 if(!imageIds.has(image))imageIds.set(image,++nextImage);
 const key=`${imageIds.get(image)}:${q.cacheKey}`;let entry=cache.get(key);
 if(!entry){const c=document.createElement('canvas');c.width=Math.ceil((q.left+q.right)*2);c.height=Math.ceil((q.top+q.bottom)*2);const a=c.getContext('2d');a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';a.drawImage(image,p.x,p.y,p.w,p.h,4,4,q.width*2,q.height*2);entry={canvas:c,bytes:c.width*c.height*4};cache.set(key,entry);intactBuildingStats.bakes++;intactBuildingStats.bytes+=entry.bytes;
  while(cache.size>MAX_ENTRIES||intactBuildingStats.bytes>MAX_BYTES){const first=cache.keys().next().value;if(first===key&&cache.size===1)break;intactBuildingStats.bytes-=cache.get(first).bytes;cache.delete(first);}
 }else{cache.delete(key);cache.set(key,entry);}
 intactBuildingStats.entries=cache.size;
 g.drawImage(entry.canvas,x-q.left,y-q.top,entry.canvas.width/2,entry.canvas.height/2);g.restore();
}
