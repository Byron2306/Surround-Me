import {sightClear,iso} from './interior-scene.mjs?v=20270102-street-perspective-1';
// Light is cast on the floor topology; a solid cell stops each ray.
export function beamPolygon(floor,pos,angle,{range=270,spread=.48,rays=96}={}){
 const points=[];for(let i=0;i<=rays;i++){const a=angle-spread+2*spread*i/rays,sx=Math.cos(a),sy=Math.sin(a);let end=0;
  for(let r=2;r<=range;r+=2){const x=pos.x+(sx/32+sy/16)*r/2,y=pos.y+(sy/16-sx/32)*r/2,ix=Math.floor(x),iy=Math.floor(y);if(ix<0||iy<0||ix>=32||iy>=25||!(floor.lightCells??floor.cells)[iy*32+ix])break;end=r;}
  points.push({x:Math.cos(a)*end,y:Math.sin(a)*end});
 }return points;
}
export function wallBeamSpot(wall,pos,angle){
 const ux=(Math.cos(angle)/32+Math.sin(angle)/16)/2,uy=(Math.sin(angle)/16-Math.cos(angle)/32)/2,axis=wall.axis??(wall.a.y===wall.b.y?'x':'y'),fixed=axis==='x'?wall.a.y:wall.a.x,v=axis==='x'?uy:ux;if(Math.abs(v)<1e-7)return null;
 const t=(fixed-(axis==='x'?pos.y:pos.x))/v;if(t<=0||t>285)return null;const point={x:pos.x+ux*t,y:pos.y+uy*t},coordinate=axis==='x'?point.x:point.y,parent=wall.parent??wall,from=axis==='x'?parent.a.x:parent.a.y,to=axis==='x'?parent.b.x:parent.b.y,radius=Math.max(16,Math.min(100,t*.36));
 if(coordinate<Math.min(from,to)-radius/32||coordinate>Math.max(from,to)+radius/32)return null;return{point,along:(coordinate-(axis==='x'?wall.a.x:wall.a.y))*32,height:Math.max(8,24-t*.045),radius,alpha:Math.max(0,1-t/310)*.9};
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function beamAlpha(x,y){const r=Math.hypot(x,y);return r>270?0:.98*(1-smooth((r-105)/165))*smooth((.48-Math.abs(Math.atan2(y,x)))/.10);}
export function createInteriorLight(document){
 const mask=document.createElement('canvas'),illumination=document.createElement('canvas');let texture=null,oldKey='',oldFloor=null,wallFaces=0,propMasks=0;
 function beamTexture(){if(texture)return texture;texture=document.createElement('canvas');texture.width=texture.height=640;const c=texture.getContext('2d'),p=c.createImageData(640,640);for(let y=0;y<640;y++)for(let x=0;x<640;x++)p.data[(y*640+x)*4+3]=Math.round(255*beamAlpha(x-319.5,y-319.5));c.putImageData(p,0,0);return texture;}
 beamTexture();
 return{get stats(){return{wallFaces,propMasks,extraSurfaces:1};},get bytes(){return mask.width*mask.height*4+illumination.width*illumination.height*4+640*640*4;},draw(g,W,H,{floor,pos,cam,zoom,on,angle,project,lamps=[],surfaces=[]}){
  if(floor!==oldFloor){oldFloor=floor;oldKey='';}if(mask.width!==W||mask.height!==H){mask.width=illumination.width=W;mask.height=illumination.height=H;oldKey='';}
  const key=[floor.n,floor.doorRevision??0,pos.x.toFixed(2),pos.y.toFixed(2),angle.toFixed(3),zoom,on,cam.x.toFixed(1),cam.y.toFixed(1),...lamps.map(l=>l.intensity.toFixed(1)),...surfaces.filter(s=>s.actor).map(s=>[s.x.toFixed(1),s.y.toFixed(1),s.source.x,s.source.y].join(','))].join(':');
  if(key!==oldKey){oldKey=key;wallFaces=propMasks=0;const c=mask.getContext('2d'),l=illumination.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.fillStyle='rgba(1,4,6,.965)';c.fillRect(0,0,W,H);l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.clearRect(0,0,W,H);
   const origin=project(pos.x,pos.y),x=(origin.x+cam.x)*zoom,groundY=(origin.y+cam.y)*zoom,y=groundY-24*zoom;
   if(on){const beam=beamPolygon(floor,pos,angle);l.save();l.beginPath();l.moveTo(x,groundY);for(const q of beam)l.lineTo(x+q.x*zoom,groundY+q.y*zoom);l.closePath();l.clip();l.translate(x,y);l.rotate(angle);l.scale(zoom,zoom);l.drawImage(beamTexture(),-320,-320);l.restore();}
   // Room lights start on the ground plane, then pass through the same depth mask.
   for(const lamp of lamps){const r=lamp.room;l.save();l.beginPath();for(const [i,q]of [[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].entries()){const v=project(q[0],q[1]),px=(v.x+cam.x)*zoom,py=(v.y+cam.y)*zoom;if(i)l.lineTo(px,py);else l.moveTo(px,py);}l.closePath();l.clip();const v=project(lamp.x,lamp.y),lx=(v.x+cam.x)*zoom,ly=(v.y+cam.y)*zoom,pool=l.createRadialGradient(lx,ly,0,lx,ly,85*zoom);pool.addColorStop(0,'rgba(0,0,0,'+lamp.intensity*.84+')');pool.addColorStop(1,'rgba(0,0,0,0)');l.fillStyle=pool;l.fillRect(lx-86*zoom,ly-86*zoom,172*zoom,172*zoom);l.restore();}
   // Same back-to-front sequence as the scene: remove ground light from each
   // upright surface before adding its own projected light. No floor-shaped cuts.
   for(const surface of surfaces){
    if(surface.type==='wall'){
     const wall=surface,a=project(wall.a.x,wall.a.y),b=project(wall.b.x,wall.b.y),height=wall.height;
     l.save();l.beginPath();l.moveTo((a.x+cam.x)*zoom,(a.y+cam.y)*zoom);l.lineTo((b.x+cam.x)*zoom,(b.y+cam.y)*zoom);l.lineTo((b.x+cam.x)*zoom,(b.y+cam.y-height)*zoom);l.lineTo((a.x+cam.x)*zoom,(a.y+cam.y-height)*zoom);l.closePath();l.globalCompositeOperation='destination-out';l.fillStyle='#000';l.fill();
     const spot=on&&wallFaces<32&&surface.lit?wallBeamSpot(wall,pos,angle):null;
     if(spot){l.clip();l.globalCompositeOperation='source-over';const length=Math.hypot(wall.b.x-wall.a.x,wall.b.y-wall.a.y)*32;l.transform((b.x-a.x)/length*zoom,(b.y-a.y)/length*zoom,0,zoom,(a.x+cam.x)*zoom,(a.y+cam.y)*zoom);l.scale(1,.72);const centre=-spot.height/.72,gradient=l.createRadialGradient(spot.along,centre,0,spot.along,centre,spot.radius);gradient.addColorStop(0,'rgba(0,0,0,'+spot.alpha+')');gradient.addColorStop(.35,'rgba(0,0,0,'+spot.alpha*.78+')');gradient.addColorStop(1,'rgba(0,0,0,0)');l.fillStyle=gradient;l.fillRect(spot.along-spot.radius,centre-spot.radius,spot.radius*2,spot.radius*2);wallFaces++;}l.restore();
    }else if(surface.type==='sprite'){
     const s=surface,r=s.source;const paint=()=>{l.save();if(s.flip){l.translate((s.x+s.w)*zoom,s.y*zoom);l.scale(-1,1);l.drawImage(s.image,r.x,r.y,r.w,r.h,0,0,s.w*zoom,s.h*zoom);}else l.drawImage(s.image,r.x,r.y,r.w,r.h,s.x*zoom,s.y*zoom,s.w*zoom,s.h*zoom);l.restore();};l.save();l.globalCompositeOperation='destination-out';paint();let amount=0;
     if(on&&sightClear(floor,pos,s.world)){const v=iso(s.world.x-pos.x,s.world.y-pos.y),dx=v.x,dy=v.y-Math.min(55,s.h*.55)+24,ca=Math.cos(angle),sa=Math.sin(angle);amount=beamAlpha(dx*ca+dy*sa,-dx*sa+dy*ca)*.9;}
     for(const lamp of lamps){const room=lamp.room;if(s.world.x>=room.x&&s.world.x<room.x+room.w&&s.world.y>=room.y&&s.world.y<room.y+room.h)amount=Math.max(amount,lamp.intensity*.6*Math.exp(-(Math.hypot(lamp.x-s.world.x,lamp.y-s.world.y)**2)/7));}
     if(amount>.025&&propMasks<24){l.globalCompositeOperation='source-over';l.globalAlpha=Math.min(.88,amount);paint();propMasks++;}l.restore();
    }
   }
   c.globalCompositeOperation='destination-out';c.drawImage(illumination,0,0);const near=c.createRadialGradient(x,y,0,x,y,(on?55:35)*zoom);near.addColorStop(0,on?'rgba(0,0,0,.72)':'rgba(0,0,0,.35)');near.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=near;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
  }g.drawImage(mask,0,0,W,H);
 }};
}
