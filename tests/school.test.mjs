import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolFloor,schoolState,schoolPuzzleCorrect} from '../world-art/school-model.mjs';
import {TownJourney} from '../world-art/town-journey.mjs';
test('school plans have three distinct services, reachable evidence metadata and two separate secrets',()=>{
 const floors=[0,1,2].map(schoolFloor);assert.equal(new Set(floors.map(f=>Buffer.from(f.cells).toString('hex'))).size,3);assert.deepEqual(floors.map(f=>f.rooms.length),[6,5,4]);assert.deepEqual(floors.flatMap(f=>f.clues.map(c=>c.index)),[0,1,2]);assert.deepEqual(floors.flatMap(f=>f.secret?[f.secret.id]:[]),['ribbon','letter']);
 for(const f of floors)for(const p of [...f.furniture,...f.enemies]){assert.equal(f.cells[Math.floor(p.y)*32+Math.floor(p.x)],1);if(p.schoolProp!==undefined)assert.ok(p.schoolProp>=0&&p.schoolProp<6);}
});
test('school deductions differ and saved mechanisms / secrets survive reload without accepting unknown entries',()=>{
 assert.equal(schoolPuzzleCorrect('bell',0),true);assert.equal(schoolPuzzleCorrect('place',2),true);assert.equal(schoolPuzzleCorrect('bell',1),false);assert.equal(schoolPuzzleCorrect('place',0),false);assert.equal(schoolPuzzleCorrect('bad',2),false);
 assert.deepEqual(schoolState({stages:['bell','bell','bad'],secrets:['ribbon','bad','ribbon']}),{stages:['bell'],secrets:['ribbon']});assert.deepEqual(schoolState({complete:true}).stages,['bell','place']);
 const j=new TownJourney();j.interiors.school={floor:2,clues:[0,1],complete:false,stages:['bell','place'],secrets:['ribbon','letter']};assert.deepEqual(new TownJourney(j.serialize()).interiors.school,j.interiors.school);
});
