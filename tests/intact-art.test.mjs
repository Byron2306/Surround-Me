import test from 'node:test';import assert from 'node:assert/strict';
import {drawTownBuilding,buildingCacheBounds,buildTownPlan} from '../world-art/town-expansion.mjs';
import {INTACT_BUILDINGS} from '../world-art/intact-building-profiles.mjs';
import {STREET_PROPS} from '../world-art/street-props.mjs';
import {buildTownScenes} from '../world-art/town-scenes.mjs';
import {buildChapterPlan} from '../world-art/town-chapter.mjs';
const context=()=>({calls:[],save(){},restore(){},drawImage(...args){this.calls.push(args);},transform(){throw Error('Whole artwork must not be sheared');},clip(){throw Error('Whole artwork must not be sliced');}});
test('actual building draw preserves source aspect ratio and draws one complete image on every lot shape',()=>{
 for(const asset of Object.keys(INTACT_BUILDINGS))for(const [w,d]of [[2.4,3],[3.6,1],[4,1.15],[3.75,3],[6,5],[9,7]]){
 const s={asset,w,d},g=context();drawTownBuilding(g,0,0,s,{},{});assert.equal(g.calls.length,1);const [,sx,sy,sw,sh,dx,dy,dw,dh]=g.calls[0],p=INTACT_BUILDINGS[asset];assert.equal(sx,p.x);assert.equal(sy,p.y);assert.equal(sw,p.w);assert.equal(sh,p.h);assert.ok(Math.abs(dw/dh-sw/sh)<1e-10,asset+' must never squash');
 const b=buildingCacheBounds(s);assert.ok(dx>=-b.left&&dy>=-b.top);assert.ok(dx+dw<=b.right&&dy+dh<=b.bottom);
 }
});
test('Greyline grading changes colour without reprojecting building geometry',()=>{
 for(const polarity of ['restraint','compulsion']){const g=context();drawTownBuilding(g,0,0,{asset:'townHouseBrick',w:4,d:1.15},{},{polarity,intensity:.8});assert.ok(g.filter);assert.equal(g.calls.length,1);const a=g.calls[0];assert.ok(Math.abs(a[3]/a[4]-a[7]/a[8])<1e-10);}
});
test('every street and quest dressing kind has detailed art; there is no implicit box fallback',()=>{
 const kinds=new Set(buildTownScenes(buildTownPlan(),buildChapterPlan()).props.map(p=>p.kind));for(const k of kinds)assert.ok(STREET_PROPS[k]||['board','busstop','vehicle-ew','vehicle-ns'].includes(k),k);assert.ok(STREET_PROPS.mailbox);assert.ok(STREET_PROPS.bin);assert.ok(STREET_PROPS.planter);
});
test('institution art places the entrance step exactly on the existing world interaction point',async()=>{
 const {intactBuildingGeometry}=await import('../world-art/intact-buildings.mjs');
 for(const asset of ['townClinic','townSchool','townPolice','townFirehouse']){const s={asset,x:95,y:79,w:5,d:3.5,door:{x:92.5,y:79.5}},q=intactBuildingGeometry(s),p=q.profile,dx=s.door.x-s.x,dy=s.door.y-s.y;assert.ok(Math.abs(-q.left+2+(p.door[0]-p.x)*q.scale-(dx-dy)*32)<1e-8);assert.ok(Math.abs(-q.top+2+(p.door[1]-p.y)*q.scale-(dx+dy)*16)<1e-8);}
});
test('warehouse atlas extraction excludes the detached upper-row foundation and never reshapes the source cells',async()=>{
 const {drawCityAtlasBuilding}=await import('../world-art/completed-city.mjs');const previous=globalThis.document,extractions=[];
 globalThis.document={createElement(){const c={width:0,height:0};c.getContext=()=>({drawImage(...a){extractions.push(a);},getImageData(){const d=new Uint8ClampedArray(c.width*c.height*4);d.fill(255);return{data:d};},putImageData(){}});return c;}};
 try{const g=context();drawCityAtlasBuilding(g,0,0,{w:4.7,d:2.1,cityArt:5},{width:1536,height:1024},{});assert.equal(extractions.length,6);for(const a of extractions){assert.equal(a[3],a[7]);assert.equal(a[4],a[8]);}assert.ok(extractions[5][2]>560,'old upper apartment foundation ended above y=560');assert.ok(extractions[5][2]<640,'the full warehouse roof must remain');const a=g.calls[0];assert.ok(Math.abs(a[3]/a[4]-a[7]/a[8])<1e-10);}
 finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
