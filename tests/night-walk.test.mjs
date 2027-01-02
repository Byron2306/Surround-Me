import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
let createCanvas;try{({createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas'));}catch{}
import {FIELD_FINDS,FIELD_CASE,fieldState,collectField,nearestField} from '../world-art/field-evidence.mjs';
import {TownJourney} from '../world-art/town-journey.mjs';
import {beamPolygon,createInteriorLight} from '../world-art/flashlight.mjs';
import {canvasGrade} from '../world-art/canvas-grade.mjs';

test('optional evidence is collected once, survives old/new saves, and never gates the opening',()=>{
 const j=new TownJourney();assert.deepEqual(j.field,{found:[],complete:false,lampOn:true});
 assert.equal(collectField(j,FIELD_CASE[0]).ok,false);j.flags.add('briefing');
 assert.equal(collectField(j,'field-return').ok,false);
 const p=FIELD_FINDS[0];assert.equal(nearestField(j,p,()=>false),null);
 assert.equal(collectField(j,p.id,{danger:true}).ok,false);
 for(const id of FIELD_CASE){assert.equal(collectField(j,id).ok,true);assert.equal(collectField(j,id).ok,false);}
 const reward=collectField(j,'field-return');assert.equal(reward.reward.insight,15);assert.equal(collectField(j,'field-return').ok,false);
 j.field.lampOn=false;assert.deepEqual(new TownJourney(j.serialize()).field,j.field);
 assert.deepEqual(fieldState({found:['bad','courier-key','courier-key'],complete:true}),{found:['courier-key'],complete:false,lampOn:true});
 assert.equal(j.flags.has('medicine'),false);
});
test('flashlight rays stop at opaque cells, borders and stay open down a corridor',()=>{
 const f={cells:new Uint8Array(32*25).fill(1)},p={x:8.5,y:12.5},a=Math.atan2(16,32);
 const open=beamPolygon(f,p,a,{rays:2,spread:0});assert.equal(Math.round(Math.hypot(open[1].x,open[1].y)),270);
 for(let y=0;y<25;y++)f.cells[y*32+12]=0;
 const stopped=beamPolygon(f,p,a,{rays:2,spread:0});assert.ok(Math.hypot(stopped[1].x,stopped[1].y)<130);
 assert.equal(beamPolygon(f,{x:31.95,y:12.5},a,{rays:2,spread:0})[1].x,0);
});
test('darkness mask is bounded, darker without torch, and does not accumulate darkness while moving',{skip:!createCanvas},()=>{
 const document={createElement:()=>createCanvas(1,1)},light=createInteriorLight(document),c=createCanvas(640,400),g=c.getContext('2d');
 const f={n:0,cells:new Uint8Array(32*25).fill(1)},pos={x:12,y:12},project=(x,y)=>({x:(x-y)*32,y:(x+y)*16}),cam={x:320,y:200-384};
 function sample(on,angle=0){g.fillStyle='white';g.fillRect(0,0,640,400);light.draw(g,640,400,{floor:f,pos,cam,zoom:1,on,angle,project});return [...g.getImageData(420,176,1,1).data];}
 const on=sample(true),off=sample(false);assert.ok(on[0]>off[0]+100);assert.ok(off[0]<25);
 sample(true,.1);const again=sample(true);assert.deepEqual(again,on);assert.equal(light.bytes,2*640*400*4+640*640*4);
});
test('CSS colour grades retain authored values within a quarter percent',()=>{
 for(const x of [.64,.995,1,1.324,1.8]){const n=Number(canvasGrade(x,1).match(/saturate\(([^)]+)/)[1]);assert.ok(Math.abs(x-n)<=.00251);}
 assert.equal(canvasGrade(1.0001,1.0002),canvasGrade(1,1));
});

import {opaqueTerrainCoverage,compactVisible} from '../world-art/town-render-budget.mjs';
test('compiled terrain coverage preserves exact four-cell edges and holes',()=>{
 const cells=new Set();for(let x=2;x<18;x++)for(let y=2;y<18;y++)if(x!==8||y!==8)cells.add(`${x},${y}`);
 const m=opaqueTerrainCoverage(cells,24);for(let x=0;x<24;x++)for(let y=0;y<24;y++){
  const adjacent=[[x-1,y-1],[x,y-1],[x-1,y],[x,y]];
  assert.equal(!!m[x*24+y],adjacent.every(p=>cells.has(p.join(','))));
 }
 assert.equal(m[8*24+8],0);assert.equal(m[9*24+9],0);assert.equal(m[10*24+10],1);
});
test('compaction retains crossing sprites, large towers, depth stability and original object identities',()=>{
 const items=[{id:'far',type:'tree',pos:{x:-500,y:400}},{id:'edge',type:'tree',pos:{x:-256,y:400}},{id:'tower',type:'structure',data:{w:12,d:12},pos:{x:1400,y:400}},{id:'near',type:'enemy',pos:{x:400,y:400}}],edge=items[1],tower=items[2],near=items[3];
 assert.equal(compactVisible(items,{x:0,y:0},800,600),items);assert.deepEqual(items,[edge,tower,near]);
});
