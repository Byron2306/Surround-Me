import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {indexTownCollision} from '../world-art/town-collision.mjs';
import {structureBounds} from '../world-art/live-world-spatial.mjs';
import {buildChapterPlan} from '../world-art/town-chapter.mjs';
import {buildTownPlan} from '../world-art/town-expansion.mjs';
test('Town spatial collision matches the original engine, including boundaries and passable props',()=>{
 const world={structures:[...buildChapterPlan().buildings,...buildTownPlan().buildings],
 props:[{x:12,y:12,scale:2},{x:14,y:10,visualOnly:true},{x:15,y:11,type:'fog'},{x:20,y:11,collisionRadius:1}],
 trees:[{x:8,y:8,height:2}],fencePosts:[{x:9,y:9}],wallSegments:[{x:21,y:4}],gatePos:{leftPillar:{x:7,y:6},rightPillar:{x:11,y:6}}};
 const src=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8');
 const original=src.slice(src.indexOf('function isBlockedAt('),src.indexOf('\nconst greyline ='));
 const reference=vm.runInNewContext(`(${original.trim()})`,{world,structureBounds,suburbReview:null,townCollision:null,townFinish:null});
 const index=indexTownCollision(world,structureBounds);
 for(let i=0;i<20000;i++){const x=(i*7919%10001)/100,y=(i*3571%10001)/100;assert.equal(index.blocked(x,y),reference(x,y),`${x},${y}`);}
 for(const s of world.structures){const b=structureBounds(s);for(const x of [b.minX,b.minX+.001,b.maxX-.001,b.maxX])for(const y of [b.minY,b.minY+.001,b.maxY-.001,b.maxY])assert.equal(index.blocked(x,y),reference(x,y));}
});
