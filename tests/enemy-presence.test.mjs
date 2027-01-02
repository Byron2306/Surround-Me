import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {advancePresence,transformationGate,enemyForm,interiorIntent,torchSees,enemyPose,drawEnemyPresence,ENEMY_IDENTITIES} from '../world-art/enemy-presence.mjs';
import {enemyMix,createEnemyAudio,ENEMY_SOUNDS,FOLEY_CUES,ENEMY_FOLEY} from '../world-art/enemy-audio.mjs';
import {interiorEnemy} from '../world-art/interior-combat.mjs';
import {attachTownEncounter,stepTownEnemy} from '../world-art/town-encounters.mjs';
const advance=(e,g,n=100,emit)=>{for(let i=0;i<n;i++)advancePresence(e,.02,g,emit);};
test('state transformations dwell, blend and resist threshold chatter without changing combat stats',()=>{
 const e=interiorEnemy('rehearsed','test',0,0),stats=[e.hp,e.damage,e.speed],events=[];advance(e,0,1);assert.equal(e.presence.form,'ordinary');
 for(let i=0;i<100;i++)advancePresence(e,.02,i%2?.52:.2,k=>events.push(k));assert.equal(e.presence.form,'ordinary');
 advance(e,.9,61,k=>events.push(k));assert.equal(e.presence.form,'compulsion');assert.equal(e.presence.from,'ordinary');assert.equal(events.filter(k=>k==='transform').length,1);
 advance(e,-.9,100,k=>events.push(k));assert.equal(e.presence.form,'compulsion');assert.equal(e.presence.from,null);advance(e,-.9,300,k=>events.push(k));assert.equal(e.presence.form,'restraint');assert.deepEqual([e.hp,e.damage,e.speed],stats);
 assert.equal(enemyForm(.35,'compulsion'),'compulsion');assert.equal(enemyForm(-.35,'restraint'),'restraint');
});
test('windup sounds occur once per committed attack rather than once per frame',()=>{
 const e=interiorEnemy('deferred','d',0,0),events=[];e.mode='windup';advance(e,0,100,k=>events.push(k));assert.equal(events.filter(x=>x==='tell').length,1);e.mode='recover';advance(e,0,1,k=>events.push(k));e.mode='windup';advance(e,0,1,k=>events.push(k));assert.equal(events.filter(x=>x==='tell').length,2);
});
test('a Greyline swing animates at most two transformations together and releases completed slots',()=>{
 const enemies=['a','b','c','d'].map(id=>interiorEnemy('rehearsed',id,0,0)),gate=transformationGate(2);
 for(const e of enemies)advancePresence(e,.02,0);
 let maximum=0;for(let i=0;i<300;i++){for(const e of enemies)advancePresence(e,.02,.9,()=>{},gate);maximum=Math.max(maximum,enemies.filter(e=>e.presence.from).length);}
 assert.equal(maximum,2);assert.ok(enemies.every(e=>e.presence.form==='compulsion'&&!e.presence.from));
 const fresh=['x','y','z'].map(id=>interiorEnemy('deferred',id,0,0)),nextFloor=transformationGate(2);
 for(const e of fresh)advancePresence(e,.02,0);
 for(let i=0;i<65;i++)for(const e of fresh)advancePresence(e,.02,.9,()=>{},nextFloor);
 assert.equal(fresh[2].presence.form,'ordinary');nextFloor.reset();advancePresence(fresh[2],.02,.9,()=>{},nextFloor);assert.equal(fresh[2].presence.form,'compulsion');
});
test('interior families stalk, wait, circle and track a delayed position differently',()=>{
 const p={x:5,y:0},e=t=>interiorEnemy(t,t,0,0);
 const plain=interiorIntent(e('rehearsed'),p),circle=interiorIntent(e('drifting'),p),deferred=interiorIntent(e('deferred'),p),lit=interiorIntent(e('lingering'),p,{lit:true});
 assert.equal(plain.y,0);assert.ok(circle.y>1);assert.ok(deferred.notice<4);assert.ok(deferred.reach>plain.reach);assert.ok(lit.pace<.1);
 const mirror=e('remembered');interiorIntent(mirror,{x:5,y:0},{time:0});const delayed=interiorIntent(mirror,{x:7,y:0},{time:.5,moving:true});assert.equal(delayed.x,5);for(let t=1;t<100;t++)interiorIntent(mirror,p,{time:t});assert.ok(mirror.echoTrail.length<=4);
 mirror.presence={form:'restraint'};assert.ok(interiorIntent(mirror,p).tellScale===1);
 const rehearsed=e('rehearsed');rehearsed.presence={form:'compulsion'};assert.ok(interiorIntent(rehearsed,p).tellScale>1);
});
test('torch reaction uses the actual cone and never sees an enemy behind Aliza',()=>{
 const a={x:0,y:0},e={x:2,y:0},angle=Math.atan2(26,64);assert.ok(torchSees(e,a,angle,true));assert.equal(torchSees(e,a,angle,false),false);assert.equal(torchSees(e,a,angle+Math.PI,true),false);assert.equal(torchSees({x:9,y:0},a,angle,true),false);
});
test('articulated attack poses have anticipation, follow-through and bounded draw work during a morph',()=>{
 const e=interiorEnemy('rehearsed','r',0,0);e.mode='windup';e.timer=.2;assert.ok(enemyPose(e).anticipation>.7);e.mode='recover';e.attackPulse=.28;assert.equal(enemyPose(e).strike,1);
 let draws=0;const g={save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},transform(){},drawImage(){draws++;}},img={width:204,height:270};
 advance(e,0,1);drawEnemyPresence(g,img,null,e,0,0,68,90,0);assert.equal(draws,12);draws=0;e.attackPulse=0;e.mode='patrol';drawEnemyPresence(g,img,null,e,0,0,68,90,0);assert.equal(draws,1);draws=0;e.presence.from='ordinary';e.presence.blend=.5;drawEnemyPresence(g,img,img,e,0,0,68,90,0);assert.ok(draws<=24);
});
test('every family has a cue; directional and wall-muted mixes retain readable bounded levels',()=>{
 for(const type of Object.keys(ENEMY_IDENTITIES)){const e={type,x:4,y:0},m=enemyMix(e,{x:0,y:0});assert.ok(FOLEY_CUES[m.key]);assert.ok(m.gain>0&&m.gain<1);assert.ok(m.pan>0);const hidden=enemyMix(e,{x:0,y:0},'presence',true);assert.ok(hidden.gain<m.gain);assert.ok(hidden.cutoff<m.cutoff);}
 assert.equal(enemyMix({x:20,y:0,type:'lingering'},{x:0,y:0}),null);assert.ok(existsSync(new URL('../'+ENEMY_FOLEY,import.meta.url)));
 for(const [offset,length]of Object.values(FOLEY_CUES)){assert.ok(offset>=0&&offset+length<=18);}
});
test('Rehearsed lunge commits to its warned position and respects refuge and wall collision',()=>{
 const make=()=>attachTownEncounter({type:'rehearsed',x:70,y:70,speed:1,damage:12,health:100,maxHealth:100,aggroRange:8,attackCooldown:0},{id:'r',route:[{x:70,y:70}],leash:11});
 const e=make(),s={x:71,y:70,g:0,rank:1},events=[];const ctx={snapshot:s,blocked:()=>false,direction:()=>2,damage:n=>events.push(n),projectile(){},hazard(){}};
 stepTownEnemy(e,.01,ctx);assert.equal(e.town.mode,'windup');assert.equal(e.town.pattern,'charge');s.x=75;s.y=74;for(let i=0;i<20;i++)stepTownEnemy(e,.05,ctx);assert.equal(events.length,0);assert.ok(e.x<72);
 const b=make();b.x=72;ctx.snapshot={x:50,y:50,g:0,rank:1};stepTownEnemy(b,.1,ctx);assert.equal(b.town.mode,'return');
 const wall=make();wall.town.mode='charge';wall.town.aim={x:71,y:70};wall.town.timer=.3;ctx.snapshot={x:71,y:70,g:0,rank:1};ctx.blocked=x=>x>70.3&&x<70.7;for(let i=0;i<7;i++)stepTownEnemy(wall,.05,ctx);assert.ok(wall.x<70.3);assert.equal(events.length,0);
});
function audioFixture(){
 const events={},nodes=[],sources=[];class Node{constructor(){this.gain=this.pan=this.frequency=this.playbackRate={value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}};nodes.push(this);}connect(){}disconnect(){}start(...a){this.started=a;}stop(){this.onended?.();}}
 class Context{constructor(){this.currentTime=0;this.state='running';this.destination={};Context.instance=this;}resume(){return Promise.resolve();}decodeAudioData(){return Promise.resolve({length:432000,numberOfChannels:1});}createBufferSource(){const n=new Node;sources.push(n);return n;}createGain(){return new Node;}createBiquadFilter(){return new Node;}createStereoPanner(){return new Node;}}
 const document={hidden:false,addEventListener(n,f){(events[n]??=[]).push(f);}},settings={enabled:true,master:.8,sfx:.6};let requests=0;
 const api=createEnemyAudio(document,settings,{AudioContext:Context,fetch:async()=>{requests++;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};}});
 return{api,events,document,settings,Context,sources,get requests(){return requests;}};
}
test('Family and boss recordings decode once after a gesture and caps voices, rate, mute and hidden-tab work',async()=>{
 const f=audioFixture();assert.equal(f.requests,0);await f.events.pointerdown[0]();assert.equal(f.requests,new Set(Object.values(ENEMY_SOUNDS)).size);await f.events.keydown[0]();assert.equal(f.requests,new Set(Object.values(ENEMY_SOUNDS)).size);assert.ok(f.api.stats.bytes<32*1024*1024);
 const listener={x:0,y:0},e={x:1,y:0,type:'deferred'};assert.ok(f.api.cue(e,'tell',listener));assert.equal(f.api.cue(e,'tell',listener),false);
 for(let i=0;i<5;i++){f.Context.instance.currentTime+=.6;f.api.cue({x:1,y:0,type:'rehearsed'},'attack',listener);assert.ok(f.api.stats.active<=3);}
 assert.equal(f.api.update(.1),.2);f.document.hidden=true;f.events.visibilitychange[0]();assert.equal(f.api.stats.active,0);assert.equal(f.api.cue(e,'tell',listener),false);f.document.hidden=false;f.settings.enabled=false;assert.equal(f.api.cue(e,'tell',listener),false);
});
test('a committed attack tell can supersede an incidental presence cue immediately',async()=>{
 const f=audioFixture();await f.events.pointerdown[0]();const p={x:0,y:0};
 assert.ok(f.api.cue({x:2,y:0,type:'lingering'},'presence',p));
 assert.ok(f.api.cue({x:1,y:0,type:'rehearsed'},'tell',p));assert.equal(f.api.stats.active,2);
 assert.equal(f.api.cue({x:2,y:0,type:'deferred'},'tell',p),false);
});

test('an already loaded creature context resumes on the next gesture without decoding again',async()=>{const f=audioFixture();await f.events.pointerdown[0]();f.Context.instance.state='suspended';f.Context.instance.resume=function(){this.state='running';return Promise.resolve();};await f.events.keydown[0]();assert.equal(f.Context.instance.state,'running');assert.equal(f.requests,new Set(Object.values(ENEMY_SOUNDS)).size);});

test('an immediate attack warning takes a bounded voice slot and quiets the mix without decorative theft',async()=>{const f=audioFixture();await f.events.pointerdown[0]();const p={x:0,y:0};for(let i=0;i<3;i++){f.Context.instance.currentTime+=.6;assert.ok(f.api.cue({x:2,y:0,type:'redactor'},'attack',p));}assert.equal(f.api.stats.active,3);assert.ok(f.api.cue({x:1,y:0,type:'backdraft'},'warning',p));assert.equal(f.api.stats.active,3);assert.equal(f.api.update(.1),.2);assert.equal(f.api.cue({x:2,y:0,type:'lingering'},'presence',p),false);assert.equal(f.requests,new Set(Object.values(ENEMY_SOUNDS)).size);});
