export const BASE_TECHNIQUES=['predatory','snare','reclaim','attune','burdenShift','shadow'];
export const SPECIALISTS=Object.freeze([
 {key:'sidestep',name:'Blind-side Step',branch:'instinct',rank:2,parent:'predatory:1',art:6,cost:14,cd:7,desc:'Step sideways through a short gap; evade for 0.35 seconds.'},
 {key:'rupture',name:'Rupture',branch:'instinct',rank:4,parent:'predatory:2',art:7,cost:18,cd:9,desc:'A close rupture deals 34 damage to enemies within arm’s reach.'},
 {key:'steadyHands',name:'Steady Hands',branch:'instinct',rank:3,parent:'snare:1',art:8,passive:true,desc:'Passive: knife and gun damage increases by 12%.'},
 {key:'tripwire',name:'Tripwire',branch:'instinct',rank:5,parent:'snare:2',art:9,cost:16,cd:15,desc:'A placed wire hits each crossing enemy once for 18 damage and interrupts it.'},
 {key:'listen',name:'Listen Between',branch:'witness',rank:2,parent:'attune:1',art:10,cost:8,cd:10,desc:'Count nearby presences and locate the nearest by sound without lighting the room.'},
 {key:'aftercare',name:'Aftercare',branch:'witness',rank:3,parent:'reclaim:1',art:11,passive:true,desc:'Passive: carried healing supplies restore 35% more integrity.'},
 {key:'beacon',name:'False Signal',branch:'witness',rank:4,parent:'attune:2',art:12,cost:20,cd:18,desc:'A false signal draws nearby pursuers to its position for five seconds.'},
 {key:'coldRead',name:'Cold Reading',branch:'witness',rank:5,parent:'reclaim:2',art:13,passive:true,desc:'Passive: knife and gun hits deal 10% more damage during an enemy windup.'},
 {key:'resolve',name:'Unbroken',branch:'integration',rank:2,parent:'burdenShift:1',art:14,passive:true,desc:'Passive: gain 10 maximum stamina.'},
 {key:'recall',name:'Return Thread',branch:'integration',rank:4,parent:'burdenShift:2',art:15,cost:16,cd:8,desc:'Set a return anchor; cast again to return within sight. Closed doors block the return.'},
 {key:'undertow',name:'Undertow',branch:'integration',rank:5,parent:'shadow:1',art:16,cost:20,cd:18,desc:'A four-second field strongly slows nearby enemies.'},
 {key:'release',name:'Let It Go',branch:'integration',rank:7,parent:'shadow:2',art:17,cost:15,cd:12,desc:'Spend 10 burden to strike nearby enemies for 18 damage and ease encounter pressure.'}
]);
export const SPECIAL_BY_KEY=Object.fromEntries(SPECIALISTS.map(s=>[s.key,s]));
export function expandProgression(p){for(const s of SPECIALISTS)p.skillUpgrades[s.key]??={level:0,maxLevel:1,name:s.name,desc:[s.desc]};p.loadout??=BASE_TECHNIQUES.slice();}
export function loadoutFor(p,value=p.loadout){const out=[],used=new Set();for(let i=0;i<6;i++){const key=value?.[i],valid=BASE_TECHNIQUES.includes(key)||SPECIAL_BY_KEY[key]&&!SPECIAL_BY_KEY[key].passive&&p.skillUpgrades[key]?.level>0;const selected=valid&&!used.has(key)?key:BASE_TECHNIQUES.find(k=>!used.has(k));out.push(selected);used.add(selected);}return out;}
export function bindTechnique(p,key,slot){if(!Number.isInteger(slot)||slot<0||slot>5||SPECIAL_BY_KEY[key]?.passive||!BASE_TECHNIQUES.includes(key)&&!(p.skillUpgrades[key]?.level>0))return false;const list=loadoutFor(p);const old=list.indexOf(key);if(old>=0)[list[old],list[slot]]=[list[slot],list[old]];else list[slot]=key;p.loadout=loadoutFor(p,list);return true;}
export const abilityArtIndex=key=>BASE_TECHNIQUES.includes(key)?BASE_TECHNIQUES.indexOf(key):SPECIAL_BY_KEY[key]?.art??0;
export const abilityName=(p,key)=>p.skillUpgrades[key]?.name??key;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function createSpecialistTechniques(ctx){
 let state=null,anchor=null,held=new Set();const marks=[];
 function hurt(e,n){ctx.hurt(e,n);}
 const api={get stats(){return{marks:marks.length,anchor:!!anchor};},reset(){marks.length=0;anchor=null;held.clear();},update(dt,s){if(state?.scene!==s.scene)api.reset();state=s;ctx.player.cooldowns??={};
  if(s.advanceCooldowns!==false)for(const d of SPECIALISTS)ctx.player.cooldowns[d.key]=Math.max(0,(ctx.player.cooldowns[d.key]??0)-dt);
  if(anchor){anchor.life-=dt;if(anchor.life<=0)anchor=null;}
  for(const e of s.enemies){e.specialSlow=Math.max(0,(e.specialSlow??0)-dt);e.heard=Math.max(0,(e.heard??0)-dt);if(e.decoy){e.decoy.life-=dt;if(e.decoy.life<=0)e.decoy=null;}}
  for(let i=marks.length-1;i>=0;i--){const z=marks[i];z.life-=dt;if(z.life<=0){marks.splice(i,1);continue;}for(const e of s.enemies){if((e.hp??e.health)<=0||e.dead||dist(e,z)>z.radius||!ctx.line(e,z))continue;if(z.type==='undertow')e.specialSlow=.3;if(z.type==='tripwire'&&!z.hit.has(e)){z.hit.add(e);hurt(e,18);if(e.town){e.town.mode='recover';e.town.timer=.5;}else{e.mode='recover';e.timer=.5;}}}}
 },cast(key){const d=SPECIAL_BY_KEY[key],p=ctx.player,s=state;if(!s||!d||d.passive||!(ctx.level(key)>0)||p.stamina<d.cost||(p.cooldowns[key]??0)>0)return false;
  if(key==='release'&&(p.burden??0)<10){ctx.notice?.('There is no burden to release.');return false;}
  if(key==='recall'&&anchor&&(!ctx.line(s.pos,anchor)||dist(s.pos,anchor)>8||!ctx.clear(anchor.x,anchor.y))){ctx.notice?.('The return thread is cut by the closed way.');return false;}
  p.stamina-=d.cost;p.cooldowns[key]=d.cd;const nearby=s.enemies.filter(e=>!e.dead&&(e.hp??e.health)>0&&dist(e,s.pos)<7);
  if(key==='sidestep'){const a=s.aim+Math.PI/2,vx=(Math.cos(a)/32+Math.sin(a)/16)/2,vy=(Math.sin(a)/16-Math.cos(a)/32)/2,len=Math.hypot(vx,vy);for(let i=0;i<20;i++){const x=s.pos.x+vx/len*1.8/20,y=s.pos.y+vy/len*1.8/20;if(!ctx.clear(x,y))break;s.pos.x=x;s.pos.y=y;}ctx.evade?.(.35);}
  if(key==='rupture')for(const e of nearby)if(dist(e,s.pos)<1.8&&ctx.line(e,s.pos))hurt(e,34);
  if(key==='listen'){for(const e of nearby)e.heard=5;const nearest=nearby.sort((a,b)=>dist(a,s.pos)-dist(b,s.pos))[0];ctx.notice?.(nearest?'You hear '+nearby.length+' presence(s), nearest '+(dist(nearest,s.pos)*2).toFixed(0)+' m '+(nearest.x>s.pos.x?'east':'west')+'.':'Only your own breath answers.');}
  if(['tripwire','undertow','beacon'].includes(key)){if(marks.length===3)marks.shift();marks.push({type:key,x:s.pos.x,y:s.pos.y,life:key==='tripwire'?10:key==='beacon'?5:4,radius:key==='undertow'?3:2.2,hit:new Set()});}
  if(key==='beacon')for(const e of nearby){e.decoy={x:s.pos.x,y:s.pos.y,life:5};if(e.town){e.town.lastSeen={...e.decoy};e.town.memory=5;}else{e.lastSeen={...e.decoy};e.memory=5;}}
  if(key==='recall'){if(anchor){s.pos.x=anchor.x;s.pos.y=anchor.y;anchor=null;}else anchor={x:s.pos.x,y:s.pos.y,life:30};}
  if(key==='release'){p.burden-=10;for(const e of nearby)if(dist(e,s.pos)<3&&ctx.line(e,s.pos))hurt(e,18);ctx.relieve?.();}
  ctx.onUse?.(key);if(key!=='listen')ctx.notice?.(d.name+'.');return true;
 },draw(g,project,cam){g.save();g.lineWidth=1;g.strokeStyle='#c1c6a088';for(const z of [...marks,...(anchor?[{...anchor,type:'anchor',radius:.5}]:[])]){const v=project(z.x,z.y),x=v.x+cam.x,y=v.y+cam.y;g.beginPath();if(z.type==='tripwire'){g.moveTo(x-34,y-17);g.lineTo(x+34,y+17);}else if(z.type==='beacon'){g.rect(x-3,y-10,6,9);}else if(z.type==='anchor'){g.moveTo(x,y);g.lineTo(x,y-14);g.lineTo(x+5,y-9);}else{for(let i=0;i<4;i++){g.moveTo(x-24,y+i*3);g.quadraticCurveTo(x,y-8+i*3,x+24,y+i*3);}}g.stroke();}g.restore();}
 };return api;
}

export const weaponSkillMultiplier=(level,e)=>(level('steadyHands')>0?1.12:1)*(level('coldRead')>0&&(e.mode==='windup'||e.town?.mode==='windup')?1.1:1);
export const careMultiplier=level=>level('aftercare')>0?1.35:1;
