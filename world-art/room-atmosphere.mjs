export function createRoomAtmosphere(){
 const cache=new WeakMap();let current=[],clock=0,tick=-1;
 const api={get lamps(){return current;},get stats(){return{lamps:current.length,dustMotes:current.length?24:0,extraSurfaceBytes:0};},
 update(dt,floor,{steady=false}={}){clock+=Math.min(.1,dt);const frame=Math.floor(clock*10);if(frame===tick&&cache.get(floor)===current)return;tick=frame;
  if(!cache.has(floor)){let desks=floor.rooms.filter(r=>[1,2,6].includes(r.prop));if(!desks.length)desks=floor.rooms.slice(0,1);cache.set(floor,desks.slice(0,4).map((r,i)=>({x:r.x+2,y:r.y+2,room:r,seed:i*7+floor.n*11,intensity:.7})));}current=cache.get(floor);
  for(const lamp of current){const phase=(clock+lamp.seed*1.7)%19;lamp.intensity=steady?.7:phase>14&&phase<16?.37+.08*Math.sin(phase*1.8):.7+.035*Math.sin(clock*.9+lamp.seed);}
 },
 drawFixtures(g,project,cam,visible){g.save();for(const lamp of current){if(!visible(lamp))continue;const p=project(lamp.x,lamp.y),x=p.x+cam.x,y=p.y+cam.y-(lamp.room.prop===2?72:54);g.strokeStyle='#5b675b';g.lineWidth=2;g.beginPath();g.moveTo(x-2,y);g.lineTo(x-4,y-13);g.lineTo(x+6,y-21);g.stroke();g.fillStyle='#495c4d';g.beginPath();g.moveTo(x+1,y-23);g.lineTo(x+13,y-20);g.lineTo(x+12,y-16);g.lineTo(x,y-19);g.closePath();g.fill();g.fillStyle=`rgba(235,210,139,${lamp.intensity})`;g.fillRect(x+3,y-18,8,1.5);}g.restore();},
 drawDust(g,project,cam,{visible,steady=false}={}){if(steady||!current.length)return;g.save();g.fillStyle='#d7d0a7';for(let i=0;i<24;i++){const lamp=current[i%current.length],t=clock*.08+i*1.618,point={x:lamp.x+Math.sin(t)*1.5,y:lamp.y+Math.cos(t*.7)*1.2};if(!visible(point))continue;const p=project(point.x,point.y);g.globalAlpha=(.12+.12*Math.sin(i+clock*.2))*lamp.intensity;g.fillRect(p.x+cam.x,p.y+cam.y-10-(i%9)*2,1,1.6);}g.restore();}
 };return api;
}
