import test from 'node:test';import assert from 'node:assert/strict';
import {drawTownBuilding,buildingCacheBounds,buildTownPlan} from '../world-art/town-expansion.mjs';
import {INTACT_BUILDINGS} from '../world-art/intact-building-profiles.mjs';
import {STREET_PROPS} from '../world-art/street-props.mjs';
import {buildTownScenes} from '../world-art/town-scenes.mjs';
import {buildChapterPlan} from '../world-art/town-chapter.mjs';
const context=()=>({calls:[],save(){},restore(){},drawImage(...args){this.calls.push(args);},transform(){},beginPath(){},rect(){},clip(){}});
test('calibrated draw maps complete source artwork continuously on every lot shape',()=>{
 for(const asset of Object.keys(INTACT_BUILDINGS))for(const [w,d]of [[2.4,3],[3.6,1],[4,1.15],[3.75,3],[6,5],[9,7]]){
 const s={asset,w,d},g=context();drawTownBuilding(g,0,0,s,{},{});assert.equal(g.calls.length,2);const [,sx,sy,sw,sh,dx,dy,dw,dh]=g.calls[0],p=INTACT_BUILDINGS[asset];assert.equal(sx,p.x);assert.equal(sy,p.y);assert.equal(sw,p.w);assert.equal(sh,p.h);assert.ok(Math.abs(dw/dh-sw/sh)<1e-10,asset+' must never squash');
 const b=buildingCacheBounds(s);assert.ok(b.left+b.right>=dw*.4);assert.ok(b.top+b.bottom>dh*.4);
 }
});
test('Greyline grading changes colour without changing the calibrated geometry',()=>{
 for(const polarity of ['restraint','compulsion']){const g=context();drawTownBuilding(g,0,0,{asset:'townHouseBrick',w:4,d:1.15},{},{polarity,intensity:.8});assert.ok(g.filter);assert.equal(g.calls.length,2);const a=g.calls[0];assert.equal(a.length,9);assert.ok(Math.abs(a[3]/a[4]-a[7]/a[8])<1e-10);}
});
test('every street and quest dressing kind has detailed art; there is no implicit box fallback',()=>{
 const kinds=new Set(buildTownScenes(buildTownPlan(),buildChapterPlan()).props.map(p=>p.kind));for(const k of kinds)assert.ok(STREET_PROPS[k]||['board','busstop','vehicle-ew','vehicle-ns'].includes(k),k);assert.ok(STREET_PROPS.mailbox);assert.ok(STREET_PROPS.bin);assert.ok(STREET_PROPS.planter);
});
test('institution art places the entrance step exactly on the existing world interaction point',async()=>{
 const {intactBuildingGeometry}=await import('../world-art/intact-buildings.mjs');
 for(const asset of ['townClinic','townSchool','townPolice','townFirehouse']){const s={asset,x:95,y:79,w:5,d:3.5,door:{x:92.5,y:79.5}},q=intactBuildingGeometry(s),p=q.profile,dx=s.door.x-s.x,dy=s.door.y-s.y;const point=q.project(...p.door);assert.ok(Math.abs(point.x-(dx-dy)*32)<1e-8);assert.ok(Math.abs(point.y-(dx+dy)*16)<1e-8);}
});
test('warehouse atlas extraction excludes the detached upper-row foundation and never reshapes the source cells',async()=>{
 const {drawCityAtlasBuilding}=await import('../world-art/completed-city.mjs');const previous=globalThis.document,extractions=[];
 globalThis.document={createElement(){const c={width:0,height:0};c.getContext=()=>({save(){},restore(){},transform(){},beginPath(){},rect(){},clip(){},drawImage(...a){extractions.push(a);},getImageData(){const d=new Uint8ClampedArray(c.width*c.height*4);d.fill(255);return{data:d};},putImageData(){}});return c;}};
 try{const g=context();drawCityAtlasBuilding(g,0,0,{w:4.7,d:2.1,cityArt:5},{width:1536,height:1024},{});assert.equal(extractions.length,8);for(const a of extractions.slice(0,6)){assert.equal(a[3],a[7]);assert.equal(a[4],a[8]);}assert.ok(extractions[5][2]>560,'old upper apartment foundation ended above y=560');assert.ok(extractions[5][2]<640,'the full warehouse roof must remain');const a=g.calls[0];assert.equal(a.length,5);assert.ok(a[3]>0&&a[4]>0);}
 finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
test('same building family retains consistent storey scale across tiny and large parcels',async()=>{const {intactBuildingGeometry}=await import('../world-art/intact-buildings.mjs');for(const asset of Object.keys(INTACT_BUILDINGS)){const sizes=[[2.4,1],[3.6,1],[3.75,3],[7,4],[9,7]].map(([w,d])=>intactBuildingGeometry({asset,w,d}).height);assert.ok(Math.max(...sizes)/Math.min(...sizes)<1.09,asset);const a=intactBuildingGeometry({asset,w:3.6,d:1}),b=intactBuildingGeometry({asset,w:3.6,d:7});assert.equal(a.height,b.height,'depth must not squash or enlarge floors');}});
test('tight prepared bounds reject invisible buildings but retain visible roof tips',async()=>{const {compactVisible}=await import('../world-art/town-render-budget.mjs');const roof={type:'structure',pos:{x:300,y:950},data:{renderBounds:{left:80,right:80,top:300,bottom:5}}},outside={type:'structure',pos:{x:1400,y:300},data:{renderBounds:{left:80,right:80,top:300,bottom:5}}};const rows=[roof,outside];compactVisible(rows,{x:0,y:0},1200,720);assert.deepEqual(rows,[roof]);});

test('calibrated source ground axes follow the streets while vertical storey lengths and widths stay unchanged',async()=>{const {TOWN_PERSPECTIVE,projectedGeometry}=await import('../world-art/town-perspective.mjs');for(const [asset,c]of Object.entries(TOWN_PERSPECTIVE)){const p=INTACT_BUILDINGS[asset],q=projectedGeometry(p,c,.7);for(const [side,slope]of [['left',c.left],['right',c.right]]){const dx=side==='left'?-40:40,a=q.project(c.corner,400),b=q.project(c.corner+dx,400+slope*dx);assert.ok(Math.abs((b.y-a.y)/(b.x-a.x)-(side==='left'?.5:-.5))<1e-9,asset);}for(const x of[p.x,c.corner,p.x+p.w]){const a=q.project(x,p.y),b=q.project(x,p.y+200);assert.equal(a.x,b.x);assert.ok(Math.abs(b.y-a.y-140)<1e-9);assert.ok(a.x>=-q.left&&a.x<=q.right);assert.ok(a.y>=-q.top&&b.y<=q.bottom);}assert.equal(q.width,p.w*.7);assert.equal(q.height,p.h*.7);}});
