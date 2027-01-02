import test from 'node:test';
import assert from 'node:assert/strict';
import {INTERIORS,interiorFloor,interiorClear,puzzleSolved,sanitizeInteriors} from '../world-art/interior-model.mjs';
import {TownJourney} from '../world-art/town-journey.mjs';
import {URBAN_BUILDINGS,prepareUrbanDistrict,buildUrbanGround} from '../world-art/urban-district.mjs';
import {buildChapterPlan} from '../world-art/town-chapter.mjs';
import {structureBounds,buildingOccludesPlayer} from '../world-art/live-world-spatial.mjs';
import {roofGeometryFor} from '../world-art/town-roofs.mjs';
import {townAudioPaths} from '../world-art/town-audio-paths.mjs';
import {existsSync} from 'node:fs';
test('every interior floor connects all rooms, clues, stairs and cabinet through traversable doors',()=>{
 for(const c of Object.values(INTERIORS))for(let n=0;n<c.floors;n++){
  const f=interiorFloor(c,n),queue=[[3,12]],seen=new Set(['3,12']);for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy]of [[0,1],[0,-1],[1,0],[-1,0]]){const a=x+dx,b=y+dy,key=a+','+b;if(!seen.has(key)&&interiorClear(f,a+.5,b+.5)){seen.add(key);queue.push([a,b]);}}}
  for(const p of [...f.rooms.map(r=>({x:r.x+3,y:r.y+3})),...f.clues,f.station,f.secret,f.stairsUp,f.stairsDown,f.exit,f.cabinet].filter(Boolean))assert.ok(seen.has(Math.floor(p.x)+','+Math.floor(p.y)),`${c.id} floor ${n} ${p.x},${p.y}`);
  assert.equal(interiorClear(f,0,0),false);assert.equal(interiorClear(f,-1,12),false);
 }
});
test('all three cards exist exactly once, riddles require an actual order and each building has its own wording',()=>{
 const riddles=new Set();for(const c of Object.values(INTERIORS)){const clues=Array.from({length:c.floors},(_,n)=>interiorFloor(c,n)).flatMap(f=>f.clues.map(q=>q.index));assert.deepEqual(clues.sort(),[0,1,2]);riddles.add(c.riddle);}assert.equal(riddles.size,6);
 assert.equal(puzzleSolved([0,1,2]),true);for(const order of [[],[2,0,1],[0,0,0],[0,1,2,3]])assert.equal(puzzleSolved(order),false);
});
test('interior evidence survives a journey reload and malformed state cannot create unbounded floors or card lists',()=>{
 const j=new TownJourney();j.interiors.clinic={clues:[0,2],floor:1,complete:false};const next=new TownJourney(j.serialize());assert.deepEqual(next.interiors.clinic,j.interiors.clinic);
 assert.deepEqual(sanitizeInteriors({clinic:{clues:[0,0,2,-3,'1',99],floor:999,complete:'yes'},unknown:{complete:true}}),{clinic:{clues:[0,2],floor:2,complete:false}});
 assert.deepEqual(new TownJourney({version:1,flags:[],defeated:[]}).interiors,{});
});
test('new civic sites preserve anonymous Holdfast structures and all new footprints remain separate',()=>{
 const chapter=buildChapterPlan(),keep={type:'test',x:50,y:50,w:1,h:1};const world={structures:[keep,...chapter.buildings],trees:[],props:[],fencePosts:[]};prepareUrbanDistrict(world,structureBounds,chapter);assert.ok(world.structures.includes(keep));
 for(const a of URBAN_BUILDINGS)for(const b of world.structures.filter(x=>x!==a&&x.id!==a.id)){const p=structureBounds(a),q=structureBounds(b);assert.ok(!(p.minX<q.maxX&&p.maxX>q.minX&&p.minY<q.maxY&&p.maxY>q.minY),a.id+' intersects '+b.id);}
 assert.ok(buildUrbanGround().length>2);
});
test('small houses and shops gain full storey heights without shrinking large buildings',()=>{
 const house=roofGeometryFor({asset:'townHouseBrick',w:2.75,d:3,spriteContactY:.894});assert.ok(house.wallHeight>=96);
 const shop=roofGeometryFor({asset:'townCornerShop',w:3,d:2,spriteContactY:.969});assert.ok(shop.wallHeight>=128);
 const clinic=roofGeometryFor({asset:'townPharmacy',w:5.5,d:4,spriteContactY:.970});assert.ok(clinic.wallHeight>200);
});
test('recorded dialogue and atmosphere have local runtime files',()=>{
 for(const key of ['aliza-briefing','aliza-delivery-bag','aliza-clinic-entry','keeper-briefing','street','interior','door','knock'])assert.ok(existsSync(new URL('../'+townAudioPaths[key],import.meta.url)),key);
});

test('taller foreground buildings fade only when near and covering the player',()=>{
 const a={x:200,y:300},e={left:100,right:100,top:250};assert.equal(buildingOccludesPlayer(a,{x:200,y:200},e,5),true);assert.equal(buildingOccludesPlayer(a,{x:400,y:200},e,5),false);assert.equal(buildingOccludesPlayer(a,{x:200,y:350},e,5),false);assert.equal(buildingOccludesPlayer(a,{x:200,y:200},e,15),false);
});
