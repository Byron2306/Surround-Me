import test from 'node:test';import assert from 'node:assert/strict';
import {EncounterDirector,directorSave,pressurePosition} from '../world-art/encounter-director.mjs';
import {interiorEnemy,strikeInterior,attackTarget,interiorWaypoint} from '../world-art/interior-combat.mjs';
import {clinicFloor} from '../world-art/clinic-model.mjs';import {TownJourney} from '../world-art/town-journey.mjs';
const sample={scene:'town',x:70.5,y:70.5,health:100,maxHealth:100,g:0,near:0,dynamic:0,safe:false,eligible:true,boss:false};
const placement={pick:()=>({x:78.5,y:70.5}),valid:()=>true};
function warm(d,s=sample){for(let i=0;i<260;i++)d.update(.1,s,placement);}
function frantic(d,s=sample,n=160){const events=[];for(let i=0;i<n;i++){if(i%4===0)d.attack({fire:true});const e=d.update(.1,{...s,x:s.x+(Math.floor(i/3)%2?.4:-.4)},placement);if(e)events.push({...e,time:i*.1});}return events;}
test('real displacement reversals plus rushed attacks create a warning before a single encounter',()=>{
 const d=new EncounterDirector();warm(d);const events=frantic(d),warning=events.find(e=>e.kind==='warning'),spawn=events.find(e=>e.kind==='spawn');assert.ok(warning);assert.equal(warning.reason,'agitation');assert.ok(spawn);assert.ok(spawn.time-warning.time>=2.7);assert.equal(events.filter(e=>e.kind==='spawn').length,1);assert.equal(d.sequence,1);assert.ok(d.cooldown>80);
});
test('steady walking, mouse-free idling and one direction change do not count as frantic play',()=>{
 for(const moving of [false,true,'turn']){const d=new EncounterDirector();for(let i=0;i<600;i++)assert.equal(d.update(.1,{...sample,x:70.5+(moving==='turn'?(i<300?i*.1:60-i*.1):moving?i*.1:0)},placement),null);assert.ok(d.pressure<.05);}
});
test('an isolated travelling player can receive a slow patrol independently of agitation',()=>{
 const d=new EncounterDirector(),events=[];for(let i=0;i<900;i++){const e=d.update(.1,{...sample,x:70.5+i*.1},placement);if(e)events.push(e);}assert.ok(events.some(e=>e.kind==='warning'&&e.reason==='isolation'));assert.ok(events.some(e=>e.kind==='spawn'));assert.ok(d.pressure<.05);
});
test('opening, refuge, low health, bosses, busy fights and the live cap suppress added pressure',()=>{
 for(const extra of [{eligible:false},{safe:true},{health:25},{boss:true},{near:3},{dynamic:2}]){const d=new EncounterDirector();warm(d,{...sample,...extra});assert.ok(!frantic(d,{...sample,...extra}).some(e=>e.kind==='spawn'));if(extra.health)assert.ok(d.cooldown>=19);}
});
test('pause cancels a pending warning and an exposed reserved position is cancelled, not force-spawned',()=>{
 const d=new EncounterDirector();warm(d);for(let i=0;i<150&&!d.pending;i++){d.attack({fire:true});d.update(.1,{...sample,x:70.5+(i%2?.4:-.4)},placement);}assert.ok(d.pending);const seq=d.sequence;d.update(.1,{...sample,paused:true},placement);assert.equal(d.pending,null);assert.equal(d.sequence,seq);assert.ok(d.cooldown>=12);
 const b=new EncounterDirector();warm(b);const events=[];for(let i=0;i<130;i++){if(i%4===0)b.attack({fire:true});const e=b.update(.1,{...sample,x:70.5+(Math.floor(i/3)%2?.4:-.4)},{...placement,valid:()=>false});if(e)events.push(e);}assert.ok(events.some(e=>e.kind==='cancel'));assert.ok(!events.some(e=>e.kind==='spawn'));
});
test('floor budgets and cooldown survive save/reload without saving a psychological profile',()=>{
 const d=new EncounterDirector(),s={...sample,scene:'clinic:0'};warm(d,s);let spawns=frantic(d,s).filter(e=>e.kind==='spawn').length;for(let pass=0;pass<3;pass++){for(let i=0;i<1000;i++)d.update(.1,s,placement);spawns+=frantic(d,s).filter(e=>e.kind==='spawn').length;}assert.equal(spawns,2);assert.equal(d.used['clinic:0'],2);
 const j=new TownJourney();j.director=d.serialize();const restored=new TownJourney(j.serialize());assert.deepEqual(restored.director,d.serialize());assert.equal(new EncounterDirector(restored.director).pressure,0);assert.equal('turns' in d.serialize(),false);assert.deepEqual(directorSave({used:{'clinic:0':999,bad:2},cooldown:999}).used,{'clinic:0':2});
});
test('bounded spawn search requires reachable body-clear hidden floor and keeps away from protected points',()=>{
 const player={x:2.5,y:5.5},clear=(x,y)=>x>.25&&x<11.75&&y>.25&&y<11.75&&(Math.floor(x)!==5||Math.floor(y)===5),visible=p=>p.x<6;
 const p=pressurePosition(player,{clear,visible,avoid:q=>Math.hypot(q.x-9.5,q.y-5.5)<1,near:[]});assert.ok(p);assert.ok(clear(p.x,p.y));assert.ok(!visible(p));assert.ok(Math.hypot(p.x-player.x,p.y-player.y)>=5.5);
 assert.equal(pressurePosition(player,{clear:(x,y)=>clear(x,y)&&Math.floor(x)!==5,visible}),null);assert.equal(pressurePosition(player,{clear,visible:()=>true}),null);
});
test('clinic enemies survive normal and upgraded opening hits; equipment still increases damage',()=>{
 for(let floor=0;floor<3;floor++)for(const original of clinicFloor(floor).enemies){assert.ok(original.hp>=100||original.type==='drifting');const a={...original},b={...original};strikeInterior(a,true,1);strikeInterior(b,true,1.6);assert.ok(a.hp>0);assert.ok(b.hp>0);assert.ok(b.hp<a.hp);}
 const e=interiorEnemy('rehearsed','test',1,1);let hits=0;while(e.hp>0){strikeInterior(e,true);hits++;}assert.equal(hits,4);assert.equal(e.health,0);
});
test('poise limits stagger and preserves committed attacks during stagger resistance',()=>{
 const e=interiorEnemy('rehearsed','test',1,1);e.mode='windup';e.timer=.7;assert.equal(strikeInterior(e,false).staggered,false);assert.equal(e.mode,'windup');assert.equal(e.timer,.7);assert.equal(strikeInterior(e,false).staggered,true);assert.equal(e.mode,'recover');e.mode='windup';e.timer=.8;assert.equal(strikeInterior(e,false).staggered,false);assert.equal(e.mode,'windup');assert.equal(e.timer,.8);
});
test('aim chooses the visible enemy in the beam direction rather than the first array entry',()=>{
 const p={x:10,y:12},back=interiorEnemy('rehearsed','back',8,12),front=interiorEnemy('rehearsed','front',12,12),options={range:7,fire:true,aim:Math.atan2(26,64),aimed:true,clear:()=>true};assert.equal(attackTarget([back,front],p,options),front);assert.equal(attackTarget([front],p,{...options,clear:()=>false}),null);
});
test('indoor pursuit can route around an occluded corner using bounded waypoints',()=>{
 const clear=(x,y)=>x>0&&x<11&&y>0&&y<11&&(Math.floor(x)!==5||Math.floor(y)===8),e={x:3.5,y:4.5};const next=interiorWaypoint(e,{x:8.5,y:4.5},clear);assert.ok(next);assert.ok(clear(next.x,next.y));assert.ok(Math.hypot(next.x-e.x,next.y-e.y)<=1.5);
});

test('Greyline shapes the next stalking archetype without rewriting an enemy mid-fight',()=>{for(const [g,type]of [[-.8,'remembered'],[.8,'rehearsed']]){const d=new EncounterDirector(),s={...sample,g};warm(d,s);const e=frantic(d,s).find(e=>e.kind==='spawn');assert.equal(e.type,type);}const e=interiorEnemy('rehearsed','stable',1,1);strikeInterior(e,true,1);assert.equal(e.maxHp,100);});
