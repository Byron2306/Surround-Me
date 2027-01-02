import {CITY_PERSPECTIVE,projectedGeometry,drawProjectedCutout} from './town-perspective.mjs?v=20270102-street-perspective-1';
import {URBAN_STREETS} from './urban-district.mjs?v=20270102-street-perspective-1';
import {refreshGateHomes} from './town-surface.mjs?v=20270102-street-perspective-1';
import {broadenTownFrontages,westernCourtSlabs} from './street-polish.mjs?v=20270102-street-perspective-1';
import {PARKED_VEHICLES} from './town-scenes.mjs?v=20270102-street-perspective-1';
import {civicRoutes,CIVIC_STREETS} from './civic-town.mjs?v=20270102-street-perspective-1';
import {compileStreetLayout} from './street-layout.mjs?v=20270102-street-perspective-1';
import {fringeStreetGround,alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-street-perspective-1';
import {buildTownPlan,buildingCacheBounds} from './town-expansion.mjs?v=20270102-street-perspective-1';
import {buildChapterPlan} from './town-chapter.mjs?v=20270102-street-perspective-1';
import {buildCityPlan} from './city-blocks.mjs?v=20270102-street-perspective-1';
import {FIRST_WALK_ROUTE} from './first-walk.mjs?v=20270102-street-perspective-1';
import {OBJECTIVES} from './town-journey.mjs?v=20270102-street-perspective-1';
import {TOWN_STORIES} from './town-stories.mjs?v=20270102-street-perspective-1';
import {FIELD_FINDS} from './field-evidence.mjs?v=20270102-street-perspective-1';
export const CITY_DISTRICTS=[
{id:'north',name:'Reservoir Quarter',box:[3,5,44,20],text:'Boarding houses and the north road, severed above the reservoir.'},
{id:'residential',name:'Ash / Birch / Cedar',box:[3,20,43,60],text:'Dense residential streets. Deliveries wait at doors that never answer.'},
{id:'cbd',name:'Meridian CBD',box:[44,5,96,20],text:'Office blocks, municipal apartments and exchange buildings.'},
{id:'east',name:'Eastbank',box:[44,20,97,60],text:'The clinic, service yards and the eastern residential blocks.'},
{id:'civic',name:'Market / Roxy Parade',box:[16,60,97,81],text:'Commercial frontage joins the cinema, civic square and school road.'},
{id:'south',name:'South Row / Rail Ward',box:[3,80,97,98],text:'Firehouse, terraces, workshops and the broken rail embankment.'}
];
export const CITY_STREETS=[
{id:'Roxy Parade west',axis:'x',from:{x:14,y:71},to:{x:44,y:71},halfWidth:1},
{id:'Reservoir Road',axis:'x',from:{x:14,y:9},to:{x:44,y:9},halfWidth:0},
{id:'Reservoir north link',axis:'y',from:{x:29,y:9},to:{x:29,y:20},halfWidth:0},
{id:'Reservoir east link',axis:'y',from:{x:44,y:9},to:{x:44,y:20},halfWidth:0},
{id:'West Market link',axis:'x',from:{x:14,y:61},to:{x:29,y:61},halfWidth:1},
{id:'West Gate continuation',axis:'y',from:{x:14,y:52},to:{x:14,y:71},halfWidth:1},
{id:'Cedar west connection',axis:'x',from:{x:10,y:52},to:{x:14,y:52},halfWidth:0},
{id:'Rail Ward lane',axis:'x',from:{x:14,y:95},to:{x:54,y:95},halfWidth:0},
{id:'South Row east return',axis:'y',from:{x:54,y:83},to:{x:54,y:95},halfWidth:0},
{id:'Hospital Row',axis:'x',from:{x:64,y:50},to:{x:81,y:50},halfWidth:0},
{id:'Hospital service link',axis:'y',from:{x:79,y:50},to:{x:79,y:61},halfWidth:0},
{id:'Meridian service lane',axis:'x',from:{x:45,y:17},to:{x:73,y:17},halfWidth:0},
{id:'Meridian west approach',axis:'y',from:{x:46,y:17},to:{x:46,y:20},halfWidth:0}
];
const intersects=(a,b,p=.35)=>a.minX<b.maxX+p&&a.maxX>b.minX-p&&a.minY<b.maxY+p&&a.maxY>b.minY-p;
const box=(x,y,w,d)=>({minX:x-w,maxX:x,minY:y-d,maxY:y});
const segmentHits=(a,b,r,p=.55)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*4);for(let k=0;k<=n;k++){const t=n?k/n:0,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;if(x>r.minX-p&&x<r.maxX+p&&y>r.minY-p&&y<r.maxY+p)return true;}return false;};
export function completeCity(world,bounds){
 const original=[...world.structures],reserved=[...original.flatMap(s=>s.path??[]),...FIRST_WALK_ROUTE,...OBJECTIVES,...TOWN_STORIES,...FIELD_FINDS];
 const roads=[...buildTownPlan().layout.streets,...buildChapterPlan().layout.streets,...buildCityPlan().layout.streets,...CITY_STREETS,...Object.entries(civicRoutes).flatMap(([id,points])=>points.slice(1).map((p,i)=>({id,from:{x:points[i][0],y:points[i][1]},to:{x:p[0],y:p[1]},halfWidth:0})))];
 const originalPaths=original.flatMap(s=>(s.path??[]).slice(1).map((p,i)=>[s.path[i],p]));
 const parking=PARKED_VEHICLES.map(p=>({minX:p.x-(p.kind==='vehicle-ew'?1.32:.57),maxX:p.x,minY:p.y-(p.kind==='vehicle-ew'?.57:1.32),maxY:p.y}));
 const walls=(world.wallSegments??[]).map(p=>({minX:p.x-.7,maxX:p.x+.7,minY:p.y-.7,maxY:p.y+.7}));
 const structures=[],rejected=[],paths=[];
 const add=(id,label,x,y,w,d,asset,roadY,district,cityArt=null)=>{
  const r=box(x,y,w,d),door={x:x-w*.5,y:y+.6},path=roadY>y?[{x:door.x,y:roadY},door]:[{x:x+.8,y:roadY},{x:x+.8,y:door.y},door];
  const checks=[()=>(r.minX<2.5),()=>(r.maxX>97),()=>(r.minY<5),()=>(r.maxY>97),()=>(Math.hypot(x-w/2-50,y-d/2-50)<13),()=>(world.structures.some(s=>intersects(r,bounds(s)))),()=>(walls.some(b=>intersects(r,b))||parking.some(b=>intersects(r,b))||path.slice(1).some((p,i)=>parking.some(b=>segmentHits(path[i],p,b,.38)))),()=>(roads.some(s=>segmentHits(s.from,s.to,r,(s.halfWidth??1)+1))),()=>(originalPaths.some(([a,b])=>segmentHits(a,b,r))),()=>(paths.some(([a,b])=>segmentHits(a,b,r))),()=>(reserved.some(p=>p.x>r.minX-.65&&p.x<r.maxX+.65&&p.y>r.minY-.65&&p.y<r.maxY+.65)),()=>(path.slice(1).some((p,i)=>world.structures.some(s=>segmentHits(path[i],p,bounds(s),.3))))];if(checks.some(f=>f())){rejected.push(id);return;}
  const s={id,label,x,y,w,d,asset,type:cityArt===null?'townBuilding':'cityAtlasBuilding',cityArt,district:'completed',neighbourhood:district,door,path,collisionBounds:{minX:-w,maxX:0,minY:-d,maxY:0}};
  world.structures.push(s);structures.push(s);for(let i=1;i<path.length;i++)paths.push([path[i-1],path[i]]);
 };
 // North terrace, with short approaches to the new reservoir road.
 for(const [i,x]of [19,25,36,42].entries())add('reservoir-front-'+i,(i+1)+' Reservoir Road',x,7.8,4.2,2.7,i%2?'townHouseBrick':'townHousePlaster',9,'Reservoir Quarter');
 for(const [i,y]of [14,26,30,42,46,58].entries())add('west-residential-'+i,(71+i)+' North Link',14.6,y,2.4,3,'townHouseBrick',[20,20,36,36,52,52][i],'Ash / Birch / Cedar');
 // Hand-authored infill streets; candidates must leave every existing route clear.
 for(const [row,y,roadY]of [[0,18,20],[1,34,36],[2,50,52]])for(const [i,x]of [14.6,21.5,38,42].entries())add('terrace-infill-'+row+'-'+i,(20+row*4+i)+' Terrace',x,y,x===14.6?2.4:3.1,2.4,(row+i)%2?'townHouseBrick':'townHousePlaster',roadY,'Ash / Birch / Cedar');
 for(const [i,x]of [48,54,60,66,72,78,84,90].entries())add('ash-rear-'+i,(51+i)+' Ash Street',x,18,4.4,2.3,i%2?'townHouseBrick':'townHousePlaster',20,'Eastbank');
 for(const [i,x]of [49,55,61,68,75,82,89].entries())add('birch-front-'+i,(61+i)+' East Birch',x,34,4.4,2.5,i%2?'townHouseBrick':'townHousePlaster',36,'Eastbank');
 for(const [i,x]of [20,26,35,41,47,53].entries())add('market-infill-'+i,['West Market Books','Morrow Bakery','Needle & Thread','Cedar Records','The Evening Post','Roxy Outfitters'][i],x,69,4,1.15,['townCornerShop','townPharmacy','townLaundrette','townHardware'][i%4],71,'Market / Roxy Parade');
 for(const [i,x]of [20,26,32,38,44,50].entries())add('rail-warehouse-'+i,['Parcel Depot','Signal Stores','Engine Workshop','Rail Supply','Old Cold Store','Night Freight Office'][i],x,93.8,4.7,2.1,'townHardware',95,'South Row / Rail Ward',5);
 for(const [i,y]of [58,64,69].entries())add('westgate-shops-'+i,['Quarry Provisions','Last Stop Repairs','West Gate Florist'][i],12,y,4,2.5,['townCornerShop','townHardware','townPharmacy'][i],y===58?61:71,'Market / Roxy Parade');
 for(const [row,y,roadY]of [[0,47.8,50],[1,54,50]])for(const [i,x]of [69,75,81].entries())add('hospital-row-'+row+'-'+i,['Eastbank Dispensary','Ward Staff Lodgings','Hospital Records','Night Porter Stores','Eastbank Tailor','Eastbank Post Office'][row*3+i],x,y,4.5,2.4,['townPharmacy','townHouseBrick','townHardware'][i],roadY,'Eastbank');
 // Substantial skyline pieces and distinct commercial architecture.
 for(const [id,label,x,y,w,d,art,roadY,district]of [
 ['meridian-west','Meridian Records House',48.5,14.5,3,7,0,17,'Meridian CBD'],
 ['meridian-east','Meridian Apartments',74,14.5,4.2,4,2,17,'Meridian CBD'],
 ['eastbank-lodge','Eastbank Boarding House',96,14.5,5,7,4,20,'Meridian CBD'],
 ['roxy-arcade','Roxy Covered Arcade',58,65.5,5,3,3,67,'Market / Roxy Parade'],
 ['south-department','South Row Department Store',59,91,4,6,1,95,'South Row / Rail Ward'],
 ['westgate-boarding','West Gate Boarding House',10.5,67.5,7,4,4,71,'Market / Roxy Parade']])add(id,label,x,y,w,d,'townCornerShop',roadY,district,art);
 // Complete the remaining street frontage, preserving each old doorway and story socket.
 for(const [roadY,x0,x1,name]of [[20,15,94,'Ash'],[36,15,91,'Birch'],[52,15,40,'Cedar'],[61,16,91,'Market'],[71,16,91,'Parade'],[83,16,52,'South Row']])for(const side of [-1,1])for(let x=x0;x<=x1;x+=3.8){const y=roadY+(side<0?-2.2:5.1),index=structures.length;add('frontage-'+roadY+'-'+side+'-'+Math.round(x*10),(100+index)+' '+name,x,y,2.8,2.3,roadY===61||roadY===71?['townCornerShop','townHardware','townPharmacy','townLaundrette'][index%4]:index%2?'townHouseBrick':'townHousePlaster',roadY,roadY===61||roadY===71?'Market / Roxy Parade':'Ash / Birch / Cedar');}
 for(const s of world.structures){const institution={clinic:'townClinic',school:'townSchool','police-station':'townPolice',firehouse:'townFirehouse'}[s.id];if(institution){s.type='townBuilding';s.asset=institution;}if(['meridian-tower','meridian-west'].includes(s.id)){s.type='townBuilding';s.asset='townTowerOffice';delete s.cityArt;}if(s.id==='meridian-annex'){s.type='townBuilding';s.asset='townTowerApartments';delete s.cityArt;}if(s.asset==='townTowerOffice'||s.asset==='townTowerApartments')s.renderHeight=buildingCacheBounds(s).top;}
 const frontages=broadenTownFrontages(world,bounds,roads,reserved);
 const gateHomes=refreshGateHomes(world,bounds);
 const westCourts=westernCourtSlabs(world.structures,bounds,roads);
 const united=compileStreetLayout({streets:[...roads,...URBAN_STREETS,...CIVIC_STREETS].map((r,i)=>({...r,id:r.id+':finish:'+i,axis:r.from.x===r.to.x?'y':'x'}))});
 const junctions=[[14,61],[14,71],[14,83],[14,95],[29,61],[10,52]],junctionGround=fringeStreetGround({...united,cells:united.cells.filter(c=>junctions.some(([x,y])=>Math.abs(c.x-x)<=3&&Math.abs(c.y-y)<=3))});
 // Only new parcels and access paths displace old procedural clutter.
 for(const field of ['trees','props','fencePosts'])world[field]=(world[field]??[]).filter(p=>!structures.some(s=>intersects(bounds(s),{minX:p.x-.8,maxX:p.x+.8,minY:p.y-.8,maxY:p.y+.8},.7))&&!paths.some(([a,b])=>segmentHits(a,b,{minX:p.x-.5,maxX:p.x+.5,minY:p.y-.5,maxY:p.y+.5},.6))&&!CITY_STREETS.some(s=>segmentHits(s.from,s.to,{minX:p.x-.4,maxX:p.x+.4,minY:p.y-.4,maxY:p.y+.4},(s.halfWidth??0)+.8)));
 return{structures,rejected,frontages,gateHomes,streetLayout:united,westCourts,junctionGround,roads:CITY_STREETS,districts:CITY_DISTRICTS,signs:[{x:30,y:10.6,text:'RESERVOIR ROAD · BRIDGE LOST'},{x:20,y:62.8,text:'WEST MARKET'},{x:30,y:96.4,text:'RAIL WARD · NO THROUGH ROAD'},{x:46,y:18.5,text:'MERIDIAN CBD'}]};
}
export function completedCityGround(plan){
 const chunks=new Map(),add=(s,stage)=>{const x=Math.floor(s.x0/8)*8,y=Math.floor(s.y0/8)*8,k=stage+':'+x+','+y;if(!chunks.has(k))chunks.set(k,{x,y,stage,cells:[],slabs:[]});chunks.get(k).slabs.push(s);};
 for(const s of plan.westCourts??[])add(s,1);
 for(const s of fringeStreetGround({...compileStreetLayout({streets:CITY_STREETS}),lots:[]}))add(s,1);
 for(const s of plan.structures){const b=s.collisionBounds;add({x0:s.x+b.minX-.15,y0:s.y+b.minY-.15,x1:s.x+.15,y1:s.y+.3,material:'concrete',fill:'#646b63'},1);for(let i=1;i<s.path.length;i++){const a=s.path[i-1],b=s.path[i],n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*3);for(let k=0;k<n;k++){const t=(k+.5)/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;add({x0:x-.32,y0:y-.32,x1:x+.32,y1:y+.32,material:'concrete',fill:'#797e72'},2);}}}
 for(const s of plan.junctionGround??[])add(s,3);
 return [...chunks.values()].map(c=>({...c,altered:Object.fromEntries(['restraint','compulsion'].map(k=>[k,alteredFringeGround(c.slabs,{cells:[]},k)]))}));
}
const atlasCache=new WeakMap();
function atlasFrames(image){
 let frames=atlasCache.get(image);if(frames)return frames;frames=[];
 for(let i=0;i<6;i++){const c=document.createElement('canvas');const split=Math.round(image.height*575/1024),sourceY=i<3?0:split;c.width=image.width/3;c.height=i<3?split:image.height-split;const g=c.getContext('2d');g.drawImage(image,i%3*c.width,sourceY,c.width,c.height,0,0,c.width,c.height);
 const pixels=g.getImageData(0,0,c.width,c.height),d=pixels.data;let x0=c.width,x1=0,y0=c.height,y1=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const n=(y*c.width+x)*4;if(d[n+3]<100){d[n+3]=0;continue;}x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 g.putImageData(pixels,0,0);let sum=0,count=0;for(let y=y1-2;y<=y1;y++)for(let x=x0;x<=x1;x++)if(d[(y*c.width+x)*4+3]>=160){sum+=x;count++;}
 frames.push({canvas:c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,pin:count?sum/count:(x0+x1)/2});
 }atlasCache.set(image,frames);return frames;
}
const cityGeometry=new WeakMap();
function cityAtlasBuildingGeometry(s,image){if(!image)return{left:s.w*32,right:s.d*32,top:512,bottom:0};const old=cityGeometry.get(s);if(old?.image===image&&old.w===s.w&&old.d===s.d&&old.art===s.cityArt)return old.q;const p=atlasFrames(image)[s.cityArt??0],scale=(s.w+s.d)*32/p.w,q=projectedGeometry(p,CITY_PERSPECTIVE[s.cityArt??0],scale,p.pin,p.y+p.h);cityGeometry.set(s,{image,w:s.w,d:s.d,art:s.cityArt,q});return q;}
export function drawCityAtlasBuilding(g,x,y,s,image,event={}){if(!image)return;const q=cityAtlasBuildingGeometry(s,image);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(event.intensity>.001)g.globalAlpha*=1-event.intensity*.1;drawProjectedCutout(g,x,y,q.profile.canvas,q,'city:'+s.cityArt+':'+q.scale);g.restore();}

export function cityAtlasBuildingBounds(s,image){const q=cityAtlasBuildingGeometry(s,image);return{left:q.left,right:q.right,top:q.top,bottom:q.bottom};}
