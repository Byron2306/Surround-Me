import test from 'node:test';
import assert from 'node:assert/strict';
import {interiorWallRuns,wallCutaway,wallOccludes} from '../world-art/architectural-walls.mjs';
import {INTERIORS,interiorFloor,interiorClear} from '../world-art/interior-model.mjs';
test('continuous runs cover every solid boundary exactly once, on all four sides',()=>{
 const f=interiorFloor(INTERIORS.clinic,0),runs=interiorWallRuns(f),edges=new Set();
 for(const r of runs){assert.ok(r.to>r.from);for(let p=r.from;p<r.to;p++){const key=[r.axis,r.fixed,p,r.side].join(':');assert.ok(!edges.has(key));edges.add(key);}}
 const open=(x,y)=>x>=0&&x<32&&y>=0&&y<25&&f.cells[y*32+x]===1;let count=0;
 for(let y=0;y<25;y++)for(let x=0;x<32;x++)if(open(x,y))for(const [dx,dy,axis,fixed,start,side]of [[0,-1,'x',y,x,'north'],[0,1,'x',y+1,x,'south'],[-1,0,'y',x,y,'west'],[1,0,'y',x+1,y,'east']])if(!open(x+dx,y+dy)){assert.ok(edges.has([axis,fixed,start,side].join(':')));count++;}
 assert.equal(edges.size,count);assert.ok(runs.length<count/2);assert.deepEqual(new Set(runs.map(r=>r.side)),new Set(['north','south','west','east']));assert.ok(runs.some(r=>r.to-r.from>=8));
});
test('enclosed rooms retain two-cell door openings and a traversable corridor',()=>{
 for(const c of Object.values(INTERIORS))for(let n=0;n<c.floors;n++){const f=interiorFloor(c,n),runs=interiorWallRuns(f);
  for(const r of f.rooms){for(const x of [r.door.x+.3,r.door.x+1.5])assert.ok(interiorClear(f,x,r.door.y+.5));assert.ok(!runs.some(w=>w.axis==='x'&&w.fixed===r.door.y&&w.from<=r.door.x&&w.to>=r.door.x+2));}
 }
});
test('only foreground walls around the occupied room lower; distant rooms stay closed',()=>{
 const f=interiorFloor(INTERIORS.clinic,0),runs=interiorWallRuns(f),p={x:5,y:5};
 assert.ok(runs.some(r=>r.side==='south'&&wallCutaway(r,p,f.rooms)));
 for(const r of runs.filter(r=>['north','west'].includes(r.side)))assert.equal(wallCutaway(r,p,f.rooms),false);
 const far=runs.find(r=>r.side==='south'&&r.owners.includes(f.rooms.length-1));assert.ok(far);assert.equal(wallCutaway(far,p,f.rooms),false);
});

test('taller north/west room faces cut away when they overlap Aliza in the corridor',()=>{const f=interiorFloor(INTERIORS.clinic,0),p={x:10,y:12},runs=interiorWallRuns(f),blocking=runs.filter(r=>wallOccludes(r,p));assert.ok(blocking.some(r=>r.side==='north'));for(const r of blocking)assert.ok(wallCutaway(r,p,f.rooms));assert.equal(wallOccludes({a:{x:1,y:1},b:{x:10,y:1}},p),false);});
