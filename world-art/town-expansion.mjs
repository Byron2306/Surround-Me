import {houseRoofGeometry, roofGeometryFor, roofWallPolygon, polygon, drawContinuousRoof} from './town-roofs.mjs?v=20270102-town-unified-1';
export {houseRoofGeometry};
import {compileStreetLayout} from './street-layout.mjs?v=20270102-town-unified-1';
import {fringeStreetGround, alteredFringeGround} from './validation/fringe-street.mjs?v=20270102-town-unified-1';

export const townAssetPaths = {
    townTowerOffice:'./assets/town/meridian-office-v2.webp',
    townTowerApartments:'./assets/town/meridian-apartments-v2.webp',
    townStoryProps:'./assets/town/story-props-v1.webp',
    townHousePlaster:'./assets/town/house-plaster-v1.webp',
    townHouseBrick:'./assets/town/house-brick-v1.webp',
    townCornerShop:'./assets/town/corner-shop-v1.webp',
    townPharmacy:'./assets/town/pharmacy-v1.webp',
    townHardware:'./assets/town/hardware-v1.webp',
    townLaundrette:'./assets/town/laundrette-v1.webp',
    townChapel:'./assets/town/holdfast-chapel-v1.webp',
    townGrass:'./assets/town/materials/verge-v1.webp',
    townDirt:'./assets/town/materials/soil-v1.webp',
};
export const townAreas = [
    {minX:2,maxX:43,minY:8,maxY:61},
    {minX:26,maxX:32,minY:59,maxY:71},
    {minX:29,maxX:91,minY:59,maxY:64},
    {minX:62,maxX:89,minY:53,maxY:59},
    {minX:69,maxX:75,minY:61,maxY:67},
];
export const inTownArea=(x,y)=>townAreas.some(a=>x>=a.minX&&x<=a.maxX&&y>=a.minY&&y<=a.maxY);
const overlap=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minY<b.maxY&&a.maxY>b.minY;
export const townBounds=s=>({minX:s.x-s.w,maxX:s.x,minY:s.y-s.d,maxY:s.y});
const streets = [
    ...[20,36,52].map((y,i)=>({id:['Ash Street','Birch Street','Cedar Street'][i],axis:'x',from:{x:10,y},to:{x:y===52?40:44,y},halfWidth:1})),
    ...[10,29,44].map(x=>({id:`North link ${x}`,axis:'y',from:{x,y:20},to:{x,y:x===10?52:x===44?36:71},halfWidth:1})),
    {id:'Market Street',axis:'x',from:{x:29,y:61},to:{x:88,y:61},halfWidth:1},
    {id:'Market east link',axis:'y',from:{x:72,y:61},to:{x:72,y:67},halfWidth:1},
];
export function buildTownPlan() {
    const layout=compileStreetLayout({streets});
    const homes=[];
    for(const [row,y] of [14,26,30,42,46,58].entries()) {
        for(const [col,x] of [19,26,39].entries()) {
            const n=row*3+col+1;
            const s={type:'townBuilding',id:`home-${n}`,label:`${n} ${['Ash','Ash','Birch','Birch','Cedar','Cedar'][row]} Street`,
                x,y,w:3.75,d:3,asset:n%2?'townHousePlaster':'townHouseBrick',district:'residential',
                spriteAnchor:{x:.60,y:.935},artStatus:'candidate',
                collisionBounds:{minX:-3.75,maxX:0,minY:-3,maxY:0}};
            const roadY=[20,20,36,36,52,52][row];
            // South-side homes are approached along their east wall, then around the front.
            const door={x:x-1.8,y:y+.45};
            const path=row%2===0 ? [{x:door.x,y:roadY},{x:door.x,y:door.y}]
                : [{x:col===0?26.65:x+.65,y:roadY},{x:col===0?26.65:x+.65,y:door.y},{x:door.x,y:door.y}];
            homes.push({...s,door,path,parcel:{minX:x-4.5,maxX:x+1.2,minY:y-3.5,maxY:y+1.2}});
        }
    }
    for(const [row,y]of [14,26,30,42,46,58].entries())for(const [col,x,w]of [[0,6.25,3.25],[1,22.25,3.25],[2,35.25,2.75]]){
        const roadY=[20,20,36,36,52,52][row],door={x:x-w*.5,y:y+.45},end=col===1?26.65:col===2?32:7;
        const path=row%2===0?(col===0?[{x:10,y:roadY},{x:door.x,y:roadY},door]:[{x:door.x,y:roadY},door]):[...(col===0?[{x:10,y:roadY}]:[]),{x:end,y:roadY},{x:end,y:door.y},door];
        homes.push({type:'townBuilding',id:'terrace-'+row+'-'+col,label:(row+1)+String.fromCharCode(65+col)+' '+['Ash','Ash','Birch','Birch','Cedar','Cedar'][row]+' Terrace',
            x,y,w,d:3,asset:(row+col)%2?'townHouseBrick':'townHousePlaster',district:'residential',artStatus:'candidate',
            collisionBounds:{minX:-w,maxX:0,minY:-3,maxY:0},door,path,parcel:{minX:x-w-.15,maxX:x+.15,minY:y-3.25,maxY:y+.9}});
    }
    const shops=[65,71,77,83].map((x,i)=>({
        type:'townBuilding',id:`shop-${i+1}`,label:['Corner Grocer','Pharmacy','Hardware','Laundrette'][i],
        x,y:57.5,w:3,d:2,asset:['townCornerShop','townPharmacy','townHardware','townLaundrette'][i],district:'commercial',
        spriteAnchor:{x:.65,y:.97},artStatus:'candidate',
        collisionBounds:{minX:-3,maxX:0,minY:-2,maxY:0},
        door:{x:x-1.5,y:58},path:[{x:x-1.5,y:61},{x:x-1.5,y:58}],
        parcel:{minX:x-3.5,maxX:x+1,minY:54.5,maxY:59},
    }));
    const buildings=[...homes,...shops];
    const signs=[...streets.slice(0,3).map(s=>({x:12,y:s.from.y+2.4,text:s.id.toUpperCase()})),
        {x:46,y:63.4,text:'MARKET STREET'},
        ...shops.map(s=>({x:s.door.x,y:59,text:s.label.toUpperCase()}))];
    return {layout,homes,shops,buildings,signs};
}
export function prepareTownExpansion(world,structureBounds,plan=buildTownPlan()) {
    const authored=b=>townAreas.some(a=>overlap(a,b));
    world.structures=world.structures.filter(s=>isHoldfastStructure(s)||!authored(structureBounds(s)));
    for(const field of ['props','trees','fencePosts']) {
        world[field]=(world[field]??[]).filter(p=>{
            const r=p.collisionRadius??(field==='trees'?.6*(p.height||1):.6*(p.scale||1));
            return !authored({minX:p.x-r,maxX:p.x+r,minY:p.y-r,maxY:p.y+r});
        });
    }
    world.structures.push(...plan.buildings);
    return plan;
}
export function buildTownGround(plan=buildTownPlan()) {
    const map=new Map();
    const add=(slab,stage=0)=>{
        const x=Math.floor(slab.x0/8)*8,y=Math.floor(slab.y0/8)*8,k=`${stage}:${x},${y}`;
        if(!map.has(k)) map.set(k,{x,y,stage,slabs:[]});
        map.get(k).slabs.push(slab);
    };
    // Authored turf replaces unrelated procedural terrain underneath each block.
    for(const a of [townAreas[0],townAreas[2],townAreas[3]]) for(let x=a.minX;x<a.maxX;x++) for(let y=a.minY;y<a.maxY;y++)
        add({x0:x,y0:y,x1:x+1,y1:y+1,fill:'#41483d',material:((x*13+y*7)%11===0?'dirt':'dead_grass')});
    // A muted paved Holdfast courtyard replaces the legacy brown tile floor.
    for(let x=40;x<62;x++)for(let y=40;y<61;y++)if(Math.hypot(x+.5-50,y+.5-50)<10.5)
        add({x0:x,y0:y,x1:x+1,y1:y+1,fill:(x+y)%2?'#646762':'#6c7069',material:'concrete'});
    const lots=plan.buildings.map(s=>({id:s.id,bounds:s.parcel}));
    for(const slab of fringeStreetGround({...plan.layout,lots},null,null,[])) add(slab,1);
    for(const s of plan.buildings) {
        for(let i=1;i<s.path.length;i++) {
            const a=s.path[i-1],b=s.path[i];
            const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*4));
            for(let n=0;n<steps;n++) {
                const x=a.x+(b.x-a.x)*(n+.5)/steps,y=a.y+(b.y-a.y)*(n+.5)/steps;
                if(plan.layout.cells.some(c=>c.role==='road' && Math.abs(c.x-x)<.76 && Math.abs(c.y-y)<.76))continue;
                add({x0:x-.25,y0:y-.25,x1:x+.25,y1:y+.25,fill:'#77796e',material:'concrete'},2);
            }
        }
    }
    return [...map.values()].sort((a,b)=>a.stage-b.stage).map(c=>({...c,cells:[],altered:Object.fromEntries(['restraint','compulsion'].map(side=>[side,alteredFringeGround(c.slabs,{cells:[]},side)]))}));
}
export function townLocation(x,y) {
    if(Math.hypot(x-50,y-50)<11)return 'The Holdfast · Chapel / Archive / Workshop / Quarters';
    if(y<65&&x>62) return 'Market Street · Grocer / Pharmacy / Hardware / Laundrette';
    if(y<62&&x<44) return 'North Suburb · Ash / Birch / Cedar Streets';
    return null;
}
// Contact points measured on the immutable source sprites, normalized to their canvas.
// Each facade is corrected separately; shared vertical corners remain continuous.
const CONTACTS={
 townTowerOffice:{contact:{x:476/627,y:1241/1254},left:{x:91/627,y:1224/1254},right:{x:581/627,y:1204/1254}},
 townTowerApartments:{contact:{x:413/627,y:1241/1254},left:{x:66/627,y:1226/1254},right:{x:528/627,y:1212/1254}},
 townHousePlaster:{contact:{x:.598,y:.933},left:{x:.055,y:.853},right:{x:.958,y:.761}},
 townHouseBrick:{contact:{x:.600,y:.894},left:{x:.040,y:.849},right:{x:.960,y:.747}},
 townCornerShop:{contact:{x:.678,y:.969},left:{x:.035,y:.837},right:{x:.960,y:.815}},
 townPharmacy:{contact:{x:.735,y:.970},left:{x:.055,y:.860},right:{x:.945,y:.830}},
 townHardware:{contact:{x:.780,y:.810},left:{x:.025,y:.810},right:{x:.975,y:.740}},
 townLaundrette:{contact:{x:.800,y:.865},left:{x:.025,y:.830},right:{x:.980,y:.740}},
 townChapel:{contact:{x:.526,y:.991},left:{x:.076,y:.942},right:{x:.925,y:.857}},
};
export function buildingFaceTransforms(asset,w,d) {
 const points=CONTACTS[asset];
 if(!points)throw new Error('Uncalibrated building asset: '+asset);
 const eave={townHouseBrick:.570,townHousePlaster:.600,townCornerShop:.375,townPharmacy:.290,townHardware:.295,townLaundrette:.320}[asset];
 const roof=roofGeometryFor({asset,w,d,spriteContactY:points.contact.y});
 const vertical=roof&&eave?roof.wallHeight/(points.contact.y-eave):asset==='townTowerOffice'?Math.max(620,(w+d)*48):asset==='townTowerApartments'?Math.max(550,(w+d)*43):(w+d)*32;
 const face=(source,x,y)=>({source,a:x/(source.x-points.contact.x),
  b:(y-vertical*(source.y-points.contact.y))/(source.x-points.contact.x),c:0,d:vertical});
 return {contact:points.contact,left:face(points.left,-w*32,-w*16),right:face(points.right,d*32,-d*16)};
}
function paintTownBuilding(ctx,sx,sy,s,image,event) {
 if(!image)return;
 const {contact,left,right}=buildingFaceTransforms(s.asset,s.w,s.d);
 const roof=roofGeometryFor({...s,spriteContactY:contact.y});
 ctx.save();ctx.translate(sx,sy);
 if(event.intensity>.001&&event.polarity==='restraint')ctx.filter=`saturate(${1-event.intensity*.65})`;
 if(event.intensity>.001&&event.polarity==='compulsion')ctx.filter=`sepia(${event.intensity*.45})`;
 for(const [side,m]of [['left',left],['right',right]]) {
  ctx.save();
  if(roof){polygon(ctx,roofWallPolygon(s,side,roof.wallHeight));ctx.clip();}
  ctx.transform(m.a,m.b,m.c,m.d,0,0);
  ctx.beginPath();ctx.rect(side==='left'?-2:0,-3,2,4);ctx.clip();
  ctx.drawImage(image,-contact.x,-contact.y,1,1);ctx.restore();
 }
 if(roof)drawContinuousRoof(ctx,s,image,roof);
 ctx.restore();
}
// Neutral composites share across identical footprints; Greyline grading stays live.
// A bounded LRU avoids retaining an unbounded set of texture-sized canvases.
const buildingCache=new WeakMap();
export function buildingCacheBounds(s){
 const {contact}=buildingFaceTransforms(s.asset,s.w,s.d),roof=roofGeometryFor({...s,spriteContactY:contact.y});
 const height=roof?Math.max(roof.wallHeight+Math.max(s.w,s.d)*16,...roof.slope.map(p=>-p.y),...(roof.gable??[]).map(p=>-p.y))+8:Math.max((s.w+s.d)*48+32,...Object.values(buildingFaceTransforms(s.asset,s.w,s.d)).filter(m=>m.d).map(m=>m.d*contact.y+Math.abs(m.b)+16));
 return {left:Math.ceil(s.w*32+8),right:Math.ceil(s.d*32+8),top:Math.ceil(height),bottom:16};
}
export function drawTownBuilding(ctx,sx,sy,s,image,event) {
 if(!image)return;
 if(typeof document==='undefined'){paintTownBuilding(ctx,sx,sy,s,image,event);return;}
 let cache=buildingCache.get(image);if(!cache){cache=new Map();buildingCache.set(image,cache);}
 const key=`${s.asset}:${s.w}:${s.d}`;let entry=cache.get(key);
 if(!entry){
  const {left,right,top,bottom}=buildingCacheBounds(s);
  const canvas=document.createElement('canvas');canvas.width=left+right;canvas.height=top+bottom;
  const c=canvas.getContext('2d');
  paintTownBuilding(c,left,top,s,image,{polarity:'neutral',intensity:0});
  entry={canvas,left,top};cache.set(key,entry);
  if(cache.size>12)cache.delete(cache.keys().next().value);
 }else{cache.delete(key);cache.set(key,entry);}
 ctx.save();
 if(event.intensity>.001&&event.polarity==='restraint')ctx.filter=`saturate(${1-event.intensity*.65})`;
 if(event.intensity>.001&&event.polarity==='compulsion')ctx.filter=`sepia(${event.intensity*.45})`;
 ctx.drawImage(entry.canvas,sx-entry.left,sy-entry.top);ctx.restore();
}
const HOLDFAST_LABELS=new Set(['The Holdfast','Dwelling','Storehouse','Archive','Workshop','Hut','Quarters','Armory']);
const isHoldfastStructure=s=>HOLDFAST_LABELS.has(s.label)&&Math.hypot(s.x-50,s.y-50)<=12;
export function prepareHoldfastArt(world,structureBounds) {
 for(const s of world.structures) {
  if(!isHoldfastStructure(s)||s.type==='townBuilding')continue;
  const b=structureBounds(s),chapel=s.type==='chapel';
  const asset=chapel?'townChapel':['storehouse','barn'].includes(s.type)?'townCornerShop':s.label==='Dwelling'?'townHousePlaster':'townHouseBrick';
  Object.assign(s,{type:'townBuilding',asset,district:'holdfast',x:b.maxX,y:b.maxY,w:b.maxX-b.minX,d:b.maxY-b.minY,
   collisionBounds:{minX:b.minX-b.maxX,maxX:0,minY:b.minY-b.maxY,maxY:0},artStatus:'candidate'});
 }
}
