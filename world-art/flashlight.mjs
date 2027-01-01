// Light is cast on the floor topology; a solid cell stops each ray.
export function beamPolygon(floor,pos,angle,{range=270,spread=.48,rays=96}={}){
 const points=[];for(let i=0;i<=rays;i++){const a=angle-spread+2*spread*i/rays,sx=Math.cos(a),sy=Math.sin(a);let end=0;
  for(let r=2;r<=range;r+=2){const x=pos.x+(sx/32+sy/16)*r/2,y=pos.y+(sy/16-sx/32)*r/2,ix=Math.floor(x),iy=Math.floor(y);if(ix<0||iy<0||ix>=32||iy>=25||!(floor.lightCells??floor.cells)[iy*32+ix])break;end=r;}
  points.push({x:Math.cos(a)*end,y:Math.sin(a)*end});
 }return points;
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function beamAlpha(x,y){const r=Math.hypot(x,y);return r>270?0:.98*(1-smooth((r-105)/165))*smooth((.48-Math.abs(Math.atan2(y,x)))/.10);}
export function createInteriorLight(document){
 const mask=document.createElement('canvas');let beam=null,texture=null,oldKey='',oldFloor=null;
 function beamTexture(){if(texture)return texture;texture=document.createElement('canvas');texture.width=texture.height=640;const c=texture.getContext('2d'),p=c.createImageData(640,640);for(let y=0;y<640;y++)for(let x=0;x<640;x++)p.data[(y*640+x)*4+3]=Math.round(255*beamAlpha(x-319.5,y-319.5));c.putImageData(p,0,0);return texture;}
 beamTexture(); // Prepare optics during startup, not on the first indoor frame.
 return{get bytes(){return mask.width*mask.height*4+(texture?640*640*4:0);},draw(g,W,H,{floor,pos,cam,zoom,on,angle,project,lamps=[]}){
  if(floor!==oldFloor){oldFloor=floor;oldKey='';}
  const w=W,h=H;if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h;oldKey='';}
  const key=[floor.n,floor.doorRevision??0,pos.x.toFixed(2),pos.y.toFixed(2),angle.toFixed(3),zoom,on,cam.x.toFixed(1),cam.y.toFixed(1),...lamps.map(l=>l.intensity.toFixed(1))].join(':');
  if(key!==oldKey){oldKey=key;const c=mask.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.fillStyle='rgba(1,4,6,.965)';c.fillRect(0,0,w,h);
   const p=project(pos.x,pos.y),x=(p.x+cam.x)*zoom,y=((p.y+cam.y)*zoom-24*zoom);
   c.globalCompositeOperation='destination-out';const near=c.createRadialGradient(x,y,0,x,y,(on?55:35)*zoom);near.addColorStop(0,on?'rgba(0,0,0,.72)':'rgba(0,0,0,.35)');near.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=near;c.fillRect(0,0,w,h);
   if(on){beam=beamPolygon(floor,pos,angle);c.save();c.beginPath();c.moveTo(x,y);for(const p of beam)c.lineTo(x+p.x*zoom,y+p.y*zoom);c.closePath();c.clip();c.translate(x,y);c.rotate(angle);c.scale(zoom,zoom);c.drawImage(beamTexture(),-320,-320);c.restore();}
   for(const lamp of lamps){const r=lamp.room;c.save();c.beginPath();for(const [i,q]of [[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].entries()){const v=project(q[0],q[1]),px=(v.x+cam.x)*zoom,py=(v.y+cam.y)*zoom;if(i)c.lineTo(px,py);else c.moveTo(px,py);}c.closePath();c.clip();const v=project(lamp.x,lamp.y),lx=(v.x+cam.x)*zoom,ly=(v.y+cam.y)*zoom;c.globalCompositeOperation='destination-out';const pool=c.createRadialGradient(lx,ly,0,lx,ly,85*zoom);pool.addColorStop(0,'rgba(0,0,0,'+(lamp.intensity*.84)+')');pool.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=pool;c.fillRect(lx-86*zoom,ly-86*zoom,172*zoom,172*zoom);c.restore();}
   c.globalCompositeOperation='source-over';
  }g.drawImage(mask,0,0,W,H);
 }};
}
