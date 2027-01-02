import {BOSSES} from './institution-bosses.mjs?v=20270102-institution-bosses-1';
import {transformationGate,advancePresence,torchSees} from './enemy-presence.mjs?v=20270102-institution-bosses-1';
import {EncounterDirector,pressurePosition} from './encounter-director.mjs?v=20270102-institution-bosses-1';
import {FIELD_FINDS,fieldCaseReady,nearestField,collectField} from './field-evidence.mjs?v=20270102-institution-bosses-1';
import {INTERIORS} from './interior-model.mjs?v=20270102-institution-bosses-1';
import {TOWN_STORIES,nearestStory,examineStory,discoveredConnections,storyText} from './town-stories.mjs?v=20270102-institution-bosses-1';
import {openingActive,openingEncounterAllows,openingTactics,drawFirstWalkProps,returnGuide} from './first-walk.mjs?v=20270102-institution-bosses-1';
import {OBJECTIVES,loadJourney,captureProgress,restoreProgress,saveJourney,nearestStation} from './town-journey.mjs?v=20270102-institution-bosses-1';
import {TOWN_ENCOUNTERS,findTownSpawn,attachTownEncounter,stepTownEnemy,advanceTownHazards,hubSafe,lineClear} from './town-encounters.mjs?v=20270102-institution-bosses-1';
export const examinationThreat=(actors,player,blocked)=>actors.some(e=>!e.dead&&Math.hypot(e.x-player.x,e.y-player.y)<7&&lineClear(e,player,blocked));
export function createTownRuntime(ctx){
 // The world already uses exact spatial buckets. Retaining arbitrary floating
 // coordinates duplicates that index and creates large short-lived string maps.
 const blockedAt=(x,y)=>ctx.blocked(x,y);
 const journey=loadJourney(ctx.storage);restoreProgress(journey.gameProgress,ctx.progression,ctx.economy,ctx.inventory,ctx.player);
 const director=new EncounterDirector(journey.director),permitMorph=transformationGate(2);
 const runtime={journey,director,hazards:[],snapshot:null,journalOpen:false,notice:journey.warning||'Read the Keeper’s field note at the Holdfast gate. E examines; J opens your journal.',noticeTime:10,
  saveTimer:0,syncTimer:0,restTimer:0,lastSave:null,reading:null,onRead:null,returnRouteIndex:null,
  guide(){return returnGuide(journey,ctx.player,this);},
  closeReading(){director.suspend();this.reading=null;this.onRead?.(null);},
  save(){journey.director=director.serialize();const p=captureProgress(ctx.progression,ctx.economy,ctx.inventory,ctx.player),json=JSON.stringify(journey.serialize(p));if(json===this.lastSave)return true;const ok=saveJourney(ctx.storage,journey,p);if(ok)this.lastSave=json;return ok;},
  inform(message){this.notice=message;this.noticeTime=8;},
  reward(result){
   if(!result)return;ctx.onNarrative?.(result);this.inform(result.message);
   if(result.reading){director.suspend();this.reading=result.reading;this.onRead?.(this.reading);}
   if(result.id==='first-return'){director.relieve(45);ctx.player.health=ctx.player.maxHealth;ctx.player.stamina=ctx.player.maxStamina;ctx.player.burden=Math.max(0,ctx.player.burden-12);journey.checkpointId=null;journey.checkpoint={x:50,y:60};}
   if(result.reward){ctx.progression.skillPoints+=result.reward.skillPoints??0;
    const xp=result.reward.insight??0;ctx.progression.insightCurrent+=xp;ctx.progression.insightTotal+=xp;
    while(ctx.progression.insightCurrent>=ctx.progression.insightToNext)ctx.progression.levelUp();}
   this.save();this.sync(true);
  },
  sync(force=false){
   if(this.syncTimer>0&&!force)return;this.syncTimer=.8;
   const actors=ctx.enemies();
   for(const entry of TOWN_ENCOUNTERS){
    if(!openingEncounterAllows(journey,entry.id)||journey.defeated.has(entry.id)||actors.some(e=>e.encounterId===entry.id)||!entry.requires.every(id=>journey.flags.has(id)))continue;
    const pos=findTownSpawn(entry,ctx.blocked,ctx.player);if(!pos)continue;
    const actor=attachTownEncounter(ctx.createEnemy(entry.type,pos.x,pos.y),entry);actors.push(actor);
    if(actor.isBoss)ctx.boss?.(actor);
   }
  },
  update(dt){
   this.noticeTime=Math.max(0,this.noticeTime-dt);this.restTimer=Math.max(0,this.restTimer-dt);this.saveTimer-=dt;this.syncTimer-=dt;
   this.snapshot=Object.freeze({x:ctx.player.x,y:ctx.player.y,vx:ctx.player.vx,vy:ctx.player.vy,g:ctx.greyline.g??0,trend:ctx.greyline.momentum??0,
    awareness:ctx.psychStats.awareness.value,agency:ctx.psychStats.agency.value,rank:ctx.progression.level});
   if(openingActive(journey)&&!this.reading){const waypoint=journey.active().find(o=>o.automatic&&Math.hypot(o.x-ctx.player.x,o.y-ctx.player.y)<1.1);if(waypoint)this.reward(journey.interact(waypoint.id));}
   const actors=ctx.enemies(),alive=actors.filter(e=>!e.dead),dynamic=alive.filter(e=>e.pressureSpawn);
   for(let i=actors.length-1;i>=0;i--){const e=actors[i];if(!e.pressureSpawn)continue;e.pressureLife-=dt;if(e.dead&&e.deathTimer>4||!e.dead&&e.pressureLife<=0&&Math.hypot(e.x-ctx.player.x,e.y-ctx.player.y)>14&&!ctx.inView?.(e))actors.splice(i,1);}
   const clear=(x,y)=>[[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]].every(([dx,dy])=>!ctx.blocked(x+dx,y+dy))&&!hubSafe({x,y});
   const avoid=p=>[...OBJECTIVES,...Object.values(INTERIORS).map(c=>c.entrance)].some(o=>Math.hypot(p.x-o.x,p.y-o.y)<2.2);
   const valid=p=>Math.hypot(p.x-ctx.player.x,p.y-ctx.player.y)>=5.5&&clear(p.x,p.y)&&!ctx.inView?.(p)&&!avoid(p)&&alive.every(e=>Math.hypot(p.x-e.x,p.y-e.y)>2);
   const event=director.update(dt,{scene:'town',x:ctx.player.x,y:ctx.player.y,health:ctx.player.health,maxHealth:ctx.player.maxHealth,g:ctx.greyline.g??0,
    near:alive.filter(e=>Math.hypot(e.x-ctx.player.x,e.y-ctx.player.y)<7.5).length,dynamic:dynamic.length,boss:alive.some(e=>e.isBoss&&Math.hypot(e.x-ctx.player.x,e.y-ctx.player.y)<18),
    safe:hubSafe(ctx.player),eligible:journey.flags.has('briefing')&&!openingActive(journey),paused:ctx.paused?.()??false},
    {pick:()=>pressurePosition(ctx.player,{clear,visible:p=>ctx.inView?.(p)??true,avoid,near:alive}),valid});
   if(event?.kind==='warning'){this.inform('Footsteps answer beyond the fog.');ctx.onPressure?.('footsteps');}
   if(event?.kind==='spawn'){
    const p=event.position,actor=attachTownEncounter(ctx.createEnemy(event.type,p.x,p.y),{id:event.id,type:event.type,x:p.x,y:p.y,route:[p],leash:14});
    actor.pressureSpawn=true;actor.pressureLife=180;actor.town.lastSeen={x:ctx.player.x,y:ctx.player.y};actor.town.memory=8;actor.town.mode='chase';actor.health=actor.maxHealth=Math.max(48,actor.maxHealth??48);actor.stunTimer=1.25;actor.aggroRange=Math.max(11,actor.aggroRange??0);actors.push(actor);this.save();
   }
   this.sync();this.hazards=advanceTownHazards(this.hazards,dt,{player:ctx.player,blocked:ctx.blocked,damage:n=>ctx.player.takeDamage(n)});
   if(this.saveTimer<=0){this.saveTimer=6;this.save();}
  },
  enemyStep(e,dt){
   advancePresence(e,dt,ctx.greyline.g??0,(kind,actor)=>ctx.onEnemy?.(actor,kind,!lineClear(actor,ctx.player,blockedAt)),actor=>Math.hypot(actor.x-ctx.player.x,actor.y-ctx.player.y)>12?'instant':permitMorph(actor));
   e.torchLit=ctx.torch?.()?torchSees(e,ctx.player,ctx.torch().angle,ctx.torch().on)&&lineClear(e,ctx.player,blockedAt):false;
   stepTownEnemy(e,dt,{allies:ctx.enemies(),snapshot:openingTactics(journey,e,this.snapshot??{...ctx.player,g:ctx.greyline.g??0,rank:ctx.progression.level}),blocked:blockedAt,
    cue:(kind,e)=>ctx.onEnemy?.(e,kind,!lineClear(e,ctx.player,blockedAt)),damage:n=>{if(!hubSafe(ctx.player))ctx.player.takeDamage(n);},direction:ctx.direction,
    hazard:h=>{if(!hubSafe(h)&&!ctx.blocked(h.x,h.y))this.hazards.push(h);},
    projectile:(from,to,damage,speed)=>{const d=Math.hypot(to.x-from.x,to.y-from.y)||1;
     ctx.projectile({type:'watchful_bolt',townShot:true,x:from.x,y:from.y,vx:(to.x-from.x)/d*speed,vy:(to.y-from.y)/d*speed,damage,timer:3,size:3,hitRadius:.5});}});
  },
  onKill(e){if(e.pressureSpawn){director.relieve();this.save();return;}const result=journey.onDefeat(e.encounterId);if(result)this.reward(result);else this.save();},
  nearest(){
   const station=nearestStation(journey,ctx.player);if(station&&!journey.flags.has(station.id))return station;
   const visible=(a,b)=>lineClear(a,b,blockedAt),story=nearestStory(journey,ctx.player,1.8,visible);
   // Read an existing site before taking the loose object on it. Once copied,
   // offer the collectible before a repeat reading or completed rest station.
   if(story&&!journey.observations.has(story.storyId))return story;
   return nearestField(journey,ctx.player,visible)??station??story;
  },
  interact(){
   const station=this.nearest();if(!station)return false;
   const danger=examinationThreat(ctx.enemies(),ctx.player,blockedAt);
   if(journey.flags.has(station.id)&&['medicine','records','police','firehouse','park'].includes(station.id)&&this.restTimer>0){this.inform('Rest is available again shortly.');return true;}
   const interior=station.interior??({medicine:'clinic',records:'school'}[station.id]);if(!station.storyId&&interior&&!ctx.wantsRest?.()&&!journey.interiors[interior]?.complete&&ctx.enterInterior){ctx.enterInterior(interior);return true;}
   const result=station.fieldId?collectField(journey,station.fieldId,{danger}):station.storyId?examineStory(journey,station.storyId,{danger}):journey.interact(station.id,{danger});
   if(result.rest){director.relieve();ctx.player.health=ctx.player.maxHealth;ctx.player.stamina=ctx.player.maxStamina;ctx.player.burden=Math.max(0,ctx.player.burden-12);this.restTimer=20;}
   if(result.ok&&station.fieldId)ctx.onField?.();this.reward(result);return true;
  },
  recover(){director.relieve(95);const actors=ctx.enemies();for(let i=actors.length-1;i>=0;i--)if(actors[i].pressureSpawn)actors.splice(i,1);this.returnRouteIndex=null;this.hazards=[];Object.assign(ctx.player,journey.checkpoint);ctx.player.invulnTimer=3;
   for(const e of ctx.enemies())if(e.town&&!e.dead){e.x=e.town.home.x;e.y=e.town.home.y;e.town.mode='patrol';e.town.aim=null;e.town.timer=0;e.town.memory=0;e.town.navPoint=null;}
   this.inform('You return to the last rest point. What you learned remains.');this.save();
  },
 };
 const cp=journey.checkpoint;if(!ctx.blocked(cp.x,cp.y))Object.assign(ctx.player,cp);
 runtime.sync(true);return runtime;
}
export function drawTownSignals(ctx,runtime,enemies,project,cam,images={}){
 drawFirstWalkProps(ctx,runtime.journey,project,cam,images.fieldEvidence);
 const nearby=runtime.nearest();if(nearby?.storyId||nearby?.fieldId){const p=project(nearby.x,nearby.y);ctx.save();ctx.strokeStyle=runtime.journey.observations.has(nearby.storyId)?'#8b9987':'#d5c69b';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x+cam.x,p.y+cam.y,13,6.5,0,0,Math.PI*2);ctx.stroke();ctx.font='10px sans-serif';ctx.textAlign='center';ctx.fillStyle='#e7dfca';ctx.fillText('E',p.x+cam.x,p.y+cam.y-26);ctx.restore();}
 const circle=(p,r,fill,stroke)=>{const q=project(p.x,p.y);ctx.beginPath();ctx.ellipse(q.x+cam.x,q.y+cam.y,r*45.255,r*22.627,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1.6;ctx.stroke();};
 for(const e of enemies)if(!e.dead&&e.town?.mode==='windup'&&e.town.aim){
  const t=e.town,f=1-t.timer/t.windup;circle(t.aim,t.radius,'rgba(153,112,67,.13)',f>.7?'#e8c28a':'#b49b79');
  const a=project(e.x,e.y),b=project(t.aim.x,t.aim.y);ctx.beginPath();ctx.moveTo(a.x+cam.x,a.y+cam.y);ctx.lineTo(b.x+cam.x,b.y+cam.y);ctx.strokeStyle='rgba(227,184,121,.65)';ctx.stroke();
 }
 for(const h of runtime.hazards)circle(h,h.radius,h.warmup>0?'rgba(129,101,156,.14)':'rgba(123,76,148,.36)',h.warmup>0?'#b2a3c0':'#dba6e0');
 const signals=runtime.journey.active().filter(o=>!o.optional||runtime.journalOpen);
 for(const objective of signals){const o=objective.id==='first-return'?{...objective,...runtime.guide()}:objective;const d=Math.hypot(o.x-runtime.snapshot?.x,o.y-runtime.snapshot?.y);if(d>20&&!runtime.journalOpen)continue;
  const p=project(o.x,o.y),x=p.x+cam.x,y=p.y+cam.y;ctx.beginPath();ctx.moveTo(x,y-16);ctx.lineTo(x+5,y-8);ctx.lineTo(x,y);ctx.lineTo(x-5,y-8);ctx.closePath();ctx.fillStyle=o.kind==='boss'?'#c87877':'#d5cda2';ctx.fill();
  if(d<5){ctx.font='10px sans-serif';ctx.textAlign='center';ctx.fillStyle='#e9dfc8';ctx.fillText(o.title,x,y-22);}
 }
}
export function mountTownJournal(runtime,document,onToggle,canOpen){
 const style=document.createElement('style');style.textContent=`#town-journey{position:fixed;left:16px;top:130px;width:min(310px,calc(100vw - 32px));z-index:45;color:#ded5c4;font:13px/1.5 system-ui;pointer-events:none;text-shadow:0 1px 3px #000}#town-journey details{background:#141b19ec;border:1px solid #5d6657;padding:12px;pointer-events:auto;max-height:60vh;overflow:auto}#town-journey summary{cursor:pointer;color:#ddd1ab;font-weight:600}#town-journey .task{padding:7px 0;border-top:1px solid #465044}#town-journey .muted{color:#999f91}#town-notice{margin-top:8px;background:#18201ce8;padding:8px 12px;border-left:2px solid #a29a74}#town-objective{margin:7px 0;font-weight:600}#town-save-warning{color:#e0b198}#town-boss{position:fixed;bottom:150px;left:30%;width:40%;text-align:center;color:#debcba;font:14px system-ui;z-index:44}#town-boss progress{display:block;width:100%;height:8px;accent-color:#96545b}@media(max-height:650px){#town-journey{top:75px;font-size:11px;width:250px}}`;
 document.head.appendChild(style);const box=document.createElement('aside');box.id='town-journey';box.style.display='none';box.setAttribute('aria-label','Town journey');
 const objective=document.createElement('div');objective.id='town-objective';const details=document.createElement('details');
 const summary=document.createElement('summary');summary.textContent='Journal [J] · progression and field notes';details.appendChild(summary);
 const tasks=document.createElement('div');details.appendChild(tasks);const notice=document.createElement('div');notice.id='town-notice';notice.setAttribute('role','status');
 const evidence=document.createElement('div');evidence.id='town-evidence';details.appendChild(evidence);
 const warning=document.createElement('div');warning.id='town-save-warning';box.append(objective,details,notice,warning);document.body.appendChild(box);
 const boss=document.createElement('div');boss.id='town-boss';boss.style.display='none';const bossName=document.createElement('span');bossName.textContent='THE HOLLOW WARDEN';const bar=document.createElement('progress');boss.append(bossName,bar);document.body.appendChild(boss);
 const reading=document.createElement('section');reading.id='town-reading';reading.hidden=true;reading.setAttribute('role','dialog');reading.setAttribute('aria-modal','true');reading.setAttribute('aria-labelledby','town-reading-title');
 reading.style.cssText='position:fixed;inset:0;z-index:1200;background:#080e0ce8;display:none;align-items:center;justify-content:center;padding:24px;color:#ddd5c2;font:17px/1.8 Georgia,serif';
 const paper=document.createElement('div');paper.style.cssText='max-width:580px;max-height:85vh;overflow:auto;border:1px solid #727562;padding:28px;background:#19201d';
 const readTitle=document.createElement('h2');readTitle.id='town-reading-title';const readText=document.createElement('p');readText.id='town-reading-text';reading.setAttribute('aria-describedby',readText.id);const resume=document.createElement('button');resume.textContent='Put the note away [Enter]';resume.style.cssText='padding:12px 18px;background:#303b32;color:#eee4cb;border:1px solid #89907a;cursor:pointer';
 paper.append(readTitle,readText,resume);reading.appendChild(paper);document.body.appendChild(reading);let previousFocus=null;
 runtime.onRead=value=>{reading.hidden=!value;reading.style.display=value?'flex':'none';if(value){previousFocus=document.activeElement;readTitle.textContent=value.title;readText.textContent=value.text;resume.textContent=value.end?'Continue exploring [Enter]':'Put the note away [Enter]';onToggle(true);resume.focus?.();}else{onToggle(details.open);previousFocus?.focus?.();}};
 resume.addEventListener('click',()=>runtime.closeReading());
 document.addEventListener('keydown',e=>{if(!runtime.reading)return;e.stopImmediatePropagation();if(['Enter','Escape'].includes(e.key)&&!e.repeat){runtime.closeReading();e.preventDefault();}else if(e.key==='Tab'){e.preventDefault();resume.focus?.();}},true);
 details.addEventListener('toggle',()=>{runtime.journalOpen=details.open;onToggle(details.open);});
 const handler=e=>{if(runtime.reading)return;if(e.key.toLowerCase()==='j'&&!e.repeat&&canOpen()){details.open=!details.open;e.preventDefault();}if(['Escape','p','P','i','I','Tab'].includes(e.key)&&details.open){details.open=false;}};
 document.addEventListener('keydown',handler);let lastText='',tick=0;
 return{update(dt,player,enemies,playing){
  box.style.display=playing?'':'none';boss.style.display='none';if(!playing)return;tick-=dt;if(tick>0)return;tick=.2;
  const active=runtime.journey.active().filter(o=>!o.optional).map(o=>o.id==='first-return'?{...o,...runtime.guide()}:o),nearest=active.slice().sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];
  const direction=nearest?['E','SE','S','SW','W','NW','N','NE'][(Math.round(Math.atan2(nearest.x-player.x+nearest.y-player.y,2*(nearest.x-player.x-nearest.y+player.y))/(Math.PI/4))+8)%8]:'';
  objective.textContent=runtime.journey.complete?'The unfinished circuit · Chapter complete':nearest?`${nearest.title} · ${Math.round(Math.hypot(nearest.x-player.x,nearest.y-player.y)*2)} m ${direction}`:'Find a way back to the Holdfast';
  notice.hidden=runtime.noticeTime<=0;notice.textContent=runtime.notice;warning.textContent=runtime.journey.warning;
  const text=JSON.stringify([[...runtime.journey.flags],[...runtime.journey.observations],runtime.journey.interiors,runtime.journey.field]);if(text!==lastText){lastText=text;tasks.replaceChildren();
   for(const o of OBJECTIVES){if(o.opening&&!runtime.journey.firstWalk)continue;const done=runtime.journey.flags.has(o.id),available=runtime.journey.can(o.id);const entry=document.createElement('div');entry.className='task'+(!available?' muted':'');
    const title=document.createElement('strong');title.textContent=`${done?'✓':available?'◇':'○'} ${o.title}${o.optional?' (optional)':''}`;const desc=document.createElement('div');desc.textContent=done?o.note:available?o.action:'Follow the earlier field notes.';entry.append(title,desc);tasks.appendChild(entry);}
   for(const c of Object.values(INTERIORS)){const progress=runtime.journey.interiors[c.id],entry=document.createElement('div');entry.className='task';entry.textContent=`${progress?.complete?'✓':'◇'} ${c.title} · ${c.floors} floors${BOSSES[c.id]?' + service level':''} · cards ${progress?.clues.length??0}/3 · ${({clinic:'East Avenue',school:'School Road',police:'West Gate Road',firehouse:'South Row, west end',park:'Lantern Pier, northwest',cbd:'East Ash Street, north side'})[c.id]}`;if(progress?.bossDefeated&&BOSSES[c.id]){const b=document.createElement('button');b.textContent='Read service-level memory · '+BOSSES[c.id].name;b.addEventListener('click',()=>read(BOSSES[c.id].name+' · '+BOSSES[c.id].alignment,'Aliza: '+BOSSES[c.id].line));entry.appendChild(b);}tasks.appendChild(entry);}
   evidence.replaceChildren();const heading=document.createElement('h3');heading.textContent='Town notebook · '+runtime.journey.observations.size+'/'+TOWN_STORIES.length+' observations';evidence.appendChild(heading);
   const read=(title,text)=>{runtime.reading={title,text};runtime.onRead?.(runtime.reading);};
   for(const story of TOWN_STORIES)if(runtime.journey.observations.has(story.id)){
    const button=document.createElement('button');button.textContent=story.district+' · '+story.title;button.style.cssText='display:block;margin:6px 0;padding:7px;background:#303b32;color:#ded5c4;border:1px solid #68715f;text-align:left;cursor:pointer';button.addEventListener('click',()=>read(story.title,storyText(story,runtime.journey)));evidence.appendChild(button);
   }
   for(const link of discoveredConnections(runtime.journey)){const button=document.createElement('button');button.textContent='Connection · '+link.title;button.style.cssText='display:block;padding:8px;margin:8px 0;color:#f0db9c;background:#3a4030;border:1px solid #9b9468;cursor:pointer';button.addEventListener('click',()=>read(link.title,link.text));evidence.appendChild(button);}
   const fieldHeading=document.createElement('h3');fieldHeading.textContent='Collected field evidence · '+runtime.journey.field.found.length+'/'+FIELD_FINDS.length;evidence.appendChild(fieldHeading);for(const f of FIELD_FINDS)if(runtime.journey.field.found.includes(f.id)){const button=document.createElement('button');button.textContent=f.title;button.style.cssText='display:block;margin:6px 0;padding:7px;color:#ded5c4;background:#303b32;border:1px solid #68715f';button.addEventListener('click',()=>read(f.title,f.text));evidence.appendChild(button);}const fieldTask=document.createElement('p');fieldTask.textContent=runtime.journey.field.complete?'✓ The copied collection · evidence returned':fieldCaseReady(runtime.journey)?'Return the tagged key, cassette and route map to the Keeper.':'Optional: find the tagged courier key, cassette and second route map.';evidence.appendChild(fieldTask);
   const hint=document.createElement('p');hint.textContent='E examines / rests · P spends skill points · C uses a potion. Milestones add choices; fixed tactics still invite pressure.';tasks.appendChild(hint);
  }
  const w=enemies.find(e=>e.encounterId==='crossing-warden'&&!e.dead&&Math.hypot(e.x-player.x,e.y-player.y)<22);
  if(w){boss.style.display='';bar.max=w.maxHealth;bar.value=Math.max(0,w.health);}
 }};
}
