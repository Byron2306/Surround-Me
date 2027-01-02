import {enemyTellScale} from './enemy-greyline.mjs?v=20270102-playthrough-polish-1';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const hubSafe=p=>Math.hypot(p.x-50,p.y-50)<16.5;
const spawn=(id,type,x,y,requires=[],route=null)=>({id,type,x,y,requires,route:route??[{x,y}],leash:type==='hollow_warden'?12:11});
export const TOWN_ENCOUNTERS=[
 spawn('westgate-case-watch','watchful',14,78,['records']),
 spawn('southrow-pump-deferred','deferred',14,90,['police']),
 spawn('pier-approach-remembered','remembered',13,14,['firehouse'],[{x:13,y:14},{x:13,y:18}]),

 spawn('south-row-lingering','lingering',26,83,[],[{x:26,y:83},{x:36,y:83}]),
 spawn('south-row-deferred','deferred',46,83),
 spawn('roxy-lingering','lingering',58,71,[],[{x:54,y:71},{x:62,y:71}]),
 spawn('ash-lingering-west','lingering',14,20,[],[{x:14,y:20},{x:22,y:20}]),
 spawn('ash-watchful','watchful',35,20),
 spawn('birch-rehearsed','rehearsed',29,36,[],[{x:29,y:36},{x:37,y:36}]),
 spawn('birch-huddled-one','huddled',14,36),spawn('birch-huddled-two','huddled',16,36),
 spawn('cedar-lingering','lingering',20,52,[],[{x:20,y:52},{x:26,y:52}]),
 spawn('east-ash-drifting','drifting',64,20,[],[{x:64,y:20},{x:76,y:20}]),
 spawn('east-ash-deferred','deferred',84,22),
 spawn('market-watchful','watchful',68,61,['briefing']),
 spawn('market-huddled-one','huddled',74,61,['briefing']),spawn('market-huddled-two','huddled',76,61,['briefing']),
 spawn('market-drifting','drifting',85,61,['briefing'],[{x:85,y:61},{x:92,y:61}]),
 spawn('clinic-watchful','watchful',92,51,['briefing']),
 spawn('clinic-lingering','lingering',86,52,['briefing'],[{x:86,y:52},{x:92,y:52}]),
 spawn('clinic-rehearsed','rehearsed',94,44,['briefing'],[{x:94,y:44},{x:94,y:51}]),
 spawn('school-deferred','deferred',96,76,['briefing']),
 spawn('school-huddled-one','huddled',90,81,['briefing']),spawn('school-huddled-two','huddled',88,81,['briefing']),
 spawn('school-remembered','remembered',96,82,['briefing'],[{x:96,y:82},{x:96,y:89}]),
 spawn('memorial-burdened','burdened',75,88,['briefing']),
 spawn('memorial-remembered','remembered',80,88,['medicine']),
 spawn('water-watchful','watchful',88,90,['medicine','records']),
 spawn('water-rehearsed','rehearsed',82,88,['medicine','records'],[{x:82,y:88},{x:88,y:88}]),
 spawn('rail-lingering','lingering',58,88,['water'],[{x:58,y:88},{x:64,y:88}]),
 spawn('rail-huddled-one','huddled',64,92,['water']),spawn('rail-huddled-two','huddled',66,92,['water']),
 spawn('crossing-warden','hollow_warden',78,95,['signal']),
];
export function lineClear(a,b,blocked){
 const steps=Math.max(1,Math.ceil(dist(a,b)*10));for(let i=1;i<=steps;i++)if(blocked(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;return true;
}
export function bodyClear(x,y,blocked){return [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]].every(([dx,dy])=>!blocked(x+dx,y+dy));}
export function moveTownActor(e,target,amount,blocked){
 const d=dist(e,target);if(d<.001)return 0;const dx=(target.x-e.x)/d,dy=(target.y-e.y)/d;
 const travel=Math.min(d,amount),n=Math.max(1,Math.ceil(travel/.13)),step=travel/n,old={x:e.x,y:e.y};
 for(let i=0;i<n;i++){if(bodyClear(e.x+dx*step,e.y,blocked))e.x+=dx*step;if(bodyClear(e.x,e.y+dy*step,blocked))e.y+=dy*step;}
 e.vx=e.x-old.x;e.vy=e.y-old.y;
 return dist(e,old);
}
export function findTownSpawn(entry,blocked,player){
 for(let r=0;r<=5;r+=.5)for(let k=0;k<(r?16:1);k++){
  const p={x:entry.x+Math.cos(k*Math.PI/8)*r,y:entry.y+Math.sin(k*Math.PI/8)*r};
  if(p.x<2||p.x>98||p.y<2||p.y>98||hubSafe(p)||dist(p,player)<6||!bodyClear(p.x,p.y,blocked))continue;return p;
 }return null;
}
// A short bounded grid search is only used when the direct route is occluded.
function navigationStep(e,target,blocked){
 if(lineClear(e,target,(x,y)=>!bodyClear(x,y,blocked)))return target;
 const start={x:Math.round(e.x),y:Math.round(e.y)},goal={x:Math.round(target.x),y:Math.round(target.y)};
 const key=p=>`${p.x},${p.y}`,queue=[start],seen=new Map([[key(start),null]]);let end=null;
 for(let i=0;i<queue.length&&i<1300;i++){
  const p=queue[i];if(dist(p,goal)<1.2){end=p;break;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
   const n={x:p.x+dx,y:p.y+dy},k=key(n);if(seen.has(k)||Math.abs(n.x-e.town.home.x)>15||Math.abs(n.y-e.town.home.y)>15||!bodyClear(n.x,n.y,blocked))continue;
   if(!lineClear(p,n,blocked))continue;seen.set(k,p);queue.push(n);
  }
 }
 if(!end)return null;let next=end;for(let prev=seen.get(key(next));prev&&key(prev)!==key(start);prev=seen.get(key(next)))next=prev;
 return next;
}
export function attachTownEncounter(e,entry){
 e.encounterId=entry.id;e.town={...entry,home:{x:e.x,y:e.y},mode:'patrol',timer:0,routeIndex:0,memory:0,navTimer:0,staticTime:0,attackCount:0,lastSeen:null};
 e.state='patrolling';return e;
}
const profiles={lingering:{reach:1.35,tell:.85,recover:1.2},watchful:{reach:9,tell:1.05,recover:1.5,ranged:true},
 huddled:{reach:1.15,tell:.7,recover:1.15},rehearsed:{reach:1.5,tell:.65,recover:.85},
 burdened:{reach:2.1,tell:1.25,recover:2},drifting:{reach:1.35,tell:.7,recover:1.3},
 deferred:{reach:2,tell:1.2,recover:3},remembered:{reach:1.7,tell:.9,recover:1.3},hollow_warden:{reach:4,tell:1.25,recover:1.7}};
export function townTactics(type,snapshot){
 const p={...profiles[type]},g=snapshot.g??0,pressure=Math.min(1,(snapshot.rank??1)/12),aware=snapshot.awareness??.5,agency=snapshot.agency??.5;
 if(snapshot.firstWalk){p.tell=1.6;p.recover=2.1;}
 p.tell=Math.max(.6,p.tell*(snapshot.firstWalk?1:enemyTellScale(type,g<-.4?'restraint':g>.4?'compulsion':'ordinary',Math.min(1,Math.abs(g)))));
 p.pace=snapshot.firstWalk ? .8 : (g>.4?1.12:g<-.4?1.04:1)+(snapshot.staticTime>3?.12:0);
 p.flank=type==='drifting'||(g>.4||snapshot.trend>.3)&&['huddled','remembered'].includes(type);
 p.feint=g>.55&&['rehearsed','remembered'].includes(type);
 p.investigate=(4+aware*2+pressure*2)*(1+(1-agency)*.15);p.echo=pressure>.25&&type==='remembered';return p;
}
export function stepTownEnemy(e,dt,ctx){
 const t=e.town,s=ctx.snapshot,blocked=(x,y)=>hubSafe({x,y})||x<2||x>98||y<2||y>98||ctx.blocked(x,y);
 t.timer=Math.max(0,t.timer-dt);t.navTimer=Math.max(0,t.navTimer-dt);
 t.staticTime=Math.hypot(s.vx??0,s.vy??0)<.15?t.staticTime+dt:0;
 const p=townTactics(e.type,{...s,staticTime:t.staticTime}),distance=dist(e,s);
 const sees=!e.decoy&&!hubSafe(s)&&distance<(e.type==='deferred'?3:(e.aggroRange??8)*(s.g<-.4?1.15:1))&&lineClear(e,s,ctx.blocked);
 if(e.decoy){t.lastSeen={...e.decoy};t.memory=e.decoy.life;}if(sees){t.lastSeen={x:s.x,y:s.y};t.memory=p.investigate;
  for(const ally of ctx.allies??[])if(ally!==e&&!ally.dead&&ally.town&&dist(e,ally)<5&&lineClear(e,ally,ctx.blocked)){ally.town.lastSeen={x:s.x,y:s.y};ally.town.memory=Math.max(ally.town.memory,3);}
 }
 else t.memory=Math.max(0,t.memory-dt);
 if(hubSafe(s)||dist(e,t.home)>t.leash){if(t.mode!=='return'){t.navPoint=null;t.navTimer=0;}t.mode='return';t.lastSeen=null;t.memory=0;t.aim=null;}
 if(e.attackCooldown>0&&t.mode==='patrol')t.mode='recover';
 const old={x:e.x,y:e.y};
 const move=(target,speed)=>{
  if(!target)return;
  if(t.navTimer<=0||!t.navPoint||dist(e,t.navPoint)<.25){t.navPoint=navigationStep(e,target,blocked);t.navTimer=.65;}
  if(t.navPoint)moveTownActor(e,t.navPoint,Math.max(0,speed)*(e.specialSlow>0?.25:1)*dt,blocked);
 };
 if(t.mode==='return'){
  move(t.home,Math.max(.8,e.speed??1));e.state='retreating';if(dist(e,t.home)<.5){t.mode='patrol';t.navPoint=null;}
 }else if(t.mode==='windup'){
  e.state='windup';
  if(t.timer<=0){
   if(t.feint){t.feint=false;t.mode='recover';t.timer=.7;}
   else if(t.pattern==='charge') {t.mode='charge';t.timer=e.type==='rehearsed'?.32:.6;t.hit=false;e.attackPulse=.28;}
   else {
    if(t.pattern==='void')ctx.hazard({x:t.aim.x,y:t.aim.y,radius:1.8,warmup:.8,life:4.8,tick:0});
    else if(p.ranged){
     ctx.projectile(e,t.aim,e.damage,7);
     if(p.echo)ctx.projectile(e,{x:t.aim.x+.7,y:t.aim.y-.7},e.damage,6);
    }else if(!hubSafe(s)&&dist(s,t.aim)<t.radius&&distance<(e.type==='hollow_warden'?5:p.reach+.8)&&lineClear(e,s,ctx.blocked))ctx.damage(e.damage);
    if(p.echo&&!p.ranged&&t.pattern!=='void')ctx.hazard({x:t.aim.x,y:t.aim.y,radius:1.0,warmup:.9,life:1.4,tick:0});
    e.attackPulse=.28;ctx.cue?.('attack',e);t.mode='recover';t.timer=p.recover;e.attackCooldown=p.recover;
   }
  }
 }else if(t.mode==='charge'){
  moveTownActor(e,t.aim,7*dt,blocked);e.state='lunging';
  if(!t.hit&&!hubSafe(s)&&dist(e,s)<1&&lineClear(e,s,ctx.blocked)){ctx.damage(e.damage);t.hit=true;}
  if(t.timer<=0||dist(e,t.aim)<.3){t.mode='recover';t.timer=1.8;}
 }else if(t.mode==='recover'){
  e.state='recovering';if(t.timer<=0){t.mode=sees?'chase':'patrol';t.navPoint=null;}
 }else if(sees||t.memory>0){
  t.mode='chase';e.state='approaching';
  const target=sees?s:t.lastSeen;
  if(sees&&distance<=p.reach&&e.attackCooldown<=0){
   t.mode='windup';t.aim={x:s.x,y:s.y};t.pattern=e.type==='rehearsed'?'charge':'strike';t.radius=p.ranged?.5:p.reach+.35;
   if(e.type==='hollow_warden'){
    e.bossPhase=e.health/e.maxHealth<.25?2:e.health/e.maxHealth<.6?1:0;
    t.pattern=['slam','charge','void'][(t.attackCount+e.bossPhase)%3];t.radius=t.pattern==='slam'?2.8:1.8;
   }
   t.attackCount++;t.feint=p.feint&&t.attackCount%3===0;t.windup=p.tell;t.timer=p.tell;t.navPoint=null;
  }else if(e.type!=='watchful'&&e.type!=='deferred'){
   const flank=p.flank&&sees&&distance>p.reach+1&&distance<7?{x:target.x+Math.sin(t.attackCount+e.bobPhase)*2,y:target.y+Math.cos(t.attackCount+e.bobPhase)*2}:target;
   const litPace=e.type==='lingering'&&e.torchLit&&distance>1.8?.08:1;
   move(flank,(e.speed??1)*p.pace*litPace*(e.snaredSlowTimer>0?.3:1));
  }
 }else{
  e.state='patrolling';const target=t.route[t.routeIndex%t.route.length];
  if(dist(e,target)<.35){t.routeIndex++;t.navPoint=null;}
  if(e.type!=='watchful'&&e.type!=='deferred')move(target,Math.max(.45,(e.speed??1)*.55));
 }
 const dx=e.x-old.x,dy=e.y-old.y;
 if(Math.hypot(dx,dy)>.0001){e.moveAngle=Math.atan2(dy,dx);e.facing=dx>0?1:-1;e.facingDir=ctx.direction(e.moveAngle);e.strideDistance=((e.strideDistance??0)+Math.hypot(dx,dy))%.6;e.walkScreenSide=Math.sign(dx-dy)||1;}
}
export function advanceTownHazards(hazards,dt,ctx){
 for(const h of hazards){h.life-=dt;if(h.life<=0)continue;h.warmup=Math.max(0,h.warmup-dt);h.tick-=dt;
  if(h.warmup===0&&h.tick<=0){h.tick=1;if(!hubSafe(ctx.player)&&dist(h,ctx.player)<h.radius&&lineClear(h,ctx.player,ctx.blocked))ctx.damage(6);}
 }
 return hazards.filter(h=>h.life>0);
}
