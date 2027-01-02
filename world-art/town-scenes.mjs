import {drawStreetProp} from './street-props.mjs?v=20270102-street-perspective-1';
import {TOWN_STORIES} from './town-stories.mjs?v=20270102-street-perspective-1';
import {alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-street-perspective-1';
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
export function drawTownDetail(ctx,x,y,p,journey,image=null,vehicles=null,streetProps=null){
 return drawStreetProp(ctx,x,y,p.kind,streetProps,image,vehicles,p.variant??0);
}
