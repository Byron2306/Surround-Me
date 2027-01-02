const profiles={absentee:{hp:108,damage:12,speed:1.45,tell:1.15,recover:1.45,poise:2},redactor:{hp:124,damage:14,speed:1.3,tell:1.2,recover:1.5,poise:3},backdraft:{hp:164,damage:19,speed:.8,tell:1.6,recover:2,poise:4},usher:{hp:116,damage:15,speed:1.55,tell:1.1,recover:1.6,poise:2},rehearsed:{hp:100,damage:12,speed:1.35,tell:1.05,recover:1.15,poise:2},deferred:{hp:128,damage:16,speed:.95,tell:1.35,recover:1.7,poise:3},drifting:{hp:84,damage:10,speed:1.5,tell:.9,recover:1.2,poise:2},remembered:{hp:108,damage:13,speed:1.25,tell:1.1,recover:1.35,poise:2},lingering:{hp:92,damage:11,speed:1.3,tell:1.1,recover:1.3,poise:2}};
export function interiorEnemy(type,id,x,y,floor=0){const p=profiles[type]??profiles.rehearsed,hp=p.hp+floor*8;const e={id,type,x,y,hp,maxHp:hp,damage:p.damage,speed:p.speed,tell:p.tell,recover:p.recover,poise:p.poise,impact:0,staggerLock:0,hitFlash:0,timer:1,mode:'patrol',home:x,homeY:y};Object.defineProperty(e,'health',{get(){return this.hp;}});return e;}
export function strikeInterior(e,fire,multiplier=1){
 if(e.hp<=0)return{damage:0,killed:false,staggered:false};const bonus=Number.isFinite(multiplier)&&multiplier>0?multiplier:1,damage=(fire?28:20)*bonus;e.hp=Math.max(0,e.hp-damage);e.hitFlash=.16;
 let staggered=false;if(e.hp>0&&e.staggerLock<=0){e.impact+=(fire?2:1);if(e.impact>=e.poise){e.impact=0;e.mode='recover';e.timer=.55;e.staggerLock=2;staggered=true;}}
 return{damage,killed:e.hp<=0,staggered};
}
export function attackTarget(enemies,pos,{range,fire,aim,aimed,clear}){
 let best=null,score=Infinity;for(const e of enemies){if(e.hp<=0)continue;const dx=e.x-pos.x,dy=e.y-pos.y,d=Math.hypot(dx,dy);if(d>=range||!clear(pos,e))continue;
 const angle=Math.atan2((dx+dy)*16-6,(dx-dy)*32),offset=Math.abs(Math.atan2(Math.sin(angle-aim),Math.cos(angle-aim)));
 if(aimed&&offset>(fire?.38:.95))continue;const s=aimed?offset+d*.025:d;if(s<score){best=e;score=s;}
 }return best;
}
export function interiorWaypoint(enemy,target,clear){
 const start={x:Math.floor(enemy.x)+.5,y:Math.floor(enemy.y)+.5},queue=[start],seen=new Map([[start.x+','+start.y,null]]);let end=null;
 if(!clear(start.x,start.y))return target;
 for(let i=0;i<queue.length&&i<220;i++){const p=queue[i];if(Math.hypot(p.x-target.x,p.y-target.y)<1.1){end=p;break;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy,k=x+','+y;if(seen.has(k)||!clear(x,y)||!clear(p.x+dx*.5,p.y+dy*.5))continue;seen.set(k,p);queue.push({x,y});}
 }if(!end)return null;let next=end;for(let p=seen.get(next.x+','+next.y);p&&p!==start;p=seen.get(next.x+','+next.y))next=p;return next;
}
