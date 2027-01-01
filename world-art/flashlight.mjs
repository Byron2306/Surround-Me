// Light is cast on the floor topology; a solid cell stops each ray.
export function beamPolygon(floor,pos,angle,{range=270,spread=.48,rays=40}={}){
 const points=[];for(let i=0;i<=rays;i++){const a=angle-spread+2*spread*i/rays,sx=Math.cos(a),sy=Math.sin(a);let end=0;
  for(let r=4;r<=range;r+=4){const x=pos.x+(sx/32+sy/16)*r/2,y=pos.y+(sy/16-sx/32)*r/2,ix=Math.floor(x),iy=Math.floor(y);if(ix<0||iy<0||ix>=32||iy>=25||!floor.cells[iy*32+ix])break;end=r;}
  points.push({x:Math.cos(a)*end,y:Math.sin(a)*end});
 }return points;
}
export function createInteriorLight(document){
 const mask=document.createElement('canvas');let beam=null,oldKey='',oldFloor=null;
 return{get bytes(){return mask.width*mask.height*4;},draw(g,W,H,{floor,pos,cam,zoom,on,angle,project}){
  if(floor!==oldFloor){oldFloor=floor;oldKey='';}
  const w=Math.ceil(W/2),h=Math.ceil(H/2);if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h;oldKey='';}
  const key=[floor.n,pos.x.toFixed(2),pos.y.toFixed(2),angle.toFixed(2),zoom,on,cam.x.toFixed(1),cam.y.toFixed(1)].join(':');
  if(key!==oldKey){oldKey=key;const c=mask.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.fillStyle='rgba(1,4,6,.965)';c.fillRect(0,0,w,h);
   const p=project(pos.x,pos.y),x=(p.x+cam.x)*zoom/2,y=((p.y+cam.y)*zoom-24*zoom)/2;
   c.globalCompositeOperation='destination-out';const near=c.createRadialGradient(x,y,0,x,y,(on?55:35)*zoom/2);near.addColorStop(0,on?'rgba(0,0,0,.72)':'rgba(0,0,0,.35)');near.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=near;c.fillRect(0,0,w,h);
   if(on){beam=beamPolygon(floor,pos,angle);c.save();c.beginPath();c.moveTo(x,y);for(const p of beam)c.lineTo(x+p.x*zoom/2,y+p.y*zoom/2);c.closePath();c.clip();const cone=c.createRadialGradient(x,y,4*zoom,x,y,135*zoom);cone.addColorStop(0,'rgba(0,0,0,.98)');cone.addColorStop(.46,'rgba(0,0,0,.91)');cone.addColorStop(.78,'rgba(0,0,0,.57)');cone.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=cone;c.fillRect(0,0,w,h);c.restore();}
   c.globalCompositeOperation='source-over';
  }g.drawImage(mask,0,0,W,H);
 }};
}
