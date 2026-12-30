import test from 'node:test';import assert from 'node:assert/strict';
import {buildCityPlan,buildCityGround,prepareCityBlocks,inCityArea} from '../world-art/city-blocks.mjs';
import {buildTownPlan} from '../world-art/town-expansion.mjs';import {buildChapterPlan} from '../world-art/town-chapter.mjs';
import {prepareCivicTown,civicStreetCells} from '../world-art/civic-town.mjs';import {structureBounds} from '../world-art/live-world-spatial.mjs';
import {FIRST_WALK_ROUTE} from '../world-art/first-walk.mjs';import {TOWN_STORIES} from '../world-art/town-stories.mjs';
function all(){const w={structures:[...buildTownPlan().buildings,...buildChapterPlan().buildings],props:[],trees:[],fencePosts:[]};prepareCivicTown(w,structureBounds);return[...w.structures,...buildCityPlan().buildings];}
const inside=(x,y,b)=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY;
test('central frontage and southwest blocks occupy the reported gaps without overlapping existing buildings',()=>{
 const p=buildCityPlan(),buildings=all();assert.equal(p.homes.length,12);assert.equal(p.shops.length,10);
 for(const s of p.buildings){const b=structureBounds(s);assert.ok(inCityArea(s.x,s.y));for(const t of buildings)if(t!==s&&t.id!==s.id){const a=structureBounds(t);assert.ok(b.maxX<=a.minX||b.minX>=a.maxX||b.maxY<=a.minY||b.minY>=a.maxY,s.id+' overlaps '+t.id);}}
});
test('first-walk route and all observations keep body clearance',()=>{
 const b=all().map(structureBounds),clear=(x,y)=>!b.some(a=>inside(x,y,a));
 for(const s of TOWN_STORIES)for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])assert.ok(clear(s.x+dx,s.y+dy),s.id);
 for(let i=1;i<FIRST_WALK_ROUTE.length;i++){const a=FIRST_WALK_ROUTE[i-1],c=FIRST_WALK_ROUTE[i];for(let j=0;j<=100;j++)for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])assert.ok(clear(a.x+(c.x-a.x)*j/100+dx,a.y+(c.y-a.y)*j/100+dy),'opening route');}
});
test('new streets connect southwest housing to Fringe Junction and every new front door is reachable',()=>{
 const p=buildCityPlan(),buildings=all().map(structureBounds),road=new Set([...p.layout.cells,...civicStreetCells].filter(c=>c.role==='road').map(c=>c.x+','+c.y));
 const seen=new Set(['14,71']),q=[[14,71]];for(let n=0;n<q.length;n++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const[x,y]=q[n],k=(x+dx)+','+(y+dy);if(road.has(k)&&!seen.has(k)){seen.add(k);q.push([x+dx,y+dy]);}}
 assert.ok(seen.has('54,83'));assert.ok(seen.has('20,71'));
 for(const s of p.buildings)for(let i=1;i<s.path.length;i++){const a=s.path[i-1],b=s.path[i];for(let n=0;n<=100;n++)for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]]){const x=a.x+(b.x-a.x)*n/100+dx,y=a.y+(b.y-a.y)*n/100+dy;assert.ok(!buildings.some(b=>inside(x,y,b)),s.id+' approach blocked');}}
});
test('installation retains authored landmarks, and ground uses globally ordered paint stages',()=>{
 const authored=buildTownPlan().buildings,w={structures:[...authored,{x:30,y:89,w:1,h:1}],props:[{x:30,y:89}],trees:[],fencePosts:[]};prepareCityBlocks(w,structureBounds);for(const s of authored)assert.ok(w.structures.includes(s));assert.equal(w.props.length,0);
 const g=buildCityGround();assert.ok(g.length);for(let i=1;i<g.length;i++)assert.ok(g[i].stage>=g[i-1].stage);
});
test('infill paving cannot paint grass across existing Main, Chapel or Market roads',()=>{
 const g=buildCityGround();for(const y of [61,67,70,71,72])for(let x=44;x<=94;x++){
  let last;for(const c of g)for(const s of c.slabs)if(x>=s.x0&&x<=s.x1&&y>=s.y0&&y<=s.y1)last=s;
  if(last)assert.notEqual(last.material,'dead_grass',`grass on ${x},${y}`);
 }
});
