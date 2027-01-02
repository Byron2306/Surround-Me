import {arsenalState} from './arsenal.mjs?v=20270102-street-perspective-1';
import {loadoutFor} from './specialist-skills.mjs?v=20270102-street-perspective-1';
import {directorSave} from './encounter-director.mjs?v=20270102-street-perspective-1';
import {fieldState} from './field-evidence.mjs?v=20270102-street-perspective-1';
import {sanitizeInteriors} from './interior-model.mjs?v=20270102-street-perspective-1';
import {validStoryIds,TOWN_STORIES,discoveredConnections} from './town-stories.mjs?v=20270102-street-perspective-1';
import {FIRST_WALK_OBJECTIVES,openingAllows} from './first-walk.mjs?v=20270102-street-perspective-1';
import {CHAPTER_START} from './town-chapter.mjs?v=20270102-street-perspective-1';
export const JOURNEY_KEY='surround-me:unfinished-circuit:v1';
export const OBJECTIVES=[
 {id:'briefing',title:'The unfinished circuit',x:50,y:60,requires:[],action:'Read the Keeper’s field note',note:'You came to Eastbank because Iris Vale stopped answering. Her envelope named the clinic. The Keeper will help you read its old records if you bring back the medical parcel left for the Holdfast. He will not say how he knew you were coming. Keep Iris’s photograph. Keep the first copy.',reward:{insight:10}},
 {id:'medicine',title:'What was left for someone',x:86.25,y:50,requires:['briefing'],action:'Enter the clinic and search the upper dispensary',note:'The shelves were not empty. Someone kept leaving enough for the next person.',reward:{insight:20,skillPoints:1}},
 {id:'records',title:'A name without a number',x:92.5,y:80.5,requires:['medicine'],action:'Enter the school and find the register upstairs',note:'A school excursion list names Iris Vale as escort. Someone changed her name to yours on the clinic carbon. Aliza: “If this was a school trip, where is the return list?” The transfer stamp belongs to West Gate Police. Take the original register to the station; do not surrender your only copy.',reward:{insight:20,skillPoints:1}},
 {id:'police',interior:'police',title:'The report that would not close',x:8,y:76.7,requires:['records'],action:'Investigate the original custody file at West Gate Police',note:'The original file calls Iris MISSING. The corrected copy calls her HOUSED, without an address. Officer Ward refused the correction. A radio transcript diverts engine two to the pier before any fire was reported. The firehouse dispatch ledger is the next original record.',reward:{insight:35,skillPoints:1}},
 {id:'firehouse',interior:'firehouse',title:'An engine sent somewhere else',x:8,y:93.7,requires:['police'],action:'Recover the original dispatch ledger at South Row Firehouse',note:'06:17. Engine two was sent to Lantern Pier to clear a road, not to answer a fire. The route tracing and latch number open the north-west park gate. Oren’s repair mark is on the pump. Aliza: “The road was empty because someone asked for it.” Follow the tracing to Lantern Pier.',reward:{insight:40,skillPoints:1}},
 {id:'park',interior:'park',title:'The last unpunched ticket',x:8,y:10.7,requires:['firehouse'],action:'Search Lantern Pier’s ticket court, midway and mirror house',note:'The uncorrected passenger list names Iris Vale, escort, and Aliza, relief collector. The children have names; nobody is cargo. Iris is STILL MISSING. Her note says she will wait at the service exit. Its town-side access needs the water bypass and old rail signal. Keep the original list. Bring a light.',reward:{insight:50,skillPoints:2}},
 {id:'water',title:'Pressure is not purpose',x:88,y:88,requires:['park'],action:'Open the Waterworks bypass',note:'The firehouse tracing fits the bypass. Water drops away from the pier service passage. Beyond it, the old rail crossing is still held at stop. Restore the signal so the route on Iris’s note can be followed.',reward:{insight:25,skillPoints:1}},
 {id:'signal',title:'Make room for a return',x:64,y:89.5,requires:['water'],action:'Restore the rail signal',note:'The signal clears the service route. At the crossing, the Hollow Warden answers the sound. It stands between the original names and the way back. The list is staying with you.',reward:{insight:25}},
 {id:'warden',title:'The Hollow Warden',x:78,y:95,requires:['signal'],kind:'boss',action:'Confront the Warden at the crossing',note:'It was not guarding the way forward. It was guarding the need to keep going.',reward:{insight:35,skillPoints:1}},
 {id:'return',title:'Bring back what remains',x:50,y:60,requires:['warden'],action:'Return to the Keeper’s field desk',note:'The Keeper reads Iris’s name without covering it. “I kept the second cup,” he says. “I couldn’t remember who it was for.” Aliza places the uncorrected list beside it. “She is still missing. We have a place to start.” The cup stays on the table. Tomorrow, the service exit.',reward:{insight:20}},
 {id:'memorial',title:'No inscription required',x:77,y:86,requires:['briefing'],optional:true,action:'Read the memorial ledger',note:'A space was left beneath every name. It was not waiting for an explanation.',reward:{}},
];
// Keep prerequisites ordered for validating saved flags.
OBJECTIVES.splice(1,0,...FIRST_WALK_OBJECTIVES.slice(0,-1));
OBJECTIVES.splice(OBJECTIVES.findIndex(o=>o.id==='records'),0,FIRST_WALK_OBJECTIVES.at(-1));
const REST_SITES=['medicine','records','police','firehouse','park'];
const legacyRequires={records:['briefing'],water:['medicine','records']};
const objectiveMap=new Map(OBJECTIVES.map(o=>[o.id,o]));
const finite=(v,min,max,fallback=min)=>Number.isFinite(v)?Math.min(max,Math.max(min,Math.floor(v))):fallback;
export class TownJourney {
 constructor(saved=null){
  this.director=directorSave(saved?.director);this.field=fieldState(saved?.field);this.interiors=sanitizeInteriors(saved?.interiors);this.firstWalk=!saved||saved.firstWalkVersion===1;this.legacyProgress=!!saved&&(saved.legacyProgress===true||(saved.campaignVersion??1)<2&&Array.isArray(saved.flags)&&saved.flags.length>0);this.flags=new Set();this.defeated=new Set();this.observations=new Set();this.checkpoint={...CHAPTER_START};this.gameProgress=null;this.warning='';
  if(saved){
   if(saved.version!==1||!Array.isArray(saved.flags)||!Array.isArray(saved.defeated))throw new Error('Unsupported or malformed journey');
   for(const o of OBJECTIVES)if(saved.flags.includes(o.id)&&(this.legacyProgress&&legacyRequires[o.id]?legacyRequires[o.id]:o.requires).every(id=>this.flags.has(id)))this.flags.add(o.id);
   if(Array.isArray(saved.observations))for(const id of saved.observations.slice(0,100))if(validStoryIds.has(id))this.observations.add(id);
   for(const id of saved.defeated)if(typeof id==='string'&&/^[a-z][a-z0-9-]{0,70}$/.test(id))this.defeated.add(id);
   if(!this.flags.has('warden'))this.defeated.delete('crossing-warden');
   const validCheckpoint=OBJECTIVES.find(o=>o.id===saved.checkpointId&&this.flags.has(o.id)&&REST_SITES.includes(o.id));
   this.checkpointId=validCheckpoint?.id??null;this.checkpoint=validCheckpoint?{x:validCheckpoint.x,y:validCheckpoint.y}:{...CHAPTER_START};
   this.gameProgress=saved.progress&&typeof saved.progress==='object'?saved.progress:null;
  }
 }
 active(){return OBJECTIVES.filter(o=>this.can(o.id));}
 can(id){const o=objectiveMap.get(id);return !!o&&!this.flags.has(id)&&openingAllows(this,id)&&o.requires.every(r=>this.flags.has(r));}
 interact(id,{danger=false}={}){
  const o=objectiveMap.get(id);if(!o)return{ok:false,message:'There is nothing to examine.'};
  if(danger)return{ok:false,message:'Something is too close. Make room before examining this.'};
  if(this.flags.has(id)){
   if(REST_SITES.includes(id)&&this.flags.has('medicine')&&this.flags.has('records')){
    this.checkpointId=id;this.checkpoint={x:o.x,y:o.y};return{ok:true,rest:true,message:'Field rest recorded. Recovery is a pause, not an ending.'};
   }
   return{ok:false,message:o.note};
  }
  if(!this.can(id))return{ok:false,message:'Another part of the circuit is still missing.'};
  if(o.interior&&!this.interiors[o.interior]?.complete)return{ok:false,message:'The original record is still inside. Follow the rooms, mechanisms and cards in '+o.title+'.'};
  if(o.kind==='boss')return{ok:false,message:'The Warden must be confronted before you can return.'};
  this.flags.add(id);
  const pauseToRead=['police','firehouse','park'].includes(id)||id==='records'||id==='return'||(o.opening&&!o.automatic)||(this.firstWalk&&['briefing','medicine'].includes(id));
  return{ok:true,id,reward:this.firstWalk&&id==='medicine'?{}:o.reward,message:o.note,reading:pauseToRead?{end:id==='return',title:id==='return'?'The Unfinished Circuit · Demo complete':o.title,text:id==='return'?o.note+'\n\nYou found '+this.observations.size+' of '+TOWN_STORIES.length+' town observations and connected '+discoveredConnections(this).length+' of 4 evidence threads. Your progress is saved. You can keep exploring and return to your notebook [J].':id==='briefing'?'The Keeper sets an empty satchel on the desk. “Clinic first. Leave through the stone gate, follow Chapel Road around the south wall, then turn north onto Market Street. Follow it east to the avenue and the clinic entrance. Someone left a delivery out on Market Street. Look at it before you go in. Bring the supplies back here; we will talk about the school afterwards.”':o.note}:null};
 }
 onDefeat(id){
  if(this.defeated.has(id))return null;this.defeated.add(id);
  if(id==='crossing-warden'&&this.can('warden')){
   this.flags.add('warden');const o=objectiveMap.get('warden');return{ok:true,id:'warden',reward:o.reward,message:o.note};
  }
  return null;
 }
 get complete(){return ['return','police','firehouse','park'].every(id=>this.flags.has(id));}
 serialize(progress=null){return{version:1,campaignVersion:2,legacyProgress:this.legacyProgress,director:directorSave(this.director),field:fieldState(this.field),interiors:sanitizeInteriors(this.interiors),firstWalkVersion:this.firstWalk?1:0,observations:[...this.observations],flags:[...this.flags],defeated:[...this.defeated],checkpointId:this.checkpointId??null,progress:progress??this.gameProgress};}
}
export function loadJourney(storage){
 let raw;
 try{raw=storage?.getItem(JOURNEY_KEY);if(!raw)return new TownJourney();if(raw.length>120000)throw new Error('Oversized save');return new TownJourney(JSON.parse(raw));}
 catch{const journey=new TownJourney();journey.warning='The saved journey could not be read. Starting at the Holdfast.';
  if(typeof raw==='string')try{storage.setItem(JOURNEY_KEY+':unreadable-backup',raw);}catch{journey.preserveExisting=true;journey.warning+=' The original save is preserved; this session cannot overwrite it.';}
  return journey;}
}
export function captureProgress(progression,economy,inventory=null,player=null){
 const levels=group=>Object.fromEntries(Object.entries(group).map(([k,v])=>[k,finite(v.level,0,v.maxLevel)]));
 return{arsenal:player?arsenalState(player.arsenal):null,loadout:loadoutFor(progression),level:finite(progression.level,1,50,1),insightTotal:finite(progression.insightTotal,0,1e8),insightCurrent:finite(progression.insightCurrent,0,1e8),skillPoints:finite(progression.skillPoints,0,100),killCount:finite(progression.killCount,0,1e7),gold:finite(economy.gold,0,1e7),skills:levels(progression.skillUpgrades),passives:levels(progression.passiveUpgrades),items:inventory?sanitizeItems(inventory.items):null,potions:player?finite(player.potions,0,player.maxPotions):null};
}
export function restoreProgress(saved,progression,economy,inventory=null,player=null){
 if(!saved)return;
 if(player&&saved.arsenal)player.arsenal=arsenalState(saved.arsenal);
 if(inventory&&Array.isArray(saved.items))inventory.items=sanitizeItems(saved.items);
 if(player&&Number.isFinite(saved.potions))player.potions=finite(saved.potions,0,player.maxPotions);
 progression.level=finite(saved.level,1,50,1);progression.insightToNext=Math.floor(50*Math.pow(1.35,progression.level-1));
 for(const key of ['insightTotal','killCount'])progression[key]=finite(saved[key],0,1e8);
 progression.insightCurrent=finite(saved.insightCurrent,0,progression.insightToNext-1);
 progression.skillPoints=finite(saved.skillPoints,0,100);economy.gold=finite(saved.gold,0,1e7);
 for(const [savedKey,liveKey]of [['skills','skillUpgrades'],['passives','passiveUpgrades']])for(const [k,v]of Object.entries(progression[liveKey])){
  v.level=finite(saved[savedKey]?.[k],0,v.maxLevel);if(liveKey==='passiveUpgrades')v.effect?.();
 }
 progression.loadout=loadoutFor(progression,saved.loadout);
}
export function saveJourney(storage,journey,progress){
 if(journey.preserveExisting)return false;
 try{storage.setItem(JOURNEY_KEY,JSON.stringify(journey.serialize(progress)));return true;}
 catch{journey.warning='Saving is unavailable in this browser. This journey will last for this session.';return false;}
}
export function nearestStation(journey,player,range=2.2){
 return OBJECTIVES.filter(o=>!o.automatic&&openingAllows(journey,o.id)&&o.requires.every(id=>journey.flags.has(id))&&(journey.can(o.id)||[...REST_SITES,'return'].includes(o.id)))
  .map(o=>({...o,distance:Math.hypot(o.x-player.x,o.y-player.y)})).filter(o=>o.distance<range).sort((a,b)=>a.distance-b.distance)[0]??null;
}

export function sanitizeItems(items){
 if(!Array.isArray(items))return[];
 const slots=new Set(),clean=s=>typeof s==='string'?s.replace(/[<>&]/g,'').slice(0,240):'';
 return items.slice(0,100).filter(i=>i&&['implement','relic','remnant','consumable'].includes(i.type)).map(i=>{
  const item={type:i.type,name:clean(i.name),desc:clean(i.desc),icon:clean(i.icon).slice(0,12),
   imageKey:typeof i.imageKey==='string'&&/^[a-zA-Z0-9_]{1,64}$/.test(i.imageKey)?i.imageKey:'',
   weight:finite(i.weight,0,100,1),effect:clean(i.effect).slice(0,64),sellValue:finite(i.sellValue,0,10000),
   useCount:finite(i.useCount,0,1e6),relationship:Number.isFinite(i.relationship)?Math.max(-1,Math.min(1,i.relationship)):0,
   instability:Number.isFinite(i.instability)?Math.max(0,Math.min(100,i.instability)):0,acquiredTime:0,stats:{}};
  for(const [k,v]of Object.entries(i.stats??{}))if(/^[a-zA-Z]{1,30}$/.test(k)&&Number.isFinite(v))item.stats[k]=Math.max(-2,Math.min(100,v));
  if(['weapon','armor','accessory1','accessory2'].includes(i.slot)){item.slot=i.slot;item.equipped=!!i.equipped&&!slots.has(i.slot);if(item.equipped)slots.add(i.slot);}
  return item;
 });
}
