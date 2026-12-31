import test from 'node:test';
import assert from 'node:assert/strict';
import {TownJourney,nearestStation} from '../world-art/town-journey.mjs';
import {openingEncounterAllows,openingActive,FIRST_WALK_ROUTE,firstWalkSaveKey,returnGuide} from '../world-art/first-walk.mjs';
import {TOWN_ENCOUNTERS,townTactics} from '../world-art/town-encounters.mjs';
import {buildTownPlan} from '../world-art/town-expansion.mjs';
import {buildChapterPlan} from '../world-art/town-chapter.mjs';
import {structureBounds} from '../world-art/live-world-spatial.mjs';
const go=(j,id)=>{if(id==='delivery-bag')for(const step of ['holdfast-gate','chapel-road','market-turn'])if(j.can(step))j.interact(step);const r=j.interact(id);assert.equal(r.ok,true,id);return r;};
test('fresh opening requires discoveries, clinic supplies and a return before the wider circuit',()=>{
 const j=new TownJourney();assert.deepEqual(j.active().map(o=>o.id),['briefing']);
 assert.ok(go(j,'briefing').reading);assert.equal(j.can('records'),false);assert.equal(j.can('medicine'),false);
 assert.ok(go(j,'delivery-bag').reading);assert.equal(j.can('medicine'),false);
 assert.ok(go(j,'clinic-threshold').reading);assert.equal(j.can('medicine'),true);assert.equal(j.can('first-return'),false);
 assert.deepEqual(go(j,'medicine').reward,{});assert.equal(j.can('records'),false);assert.equal(nearestStation(j,{x:50,y:60}).id,'first-return');
 const returned=go(j,'first-return');assert.ok(returned.reading);assert.equal(returned.reward.skillPoints,1);assert.equal(openingActive(j),false);assert.equal(j.can('records'),true);
 assert.equal(j.interact('first-return').reward,undefined);
});
test('first walk stages survive reload without replaying rewards; old saves retain their existing order',()=>{
 const j=new TownJourney();for(const id of ['briefing','delivery-bag','clinic-threshold','medicine'])go(j,id);
 const r=new TownJourney(j.serialize());assert.equal(r.firstWalk,true);assert.equal(r.can('first-return'),true);assert.equal(r.can('records'),false);
 const old=new TownJourney({version:1,flags:['briefing','records'],defeated:['ash-watchful'],checkpointId:null});
 assert.equal(old.firstWalk,false);assert.equal(old.flags.has('records'),true);assert.equal(old.can('medicine'),true);assert.equal(old.can('delivery-bag'),false);
 assert.equal(new TownJourney(old.serialize()).firstWalk,false);
});
test('neighbourhood threats remain active while the clinic threat is discovery gated',()=>{
 const j=new TownJourney();go(j,'briefing');go(j,'delivery-bag');
 const early=TOWN_ENCOUNTERS.filter(e=>openingEncounterAllows(j,e.id)&&e.requires.every(r=>j.flags.has(r))).map(e=>e.id);assert.ok(early.length>=10);assert.ok(early.includes('roxy-lingering'));assert.ok(!early.includes('clinic-lingering'));assert.ok(early.includes('market-watchful'));
 go(j,'clinic-threshold');const local=TOWN_ENCOUNTERS.filter(e=>openingEncounterAllows(j,e.id)&&e.requires.every(r=>j.flags.has(r)));
 assert.ok(local.some(e=>e.id==='clinic-lingering'));assert.ok(local.length>early.length);
 const normal=townTactics('lingering',{g:0}),slow=townTactics('lingering',{g:0,firstWalk:true});
 assert.ok(slow.tell>normal.tell);assert.ok(slow.recover>normal.recover);assert.ok(slow.pace<normal.pace);
 go(j,'medicine');go(j,'first-return');assert.equal(TOWN_ENCOUNTERS.every(e=>openingEncounterAllows(j,e.id)),true);
});
test('opening route stays outside every authored building, including the clinic approach',()=>{
 const bounds=[...buildTownPlan().buildings,...buildChapterPlan().buildings].map(structureBounds);
 for(let i=1;i<FIRST_WALK_ROUTE.length;i++){const a=FIRST_WALK_ROUTE[i-1],b=FIRST_WALK_ROUTE[i];for(let n=0;n<=100;n++){
  const x=a.x+(b.x-a.x)*n/100,y=a.y+(b.y-a.y)*n/100;
  assert.ok(!bounds.some(b=>x>b.minX&&x<b.maxX&&y>b.minY&&y<b.maxY),`blocked ${x},${y}`);
 }}
});

test('separate opening saves and backup writes cannot replace an existing chapter slot',()=>{
 const main='surround-me:unfinished-circuit:v1',data=new Map([[main,'existing chapter']]);
 for(const k of [main,main+':unreadable-backup'])data.set(firstWalkSaveKey(k,true),'opening');
 assert.equal(data.get(main),'existing chapter');assert.equal(data.get(firstWalkSaveKey(main,true)),'opening');assert.equal(firstWalkSaveKey(main,false),main);
});

test('the return compass follows the validated road in reverse and recovers at the Holdfast after death',()=>{
 const j=new TownJourney();for(const id of ['briefing','delivery-bag','clinic-threshold','medicine'])go(j,id);
 const state={returnRouteIndex:null};
 for(const p of FIRST_WALK_ROUTE.slice().reverse()){const next=returnGuide(j,p,state);assert.ok(next);}
 assert.equal(state.returnRouteIndex,FIRST_WALK_ROUTE.length-1);
 state.returnRouteIndex=null;const home=returnGuide(j,{x:50,y:60},state);assert.equal(home.x,50);assert.equal(home.y,60);
 go(j,'first-return');assert.equal(returnGuide(j,{x:50,y:60},state),null);
});
