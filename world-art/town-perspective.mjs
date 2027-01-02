// Ground-edge calibration in original source pixels. Only vertical column
// offsets change: widths and the height of every vertical wall stay untouched.
export const TOWN_PERSPECTIVE={
 townHouseBrick:{corner:310,left:.198,right:-.455},
 townHousePlaster:{corner:254,left:.241,right:-.270},
 townCornerShop:{corner:302,left:.22182,right:-.50966},
 townPharmacy:{corner:394,left:.13103,right:-.82980},
 townHardware:{corner:388,left:.11226,right:-.83551},
 townLaundrette:{corner:383,left:.12816,right:-.80938},
 townChapel:{corner:529,left:.08317,right:-.26906},
 townClinic:{corner:454,left:.084,right:-.778},
 townSchool:{corner:442,left:.104,right:-.955},
 townPolice:{corner:442,left:.049,right:-.771},
 townFirehouse:{corner:438,left:.056,right:-1.04},
 townTowerOffice:{corner:476,left:.04416,right:-.35238},
 townTowerApartments:{corner:413,left:.04323,right:-.25217}
};
export function groundOffset(cal,x){if(!cal)return 0;return(x-cal.corner)*(x<cal.corner?.5-cal.left:-.5-cal.right);}
export function projectedGeometry(p,cal,scale,anchorX=p.pinX,anchorY=p.pinY,targetX=0,targetY=0){
 const offset=groundOffset(cal,anchorX),project=(x,y)=>({x:(x-anchorX)*scale+targetX,y:(y+groundOffset(cal,x)-anchorY-offset)*scale+targetY});
 const xs=[p.x,p.x+p.w,...(cal&&cal.corner>p.x&&cal.corner<p.x+p.w?[cal.corner]:[])],vertices=xs.flatMap(x=>[project(x,p.y),project(x,p.y+p.h)]),minX=Math.min(...vertices.map(p=>p.x)),maxX=Math.max(...vertices.map(p=>p.x)),minY=Math.min(...vertices.map(p=>p.y)),maxY=Math.max(...vertices.map(p=>p.y));
 return{profile:p,cal,scale,anchorX,anchorY,targetX,targetY,offset,project,left:2-minX,right:2+maxX,top:2-minY,bottom:2+maxY,width:p.w*scale,height:p.h*scale};
}
export const projectionCacheStats={bakes:0,bytes:0,entries:0};
const frames=new Map(),ids=new WeakMap();let nextId=0;
function paint(g,image,q,ox,oy,resolution=1){const p=q.profile,cal=q.cal,k=q.scale*resolution;
 for(const side of cal?['left','right']:['whole']){const shear=side==='left'?.5-cal.left:side==='right'?-.5-cal.right:0,start=side==='right'?Math.max(p.x,cal.corner):p.x,end=side==='left'?Math.min(p.x+p.w,cal.corner):p.x+p.w;if(end<=start)continue;
  g.save();g.transform(k,shear*k,0,k,(ox+q.targetX)*resolution-q.anchorX*k,(oy+q.targetY)*resolution-(q.anchorY+q.offset+shear*(cal?.corner??0))*k);
  // One continuous projection, with a shared vertical seam. The complete roof
  // and facade pixels use the same map; no facade reconstruction or roof parts.
  g.beginPath();g.rect(start-.15,p.y-.15,end-start+.3,p.h+.3);g.clip();g.drawImage(image,p.x,p.y,p.w,p.h,p.x,p.y,p.w,p.h);g.restore();
 }
}
export function drawProjectedCutout(g,x,y,image,q,key){
 if(typeof document==='undefined'){paint(g,image,q,x,y);return;}
 if(!ids.has(image))ids.set(image,++nextId);key=ids.get(image)+':'+key;let entry=frames.get(key);
 if(!entry){const c=document.createElement('canvas');c.width=Math.ceil((q.left+q.right)*2);c.height=Math.ceil((q.top+q.bottom)*2);const a=c.getContext('2d');a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';paint(a,image,q,q.left,q.top,2);entry={canvas:c,bytes:c.width*c.height*4};frames.set(key,entry);projectionCacheStats.bakes++;projectionCacheStats.bytes+=entry.bytes;
  while(frames.size>80||projectionCacheStats.bytes>80*1024*1024){const first=frames.keys().next().value;if(first===key&&frames.size===1)break;projectionCacheStats.bytes-=frames.get(first).bytes;frames.delete(first);}
 }else{frames.delete(key);frames.set(key,entry);}projectionCacheStats.entries=frames.size;g.drawImage(entry.canvas,x-q.left,y-q.top,entry.canvas.width/2,entry.canvas.height/2);
}

export const CIVIC_PERSPECTIVE={roxy:{corner:233,left:.38905,right:-.08773},hall:{corner:122,left:.57,right:-.08},pump:{corner:390,left:.15489,right:-.31636},rail:{corner:0,left:0,right:-.1}};
export const CITY_PERSPECTIVE=[{corner:238,left:.40239,right:-.29658},{corner:263,left:.32750,right:-.35344},{corner:176,left:.44161,right:-.26057},{corner:155,left:.47163,right:-.30023},{corner:179,left:.38512,right:-.21539},{corner:143,left:.57175,right:-.26168}];
