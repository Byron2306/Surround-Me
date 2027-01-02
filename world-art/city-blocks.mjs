import {compileStreetLayout} from './street-layout.mjs?v=20270102-institution-bosses-1';
import {fringeStreetGround,alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-institution-bosses-1';
export const CITY_AREAS=[{minX:10,maxX:55,minY:75,maxY:95},{minX:10,maxX:17,minY:69,maxY:85},{minX:44,maxX:95,minY:62.5,maxY:80}];
export const inCityArea=(x,y)=>CITY_AREAS.some(b=>x>=b.minX&&x<=b.maxX&&y>=b.minY&&y<=b.maxY);
const streets=[
 {id:'South Row',axis:'x',from:{x:14,y:83},to:{x:54,y:83},halfWidth:1},
 {id:'West Gate Road',axis:'y',from:{x:14,y:71},to:{x:14,y:83},halfWidth:1},
 {id:'Gate Road junction',axis:'x',from:{x:14,y:71},to:{x:20,y:71},halfWidth:1},
 {id:'Roxy Lane',axis:'y',from:{x:54,y:71},to:{x:54,y:83},halfWidth:0},
];
const make=(id,label,asset,x,y,w,d,roadY,district)=>({id,label,asset,x,y,w,d,type:'townBuilding',district:'city',artStatus:'candidate',
 collisionBounds:{minX:-w,maxX:0,minY:-d,maxY:0},door:{x:x-w/2,y:y+.5},
 path:[{x:x-w/2,y:roadY},{x:x-w/2,y:y+.5}],parcel:{minX:x-w-.25,maxX:x+.25,minY:y-d-.25,maxY:y+.75},neighbourhood:district});
export function buildCityPlan(){
 const homes=[];for(const [row,y]of [79,90.5].entries())for(const [i,x]of [20,26,32,38,44,50].entries()){
  const s=make(`south-row-${row}-${i}`,`${i*2+row+1} South Row`,(i+row)%2?'townHouseBrick':'townHousePlaster',x,y,4.5,3.5,83,'South Row');
  if(row)s.path=[{x:x+.65,y:83},{x:x+.65,y:s.door.y},s.door];homes.push(s);
 }
 const shops=[
  ...[64,69,81,86,91].map((x,i)=>make(`chapel-arcade-${i}`,['Chapel Grocer','Chapel Pharmacy','Arcade Hardware','Arcade Laundry','Arcade Provisions'][i],['townCornerShop','townPharmacy','townHardware','townLaundrette','townCornerShop'][i],x,65.7,4.2,2.4,67,'Chapel Arcade')),
  ...[[69,4],[85,4.8],[89.5,3.4]].map(([x,w],i)=>make(`main-frontage-${i}`,['Roxy Repair Shop','Civic Laundry','School Road Store'][i],['townHardware','townLaundrette','townCornerShop'][i],x,77.8,w,3.5,71,'Main Street')),
  ...[50.5,55].map((x,i)=>make(`main-kiosk-${i}`,['Chapel Ticket Office','Municipal Collection Office'][i],'townCornerShop',x,69,3.6,1,71,'Main Street')),
 ];
 // South-side storefronts have access along the east wall and the front pavement.
 for(const s of shops.filter(s=>s.id.startsWith('main-frontage'))){const side=s.id==='main-frontage-2'?85.6:s.x+.65;s.path=[{x:side,y:71},{x:side,y:s.door.y},s.door];}
 const signs=[{x:19,y:85.4,text:'SOUTH ROW'},{x:14,y:73.5,text:'WEST GATE ROAD'},{x:61,y:66.5,text:'CHAPEL ARCADE'},{x:49,y:73.8,text:'ROXY PARADE'}];
 const lamps=[...[19,31,43].map(x=>({x,y:85.6})),...[48,52.5,66,74,84].map(x=>({x,y:73.4}))];
 const hazePools=[{x:54,y:71,radius:4.5,density:.22,pulse:1.2},{x:68,y:68,radius:4.5,density:.22,pulse:1.4},{x:31,y:83,radius:6,density:.18,pulse:1.1}];
 return{homes,shops,lamps,hazePools,buildings:[...homes,...shops],layout:compileStreetLayout({streets}),signs};
}
const overlap=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minY<b.maxY&&a.maxY>b.minY;
export function prepareCityBlocks(world,bounds,plan=buildCityPlan()){
 world.structures=world.structures.filter(s=>s.district||s.type==='civicLandmark'||s.type==='governedHouseA'||!CITY_AREAS.some(a=>overlap(a,bounds(s))));
 for(const field of ['props','trees','fencePosts'])world[field]=(world[field]??[]).filter(p=>!inCityArea(p.x,p.y));
 world.structures.push(...plan.buildings);return plan;
}
export function buildCityGround(plan=buildCityPlan()){
 const map=new Map(),add=(s,stage)=>{const x=Math.floor(s.x0/8)*8,y=Math.floor(s.y0/8)*8,k=stage+':'+x+','+y;if(!map.has(k))map.set(k,{x,y,stage,cells:[],slabs:[]});map.get(k).slabs.push(s);};
 for(const b of CITY_AREAS.slice(0,2))for(let x=Math.ceil(b.minX);x<b.maxX;x++)for(let y=Math.ceil(b.minY);y<b.maxY;y++)add({x0:x,y0:y,x1:x+1,y1:y+1,fill:'#41473d',material:'dead_grass'},0);
 for(const s of fringeStreetGround({...plan.layout,lots:[]},null,null,[]))add(s,1);
 for(const s of plan.buildings)add({x0:s.x-s.w-.1,y0:s.y-s.d-.1,x1:s.x+.1,y1:s.y+.25,fill:'#696f65',material:'concrete'},1);
 for(const s of plan.buildings)for(let i=1;i<s.path.length;i++){const a=s.path[i-1],b=s.path[i],steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*4));for(let n=0;n<steps;n++){
  const x=a.x+(b.x-a.x)*(n+.5)/steps,y=a.y+(b.y-a.y)*(n+.5)/steps;
  // Preserve all existing road centres and the first-walk route.
  if([61,67,71,83].some(r=>Math.abs(y-r)<1.6)||Math.abs(x-58)<1.6||Math.abs(x-72)<1.6||Math.abs(x-82)<1.6||Math.abs(x-76)<.6)continue;
  add({x0:x-.3,y0:y-.3,x1:x+.3,y1:y+.3,fill:'#797e72',material:'concrete'},2);
 }}
 return [...map.values()].sort((a,b)=>a.stage-b.stage).map(c=>({...c,altered:Object.fromEntries(['restraint','compulsion'].map(k=>[k,alteredFringeGround(c.slabs,{cells:[]},k)]))}));
}
