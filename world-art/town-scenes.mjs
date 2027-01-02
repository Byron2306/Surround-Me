import {TOWN_STORIES} from './town-stories.mjs?v=20270102-playthrough-polish-1';
import {alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-playthrough-polish-1';
export const PARKED_VEHICLES=[
 ...[[16,18.5],[36.5,18.5],[57,18.5],[78,18.5],[90,18.5],[16,34.5],[36.5,34.5],[74.4,34.5],[90.3,34.5],[16,50.5],[36.5,50.5],[88.8,60.1]].map(([x,y],i)=>({kind:'vehicle-ew',x,y,variant:i%3})),
 ...[[92,40],[92,66],[68.5,90]].map(([x,y],i)=>({kind:'vehicle-ns',x,y,variant:i%3})),
];
export function buildTownScenes(town,chapter){
 const props=[],add=(kind,x,y,variant=0,extra={})=>props.push({kind,x,y,variant,visualOnly:true,...extra});
 for(const [i,s]of [...town.homes,...chapter.homes].entries()){
  add(i%3?'bin':'crates',s.x-s.w+.35,s.y+.7,i%3);
  add(i%4?'planter':'chair',s.x-.3,s.y+.75,i%3);
  if(i%5===0)add('washing',s.x-s.w*.45,s.y-s.d-.45,i%3);
 }
 for(const [i,s]of [...town.shops,...chapter.shops].entries()){
  add('crates',s.x-s.w+.35,s.y+.65,i%3);add('barrier',s.x-.3,s.y+.65,i%3);add('board',s.x+.5,s.y-1,i%3);
 }
 for(const s of TOWN_STORIES)add(s.kind,s.x,s.y,0,{storyId:s.id,after:s.after?.flag});
 for(const [kind,x,y]of [
  ['bench',70,47],['bench',74,47],['bench',78,47],['planter',68,47],['planter',80,47],
  ['bench',70,51],['bench',74,51],['bench',78,51],['board',79.5,49],
  ['busstop',91.5,57],['bench',91,58.6],['case',91,62.6],
  ['barrier',80,77.7],['bench',74,77.6],['bin',81,76.8],['desk',80,79],
  ['tickets',64.6,78.4],['board',60,78.3],['barrier',65.4,77.8],
  ['crates',61,86],['crates',62,86.4],['crates',63,86.8],['bin',68,86.6],
  ['workbench',83,87],['barrier',85,87],['crates',89.5,87],
  ['bench',74.5,85.5],['planter',79.5,85.5],['desk',96.4,78.8],['chair',96.4,79.8],
  ['boots',93,88.4],['board',42.5,67.8],['bench',48,67.8],['case',68.5,96.5],
 ])add(kind,x,y);
 for(const p of PARKED_VEHICLES)add(p.kind,p.x,p.y,p.variant);
 const solids=PARKED_VEHICLES.map(p=>({minX:p.x-(p.kind==='vehicle-ew'?1.32:.57),maxX:p.x,minY:p.y-(p.kind==='vehicle-ew'?.57:1.32),maxY:p.y}));
 return {props,solids};
}
export function buildSceneGround(){
 const chunks=new Map();const add=(s,stage=2)=>{const x=Math.floor(s.x0/8)*8,y=Math.floor(s.y0/8)*8,k=stage+':'+x+','+y;if(!chunks.has(k))chunks.set(k,{x,y,stage,cells:[],slabs:[]});chunks.get(k).slabs.push(s);};
 for(let x=68;x<81;x++)for(let y=46;y<53;y++)if(x===68||x===80||y===46||y===52||y===49)add({x0:x,y0:y,x1:x+1,y1:y+1,fill:(x+y)%2?'#656a60':'#71776b',material:'concrete'},1);
 for(let y=49;y<60;y+=.5)add({x0:77.65,y0:y,x1:78.35,y1:y+.5,fill:'#777a6c',material:'concrete'});
 for(const [x,y]of [[69,48],[73,48],[77,48],[69,50],[73,50],[77,50]])add({x0:x,y0:y,x1:x+2,y1:y+.65,fill:'#484b3e',material:'dirt'},1);
 for(const p of PARKED_VEHICLES)add({x0:p.x-1.5,y0:p.y-.8,x1:p.x+.15,y1:p.y+.15,fill:'#555e57',material:'concrete'},1);
 return [...chunks.values()].map(c=>({...c,altered:Object.fromEntries(['restraint','compulsion'].map(k=>[k,alteredFringeGround(c.slabs,{cells:[]},k)]))}));
}
const cache=new Map();
const poly=(c,p,color)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();};
function box(c,x,y,w,d,h,tint=0){
 const colors=[['#656654','#494d42','#777969'],['#66615b','#454943','#7b7768'],['#46534e','#343e39','#627169']][tint%3];
 poly(c,[[x,y],[x-w,y-w*.5],[x-w,y-w*.5-h],[x,y-h]],colors[0]);
 poly(c,[[x,y],[x+d,y-d*.5],[x+d,y-d*.5-h],[x,y-h]],colors[1]);
 poly(c,[[x,y-h],[x-w,y-w*.5-h],[x-w+d,y-(w+d)*.5-h],[x+d,y-d*.5-h]],colors[2]);
 c.strokeStyle='#242f29';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.stroke();
}
function paint(c,kind,variant){
 c.fillStyle='rgba(12,19,15,.28)';c.beginPath();c.ellipse(0,1,21,7,0,0,Math.PI*2);c.fill();c.strokeStyle='#343c33';c.lineWidth=2;
 if(kind.startsWith('vehicle-')){
  c.save();if(kind==='vehicle-ns')c.scale(-1,1);box(c,0,-2,42,18,11,variant);box(c,-10,-20,19,14,variant===1?18:10,variant);
  poly(c,[[-10,-21],[-10,-30],[4,-37],[4,-28]],'#35443e');poly(c,[[-12,-22],[-27,-29.5],[-27,-37],[-12,-29.5]],'#43524a');
  for(const [x,y]of [[-33,-17],[-5,-3],[13,-11]]){c.fillStyle='#1f2a23';c.beginPath();c.ellipse(x,y,4,6,-.25,0,Math.PI*2);c.fill();c.fillStyle='#666d5e';c.beginPath();c.ellipse(x,y,1.7,2.5,-.25,0,Math.PI*2);c.fill();}
  c.strokeStyle='#8e8e7b';c.lineWidth=2;c.beginPath();c.moveTo(-1,-5);c.lineTo(16,-13.5);c.stroke();c.fillStyle='#b1ac8e';c.fillRect(1,-12,4,2);c.fillRect(10,-16,4,2);c.restore();
 }else if(['board','busstop'].includes(kind)){
  c.beginPath();c.moveTo(-14,0);c.lineTo(-14,-49);c.moveTo(14,-12);c.lineTo(14,-61);c.stroke();
  poly(c,[[-19,-49],[20,-68],[20,-27],[-19,-8]],'#454e40');poly(c,[[-16,-47],[17,-63],[17,-30],[-16,-14]],variant===2?'#74847b':'#a5a28a');
  c.strokeStyle='#5c6254';c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-12,-40+i*5);c.lineTo(11-i%2*6,-51+i*5);c.stroke();}
  if(kind==='busstop')poly(c,[[-26,-54],[15,-75],[32,-67],[-9,-46]],'#68736b');
 }else if(kind==='washing'){
  c.beginPath();c.moveTo(-26,0);c.lineTo(-26,-42);c.lineTo(26,-55);c.lineTo(26,-13);c.stroke();
  for(let i=0;i<4;i++){const x=-23+i*12,y=-41-i*3;poly(c,[[x,y],[x+8,y-2],[x+8,y+14],[x,y+16]],['#9f9e8d','#727d72','#b0ada0','#6a716a'][i]);}
 }else if(['bench','table','desk','workbench'].includes(kind)){
  for(const x of [-17,14]){c.beginPath();c.moveTo(x,0);c.lineTo(x,-18);c.stroke();}box(c,4,-15,27,9,4,variant);
  if(kind==='bench')poly(c,[[-23,-25],[13,-43],[13,-32],[-23,-14]],'#626b57');else{box(c,-2,-26,7,5,4,1);c.fillStyle='#c4baa0';c.fillRect(2,-27,8,3);}
 }else if(kind==='chair'){
  box(c,0,-9,12,9,3,variant);c.beginPath();c.moveTo(-12,-15);c.lineTo(-12,-34);c.lineTo(0,-28);c.lineTo(0,-9);c.moveTo(-10,-9);c.lineTo(-10,0);c.moveTo(7,-10);c.lineTo(7,-3);c.stroke();
 }else if(kind==='barrier'){
  box(c,0,-5,25,5,14,1);c.strokeStyle='#a8986a';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-22+i*8,-25+i*4);c.lineTo(-17+i*8,-17+i*4);c.stroke();}
 }else if(kind==='pram'){
  box(c,0,-5,18,13,12,2);poly(c,[[-17,-25],[-8,-35],[7,-32],[14,-19],[0,-14]],'#6c776c');c.beginPath();c.moveTo(13,-19);c.lineTo(22,-27);c.stroke();c.fillStyle='#202b25';for(const [x,y]of [[-12,-4],[11,-8]]){c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();}
 }else if(kind==='planter'){
  box(c,0,0,14,11,12,1);c.strokeStyle='#777e5e';for(let i=0;i<5;i++){c.beginPath();c.moveTo(-7+i*3,-17);c.lineTo(-13+i*5,-29-i%2*8);c.stroke();}
 }else if(['letters','tickets','boots'].includes(kind)){
  box(c,0,0,12,9,4,1);for(let i=0;i<3;i++)poly(c,[[-9+i*3,-7-i],[-2+i*3,-10-i],[3+i*3,-8-i],[-4+i*3,-5-i]],kind==='boots'?'#353e35':'#b8af91');
 }else{
  box(c,0,0,19,12,kind==='bin'?28:17,variant);c.strokeStyle='#303b30';for(let i=0;i<3;i++){c.beginPath();c.moveTo(-18,-8-i*5);c.lineTo(0,1-i*5);c.stroke();}if(kind==='crates'){box(c,-5,-26,12,9,10,variant);c.fillStyle='#b9b095';c.fillRect(-8,-28,6,3);}
 }
 c.fillStyle='rgba(25,33,26,.19)';for(let i=0;i<16;i++)c.fillRect((i*17%39)-20,-(i*13%29)-8,2,1);
}
export function drawTownDetail(ctx,x,y,p,journey,image=null,vehicles=null){
 const frames={bench:0,busstop:1,board:2,crates:3,pram:4,washing:5};
 const car=vehicles&&p.kind.startsWith('vehicle-');
 const art=image&&frames[p.kind]!==undefined;
 const v=art?0:p.after&&journey?.flags.has(p.after)?2:p.variant,key=(car?'vehicle-art:':art?'art:':'')+p.kind+':'+v;
 if(typeof document==='undefined'){ctx.save();ctx.translate(x,y);paint(ctx,p.kind,v);ctx.restore();return;}
 let sprite=cache.get(key);if(!sprite){sprite=document.createElement('canvas');sprite.width=car?348:116;sprite.height=car?330:110;const c=sprite.getContext('2d');if(car)c.scale(3,3);c.translate(58,90);if(car){const frame=(p.kind==='vehicle-ns'?3:0)+p.variant,sw=vehicles.width/3,sh=vehicles.height/2,offset=p.kind==='vehicle-ns'?14:-14;c.drawImage(vehicles,frame%3*sw,Math.floor(frame/3)*sh,sw,sh,offset-38,-60,76,64);}else if(art){const n=frames[p.kind],size=({bench:48,busstop:78,board:54,crates:34,pram:38,washing:64})[p.kind];c.drawImage(image,(n%3)*512,Math.floor(n/3)*512,512,512,-size/2,-size*.95,size,size);}else paint(c,p.kind,v);cache.set(key,sprite);if(cache.size>48)cache.delete(cache.keys().next().value);}
 ctx.drawImage(sprite,x-58,y-90,116,110);
}
