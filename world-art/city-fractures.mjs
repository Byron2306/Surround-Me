import {drawTownWear} from './street-props.mjs?v=20270102-street-life-1';
// Static shared collision/render profile. A real absent-ground boundary, not fog collision.
const hash=n=>{let x=Math.imul(n+2306,374761393);x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967295;};
export const FRACTURE_EXITS=[{side:'north',at:29,name:'Reservoir Bridge',reach:1.5},{side:'west',at:52,name:'Quarry Road',reach:1.2},{side:'east',at:61,name:'Eastbank Outbound',reach:.9},{side:'south',at:14,name:'South Row Bridge',reach:1},{side:'south',at:78,name:'Rail Viaduct',reach:.9}];
const inset=(side,t)=>.1+hash(Math.floor(t)*7+side.length)*.35+FRACTURE_EXITS.filter(e=>e.side===side).reduce((v,e)=>v+Math.max(0,1-Math.abs(t-e.at)/3)*e.reach,0);
export function fractureEdge(side,t){return(side==='west'?1.6:side==='east'?98.3:side==='north'?4.2:98.3)+(side==='west'||side==='north'?1:-1)*inset(side,t);}
export function inCityFracture(x,y){return x<fractureEdge('west',y)||x>fractureEdge('east',y)||y<fractureEdge('north',x)||y>fractureEdge('south',x);}
export const FRACTURE_PANELS=Object.freeze(['north','west','east','south'].flatMap(side=>Array.from({length:25},(_,i)=>{const a=i*4,b=a+4,edge=Array.from({length:9},(_,j)=>{const t=a+j*.5,h=fractureEdge(side,t);return side==='north'||side==='south'?{x:t,y:h}:{x:h,y:t};});return{side,a,b,edge};})));
const voidContour=[...Array.from({length:97},(_,i)=>({x:2+i,y:fractureEdge('north',2+i)})),...Array.from({length:94},(_,i)=>({x:fractureEdge('east',5+i),y:5+i})),...Array.from({length:97},(_,i)=>({x:98-i,y:fractureEdge('south',98-i)})),...Array.from({length:94},(_,i)=>({x:fractureEdge('west',98-i),y:98-i}))];
export function drawCityFractures(g,project,cam,view,images={}){
 const poly=(pts,fill)=>{g.beginPath();for(let i=0;i<pts.length;i++){const p=project(pts[i].x,pts[i].y);if(i)g.lineTo(p.x+cam.x,p.y+cam.y);else g.moveTo(p.x+cam.x,p.y+cam.y);}g.closePath();g.fillStyle=fill;g.fill();};
 g.save();g.beginPath();g.rect(0,0,view.width,view.height);voidContour.forEach((q,i)=>{const p=project(q.x,q.y);if(i)g.lineTo(p.x+cam.x,p.y+cam.y);else g.moveTo(p.x+cam.x,p.y+cam.y);});g.closePath();g.fillStyle='#030908';g.fill('evenodd');for(const p of FRACTURE_PANELS){const middle=p.edge[4],v=project(middle.x,middle.y);if(v.x+cam.x< -700||v.x+cam.x>view.width+700||v.y+cam.y< -500||v.y+cam.y>view.height+500)continue;
  const horizontal=p.side==='north'||p.side==='south',sign=p.side==='north'||p.side==='west'?-1:1,out=p.edge.map(q=>({x:q.x+(horizontal?0:sign*13),y:q.y+(horizontal?sign*13:0)}));
  poly([...p.edge,...out.reverse()],'#030908');
  // The crumbling inner cliff remains visible above the unlit depth.
  const screen=p.edge.map(q=>project(q.x,q.y));g.beginPath();screen.forEach((v,i)=>i?g.lineTo(v.x+cam.x,v.y+cam.y):g.moveTo(v.x+cam.x,v.y+cam.y));for(let i=screen.length-1;i>=0;i--)g.lineTo(screen[i].x+cam.x,screen[i].y+cam.y+32+hash(p.a+i)*22);g.closePath();const top=Math.min(...screen.map(v=>v.y))+cam.y,shade=g.createLinearGradient(0,top,0,top+85);shade.addColorStop(0,'#3a443b');shade.addColorStop(.3,'#252e28');shade.addColorStop(1,'#07100e');g.fillStyle=shade;g.fill();if(images.groundAsphalt){g.save();g.clip();g.globalAlpha=.16;const texture=g.createPattern(images.groundAsphalt,'repeat');if(texture){g.fillStyle=texture;g.translate(cam.x,cam.y);g.fillRect(-cam.x,-cam.y,view.width,view.height);}g.restore();}
  g.strokeStyle='#717a70';g.lineWidth=2;g.beginPath();screen.forEach((v,i)=>i?g.lineTo(v.x+cam.x,v.y+cam.y):g.moveTo(v.x+cam.x,v.y+cam.y));g.stroke();
  for(let i=0;i<screen.length-1;i++){const v=screen[i];g.strokeStyle=i%2?'#101816':'#3a4540';g.lineWidth=1;g.beginPath();g.moveTo(v.x+cam.x,v.y+cam.y+3);g.lineTo(v.x+cam.x+(hash(i+p.a)*8-4),v.y+cam.y+20+hash(i*3+p.a)*25);g.stroke();}
 }
 for(const e of FRACTURE_EXITS){const t=e.at,h=fractureEdge(e.side,t),horizontal=e.side==='north'||e.side==='south',q=horizontal?{x:t,y:h}:{x:h,y:t},v=project(q.x,q.y);if(v.x+cam.x< -300||v.x+cam.x>view.width+300||v.y+cam.y< -200||v.y+cam.y>view.height+200)continue;
  const inward=e.side==='north'||e.side==='west'?1:-1;
  // Branching subsidence seams follow the interrupted carriageway, never a repeating road decal.
  for(let j=0;j<4;j++){const offset=(j-1.5)*.48,pts=[];for(let k=0;k<5;k++){const depth=k*.58,skew=offset+(hash(j*19+k+e.at)-.5)*.32,pt=horizontal?{x:q.x+skew,y:q.y+inward*depth}:{x:q.x+inward*depth,y:q.y+skew};pts.push(project(pt.x,pt.y));}g.lineWidth=j%2?1:1.7;g.strokeStyle=j%2?'#62675d':'#18201c';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x+cam.x,p.y+cam.y):g.moveTo(p.x+cam.x,p.y+cam.y));g.stroke();}
  if(images.townWear){drawTownWear(g,v.x+cam.x,v.y+cam.y+26,e.side==='east'||e.side==='south'?'markedAsphalt':'brokenAsphalt',images.townWear,horizontal);const p=horizontal?project(q.x+1.8,q.y+inward*.9):project(q.x+inward*.9,q.y+1.8);drawTownWear(g,p.x+cam.x,p.y+cam.y,'guardrail',images.townWear,horizontal);const r=horizontal?project(q.x-.8,q.y+inward*.65):project(q.x+inward*.65,q.y-.8);drawTownWear(g,r.x+cam.x,r.y+cam.y,'rubble',images.townWear);}
  // Torn reinforcement bars hang beyond the snapped road face.
  for(let i=0;i<7;i++){const d=i/6*2-1,a=project(q.x+(horizontal?d:0),q.y+(horizontal?0:d));g.strokeStyle='#5e6255';g.lineWidth=1.4;g.beginPath();g.moveTo(a.x+cam.x,a.y+cam.y);g.lineTo(a.x+cam.x+(i%2?8:-5),a.y+cam.y+24+i%3*5);g.stroke();}
 }g.restore();
}
