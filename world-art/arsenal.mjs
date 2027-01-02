// Shared deliberate combat: input queues a committed action, never an instant homing hit.
export const WEAPONS=Object.freeze({
 knife:{name:'Utility knife',range:1.45,arc:.8,damage:22,cost:7,windup:.14,recovery:.32,poise:1},
 bat:{name:'Aluminium bat',range:2.25,arc:1.05,damage:46,cost:22,windup:.42,recovery:.72,poise:5},
 pistol:{name:'Service pistol',range:9,arc:.13,damage:31,cost:3,windup:.32,recovery:.38,capacity:12,reload:1.7},
 shotgun:{name:'Pump shotgun',range:6,arc:.48,damage:88,cost:9,windup:.5,recovery:1.05,capacity:4,reload:2.8}
});
const bound=(n,max,fallback=0)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):fallback;
export function arsenalState(v={}){return{bat:!!v.bat,shotgun:!!v.shotgun,melee:v.melee==='bat'&&v.bat?'bat':'knife',gun:v.gun==='shotgun'&&v.shotgun?'shotgun':'pistol',pistol:bound(v.pistol,12,12),shells:bound(v.shells,4,4),reserve:bound(v.reserve,144,36),shellReserve:bound(v.shellReserve,40,8)};}
export function grantWeapon(player,key){const a=player.arsenal??=arsenalState();if(key==='bat'){a.bat=true;a.melee='bat';}if(key==='shotgun'){a.shotgun=true;a.gun='shotgun';}return a;}
export const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function aimWorld(angle){const x=(Math.cos(angle)/32+Math.sin(angle)/16)/2,y=(Math.sin(angle)/16-Math.cos(angle)/32)/2,d=Math.hypot(x,y);return{x:x/d,y:y/d};}
export function moveSwept(pos,dx,dy,clear){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.08));for(let i=0;i<n;i++){if(clear(pos.x+dx/n,pos.y))pos.x+=dx/n;if(clear(pos.x,pos.y+dy/n))pos.y+=dy/n;}}
export function createArsenal(player,{clear=()=>true,attack=()=>{},notice=()=>{},sound=()=>{}}={}){
 player.arsenal=arsenalState(player.arsenal);let held=new Set(),angle=0,settled=0,action=null,recovery=0,dodge=0,dodgeCD=0,dodgeDir={x:0,y:0},age=0;
 const api={get angle(){return angle;},get action(){return action;},get dodging(){return dodge>0;},get dodgeRemaining(){return dodge;},get evade(){return dodge>0&&age>.025&&age<.27;},get recovery(){return recovery;},get stability(){return settled;},reset(){action=null;recovery=dodge=dodgeCD=settled=0;held.clear();},
 update(dt,{keys={},mouse={},aim=angle,pos,moving=false,dx=0,dy=0}={}){
  dt=Math.max(0,Math.min(.1,dt));const a=player.arsenal,now=new Set(),pressed=k=>{if(keys[k])now.add(k);return !!keys[k]&&!held.has(k);};
  const turn=angleDelta(aim,angle),step=Math.sign(turn)*Math.min(Math.abs(turn),dt*5.8);angle+=step;
  settled=Math.max(0,Math.min(1,settled+dt*(moving?-.9:1.8)-Math.abs(turn)*dt*1.2));recovery=Math.max(0,recovery-dt);dodgeCD=Math.max(0,dodgeCD-dt);
  if(pressed('v')&&!action&&!dodge){if(a.bat){a.melee=a.melee==='bat'?'knife':'bat';notice(WEAPONS[a.melee].name);}else notice('Find the aluminium bat in the clinic service room.');}
  if(pressed('b')&&!action&&!dodge){if(a.shotgun){a.gun=a.gun==='shotgun'?'pistol':'shotgun';notice(WEAPONS[a.gun].name);}else notice('The police armoury holds a shotgun.');}
  if(pressed(' ')&&dodgeCD===0&&player.stamina>=20){player.stamina-=20;dodge=.34;age=0;dodgeCD=.85;action=null;settled=0;const l=Math.hypot(dx,dy);dodgeDir=l?{x:dx/l,y:dy/l}:aimWorld(angle);sound('dodge');}
  if(dodge>0){const t=Math.min(dt,dodge);moveSwept(pos,dodgeDir.x*9.8*t,dodgeDir.y*9.8*t,clear);dodge-=t;age+=t;held=now;return;}
  if(pressed('r')&&!action&&recovery===0){const w=WEAPONS[a.gun],field=a.gun==='shotgun'?'shells':'pistol',reserve=a.gun==='shotgun'?'shellReserve':'reserve';if(a[field]<w.capacity&&a[reserve]>0){action={kind:'reload',key:a.gun,time:w.reload,field,reserve};sound('reload');}else notice(a[reserve]?'Magazine full.':'No spare ammunition.');}
  if(action){action.time-=dt;if(action.time<=0){const q=action;action=null;if(q.kind==='reload'){const n=Math.min(WEAPONS[q.key].capacity-a[q.field],a[q.reserve]);a[q.field]+=n;a[q.reserve]-=n;notice('Ready.');}else{if(q.fire)a[q.field]--;attack({...q,angle:angle+(q.fire?(1-settled)*.22*Math.sin(angle*17+player.stamina):0),stability:settled,pos:{...pos}});settled=q.fire?Math.max(0,settled-.4):settled;recovery=WEAPONS[q.key].recovery;}}}
  if(!action&&recovery===0&&(mouse.clicked||mouse.rightClicked)){const fire=!!mouse.rightClicked,key=fire?a.gun:a.melee,w=WEAPONS[key],field=key==='shotgun'?'shells':'pistol';if(player.stamina<w.cost)notice('Catch your breath.');else if(fire&&a[field]===0)notice('Empty · R reload.');else{player.stamina-=w.cost;action={kind:'attack',key,fire,field,time:w.windup};}}
  player.ammo=a[a.gun==='shotgun'?'shells':'pistol'];player.maxAmmo=WEAPONS[a.gun].capacity;held=now;
 },drawAim(g,x,y){g.save();g.strokeStyle=settled>.8?'#c7c5a7bb':'#aaa58b88';g.lineWidth=1;g.beginPath();g.arc(x,y,5+(1-settled)*11,0,Math.PI*2);g.stroke();g.beginPath();g.moveTo(x-3,y);g.lineTo(x+3,y);g.moveTo(x,y-3);g.lineTo(x,y+3);g.stroke();g.restore();},draw(g,W,H){const a=player.arsenal,w=WEAPONS[a.gun];g.save();g.font='11px monospace';g.fillStyle='#c9c8b1';g.fillText(`${WEAPONS[a.melee].name} [V] · ${w.name} [B] · ${a[a.gun==='shotgun'?'shells':'pistol']}/${a[a.gun==='shotgun'?'shellReserve':'reserve']} spare`,24,H-182);g.fillText('SPACE DODGE · LEFT MELEE · RIGHT FIRE · R RELOAD',24,H-164);if(action){g.fillStyle='#d9b78e';g.fillText(action.kind==='reload'?'RELOADING…':action.fire?'RAISING / SETTLING AIM…':action.key==='bat'?'COMMITTING SWING…':'SLASH…',24,H-202);}g.restore();}};return api;
}
export function weaponHits(enemies,pos,{key,angle,stability=1},clear){const w=WEAPONS[key],dir=aimWorld(angle),r=[];for(const e of enemies){if((e.hp??e.health)<=0||e.dead)continue;const x=e.x-pos.x,y=e.y-pos.y,d=Math.hypot(x,y),off=Math.abs(angleDelta(Math.atan2((x+y)*16-6,(x-y)*32),angle));const cone=w.arc+(w.capacity?Math.atan2(9,d*38):0);if(d>w.range||off>cone||!clear(pos,e))continue;r.push({enemy:e,distance:d,damage:w.damage*(key==='shotgun'?Math.max(.22,1-d/9):1),poise:w.poise??2});}r.sort((a,b)=>a.distance-b.distance);return key==='pistol'?r.slice(0,1):r;}

export function drawHeldWeapon(g,art,player,x,y,angle){const key=player._heldWeapon;if(!art||!['bat','shotgun'].includes(key)||!((player.attackTimer??0)>0||(player._gunSpriteTimer??0)>0))return;const column=key==='bat'?1:3,w=art.width/4,h=art.height,size=key==='bat'?43:36;g.save();g.translate(x+4,y-30);g.rotate(angle+Math.PI/4+(key==='bat'?(player.attackTimer/.55-.5)*1.8:0));g.drawImage(art,column*w,0,w,h,-size*.22,-size*.78,size*w/h,size);g.restore();}
