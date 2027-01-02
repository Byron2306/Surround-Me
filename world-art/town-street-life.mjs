import {artGroundPolygon,polygonsOverlap} from './town-ground-fit.mjs?v=20270102-street-life-1';
import {inCityFracture} from './city-fractures.mjs?v=20270102-street-life-1';
import {TOWN_STORIES} from './town-stories.mjs?v=20270102-street-life-1';
import {intactBuildingGeometry} from './intact-buildings.mjs?v=20270102-street-life-1';
export const streetSeed=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)/4294967296;};
const square=(x,y,r)=>[{x:x-r,y:y-r},{x:x+r,y:y-r},{x:x+r,y:y+r},{x:x-r,y:y+r}];
export function streetSurface(layout){const cells=new Map(layout.cells.map(c=>[c.x+','+c.y,c.role]));return{role:(x,y)=>cells.get(Math.round(x)+','+Math.round(y)),road:(x,y,r=.45)=>{for(let dy=-r;dy<=r+.001;dy+=r||1)for(let dx=-r;dx<=r+.001;dx+=r||1)if(cells.get(Math.round(x+dx)+','+Math.round(y+dy))==='road')return true;return false;}};}
// Dress the fitted world, never the old authored parcel coordinates.
export function dressFittedTown(world,layout,legacy,lamps=[]){
 const surface=streetSurface(layout),polys=world.structures.map(s=>s.collisionPolygon?s.collisionPolygon.map(p=>({x:s.x+p.x,y:s.y+p.y})):artGroundPolygon(s)).filter(Boolean),reserved=[...TOWN_STORIES,...world.structures.map(s=>s.door).filter(Boolean)],props=[],placed=[],rejected=[],relocated=[];
 const safe=(p,r=.42,story=false)=>!surface.road(p.x,p.y,r)&&!inCityFracture(p.x,p.y)&&p.x>2.5&&p.x<97.5&&p.y>5&&p.y<97.5&&!polys.some(poly=>polygonsOverlap(poly,square(p.x,p.y,r)))&&!placed.some(a=>Math.hypot(a.x-p.x,a.y-p.y)<(a.radius??.65)+r)&&!world.wallSegments.some(w=>Math.hypot(w.x-p.x,w.y-p.y)<r+.65)&&(story||!reserved.some(a=>Math.hypot(a.x-p.x,a.y-p.y)<.85));
 const fit=(p,range=3,story=false)=>{const radius=p.kind==='bench'?.85:['table','desk','workbench','washing'].includes(p.kind)?.7:.5;if(safe(p,radius,story))return{...p,footRadius:radius};const candidates=[];for(let y=-range;y<=range;y+=.25)for(let x=-range;x<=range;x+=.25){const d=Math.hypot(x,y);if(d>range)continue;const q={...p,x:p.x+x,y:p.y+y};if(safe(q,radius,story))candidates.push({q:{...q,footRadius:radius},d});}candidates.sort((a,b)=>a.d-b.d);return candidates[0]?.q;};
 const add=(p,range=3,story=false)=>{const q=fit(p,range,story);if(!q){rejected.push(p.kind);return null;}if(q.x!==p.x||q.y!==p.y)relocated.push({kind:p.kind,from:[p.x,p.y],to:[q.x,q.y]});props.push({...q,visualOnly:true});placed.push({...q,radius:p.kind==='bench'?.85:.5});return q;};
 // Quest objects retain their individual narrative context and close interaction reach.
 for(const p of TOWN_STORIES.map(s=>({kind:s.kind,x:s.x,y:s.y,variant:0,storyId:s.id,after:s.after?.flag}))){const q=add(p,3.5,true),story=TOWN_STORIES.find(s=>s.id===p.storyId);if(q&&story){story.x=q.x;story.y=q.y;}}
 for(const p of legacy.props.filter(p=>p.kind.startsWith('vehicle-')))props.push(p);
 // Occasional doorstep clutter, rather than the same two props at every house.
 for(const [i,s]of world.structures.filter(s=>s.type==='townBuilding').entries()){
  if(i%3!==0||['townClinic','townSchool','townPolice','townFirehouse'].includes(s.asset))continue;
  const q=intactBuildingGeometry(s),p=q.project(...(q.profile.entry??[q.profile.pinX,q.profile.pinY])),x=s.x+(p.x/32+p.y/16)/2,y=s.y+(p.y/16-p.x/32)/2,kind=['bin','mailbox','planter','crates'][Math.floor(streetSeed(s.id??s.label)*4)];
  if(props.some(p=>p.kind===kind&&Math.hypot(p.x-x,p.y-y)<6))continue;
  add({kind,x,y:y+.8,variant:i%3,context:s.id??s.label},2.5);
 }
 // Only actual waiting places receive seating; service-yard barrels stay off the road.
 for(const [kind,x,y,context]of [['bench',73,47,'clinic waiting garden'],['bin',90.5,59,'bus stop'],['bench',79,85.8,'memorial garden'],['barrel',62,87,'rail service yard'],['barrel',9,90,'firehouse yard'],['barrel',83,52,'clinic service yard']])add({kind,x,y,variant:0,context},3.5);
 const fittedLamps=[];for(const [i,l]of lamps.entries()){const p=fit({...l,kind:'lamp'},3);if(p&&fittedLamps.every(a=>Math.hypot(a.x-p.x,a.y-p.y)>3.7)){const q={...p,seed:streetSeed('lamp'+i),lit:i%4!==0,faulty:i%5===1};fittedLamps.push(q);placed.push({...q,radius:.35});}}
 return{props,solids:legacy.solids,lamps:fittedLamps,report:{oldProps:legacy.props.length,props:props.length,removed:legacy.props.length-props.length,relocated,rejected,roadFurniture:props.filter(p=>!p.kind.startsWith('vehicle-')&&surface.road(p.x,p.y,p.footRadius??.5)).length},surface};
}
export function lampStrength(l,time,steady=false){if(!l.lit)return 0;if(steady||!l.faulty)return .72;const phase=(time+l.seed*31)%12;return phase<.25?.1:phase<.8?.52:phase<1.2?.18:phase<2.2?.55:.68+.04*Math.sin(time*2.1+l.seed*10);}
// One tiny prepared glow, analytic sparks: no particle allocation or per-frame texture baking.
let glow=null,fireAtlas=null;export const streetLifeStats={glowBakes:0,glowBytes:0,flameBytes:0,maxEmbers:30};
export function warmStreetLife(image){if(glow||!image||typeof document==='undefined')return;glow=document.createElement('canvas');glow.width=glow.height=96;const g=glow.getContext('2d'),r=g.createRadialGradient(48,48,0,48,48,48);r.addColorStop(0,'rgba(255,185,90,.7)');r.addColorStop(.25,'rgba(234,128,47,.25)');r.addColorStop(1,'rgba(220,105,35,0)');g.fillStyle=r;g.fillRect(0,0,96,96);streetLifeStats.glowBakes++;streetLifeStats.glowBytes=96*96*4;
 fireAtlas=image;streetLifeStats.flameBytes=image.width*image.height*4;}
export function drawLampLife(g,x,y,l,time,steady=false){const a=lampStrength(l,time,steady);if(!a||!glow)return;g.save();g.globalAlpha=a;g.drawImage(glow,x-18,y-128,76,55);g.globalAlpha=a*.45;g.drawImage(glow,x-45,y-12,90,28);g.restore();}
export function drawBarrelLife(g,x,y,time,seed=0,steady=false,quality=1){if(!glow)return;g.save();const a=steady?1:.88+.12*Math.sin(time*5+seed);g.globalAlpha=a*.65;g.drawImage(glow,x-38,y-62,76,80);g.globalAlpha=.95;const frame=steady?0:Math.floor(time*8+seed*8)%8;g.drawImage(fireAtlas,frame*48,0,48,64,x-12,y-63,24,32);if(!steady)for(let i=0;i<(quality<.55?3:10);i++){const t=(time*.3+i*.137+seed)%1;g.globalAlpha=(1-t)*.7;g.fillStyle='#e4b77c';g.fillRect(x+Math.sin(i*7+t*4)*5+t*8,y-42-t*34,1,1.5);}g.restore();}
