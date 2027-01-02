// Detailed alpha cutouts replace every town-dressing box fallback.
export const STREET_PROPS={bin:[0,38],planter:[1,43],chair:[2,37],barrier:[3,54],desk:[4,55],workbench:[5,62],case:[6,30],letters:[7,26],tickets:[8,29],boots:[9,26],mailbox:[10,46],table:[11,66],bench:[12,59],crates:[13,36],washing:[14,74],pram:[15,48]};
const frames=new WeakMap();
export const streetPropStats={bakes:0,bytes:0};
function frame(image,index,columns,rows){let data=frames.get(image);if(!data){data=new Map();frames.set(image,data);}const k=`${columns}:${rows}:${index}`;if(data.has(k))return data.get(k);
 const sw=image.width/columns,sh=image.height/rows,c=document.createElement('canvas');c.width=Math.ceil(sw);c.height=Math.ceil(sh);const a=c.getContext('2d');a.drawImage(image,index%columns*sw,Math.floor(index/columns)*sh,sw,sh,0,0,c.width,c.height);
 const pixels=a.getImageData(0,0,c.width,c.height),d=pixels.data;let x0=c.width,y0=c.height,x1=0,y1=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const n=(y*c.width+x)*4;if(d[n+3]<120){d[n+3]=0;continue;}x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 a.putImageData(pixels,0,0);const result={canvas:c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};data.set(k,result);streetPropStats.bakes++;streetPropStats.bytes+=c.width*c.height*4;return result;
}
export function drawStreetProp(g,x,y,kind,image,storyImage=null,vehicles=null,variant=0){
 let selected=image,index=STREET_PROPS[kind]?.[0],size=STREET_PROPS[kind]?.[1],columns=4,rows=4;
 if(kind==='board'||kind==='busstop'){selected=storyImage;index=kind==='board'?2:1;size=kind==='board'?56:80;columns=3;rows=2;}
 if(kind.startsWith('vehicle-')){selected=vehicles;index=(kind==='vehicle-ns'?3:0)+variant;size=76;columns=3;rows=2;}
 if(index===undefined)throw Error('Unrendered town prop: '+kind);
 if(!selected)return false;
 const p=frame(selected,index,columns,rows),scale=size/Math.max(p.w,p.h);
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(p.canvas,p.x,p.y,p.w,p.h,x-p.w*scale/2,y-p.h*scale,p.w*scale,p.h*scale);g.restore();return true;
}
export function warmStreetProps(images){const c=document.createElement('canvas');c.width=1;c.height=1;const g=c.getContext('2d');drawGatePier(g,0,0,45,images.gatePier);for(const kind of [...Object.keys(STREET_PROPS),'board','busstop'])drawStreetProp(g,0,0,kind,images.streetProps,images.townStoryProps,images.townVehicles);for(const kind of ['vehicle-ew','vehicle-ns'])for(let i=0;i<3;i++)drawStreetProp(g,0,0,kind,images.streetProps,images.townStoryProps,images.townVehicles,i);}

export function drawGatePier(g,x,y,height,image){if(!image)return false;const p=frame(image,0,1,1),scale=height/p.h;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(p.canvas,p.x,p.y,p.w,p.h,x-p.w*scale/2,y-height,p.w*scale,height);g.restore();return true;}

export const TOWN_WEAR={barrel:[0,34],brokenAsphalt:[1,100],markedAsphalt:[2,110],guardrail:[3,85],rubble:[4,66],brokenWall:[5,90]};
export function drawTownWear(g,x,y,kind,image,mirror=false){if(!image)return false;const [i,size]=TOWN_WEAR[kind],p=frame(image,i,3,2),scale=size/Math.max(p.w,p.h);g.save();g.translate(x,y);if(mirror)g.scale(-1,1);g.drawImage(p.canvas,p.x,p.y,p.w,p.h,-p.w*scale/2,-p.h*scale,p.w*scale,p.h*scale);g.restore();return true;}
export function warmTownWear(image){if(!image)return;const c=document.createElement('canvas');c.width=c.height=1;for(const k of Object.keys(TOWN_WEAR))drawTownWear(c.getContext('2d'),0,0,k,image);c.getContext('2d').getImageData(0,0,1,1);c.width=c.height=1;}
