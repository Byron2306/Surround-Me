import test from 'node:test';import assert from 'node:assert/strict';
import {outsideStreetSlabs,refreshGateHomes,unifyTownGround} from '../world-art/town-surface.mjs';
import {structureBounds} from '../world-art/live-world-spatial.mjs';
import {compileStreetLayout} from '../world-art/street-layout.mjs';
import {buildingFaceTransforms,buildingCacheBounds} from '../world-art/town-expansion.mjs';
import {fringeStreetGround} from '../world-art/validation/fringe-street.mjs';
const covers=(s,x,y)=>x>s.x0&&x<s.x1&&y>s.y0&&y<s.y1;
test('legacy gate homes keep their occupied rectangle and world approach during art replacement',()=>{
 const s={type:'governedHouseA',x:39,y:67,collisionBounds:{minX:-1.75,maxX:1.75,minY:-2.6,maxY:0},doorApproach:{x:-.49,y:.5},label:'A-04'};
 const b=structureBounds(s),door={x:s.x+s.doorApproach.x,y:s.y+s.doorApproach.y};refreshGateHomes({structures:[s]},structureBounds);
 assert.deepEqual(structureBounds(s),b);assert.equal(s.x+s.doorApproach.x,door.x);assert.equal(s.y+s.doorApproach.y,door.y);assert.equal(s.type,'townBuilding');assert.ok(s.asset.startsWith('townHouse'));
});
test('street subtraction preserves all material outside the owned cells',()=>{
 const slab={x0:-2,y0:-2,x1:2,y1:2,fill:'#abc',material:'concrete'},owned=new Set(['0,0','1,0']),pieces=outsideStreetSlabs(slab,owned);
 for(let x=-1.95;x<2;x+=.1)for(let y=-1.95;y<2;y+=.1){const removed=owned.has(`${Math.floor(x+.5)},${Math.floor(y+.5)}`);assert.equal(pieces.some(s=>covers(s,x,y)),!removed);}
 assert.ok(pieces.every(s=>s.material==='concrete'&&s.x1>s.x0&&s.y1>s.y0));
});
test('district lawns, foundations and footpaths cannot paint across the final road union',()=>{
 const layout=compileStreetLayout({streets:[{id:'east',axis:'x',from:{x:10,y:10},to:{x:25,y:10},halfWidth:1},{id:'south',axis:'y',from:{x:17,y:7},to:{x:17,y:25},halfWidth:1}]}),chunks=unifyTownGround([{stage:1,slabs:[{x0:8,y0:8,x1:26,y1:26,fill:'#51554a'}]},{stage:2,slabs:[{x0:15,y0:8,x1:19,y1:20,material:'concrete',fill:'#aaa'}]}],layout);
 for(const c of layout.cells.filter(c=>c.role==='road'))for(const [dx,dy]of [[.19,.21],[-.29,-.31]]){const hits=chunks.flatMap(c=>c.slabs).filter(s=>covers(s,c.x+dx,c.y+dy));assert.ok(hits.length);assert.ok(hits.some(s=>s.material==='asphalt'));assert.ok(!hits.slice(hits.findIndex(s=>s.material==='asphalt')+1).some(s=>s.material==='concrete'));}
 assert.equal(new Set(chunks.map(c=>`${c.stage}:${c.x},${c.y}`)).size,chunks.length,'one cache per stage/chunk');
 const last=chunks.filter(c=>c.stage===4);assert.ok(last.length);assert.ok(last.every(c=>c.altered.restraint&&c.altered.compulsion));
});
test('lot ground has actual soil/grass material instead of plain green slabs',()=>{
 const slabs=fringeStreetGround({cells:[],lots:[{id:'lot',bounds:{minX:1,minY:1,maxX:2,maxY:2}}]});assert.ok(slabs.filter(s=>s.x1-s.x0===1).every(s=>['dead_grass','dirt'].includes(s.material)));
});
test('new skyline has tall facades, exact 2:1 contact edges, and a cache tall enough for the art',()=>{
 for(const asset of ['townTowerOffice','townTowerApartments']){const s={asset,w:9,d:7},m=buildingFaceTransforms(asset,s.w,s.d),cache=buildingCacheBounds(s);assert.ok(m.left.d>=680);assert.ok(cache.top>m.left.d*m.contact.y);for(const [face,x,y]of [[m.left,-288,-144],[m.right,224,-112]]){const a=face.source;assert.ok(Math.abs(face.a*(a.x-m.contact.x)-x)<1e-7);assert.ok(Math.abs(face.b*(a.x-m.contact.x)+face.d*(a.y-m.contact.y)-y)<1e-7);assert.equal(face.c,0);}}
});
test('the full town union joins Fringe/Roxy Parade and retains the Civic Loop carriageway width',async()=>{
 const {buildTownPlan}=await import('../world-art/town-expansion.mjs'),{buildChapterPlan}=await import('../world-art/town-chapter.mjs'),{buildCityPlan}=await import('../world-art/city-blocks.mjs'),{CITY_STREETS}=await import('../world-art/completed-city.mjs'),{CIVIC_STREETS}=await import('../world-art/civic-town.mjs'),{URBAN_STREETS}=await import('../world-art/urban-district.mjs');
 const streets=[...buildTownPlan().layout.streets,...buildChapterPlan().layout.streets,...buildCityPlan().layout.streets,...CITY_STREETS,...CIVIC_STREETS,...URBAN_STREETS].map((r,i)=>({...r,id:`road-${i}`})),layout=compileStreetLayout({streets}),cells=new Map(layout.cells.map(c=>[`${c.x},${c.y}`,c]));
 for(let x=14;x<=94;x++)for(let y=70;y<=72;y++)assert.equal(cells.get(`${x},${y}`)?.role,'road',`${x},${y} must be continuous full-width Parade`);
 for(const r of URBAN_STREETS)assert.equal(cells.get(`${r.from.x},${r.from.y}`)?.role,'road');
 assert.notEqual(cells.get('29,77')?.role,'road','the retired residential test-road stub must not run through South Row homes');
});

test('tall roof silhouettes stay visible when their ground contact is below the viewport',async()=>{const {compactVisible}=await import('../world-art/town-render-budget.mjs');const a={type:'structure',pos:{x:300,y:1600},data:{w:3,d:7,renderHeight:1200}},b={type:'prop',pos:{x:300,y:1600},data:{}};const items=[a,b];compactVisible(items,{x:0,y:0},1200,720);assert.deepEqual(items,[a]);});
