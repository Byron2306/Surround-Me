import test from 'node:test';import assert from 'node:assert/strict';
import {warmGroundChunks,drawFringeGround,groundCacheStats} from '../world-art/validation/fringe-street.mjs';
test('preparing a ground chunk removes its first-visit bake from the drawing path',async()=>{
 const previous=globalThis.document,ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{const project=(x,y)=>({x:(x-y)*32,y:(x+y)*16}),slabs=[{x0:0,y0:0,x1:1,y1:1,fill:'#444'}],chunks=[{slabs}],start=groundCacheStats.bakes;
  await warmGroundChunks(chunks,project,{});assert.equal(groundCacheStats.bakes,start+1);
  for(let n=0;n<10;n++)drawFringeGround(ctx,slabs,project,{x:n,y:n},{});
  assert.equal(groundCacheStats.bakes,start+1,'moving the camera must not create another ground raster');
 }finally{globalThis.document=previous;}
});
