import test from 'node:test';
import assert from 'node:assert/strict';
import {TOWN_ENCOUNTERS,findTownSpawn,attachTownEncounter,stepTownEnemy,moveTownActor,lineClear,townTactics,hubSafe,advanceTownHazards} from '../world-art/town-encounters.mjs';
import {buildChapterPlan}from'../world-art/town-chapter.mjs';
import {buildTownPlan}from'../world-art/town-expansion.mjs';
import {structureBounds}from'../world-art/live-world-spatial.mjs';
function enemy(type='lingering',x=70,y=70){return attachTownEncounter({type,x,y,health:50,maxHealth:50,speed:type==='watchful'?0:1.4,damage:8,aggroRange:14,attackCooldown:0,snaredSlowTimer:0,bobPhase:0},{id:'test',x,y,home:{x,y},leash:11,route:[{x,y}]});}
function context(snapshot={x:71,y:70,g:0}){const events={damage:0,projectiles:[],hazards:[]};return{snapshot:{vx:1,vy:0,rank:1,awareness:.5,agency:.5,...snapshot},blocked:()=>false,direction:()=>0,damage:n=>events.damage+=n,projectile:(...p)=>events.projectiles.push(p),hazard:h=>events.hazards.push(h),events};}
const tick=(e,ctx,seconds)=>{for(let t=0;t<seconds;t+=.05){e.attackCooldown=Math.max(0,e.attackCooldown-.05);stepTownEnemy(e,.05,ctx);}};
test('all eight normal archetypes have unique authored placements, with a separately gated Warden',()=>{
 assert.equal(new Set(TOWN_ENCOUNTERS.map(e=>e.id)).size,TOWN_ENCOUNTERS.length);
 assert.equal(new Set(TOWN_ENCOUNTERS.filter(e=>e.type!=='hollow_warden').map(e=>e.type)).size,8);
 assert.deepEqual(TOWN_ENCOUNTERS.find(e=>e.type==='hollow_warden').requires,['signal']);
});
test('spawn selection respects buildings, world bounds, the safe hub and distance from Aliza',()=>{
 const buildings=[...buildTownPlan().buildings,...buildChapterPlan().buildings].map(structureBounds);
 const blocked=(x,y)=>buildings.some(b=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY);
 for(const entry of TOWN_ENCOUNTERS){const p=findTownSpawn(entry,blocked,{x:50,y:60});assert.ok(p,entry.id+' missing');assert.ok(!blocked(p.x,p.y));assert.ok(!hubSafe(p));assert.ok(Math.hypot(p.x-50,p.y-60)>=6);}
 assert.equal(findTownSpawn(TOWN_ENCOUNTERS[0],()=>true,{x:50,y:60}),null);
});
test('melee attacks have a visible windup, committed aim and recovery rather than immediate contact damage',()=>{
 const e=enemy(),ctx=context();tick(e,ctx,.25);assert.equal(e.town.mode,'windup');assert.equal(ctx.events.damage,0);
 ctx.snapshot.x=75;tick(e,ctx,1);assert.equal(ctx.events.damage,0,'moving out of committed aim should evade');
 const b=enemy(),c=context();tick(b,c,2);assert.equal(c.events.damage,8,'only one completed strike in two seconds');
});
test('watchful projectiles launch only after a tell and an unobstructed sightline',()=>{
 const e=enemy('watchful'),ctx=context({x:75,y:70,g:0});tick(e,ctx,.5);assert.equal(ctx.events.projectiles.length,0);tick(e,ctx,1);assert.equal(ctx.events.projectiles.length,1);
 const b=enemy('watchful'),c=context({x:75,y:70});c.blocked=(x,y)=>x>72&&x<73;tick(b,c,4);assert.equal(c.events.projectiles.length,0);
});
test('Greyline changes tactics and timings without changing health or base damage',()=>{
 const stable=townTactics('rehearsed',{g:0,rank:1}),r=townTactics('rehearsed',{g:-.9,rank:1}),c=townTactics('rehearsed',{g:.9,rank:1});
 assert.ok(r.tell<stable.tell);assert.ok(c.tell>stable.tell);assert.ok(c.tell>=.6);assert.equal(c.feint,true);
 const low=townTactics('remembered',{g:0,rank:1}),high=townTactics('remembered',{g:0,rank:5});assert.equal(low.echo,false);assert.equal(high.echo,true);
 const e=enemy(),ctx=context({x:71,y:70,g:.9,rank:8});tick(e,ctx,5);assert.equal(e.maxHealth,50);assert.equal(e.damage,8);
});
test('compulsion flankers still close to attack range',()=>{
 const e=enemy('huddled'),ctx=context({x:74,y:70,g:.9});tick(e,ctx,14);assert.ok(ctx.events.damage>0,'flanker must not orbit indefinitely');
});
test('nearby visible allies investigate but distant enemies are not globally alerted',()=>{
 const a=enemy(),near=enemy('huddled',73,70),far=enemy('huddled',90,90),ctx=context({x:71,y:70});ctx.allies=[a,near,far];tick(a,ctx,.1);
 assert.ok(near.town.memory>0);assert.equal(far.town.memory,0);
});
test('movement samples thin blockers and cannot enter the safe hub',()=>{
 const e={x:70,y:70};moveTownActor(e,{x:74,y:70},4,(x,y)=>x>71&&x<71.1);assert.ok(e.x<71);
 const b=enemy('drifting',70,50),ctx=context({x:50,y:50});tick(b,ctx,5);assert.equal(ctx.events.damage,0);assert.ok(!hubSafe(b));
});
test('pursuit stays bounded by the home leash',()=>{
 const e=enemy('drifting'),ctx=context({x:83,y:70});let max=0;for(let i=0;i<1000;i++){tick(e,ctx,.05);max=Math.max(max,Math.hypot(e.x-70,e.y-70));}assert.ok(max<11.3);
});
test('boss cycles through slam, charge and void patterns with readable windups',()=>{
 const e=enemy('hollow_warden',78,95),ctx=context({x:80,y:95});const patterns=new Set();for(let i=0;i<600;i++){tick(e,ctx,.05);if(e.town.mode==='windup'){patterns.add(e.town.pattern);assert.ok(e.town.windup>=.6);}}
 assert.deepEqual([...patterns].sort(),['charge','slam','void']);assert.ok(ctx.events.hazards.length>0);
});
test('void hazards warn before damage, respect cover and expire',()=>{
 const h={x:78,y:95,radius:2,warmup:.8,life:2,tick:0},ctx={player:{x:78,y:95},blocked:()=>false,damage:()=>hits++};let hits=0;
 let hs=advanceTownHazards([h],.4,ctx);assert.equal(hits,0);hs=advanceTownHazards(hs,.5,ctx);assert.equal(hits,1);hs=advanceTownHazards(hs,3,ctx);assert.equal(hs.length,0);
 let covered=0;advanceTownHazards([{x:78,y:95,radius:3,warmup:0,life:2,tick:0}],.1,{player:{x:80,y:95},blocked:x=>x>79&&x<79.5,damage:()=>covered++});assert.equal(covered,0);
});
