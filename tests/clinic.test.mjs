import test from 'node:test';
import assert from 'node:assert/strict';
import {clinicFloor,clinicState,clinicPuzzleCorrect} from '../world-art/clinic-model.mjs';
import {sanitizeInteriors} from '../world-art/interior-model.mjs';
import {TownJourney} from '../world-art/town-journey.mjs';
test('clinic services have distinct walkable plans, room functions and clues',()=>{
 const floors=[0,1,2].map(clinicFloor);assert.equal(new Set(floors.map(f=>Buffer.from(f.cells).toString('base64'))).size,3);
 assert.deepEqual(floors.map(f=>f.rooms.length),[5,7,4]);assert.deepEqual(floors.flatMap(f=>f.clues.map(c=>c.index)),[0,1,2]);
 for(const f of floors){for(const p of f.furniture){assert.equal(f.cells[Math.floor(p.y)*32+Math.floor(p.x)],1);if(p.clinicProp!==undefined)assert.ok(p.clinicProp>=0&&p.clinicProp<6);}for(const r of f.rooms)assert.ok(r.text.length>50);for(const p of f.enemies)assert.equal(f.cells[Math.floor(p.y)*32+Math.floor(p.x)],1);}
});
test('clinic state rejects unknown or duplicate progress and preserves old completed saves',()=>{
 assert.deepEqual(clinicState({stages:['release','release','hack'],secrets:['carbon','x']}),{stages:['release'],secrets:['carbon']});
 assert.deepEqual(clinicState({complete:true}).stages,['power','release']);
 assert.equal(sanitizeInteriors({clinic:{complete:true}}).clinic.complete,true);
 const j=new TownJourney();j.interiors.clinic={floor:1,complete:false,clues:[0],stages:['power'],secrets:['carbon']};assert.deepEqual(new TownJourney(j.serialize()).interiors.clinic,j.interiors.clinic);
 for(const id of ['power','release']){assert.equal(clinicPuzzleCorrect(id,1),true);for(const wrong of [-1,0,2,'1',99])assert.equal(clinicPuzzleCorrect(id,wrong),false);}assert.equal(clinicPuzzleCorrect('unknown',1),false);
});
