import {enemyTellScale} from './enemy-greyline.mjs?v=20270102-playthrough-polish-1';
// Shared, bounded presentation state. Greyline changes identity, never health.
export const ENEMY_IDENTITIES=Object.freeze({absentee:{cue:'paper',name:'The Absentee'},redactor:{cue:'stamp',name:'The Redactor'},backdraft:{cue:'bellows',name:'The Backdraft'},usher:{cue:'punch',name:'The Usher'},
 lingering:{cue:'breath',name:'The hesitant follower'},rehearsed:{cue:'heels',name:'The rehearsed lunge'},
 deferred:{cue:'buckle',name:'The folded ambush'},drifting:{cue:'skid',name:'The circling presence'},
 remembered:{cue:'echo',name:'The late reflection'},watchful:{cue:'glass',name:'The rooted observer'},
 huddled:{cue:'cloth',name:'The gathering'},burdened:{cue:'chain',name:'The dragging weight'},hollow_warden:{cue:'chain',name:'The crossing keeper'}
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function identitySeed(e){let n=0;for(const c of String(e.id??e.encounterId??e.type))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n;}
export function enemyForm(g,current='ordinary'){
 if(current==='restraint'&&g<-.28)return 'restraint';if(current==='compulsion'&&g>.28)return 'compulsion';
 return g<-.48?'restraint':g>.48?'compulsion':'ordinary';
}
export function transformationGate(limit=2){const active=new Set();const permit=e=>{
 for(const a of active)if(a.dead||a.hp<=0||!a.presence?.from)active.delete(a);
 if(active.has(e))return true;if(active.size>=limit)return false;active.add(e);return true;
};permit.reset=()=>active.clear();return permit;}
export function advancePresence(e,dt,g,emit=()=>{},permit=()=>true){
 const seed=e.presence?0:identitySeed(e),p=e.presence??(e.presence={form:enemyForm(g),from:null,blend:1,candidate:null,dwell:0,lock:0,clock:0,seed,voice:7+seed%13,mode:null});
 p.motion=Number.isFinite(p.lastX)?Math.hypot(e.x-p.lastX,e.y-p.lastY):0;p.lastX=e.x;p.lastY=e.y;
 p.clock+=dt;p.lock=Math.max(0,p.lock-dt);p.voice-=dt;e.attackPulse=Math.max(0,(e.attackPulse??0)-dt);
 if(p.blend<1){p.blend=Math.min(1,p.blend+dt/1.8);if(p.blend===1)p.from=null;}
 const target=enemyForm(g,p.form);
 if(target!==p.form){if(p.candidate!==target){p.candidate=target;p.dwell=0;}p.dwell+=dt;
  if(p.dwell>=1.2&&p.lock===0&&p.blend===1){const allowed=permit(e);if(allowed){p.from=allowed==='instant'?null:p.form;p.form=target;p.blend=p.from?0:1;p.lock=7;p.dwell=0;if(p.from)emit('transform',e);}}
 }else{p.candidate=null;p.dwell=0;}
 const mode=e.town?.mode??e.mode??e.state;
 if(mode!==p.mode){if(mode==='windup'){emit('tell',e);}else if(mode==='charge'){e.attackPulse=.28;emit('attack',e);}p.mode=mode;}
 if(p.voice<=0){p.voice=14+((p.seed+p.clock*1.7)%9);emit('presence',e);}
 return p;
}
export function torchSees(e,p,angle,on){if(!on)return false;const dx=e.x-p.x,dy=e.y-p.y;if(Math.hypot(dx,dy)>6)return false;
 const a=Math.atan2((dx+dy)*16-6,(dx-dy)*32);return Math.abs(Math.atan2(Math.sin(a-angle),Math.cos(a-angle)))<.45;
}
export function interiorIntent(e,p,{moving=false,lit=false,time=0}={}){
 const d=Math.hypot(p.x-e.x,p.y-e.y),type=e.type;let x=p.x,y=p.y,pace=1,reach=1.2,notice=8;
 if(type==='absentee'){pace=lit&&d>1.8?.06:moving?1.2:.65;notice=9;reach=1.35;}
 if(type==='redactor'){const vx=p.x-(e.targetX??p.x),vy=p.y-(e.targetY??p.y);e.targetX=p.x;e.targetY=p.y;if(d>2.5){const len=Math.hypot(vx,vy)||1;x+=vx/len*1.2;y+=vy/len*1.2;}pace=moving?1.1:.55;reach=1.55;}
 if(type==='backdraft'){pace=.8;notice=7;reach=2.6;}
 if(type==='usher'){notice=9;reach=1.7;if(d>2.2){const side=e.presence?.form==='compulsion'?-1:1;x+=-(p.y-e.y)/(d||1)*1.7*side;y+=(p.x-e.x)/(d||1)*1.7*side;}pace=lit?.72:1.25;}
 if(type==='deferred'){notice=3.8;reach=1.9;pace=.7;}
 if(type==='lingering'&&lit&&d>1.8)pace=.08;
 if(type==='drifting'&&d>2.2){const side=e.presence?.form==='restraint'?-1:1;x+=-(p.y-e.y)/d*1.5*side;y+=(p.x-e.x)/d*1.5*side;pace=1.12;}
 if(type==='remembered'){
  const q=e.echoTrail??(e.echoTrail=[]);if(!q.length||time-q[q.length-1].time>.35){q.push({x:p.x,y:p.y,time});if(q.length>4)q.shift();}
  const old=q[0];if(d>2&&old){x=old.x;y=old.y;}pace=moving?1.1:.68;
 }
 if(type==='rehearsed')pace=d>2?1.12:.72;
 const form=e.presence?.form??'ordinary';
 return{x,y,pace,reach,notice,tellScale:enemyTellScale(type,form,form==='ordinary'?0:1)};
}
// A continuous shared-vertex rig reuses the authored modern sprites. No
// offscreen surfaces, filters, readbacks or image decodes per frame.
const meshRows=[0,.22,.66,1],meshCols=[0,.5,1];
export function enemyPose(e,time=0){
 const mode=e.town?.mode??e.mode??e.state,p=e.presence,windup=mode==='windup',tell=e.town?.windup??e.windup??e.tell??1,timer=e.town?.timer??e.timer??0;
 const anticipation=windup?clamp(1-timer/tell,0,1):0,strike=clamp((e.attackPulse??0)/.28,0,1),moving=['chase','pursuit','patrol','charge'].includes(mode),stride=moving?Math.sin(time*(e.type==='rehearsed'?5:3.7)):0;
 const weight=e.type==='burdened'||e.type==='deferred'||e.type==='hollow_warden'?1.35:1;
 return{anticipation,strike,stride,weight,morph:p?.from?Math.sin(p.blend*Math.PI):0,compulsion:p?.form==='compulsion',restraint:p?.form==='restraint'};
}
export function drawEnemyPresence(g,image,oldImage,e,x,y,w,h,time=0,side=1){
 if(!image)return;const pose=enemyPose(e,time),p=e.presence,blend=p?.blend??1;
 g.save();g.translate(x,y);g.scale(side<0?-1:1,1);
 if(pose.anticipation===0&&pose.strike===0&&!p?.from){
  const bob=e.type==='watchful'||e.type==='deferred'?0:Math.abs(pose.stride)*(e.type==='drifting'?.5:1.2);
  g.drawImage(image,-w*.5,-h-bob,w,h);g.restore();return;
 }
 const vertices=[];
 for(let row=0;row<meshRows.length;row++)for(let col=0;col<meshCols.length;col++){
  const u=meshCols[col],v=meshRows[row],upper=1-v,head=row<2,arm=row===2,sign=col-1;
  let dx=(-pose.anticipation*4+pose.strike*12)*upper,dy=0;
  if(arm){dx+=pose.strike*(col===2?10:col===0?4:0);dy=-pose.anticipation*3;}
  if(head){dy+=pose.restraint?2:0;dx+=pose.compulsion?2:0;}
  if(row===3)dx+=pose.stride*sign*.7;
  switch(e.type){
   case 'rehearsed':dx+=pose.strike*upper*5;break;
   case 'deferred':dy+=upper*(pose.anticipation*8-pose.strike*6);if(arm)dx+=sign*pose.strike*7;break;
   case 'drifting':dx+=pose.stride*upper*1.8;if(arm)dy+=sign*pose.anticipation*3;break;
   case 'remembered':if(head)dx-=pose.anticipation*4;if(arm)dx-=sign*pose.anticipation*3;break;
   case 'lingering':if(head)dx+=pose.anticipation*4;break;
   case 'watchful':if(head)dy-=pose.anticipation*4;if(arm&&col===2)dy-=pose.anticipation*9;break;
   case 'huddled':dy+=upper*pose.anticipation*5;if(arm)dx+=sign*(pose.strike*5-pose.anticipation*3);break;
   case 'burdened':case 'hollow_warden':if(arm)dy+=pose.strike*10-pose.anticipation*9;break;
  }
  // Continuous bends rather than separated body fragments; feet remain anchored.
  dx+=pose.morph*Math.sin(v*5+blend*4)*upper*3;dy+=pose.morph*Math.sin(u*3+v*2)*upper*2;
  vertices.push({u,v,x:(u-.5)*w+dx,y:(v-1)*h+dy});
 }
 const paint=(image,alpha)=>{if(!image||alpha<=0)return;g.save();g.globalAlpha=alpha;
  for(let row=0;row<3;row++)for(let col=0;col<2;col++){
   const a=vertices[row*3+col],b=vertices[row*3+col+1],c=vertices[(row+1)*3+col],d=vertices[(row+1)*3+col+1];
   triangle(g,image,a,b,c);triangle(g,image,b,d,c);
  }g.restore();
 };
 if(oldImage&&p?.from)paint(oldImage,1-blend);paint(image,p?.from?blend:1);g.restore();
}
function triangle(g,image,a,b,c){
 const ax=a.u*image.width,ay=a.v*image.height,bx=b.u*image.width,by=b.v*image.height,cx=c.u*image.width,cy=c.v*image.height;
 const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(det)<.001)return;
 const m0=((b.x-a.x)*(cy-ay)-(c.x-a.x)*(by-ay))/det,m2=((c.x-a.x)*(bx-ax)-(b.x-a.x)*(cx-ax))/det;
 const m1=((b.y-a.y)*(cy-ay)-(c.y-a.y)*(by-ay))/det,m3=((c.y-a.y)*(bx-ax)-(b.y-a.y)*(cx-ax))/det;
 const mx=(a.x+b.x+c.x)/3,my=(a.y+b.y+c.y)/3;
 // A subpixel overlap closes rasterisation cracks along shared edges.
 const ex=p=>p.x+(p.x-mx)/(Math.hypot(p.x-mx,p.y-my)||1)*.35,ey=p=>p.y+(p.y-my)/(Math.hypot(p.x-mx,p.y-my)||1)*.35;
 g.save();g.beginPath();g.moveTo(ex(a),ey(a));g.lineTo(ex(b),ey(b));g.lineTo(ex(c),ey(c));g.closePath();g.clip();
 g.transform(m0,m1,m2,m3,a.x-m0*ax-m2*ay,a.y-m1*ax-m3*ay);g.drawImage(image,0,0);g.restore();
}
