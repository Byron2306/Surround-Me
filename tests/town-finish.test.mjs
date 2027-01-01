import test from 'node:test';import assert from 'node:assert/strict';
import {mapAimPointer,flashlightAim} from '../world-art/pointer-aim.mjs';
import {beamAlpha} from '../world-art/flashlight.mjs';
import {fogDensity,createTownFog} from '../world-art/town-fog.mjs';
import {TOWN_LIMITS,outsideTown,finishingLots,finishTown,finishGround} from '../world-art/town-finish.mjs';
import {buildTownPlan} from '../world-art/town-expansion.mjs';
import {buildChapterPlan} from '../world-art/town-chapter.mjs';
import {prepareCivicTown} from '../world-art/civic-town.mjs';
import {buildCityPlan,prepareCityBlocks} from '../world-art/city-blocks.mjs';
import {prepareUrbanDistrict} from '../world-art/urban-district.mjs';
import {structureBounds} from '../world-art/live-world-spatial.mjs';
import {FIRST_WALK_ROUTE} from '../world-art/first-walk.mjs';import {TOWN_STORIES} from '../world-art/town-stories.mjs';
import {FIELD_FINDS} from '../world-art/field-evidence.mjs';import {INTERIORS} from '../world-art/interior-model.mjs';
test('HUD pointer mapping uses CSS scale and screen origin, including a zero coordinate',()=>{
 const m={};assert.ok(mapAimPointer(m,0,0,{left:0,top:0,width:1440,height:900},1152,720));assert.equal(m.aimed,true);assert.equal(m.x,0);
 mapAimPointer(m,1000,300,{left:100,top:50,width:1200,height:750},1200,750);assert.equal(m.x,900);assert.equal(m.y,250);
 const a=flashlightAim(m,1200,750,1.85,0);assert.equal(flashlightAim(m,1200,750,1.85,Math.PI),a,'movement fallback cannot overwrite a pointer');
 assert.equal(mapAimPointer(m,0,0,{left:100,top:50,width:1200,height:750},1200,750),false);
});
test('HD beam has smooth side feathering, a bright core and a soft finite end',()=>{
 assert.ok(beamAlpha(80,0)>.95);const r=150,at=a=>beamAlpha(Math.cos(a)*r,Math.sin(a)*r);assert.ok(at(.35)>at(.43));assert.ok(at(.43)>at(.475));assert.equal(at(.49),0);assert.equal(beamAlpha(271,0),0);assert.ok(beamAlpha(150,0)>beamAlpha(250,0));
});
test('distance fog keeps near interactions clear, obscures the horizon and never exceeds its cap',()=>{
 assert.equal(fogDensity(0,0),0);assert.ok(fogDensity(45.255*2,0)<.1);assert.ok(fogDensity(45.255*14,0)>.85);
 for(const bank of [0,.5,1])for(let r=0;r<30;r++){const a=fogDensity(r*45.255,0,bank);assert.ok(a>=0&&a<=.985);assert.ok(a>=fogDensity(Math.max(0,r-1)*45.255,0,bank));}
});
test('fog reuses one bounded field between animation ticks while the camera pans',()=>{
 let allocations=0,uploads=0;const surface={width:0,height:0,getContext:()=>({createImageData:(width,height)=>({data:new Uint8ClampedArray(width*height*4)}),putImageData(){uploads++;}})};
 const fog=createTownFog({createElement:()=>{allocations++;return surface;}}),g={save(){},restore(){},drawImage(){}},opts={cam:{x:0,y:0},zoom:1,player:{x:10,y:10},project:(x,y)=>({x:(x-y)*32,y:(x+y)*16}),time:0};
 fog.draw(g,1920,1080,opts);fog.draw(g,1920,1080,{...opts,cam:{x:5,y:0},time:.016});assert.equal(uploads,1);assert.equal(allocations,1);assert.ok(fog.stats.bytes<=256*160*4);fog.draw(g,1920,1080,{...opts,time:.1});assert.equal(uploads,2);
});
function world(){const chapter=buildChapterPlan(),w={structures:[...buildTownPlan().buildings,...chapter.buildings],props:[],trees:[],fencePosts:[]};prepareCivicTown(w,structureBounds);prepareCityBlocks(w,structureBounds,buildCityPlan());prepareUrbanDistrict(w,structureBounds,chapter);return w;}
test('finished lots have clear new and old door approaches; boundaries retain every objective and observation',()=>{
 const w=world(),original=[...w.structures],p=finishTown(w,structureBounds);assert.equal(p.homes.length,7,JSON.stringify(p.rejected));
 for(const h of p.homes){const b=structureBounds(h);for(const o of original){const a=structureBounds(o);assert.ok(a.maxX<=b.minX||a.minX>=b.maxX||a.maxY<=b.minY||a.minY>=b.maxY);}}
 const boxes=w.structures.map(structureBounds),clear=(x,y)=>!outsideTown(x,y)&&!boxes.some(b=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY);
 for(const h of [...p.homes,...original])for(let i=1;i<(h.path??[]).length;i++){const a=h.path[i-1],b=h.path[i];for(let n=0;n<=100;n++)for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])assert.ok(clear(a.x+(b.x-a.x)*n/100+dx,a.y+(b.y-a.y)*n/100+dy),'approach '+h.id);}
 for(const a of [...TOWN_STORIES,...FIELD_FINDS,...Object.values(INTERIORS).map(x=>x.entrance),...FIRST_WALK_ROUTE])assert.ok(clear(a.x,a.y),a.id??'route');
 assert.ok(outsideTown(TOWN_LIMITS.west-.01,50));assert.ok(outsideTown(50,TOWN_LIMITS.north-.01));assert.ok(outsideTown(99,90));assert.ok(outsideTown(78,99));assert.ok(p.edges.length<=104);
 assert.ok(finishGround(p).length<=32);assert.equal(finishingLots().length,7);
});
