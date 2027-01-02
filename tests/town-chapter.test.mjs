import test from 'node:test';
import assert from 'node:assert/strict';
import {buildChapterPlan,prepareChapterWorld,buildChapterGround,CHAPTER_AREAS} from '../world-art/town-chapter.mjs';
import {buildTownPlan} from '../world-art/town-expansion.mjs';
import {civicStreetCells,prepareCivicTown} from '../world-art/civic-town.mjs';
import {structureBounds} from '../world-art/live-world-spatial.mjs';
import {OBJECTIVES,TownJourney,loadJourney,saveJourney,captureProgress,restoreProgress,JOURNEY_KEY,sanitizeItems} from '../world-art/town-journey.mjs';
import {createTownRuntime} from '../world-art/town-runtime.mjs';
const inside=(p,b)=>p.x>b.minX&&p.x<b.maxX&&p.y>b.minY&&p.y<b.maxY;
const storage=()=>{const data=new Map();return{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};};
function base(){return{level:1,insightCurrent:0,insightTotal:0,insightToNext:50,killCount:0,skillPoints:0,
 skillUpgrades:{snare:{level:0,maxLevel:3}},passiveUpgrades:{vitality:{level:0,maxLevel:5,effect(){}}},
 levelUp(){this.insightCurrent-=this.insightToNext;this.level++;this.skillPoints++;this.insightToNext=Math.floor(50*1.35**(this.level-1));}};}
test('chapter has twenty-five additional homes, accessible clinic/school and separate building footprints',()=>{
 const p=buildChapterPlan(),old=buildTownPlan();assert.equal(p.homes.length,25);assert.equal(p.shops.length,3);assert.equal(p.landmarks.length,3);
 const all=[...p.buildings,...old.buildings];for(const s of p.buildings){const b=structureBounds(s);assert.ok(b.minX>=2&&b.maxX<=98&&b.minY>=2&&b.maxY<=98);
  for(const t of all.filter(t=>t!==s)){const a=structureBounds(t);assert.ok(b.minX>=a.maxX||b.maxX<=a.minX||b.minY>=a.maxY||b.maxY<=a.minY,s.id+' overlaps '+t.id);}
  for(const c of p.layout.cells.filter(c=>c.role==='road'))assert.ok(!inside(c,b),'road crosses '+s.id);
  for(let i=1;i<(s.path?.length??0);i++){const a=s.path[i-1],c=s.path[i];for(let n=0;n<=100;n++){const q={x:a.x+(c.x-a.x)*n/100,y:a.y+(c.y-a.y)*n/100};assert.ok(!all.some(t=>inside(q,structureBounds(t))),s.id+' access blocked');}}
 }
});
test('eastern streets and crossing connect back into the authored town road network',()=>{
 const roads=new Set([...buildTownPlan().layout.cells,...buildChapterPlan().layout.cells,...civicStreetCells].filter(c=>c.role==='road').map(c=>`${c.x},${c.y}`));
 const seen=new Set(['29,71']),queue=[[29,71]];for(let i=0;i<queue.length;i++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const[x,y]=queue[i],k=`${x+dx},${y+dy}`;if(roads.has(k)&&!seen.has(k)){seen.add(k);queue.push([x+dx,y+dy]);}}
 for(const p of ['94,20','94,52','94,71','78,95','86,88'])assert.ok(seen.has(p),'disconnected '+p);
});
test('new paving layers never overwrite an expanded road with grass',()=>{
 const p=buildChapterPlan(),chunks=buildChapterGround(p);
 for(const c of p.layout.cells.filter(c=>c.role==='road')){const x=c.x+.17,y=c.y+.17;let last;for(const k of chunks)for(const s of k.slabs)if(x>=s.x0&&x<=s.x1&&y>=s.y0&&y<=s.y1)last=s;
 assert.ok(last);assert.notEqual(last.material,'dead_grass',`grass crossing ${x},${y}`);}
});
test('installation retains existing town and civic landmarks while clearing new-area blockers',()=>{
 const w={structures:[...buildTownPlan().buildings,{x:94,y:40,w:1,h:1,label:'old random'}],props:[{x:94,y:40}],trees:[],fencePosts:[]};prepareCivicTown(w,structureBounds);const old=w.structures.slice();prepareChapterWorld(w,structureBounds);
 for(const s of old.filter(s=>s.id))assert.ok(w.structures.includes(s));assert.equal(w.props.length,0);
});
test('the main quest follows clinic, school, police, firehouse and park before the old crossing',()=>{const j=new TownJourney({version:1,flags:[],defeated:[]});assert.equal(j.interact('records').ok,false);assert.ok(j.interact('briefing').ok);assert.equal(j.interact('records').ok,false);assert.ok(j.interact('medicine').ok);assert.ok(j.interact('records').ok);assert.equal(j.interact('water').ok,false);for(const id of ['police','firehouse','park']){assert.equal(j.interact(id).ok,false,'cannot claim a record at the entrance');j.interiors[id]={complete:true};assert.ok(j.interact(id).ok);}assert.ok(j.interact('water').ok);assert.ok(j.interact('signal').ok);assert.equal(j.interact('warden').ok,false);assert.equal(j.interact('return').ok,false);assert.equal(j.onDefeat('crossing-warden').id,'warden');assert.ok(j.interact('return').ok);assert.ok(j.complete);});
test('danger prevents examining and repeated objectives cannot award another reward',()=>{
 const j=new TownJourney();assert.equal(j.interact('briefing',{danger:true}).ok,false);assert.equal(j.flags.size,0);
 assert.ok(j.interact('briefing').reward);assert.equal(j.interact('briefing').reward,undefined);
});
test('checkpoints require both field notes; completed progress survives a reload',()=>{
 const j=new TownJourney({version:1,flags:[],defeated:[]});for(const id of ['briefing','medicine'])j.interact(id);
 assert.notEqual(j.interact('medicine').rest,true);j.interact('records');assert.equal(j.interact('medicine').rest,true);
 j.onDefeat('ash-watchful');const st=storage();assert.ok(saveJourney(st,j,{level:3}));const reload=loadJourney(st);
 assert.ok(reload.flags.has('records'));assert.ok(reload.defeated.has('ash-watchful'));assert.equal(reload.checkpoint.x,86.25);
});
test('malformed saves, unsupported versions and unavailable storage recover visibly',()=>{
 for(const value of ['{bad',JSON.stringify({version:99,flags:[],defeated:[]})]){const st=storage();st.setItem(JOURNEY_KEY,value);const j=loadJourney(st);assert.equal(j.flags.size,0);assert.ok(j.warning);assert.equal(st.getItem(JOURNEY_KEY+':unreadable-backup'),value);}
 const j=loadJourney({getItem(){throw Error('blocked');}});assert.ok(j.warning);assert.equal(saveJourney({setItem(){throw Error('quota');}},j,null),false);
});
test('inconsistent boss defeat cannot softlock a repaired save',()=>{
 const j=new TownJourney({version:1,flags:['return'],defeated:['crossing-warden']});assert.equal(j.complete,false);assert.equal(j.defeated.has('crossing-warden'),false);
});
test('rank, purchased inventory, potion counts and currency restore within valid limits',()=>{
 const p=base(),e={gold:73},inv={items:[{type:'implement',name:'Purchased knife',slot:'weapon',equipped:true,stats:{damage:1.25},weight:3}]};p.level=3;p.skillPoints=2;p.skillUpgrades.snare.level=1;
 const saved=captureProgress(p,e,inv,{potions:2,maxPotions:5});const q=base(),coins={gold:0},bag={items:[]},player={potions:0,maxPotions:5};restoreProgress(saved,q,coins,bag,player);
 assert.equal(q.level,3);assert.equal(q.skillUpgrades.snare.level,1);assert.equal(coins.gold,73);assert.equal(bag.items[0].name,'Purchased knife');assert.equal(player.potions,2);
 restoreProgress({level:Infinity,skillPoints:1e9,skills:{snare:999},gold:-3},q,coins);assert.equal(q.level,1);assert.equal(q.skillPoints,100);assert.equal(q.skillUpgrades.snare.level,3);assert.equal(coins.gold,0);
 const items=sanitizeItems([{type:'implement',name:'<bad>',slot:'weapon',equipped:true},{type:'implement',name:'duplicate',slot:'weapon',equipped:true}]);assert.equal(items[0].name,'bad');assert.equal(items[1].equipped,false);
});
test('live runtime rewards each milestone once and restores equipment/progression without respawning defeated encounters',()=>{
 const st=storage(),actors=[],p=base(),player={x:50,y:60,vx:0,vy:0,maxHealth:100,health:100,maxStamina:100,stamina:100,burden:0,potions:3,maxPotions:5,takeDamage(){}};
 const context={storage:st,player,progression:p,economy:{gold:0},inventory:{items:[]},greyline:{g:0},psychStats:{awareness:{value:.5},agency:{value:.5}},blocked:()=>false,direction:()=>0,enemies:()=>actors,projectile(){},createEnemy:(type,x,y)=>({type,x,y,health:40,maxHealth:40,speed:1,damage:5,aggroRange:6,bobPhase:0})};
 const r=createTownRuntime(context);assert.ok(actors.length>0);r.interact();const total=p.insightTotal;r.interact();assert.equal(p.insightTotal,total);
 const killed=actors[0];r.onKill(killed);const actors2=[];createTownRuntime({...context,enemies:()=>actors2});assert.ok(!actors2.some(e=>e.encounterId===killed.encounterId));
});
test('late chapter objectives remain on authored corridors rather than lethal boundary haze',async()=>{
 const {inUrbanArea}=await import('../world-art/urban-district.mjs');const {inChapterArea}=await import('../world-art/town-chapter.mjs');const {inTownArea}=await import('../world-art/town-expansion.mjs');const {civicExposure}=await import('../world-art/civic-town.mjs');
 for(const o of OBJECTIVES)assert.ok(inUrbanArea(o.x,o.y)||inChapterArea(o.x,o.y)||inTownArea(o.x,o.y)||civicExposure(o.x,o.y)<=0,o.id+' exposed to boundary damage');
 assert.equal(civicExposure(72,71),0);assert.equal(civicExposure(82,88),0);assert.ok(civicExposure(99,2)>0);
});
