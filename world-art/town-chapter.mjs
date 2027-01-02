import {compileStreetLayout} from './street-layout.mjs?v=20270102-playthrough-polish-1';
import {fringeStreetGround,alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-playthrough-polish-1';
export const CHAPTER_START={x:50,y:60};
export const CHAPTER_AREAS=[
 {minX:66,maxX:82,minY:44,maxY:54},
 {minX:44,maxX:98,minY:10,maxY:39},
 {minX:65,maxX:90,minY:39,maxY:44},
 {minX:90,maxX:98,minY:18,maxY:74},
 {minX:80,maxX:91,minY:40,maxY:54},
 {minX:87,maxX:98,minY:69,maxY:90},
 {minX:73,maxX:81,minY:81,maxY:90},
 {minX:61,maxX:90,minY:91,maxY:98},
 {minX:81,maxX:91,minY:85,maxY:92},
];
export const inChapterArea=(x,y)=>CHAPTER_AREAS.some(a=>x>=a.minX&&x<=a.maxX&&y>=a.minY&&y<=a.maxY);
export const CHAPTER_ROADS=[
 {id:'East Ash Street',axis:'x',from:{x:44,y:20},to:{x:94,y:20},halfWidth:1},
 {id:'East Birch Street',axis:'x',from:{x:63,y:36},to:{x:94,y:36},halfWidth:1},
 {id:'East Avenue',axis:'y',from:{x:94,y:20},to:{x:94,y:71},halfWidth:1},
 {id:'Market extension',axis:'x',from:{x:88,y:61},to:{x:94,y:61},halfWidth:1},
 {id:'School approach',axis:'x',from:{x:86,y:71},to:{x:94,y:71},halfWidth:1},
 {id:'Clinic approach',axis:'x',from:{x:86,y:52},to:{x:94,y:52},halfWidth:0},
 {id:'Memorial walk',axis:'x',from:{x:72,y:88},to:{x:82,y:88},halfWidth:0},
 {id:'Waterworks access',axis:'x',from:{x:82,y:88},to:{x:88,y:88},halfWidth:0},
 {id:'Old crossing',axis:'x',from:{x:64,y:95},to:{x:86,y:95},halfWidth:0},
 {id:'Crossing east path',axis:'y',from:{x:86,y:88},to:{x:86,y:95},halfWidth:0},
];
const building=(id,label,asset,x,y,w,d,extra={})=>({type:'townBuilding',id,label,asset,x,y,w,d,
 district:'chapter',artStatus:'candidate',collisionBounds:{minX:-w,maxX:0,minY:-d,maxY:0},...extra});
export function buildChapterPlan(){
 const homes=[14,26].flatMap((y,row)=>[52,62,72,82].map((x,col)=>{
  const n=19+row*4+col,door={x:x-1.8,y:y+.5};
  const path=row===0?[{x:door.x,y:20},{...door}]:[{x:x+.7,y:20},{x:x+.7,y:door.y},{...door}];
  return building(`east-home-${n}`,`${n} Ash Street`,n%2?'townHouseBrick':'townHousePlaster',x,y,3.75,3,
   {door,path,parcel:{minX:x-4.5,maxX:x+1.2,minY:y-3.5,maxY:y+1.2}});
 }));
 // Close the ten-unit gaps on Ash, then form a second complete street block.
 for(const [row,y]of [14,26].entries())for(const x of [57,67,77,87]){
  const n=homes.length+19,door={x:x-1.8,y:y+.5};
  homes.push(building(`infill-ash-${n}`,`${n} Ash Street`,n%2?'townHouseBrick':'townHousePlaster',x,y,3.75,3,
   {door,path:row===0?[{x:door.x,y:20},door]:[{x:x+.7,y:20},{x:x+.7,y:door.y},door],
    parcel:{minX:x-4.1,maxX:x+.9,minY:y-3.4,maxY:y+1}}));
 }
 for(const [row,columns]of [[0,[67,73,79,85,90]],[1,[70,76,82,88]]])for(const x of columns){
  const y=row?43:30,n=homes.length+19,door={x:x-1.8,y:y+.5};
  homes.push(building(`infill-birch-${n}`,`${n} East Birch Street`,n%2?'townHouseBrick':'townHousePlaster',x,y,3.75,3,
   {door,path:row?[{x:x+.7,y:36},{x:x+.7,y:door.y},door]:[{x:door.x,y:36},door],
    parcel:{minX:x-4.1,maxX:x+.9,minY:y-3.4,maxY:y+1}}));
 }
 const shops=[
  building('birch-provisions','Birch Provisions','townCornerShop',52,32.5,3.5,2.5),
  building('birch-repairs','Birch Repair Shop','townHardware',58,32.5,3.5,2.5),
  building('market-east-wash','East Avenue Laundry','townLaundrette',89,57.5,3,2),
 ];
 for(const s of shops){s.door={x:s.x-s.w/2,y:s.y+.5};s.path=[{x:s.door.x,y:s.y>50?61:36},s.door];
  s.parcel={minX:s.x-s.w-.5,maxX:s.x+.6,minY:s.y-s.d-.5,maxY:s.y+1};}
 const landmarks=[
  building('clinic','Eastbank Clinic','townPharmacy',89,48,5.5,4,{door:{x:86.25,y:48.5},path:[{x:94,y:52},{x:86.25,y:52},{x:86.25,y:48.5}]}),
  building('school','Municipal School','townCornerShop',95,79,5,3.5,{door:{x:92.5,y:79.5},path:[{x:94,y:71},{x:96,y:71},{x:96,y:79.5},{x:92.5,y:79.5}]}),
  building('school-annex','School Workshop','townHardware',95,87,4,3),
 ];
 const signs=[{x:56,y:22.3,text:'EAST ASH STREET'},{x:60,y:38.3,text:'EAST BIRCH STREET'},{x:95.8,y:37,text:'EAST AVENUE'},
 {x:92,y:53.8,text:'EASTBANK CLINIC'},{x:95.9,y:73.5,text:'MUNICIPAL SCHOOL'},
 {x:77,y:87,text:'MEMORIAL GARDEN'},{x:71,y:96.7,text:'OLD CROSSING'}];
 const mailboxes=homes.map(s=>({x:s.x+.45,y:s.y+.65}));
 const lamps=[...Array.from({length:8},(_,i)=>({x:49+i*6,y:22.7})),
  ...Array.from({length:8},(_,i)=>({x:49+i*6,y:38.7})),
  ...Array.from({length:5},(_,i)=>({x:91.6,y:44+i*5}))];
 return {homes,shops,landmarks,mailboxes,lamps,buildings:[...homes,...shops,...landmarks],layout:compileStreetLayout({streets:CHAPTER_ROADS}),signs};
}
export function prepareChapterWorld(world,bounds,plan=buildChapterPlan()){
 const overlap=b=>CHAPTER_AREAS.some(a=>b.minX<a.maxX&&b.maxX>a.minX&&b.minY<a.maxY&&b.maxY>a.minY);
 world.structures=world.structures.filter(s=>s.district==='residential'||s.district==='commercial'||s.district==='holdfast'||s.type==='civicLandmark'||!overlap(bounds(s)));
 for(const field of ['props','trees','fencePosts'])world[field]=(world[field]??[]).filter(p=>{
  const r=p.collisionRadius??.6*(p.scale||p.height||1);return !overlap({minX:p.x-r,maxX:p.x+r,minY:p.y-r,maxY:p.y+r});
 });
 world.structures.push(...plan.buildings);return plan;
}
export function buildChapterGround(plan=buildChapterPlan()){
 const chunks=new Map();
 const add=(s,stage)=>{const x=Math.floor(s.x0/8)*8,y=Math.floor(s.y0/8)*8,k=`${stage}:${x},${y}`;
  if(!chunks.has(k))chunks.set(k,{x,y,stage,cells:[],slabs:[]});chunks.get(k).slabs.push(s);};
 for(const a of CHAPTER_AREAS)for(let x=a.minX;x<a.maxX;x++)for(let y=a.minY;y<a.maxY;y++)
  add({x0:x,y0:y,x1:x+1,y1:y+1,fill:'#454c42',material:'dead_grass'},0);
 for(const s of fringeStreetGround({...plan.layout,lots:[...plan.homes,...plan.shops].map(s=>({id:s.id,bounds:s.parcel}))},null,null,[]))add(s,1);
 for(const s of plan.buildings)for(let i=1;i<(s.path?.length??0);i++){
  const a=s.path[i-1],b=s.path[i],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*4));
  for(let j=0;j<n;j++){const x=a.x+(b.x-a.x)*(j+.5)/n,y=a.y+(b.y-a.y)*(j+.5)/n;
   if(plan.layout.cells.some(c=>c.role==='road'&&Math.abs(c.x-x)<.76&&Math.abs(c.y-y)<.76))continue;
   add({x0:x-.25,y0:y-.25,x1:x+.25,y1:y+.25,fill:'#7c8075',material:'concrete'},2);
  }
 }
 for(const s of plan.homes){
  const x=s.x-s.w,y=s.y-s.d;
  add({x0:x-.25,y0:y-.7,x1:s.x+.2,y1:y-.15,fill:'#55594a',material:'dirt'},1);
  for(let n=0;n<3;n++)add({x0:x+n*1.15,y0:y-.65,x1:x+n*1.15+.65,y1:y-.25,fill:n%2?'#5e6650':'#68705a'},2);
 }
 // Memorial paving and the crossing deck have visible geometry rather than invisible route locks.
 for(let x=74;x<80;x++)for(let y=82;y<87;y++)add({x0:x,y0:y,x1:x+1,y1:y+1,fill:(x+y)%2?'#666d62':'#71756b',material:'concrete'},1);
 for(let x=66;x<=85;x++)for(const y of [94.15,95.85])add({x0:x-.48,x1:x+.48,y0:y-.05,y1:y+.05,fill:'#9a9b89'},2);
 return [...chunks.values()].sort((a,b)=>a.stage-b.stage).map(c=>({...c,altered:Object.fromEntries(['restraint','compulsion'].map(k=>[k,alteredFringeGround(c.slabs,{cells:[]},k)]))}));
}
export function chapterLocation(x,y){
 if(y>91&&x>61)return 'Old Crossing · The circuit comes back to you';
 if(x>87&&y>68)return 'Municipal School · Follow the east wall to the courtyard';
 if(x>80&&y<54&&y>30)return 'Eastbank Clinic · Records and medicine';
 if(x>73&&x<81&&y>81&&y<89)return 'Memorial Garden · Leave room for what remains';
 if(x>45&&y<30)return 'East Ash Street · East Avenue links the clinic and school';
 if(x>90&&y<71)return 'East Avenue · Clinic north / school south';
 return null;
}
