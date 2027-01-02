import {createSpecialistTechniques} from './specialist-skills.mjs?v=20270102-institution-bosses-1';
import {improvedKnobs} from './insight-tree.mjs?v=20270102-institution-bosses-1';
const names=['predatory','snare','reclaim','attune','burdenShift','shadow'],costs=[18,12,20,10,14,24],delays=[3,8,16,10,12,24],distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function createInteriorTechniques(ctx){
 const zones=[],motes=[];let held=new Set(),reveal=0,shadow=0,guard=0,scene=null,clock=0;
 const burst=(p,n=12)=>{for(let i=0;i<n&&motes.length<48;i++)motes.push({x:p.x,y:p.y,life:.8+i*.025,angle:i*2.399,seed:i});};
 const hurt=(e,n)=>{if(e.hp<=0)return;e.hp=Math.max(0,e.hp-n);e.hitFlash=.16;if(e.hp===0)ctx.defeat?.(e);};
 let current=null,evade=0;
 const specialist=createSpecialistTechniques({player:ctx.player,level:ctx.level,clear:(x,y)=>ctx.clear(current.floor,x,y),line:(a,b)=>ctx.line(a,b,current.floor),hurt,evade:n=>evade=Math.max(evade,n),notice:ctx.notice,onUse:ctx.onUse,relieve:ctx.relieve});
 const api={get evade(){return evade;},get cooldowns(){return ctx.player.cooldowns;},get guard(){return guard>0?.3:0;},get damageScale(){return shadow>0?1.25:reveal>0?1.12:1;},get stats(){return{motes:motes.length,zones:zones.length};},
 reset(){zones.length=motes.length=0;reveal=shadow=guard=0;held.clear();specialist.reset();evade=0;},
 update(dt,{floor,pos,keys={},aim=0,sceneKey=''}={}){
  if(scene!==sceneKey){api.reset();scene=sceneKey;}clock+=dt;current={floor,pos};evade=Math.max(0,evade-dt);specialist.update(dt,{scene:sceneKey,pos,enemies:floor.enemies,aim});ctx.player.cooldowns??={};for(const key of names)ctx.player.cooldowns[key]=Math.max(0,(ctx.player.cooldowns[key]??0)-dt);
  reveal=Math.max(0,reveal-dt);shadow=Math.max(0,shadow-dt);const previousGuard=guard;guard=Math.max(0,guard-dt);
  if(previousGuard>0&&guard===0){const k=improvedKnobs(ctx.knobs?.(),'burdenShift',ctx.level?.('burdenShift')??0);for(const e of floor.enemies)if(e.hp>0&&distance(e,pos)<2*k.size&&ctx.line(e,pos,floor))hurt(e,14);burst(pos,16);}
  for(let i=motes.length-1;i>=0;i--){const p=motes[i];p.life-=dt;p.x+=Math.cos(p.angle)*dt*.25;p.y+=Math.sin(p.angle)*dt*.25;if(p.life<=0)motes.splice(i,1);}
  for(let i=zones.length-1;i>=0;i--){const z=zones[i];z.life-=dt;if(z.life<=0){zones.splice(i,1);continue;}
   if(z.type==='reclaim'&&distance(z,pos)<z.radius&&ctx.line(z,pos,floor))ctx.player.health=Math.min(ctx.player.maxHealth,ctx.player.health+dt*2.5);
   if(z.type==='snare')for(const e of floor.enemies)if(e.hp>0&&distance(e,z)<z.radius&&ctx.line(e,z,floor)){e.skillSlow=Math.max(e.skillSlow??0,.3);if(!z.hit.has(e)){z.hit.add(e);hurt(e,8);}}
  }
  const now=new Set();for(let i=0;i<names.length;i++){const key=(ctx.loadout?.()??names)[i];if(!keys[String(i+1)])continue;now.add(key);if(!names.includes(key)){if(!held.has(key))specialist.cast(key);continue;}const baseIndex=names.indexOf(key);if(held.has(key)||ctx.player.cooldowns[key]>0||ctx.player.stamina<costs[baseIndex])continue;if(key==='shadow'&&ctx.player.health<15){ctx.notice?.('The shadow needs more than you can safely give.');continue;}
   const level=ctx.level?.(key)??0,k=improvedKnobs(ctx.knobs?.(),key,level);ctx.player.stamina-=costs[baseIndex];ctx.player.cooldowns[key]=delays[baseIndex]/k.cdEff;
   if(key==='predatory'){
    const vx=(Math.cos(aim)/32+Math.sin(aim)/16)/2,vy=(Math.sin(aim)/16-Math.cos(aim)/32)/2,len=Math.hypot(vx,vy),origin={...pos};for(let n=0;n<24;n++){const x=pos.x+vx/len*2.1*k.dur/24,y=pos.y+vy/len*2.1*k.dur/24;if(!ctx.clear(floor,x,y))break;pos.x=x;pos.y=y;}
    for(const e of floor.enemies)if(e.hp>0&&Math.min(distance(e,origin),distance(e,pos))<1.2&&ctx.line(e,pos,floor))hurt(e,12);burst(origin);burst(pos);
   }else if(key==='snare'||key==='reclaim'){
    if(zones.length===3)zones.shift();zones.push({type:key,x:pos.x,y:pos.y,radius:(key==='snare'?1.5:2)*k.size,life:(key==='snare'?7:5)*k.dur,hit:new Set()});burst(pos,14);
   }else if(key==='attune'){reveal=5*k.dur;burst(pos,18);for(const e of floor.enemies)if(e.hp>0&&distance(e,pos)<6&&ctx.line(e,pos,floor))e.revealed=reveal;}
   else if(key==='burdenShift'){guard=3;burst(pos,18);}
   else{shadow=5*k.dur;ctx.player.health-=4;burst(pos,22);}
   ctx.onUse?.(key);ctx.notice?.(['A gap in its attention.','The floor remembers your weight.','For a moment, this place lets you breathe.','You recognise where it will break.','Hold it. Then let it go.','It stands where you refuse to look.'][baseIndex]);
  }held=now;
 },
 draw(g,project,cam,time){specialist.draw(g,project,cam);g.save();for(const z of zones){const p=project(z.x,z.y);g.strokeStyle=z.type==='reclaim'?'#b1b99a77':'#98b2b477';g.lineWidth=1;for(let i=0;i<8;i++){const angle=i*Math.PI/4,offset=project(Math.cos(angle)*z.radius,Math.sin(angle)*z.radius);g.beginPath();g.moveTo(p.x+cam.x+offset.x*.85,p.y+cam.y+offset.y*.85);g.lineTo(p.x+cam.x+offset.x,p.y+cam.y+offset.y);g.stroke();}}
 for(const m of motes){const p=project(m.x,m.y);g.globalAlpha=Math.min(.55,m.life*.6);g.fillStyle='#d7d6b8';g.fillRect(p.x+cam.x,p.y+cam.y-m.seed*.35,1.5,2);}g.restore();}
 };return api;
}
