// This estimates agitation from play, not a person's emotional state. No mouse
// jitter, biological inputs, remote telemetry or permanent behaviour profile.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export function directorSave(v={}){v=v&&typeof v==='object'?v:{};return{sequence:Math.floor(clamp(v.sequence,0,1000000)),cooldown:clamp(v.cooldown??25,0,180),used:Object.fromEntries(Object.entries(v.used??{}).filter(([k])=>/^(clinic|school|police|firehouse|cbd):[0-3]$/.test(k)).slice(0,16).map(([k,n])=>[k,Math.floor(clamp(n,0,2))]))};}
export class EncounterDirector{
 constructor(saved){const v=directorSave(saved);Object.assign(this,v);this.pressure=0;this.turns=0;this.shots=0;this.scene='';this.pending=null;this.clock=0;this.quiet=0;this.travel=0;this.sampleTime=0;this.search=0;this.last=null;this.vector=null;this.health=null;this.hurtGrace=0;this.lastTurn=-1;this.origin=null;}
 serialize(){return directorSave(this);}
 attack({fire=false,hit=false}={}){this.shots=Math.min(12,this.shots+(fire?1.2:.6));this.pressure=Math.min(1,this.pressure+(fire?.025:hit?.008:.016));}
 dodge(){this.turns=Math.min(8,this.turns+.3);}
 suspend(){this.pending=null;this.cooldown=Math.max(12,this.cooldown);this.last=this.vector=null;}
 relieve(seconds=65){this.pending=null;this.pressure*=.2;this.turns=this.shots=0;this.cooldown=Math.max(seconds,this.cooldown);this.quiet=this.travel=0;this.last=this.vector=null;}
 update(dt,s,{pick=()=>null,valid=()=>false}={}){
  if(s.paused){this.suspend();return null;}dt=clamp(dt,0,.1);this.clock+=dt;
  if(s.scene!==this.scene){this.suspend();this.scene=s.scene;this.origin={x:s.x,y:s.y};this.cooldown=Math.max(18,this.cooldown);this.pressure*=.5;this.quiet=this.travel=0;this.health=s.health;}
  this.cooldown=Math.max(0,this.cooldown-dt);this.search=Math.max(0,this.search-dt);this.hurtGrace=Math.max(0,this.hurtGrace-dt);
  this.turns=Math.max(0,this.turns-dt*.45);this.shots=Math.max(0,this.shots-dt*.6);
  const near=s.near??0,health=(s.health??100)/Math.max(1,s.maxHealth??100);
  if(this.health!==null&&s.health<this.health){this.pressure=Math.min(1,this.pressure+.12);this.hurtGrace=8;}this.health=s.health;
  this.sampleTime+=dt;if(this.sampleTime>=.1){this.sampleTime=0;const old=this.last;this.last={x:s.x,y:s.y};if(old){const dx=s.x-old.x,dy=s.y-old.y,d=Math.hypot(dx,dy);
   if(d>2){this.vector=null;this.turns=0;}else if(d>.025){this.travel+=d;const v={x:dx/d,y:dy/d};if(this.vector&&v.x*this.vector.x+v.y*this.vector.y<.2&&this.clock-this.lastTurn>.22){this.turns=Math.min(8,this.turns+1);this.pressure=Math.min(1,this.pressure+(near?.075:.05));this.lastTurn=this.clock;}this.vector=v;}
  }}
  if(health<.35){this.pressure=Math.min(.3,this.pressure);this.cooldown=Math.max(20,this.cooldown);}
  if(s.safe||!s.eligible){this.turns=this.shots=0;this.pressure=Math.max(0,this.pressure-dt*.18);}
  const safe=s.safe||!s.eligible||s.boss||health<.35||near>=3||(s.dynamic??0)>=2||this.hurtGrace>0;
  this.pressure=Math.max(0,this.pressure-dt*(safe?.065:this.turns>1?.008:.025));
  this.quiet=near===0&&!safe?this.quiet+dt:0;
  if(safe){if(this.pending){this.pending=null;this.cooldown=Math.max(15,this.cooldown);}return null;}
  if(this.pending){this.pending.left-=dt;if(this.pending.left>0)return null;const p=this.pending;this.pending=null;
   if(!valid(p.position)){this.cooldown=18;return{kind:'cancel'};}
   this.sequence++;if(s.scene!=='town')this.used[s.scene]=(this.used[s.scene]??0)+1;
   this.cooldown=95;this.pressure*=.25;this.quiet=this.travel=0;this.origin={x:s.x,y:s.y};
   return{kind:'spawn',position:p.position,id:'pressure-'+this.sequence,type:s.g<-.4?'remembered':s.g>.4?'rehearsed':this.sequence%2?'lingering':'drifting',reason:p.reason};
  }
  if(this.cooldown>0||this.search>0||s.scene!=='town'&&(this.used[s.scene]??0)>=2)return null;
  const frantic=this.pressure>=.62&&(this.turns>=4||this.turns>=2&&this.shots>=1||this.shots>=7),lonely=this.quiet>75&&this.travel>24&&this.origin&&Math.hypot(s.x-this.origin.x,s.y-this.origin.y)>10;
  if(!frantic&&!lonely)return null;this.search=3;const position=pick();if(!position)return null;
  this.pending={position,left:2.8,reason:frantic?'agitation':'isolation'};return{kind:'warning',position,reason:this.pending.reason};
 }
}
// One flood fill per proposal, not per enemy/frame. Actors must be able to walk
// from the player to a spawn and cannot occupy visible floor or important doors.
export function pressurePosition(player,{clear,visible,avoid=()=>false,near=[],radius=11,budget=360}){
 const start={x:Math.floor(player.x)+.5,y:Math.floor(player.y)+.5};if(!clear(start.x,start.y)||!clear((start.x+player.x)/2,(start.y+player.y)/2))return null;const q=[start],seen=new Set([start.x+','+start.y]);let best=null,score=-1;
 for(let i=0;i<q.length&&i<budget;i++){const p=q[i],d=Math.hypot(p.x-player.x,p.y-player.y);
  if(d>=5.5&&d<=radius&&clear(p.x,p.y)&&!visible(p)&&!avoid(p)&&near.every(e=>Math.hypot(e.x-p.x,e.y-p.y)>2)){
   const v=radius-Math.abs(d-7.5);if(v>score){best=p;score=v;}
  }
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,k=x+','+y;if(seen.has(k)||Math.hypot(x-player.x,y-player.y)>radius||!clear(x,y)||!clear(p.x+dx*.5,p.y+dy*.5))continue;seen.add(k);q.push({x,y});}
 }return best;
}
