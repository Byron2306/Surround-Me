import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync}from'node:fs';
const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
const fn=source.match(/^function adaptiveArray\(arr\) \{[\s\S]*?^\}/m)?.[0];
test('slow rendering never removes late-listed enemies from simulation or hit testing',()=>{
 assert.ok(fn);const enemies=Array.from({length:27},(_,id)=>({id}));
 const selected=new Function('window','enemies',fn+';return adaptiveArray(enemies);')({frameLag:60,perfQuality:.2},enemies);
 assert.equal(selected.length,27);assert.equal(selected[26].id,26);
});
test('optional visual arrays can still be reduced to their rendering budget',()=>{
 const enemies=[],visuals=Array.from({length:30},(_,i)=>i);
 const selected=new Function('window','enemies','visuals',fn+';return adaptiveArray(visuals);')({frameLag:60,perfQuality:.2},enemies,visuals);
 assert.equal(selected.length,6);
});
