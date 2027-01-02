import test from 'node:test';
import assert from 'node:assert/strict';
import {TownJourney} from '../world-art/town-journey.mjs';
import {TOWN_STORIES,STORY_CONNECTIONS,examineStory,nearestStory,storyText,discoveredConnections} from '../world-art/town-stories.mjs';
import {buildTownPlan,buildingCacheBounds} from '../world-art/town-expansion.mjs';
import {buildChapterPlan} from '../world-art/town-chapter.mjs';
import {buildTownScenes,buildSceneGround} from '../world-art/town-scenes.mjs';
import {structureBounds} from '../world-art/live-world-spatial.mjs';
import {indexTownCollision} from '../world-art/town-collision.mjs';
const ready=()=>new TownJourney({version:1,flags:['briefing'],defeated:[]});
test('25 original observations span distinct districts and four valid connections',()=>{
 assert.equal(TOWN_STORIES.length,25);assert.equal(new Set(TOWN_STORIES.map(s=>s.id)).size,25);
 assert.ok(new Set(TOWN_STORIES.map(s=>s.district)).size>=12);
 for(const c of STORY_CONNECTIONS)for(const id of c.clues)assert.ok(TOWN_STORIES.some(s=>s.id===id));
});
test('observations are optional and safely repeatable without farming rewards',()=>{
 const j=ready(),flags=[...j.flags];assert.equal(examineStory(j,'milk-round',{danger:true}).ok,false);assert.equal(j.observations.size,0);
 const r=examineStory(j,'milk-round');assert.equal(r.fresh,true);assert.equal(r.reward,undefined);assert.ok(r.reading.text);
 assert.equal(examineStory(j,'milk-round').fresh,false);assert.equal(j.observations.size,1);assert.deepEqual([...j.flags],flags);
});
test('saved observations validate known IDs and preserve legacy progression',()=>{
 const j=ready();examineStory(j,'milk-round');const s=j.serialize();s.observations.push('invented','<script>');const r=new TownJourney(s);
 assert.deepEqual([...r.observations],['milk-round']);assert.equal(r.firstWalk,false);
});
test('connections require every supporting observation',()=>{
 const j=ready();for(const c of STORY_CONNECTIONS){for(const id of c.clues.slice(0,-1))j.observations.add(id);assert.ok(!discoveredConnections(j).includes(c));j.observations.add(c.clues.at(-1));assert.ok(discoveredConnections(j).includes(c));}
 assert.equal(discoveredConnections(j).length,4);
});
test('inspection respects chapter state, distance and visibility',()=>{
 const j=new TownJourney(),s=TOWN_STORIES[0];assert.equal(nearestStory(j,s),null);j.flags.add('briefing');assert.equal(nearestStory(j,s).storyId,s.id);
 assert.equal(nearestStory(j,s,1.8,()=>false),null);assert.equal(nearestStory(j,{x:s.x+3,y:s.y}),null);assert.equal(examineStory(j,'crossing-luggage').ok,false);j.flags.add('signal');assert.equal(examineStory(j,'crossing-luggage').ok,true);
});
test('Waterworks evidence changes after the bypass, retaining its identity',()=>{
 const j=ready(),s=TOWN_STORIES.find(s=>s.id==='pump-roster'),before=storyText(s,j);examineStory(j,s.id);j.flags.add('water');assert.notEqual(storyText(s,j),before);assert.equal(j.observations.size,1);
});
test('the 65-home town has a bounded static scene budget',()=>{
 const t=buildTownPlan(),c=buildChapterPlan(),p=buildTownScenes(t,c);assert.equal(t.homes.length+c.homes.length+4,65);
 assert.ok(p.props.length>=200&&p.props.length<=240);assert.ok(p.props.every(s=>s.visualOnly));assert.ok(new Set(p.props.map(s=>s.kind)).size<=20);assert.equal(p.solids.length,15);assert.ok(buildSceneGround().length<=24);
});
test('observation points and every home approach have body clearance',()=>{
 const t=buildTownPlan(),c=buildChapterPlan(),scene=buildTownScenes(t,c),bounds=[...t.buildings,...c.buildings].map(structureBounds).concat(scene.solids);
 const clear=(x,y)=>!bounds.some(b=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY);
 for(const s of TOWN_STORIES)for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])assert.ok(clear(s.x+dx,s.y+dy),s.id);
 for(const s of t.homes)for(let i=1;i<s.path.length;i++){const a=s.path[i-1],b=s.path[i];for(let n=0;n<=80;n++)for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])assert.ok(clear(a.x+(b.x-a.x)*n/80+dx,a.y+(b.y-a.y)*n/80+dy),s.id);}
});
test('parked vehicles are solid and demo completion remains a single reward',()=>{
 const scene=buildTownScenes(buildTownPlan(),buildChapterPlan()),idx=indexTownCollision({},structureBounds,4,scene.solids);for(const b of scene.solids)assert.ok(idx.blocked((b.minX+b.maxX)/2,(b.minY+b.maxY)/2));
 const j=new TownJourney({version:1,flags:['briefing','medicine','records','water','signal','warden'],defeated:[]});const r=j.interact('return');assert.equal(r.reading.end,true);assert.ok(r.reading.title.includes('Demo complete'));assert.equal(j.interact('return').reward,undefined);
});

test('whole-building cache bounds retain complete silhouettes within a bounded surface',async()=>{
 const {intactBuildingGeometry}=await import('../world-art/intact-buildings.mjs');
 for(const s of [...buildTownPlan().buildings,...buildChapterPlan().buildings]){const b=buildingCacheBounds(s),q=intactBuildingGeometry(s);assert.ok(b.top>60&&b.top<425);assert.ok(b.left+b.right>=q.width);assert.ok(b.top+b.bottom>=q.height);assert.ok((b.left+b.right)*(b.top+b.bottom)*16<4*1024*1024);}
});
