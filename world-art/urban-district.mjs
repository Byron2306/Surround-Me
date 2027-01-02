import {compileStreetLayout} from './street-layout.mjs?v=20270102-town-unified-1';
import {fringeStreetGround} from './validation/fringe-street.mjs?v=20270102-town-unified-1';
export const URBAN_AREAS=[{minX:2,maxX:15,minY:69,maxY:97},{minX:2,maxX:13,minY:5,maxY:12},{minX:47,maxX:71,minY:6,maxY:19}];
export const inUrbanArea=(x,y)=>URBAN_AREAS.some(a=>x>=a.minX&&x<=a.maxX&&y>=a.minY&&y<=a.maxY);
const landmark=(id,label,x,y,w,d,entrance)=>({id,label,type:'civicLandmark',district:'urban',x,y,w,d,anchor:.5,collisionBounds:{minX:-w,maxX:0,minY:-d,maxY:0},door:entrance});
export const URBAN_BUILDINGS=[landmark('lantern-pier','Lantern Pier Amusement Park',12,10,8,4,{x:8,y:10.7}),landmark('police-station','West Gate Police Station',12,76,8,5,{x:8,y:76.7}),landmark('firehouse','South Row Firehouse',12,93,8,6,{x:8,y:93.7}),landmark('meridian-tower','Meridian House',58,15,9,7,{x:53.5,y:16}),landmark('meridian-annex','Meridian Exchange',69,15,9,7,{x:64.5,y:16})];
export const urbanAssetPaths={civicProps:'./assets/dungeons/civic-service-props.webp',cityBuildings:'./assets/town/city-buildings.png','lantern-pier':'./assets/dungeons/lantern-pier.png',parkProps:'./assets/dungeons/park-props.png',townEdges:'./assets/town/town-edges.webp',fieldEvidence:'./assets/town/field-evidence.webp',townVehicles:'./assets/town/vehicles-v2.webp',groundAsphalt:'./assets/town/materials/asphalt-v3.webp',groundConcrete:'./assets/town/materials/sidewalk-v3.webp',groundCurb:'./assets/town/materials/curb-v3.webp',groundService:'./assets/town/materials/service-brick-v3.webp','police-station':'./assets/dungeons/police-station.webp',firehouse:'./assets/dungeons/firehouse.webp','school':'./assets/dungeons/school.webp','meridian-tower':'./assets/dungeons/meridian-tower.webp','meridian-annex':'./assets/dungeons/meridian-tower.webp',interiorMaterials:'./assets/dungeons/interior-materials.webp',interiorProps:'./assets/dungeons/interior-props-clean.png',clinicProps:'./assets/dungeons/clinic-props-clean.png',schoolProps:'./assets/dungeons/school-props.webp'};
const overlap=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minY<b.maxY&&a.maxY>b.minY;
export function prepareUrbanDistrict(world,bounds,chapter){
 const parcels=URBAN_BUILDINGS.map(bounds),removed=new Set(world.structures.filter(s=>parcels.some(b=>overlap(bounds(s),b))));
 world.structures=world.structures.filter(s=>!removed.has(s));chapter.homes=chapter.homes.filter(s=>!removed.has(s));chapter.buildings=chapter.buildings.filter(s=>!removed.has(s));chapter.mailboxes=chapter.mailboxes.filter(p=>!parcels.some(b=>p.x>b.minX&&p.x<b.maxX&&p.y>b.minY&&p.y<b.maxY));
 for(const field of ['trees','props','fencePosts'])world[field]=(world[field]??[]).filter(p=>!inUrbanArea(p.x,p.y));
 const school=world.structures.find(s=>s.id==='school');if(school)Object.assign(school,{type:'civicLandmark',anchor:.5});world.structures.push(...URBAN_BUILDINGS.map(s=>({...s})));
 return{signs:[{x:12.8,y:11.5,text:'LANTERN PIER · NORTH GATE'},{x:13,y:77.5,text:'POLICE · WEST GATE'},{x:13,y:94.5,text:'SOUTH ROW FIREHOUSE'},{x:53,y:18.5,text:'MERIDIAN HOUSE · CBD'}]};
}
export const URBAN_STREETS=[{id:'Lantern Pier approach',axis:'y',from:{x:13,y:11},to:{x:13,y:20},halfWidth:0},{id:'Lantern Pier forecourt',axis:'x',from:{x:8,y:11},to:{x:13,y:11},halfWidth:0},{id:'West Gate extension',axis:'y',from:{x:14,y:83},to:{x:14,y:95},halfWidth:1},...[[77,8],[94,8]].map(([y,x])=>({id:'Civic entrance '+y,axis:'x',from:{x,y},to:{x:14,y},halfWidth:0})),...[54,65].map(x=>({id:'Meridian forecourt '+x,axis:'y',from:{x,y:16},to:{x,y:20},halfWidth:0}))];
export function buildUrbanGround(){

 const layout=compileStreetLayout({streets:URBAN_STREETS}),chunks=new Map();for(const slab of fringeStreetGround({...layout,lots:[]})){const x=Math.floor((slab.x0+slab.x1)/16)*8,y=Math.floor((slab.y0+slab.y1)/16)*8,k=x+','+y;if(!chunks.has(k))chunks.set(k,{stage:1,x,y,slabs:[],altered:{}});chunks.get(k).slabs.push(slab);}return [...chunks.values()];
}
