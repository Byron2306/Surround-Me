const defs=[
 ['clinic','The Unbedded','RESTRAINT','Sub-basement · Unbedded ward',620,19,'clamp','Iris was never discharged. The signature that kept her here was mine.'],
 ['school','The Last Lesson','RESTRAINT','Lower assembly · The missing place',760,18,'lanes','They taught her to wait until collected. She waited for me.'],
 ['police','The Redaction','RESTRAINT','Evidence vault · Unreleased',900,22,'stamp','They did not lose her report. They made keeping her sound lawful.'],
 ['firehouse','Engine Two','COMPULSION','Engine pit · The second call',1040,24,'charge','Someone kept calling after the fire was out. Iris went back for the voice.'],
 ['park','The Last Passenger','COMPULSION','Below the carousel · Last service',1220,23,'orbit','She bought two tickets. Whatever answered her wore my voice.']
];
export const BOSSES=Object.freeze(Object.fromEntries(defs.map(([id,name,alignment,arena,hp,damage,pattern,line],column)=>[id,{id,type:'boss-'+id,name,alignment,arena,hp,damage,pattern,line,column}])));
export function bossState(v={}){return{bossUnlocked:v.bossUnlocked===true,bossDefeated:v.bossDefeated===true,bossSupplied:v.bossSupplied===true};}
export function makeBoss(id){const b=BOSSES[id];return{...b,id:'boss-'+id,boss:true,presence:{form:b.alignment.toLowerCase()},hp:b.hp,maxHp:b.hp,x:22,y:12,home:22,homeY:12,speed:.9,poise:12,impact:0,staggerLock:0,hitFlash:0,mode:'recover',timer:2.5,cycle:0,phase:1,hazards:[],deathTime:0};}
export function bossFloor(id,n,defeated=false){const b=BOSSES[id],cells=new Uint8Array(800);for(let y=4;y<22;y++)for(let x=4;x<29;x++)cells[y*32+x]=1;const furniture=({clinic:[{clinicProp:0,x:7,y:6},{clinicProp:4,x:25,y:19}],school:[{schoolProp:4,x:12,y:6},{schoolProp:4,x:24,y:19}],police:[{civicProp:6,x:12,y:6},{civicProp:6,x:25,y:19}],firehouse:[{civicProp:9,x:12,y:6},{civicProp:9,x:25,y:19}],park:[{parkProp:3,x:12,y:6},{parkProp:1,x:25,y:19}]})[id];const enemy=makeBoss(id);if(defeated)enemy.hp=0;return{n,title:b.arena,bossArena:true,cells,clues:[],furniture,rooms:[{x:4,y:4,w:25,h:18,label:b.arena,text:b.line,door:{x:4,y:11}}],enemies:[enemy],retreat:{x:6,y:12},recovery:{x:26,y:12}};}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segmentDistance(p,a,b){const x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)));return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);}
export function hazardContains(h,p){if(h.kind==='line')return segmentDistance(p,h,h.end)<h.radius;if(h.kind==='ring')return Math.abs(dist(h,p)-h.radius)<.85;return dist(h,p)<h.radius;}
export function stepBoss(e,dt,p,{clear=()=>true,line=()=>true,damage=()=>{},cue=()=>{}}={}){
 if(e.hp<=0)return;e.hitFlash=Math.max(0,e.hitFlash-dt);e.staggerLock=Math.max(0,e.staggerLock-dt);e.skillSlow=Math.max(0,(e.skillSlow??0)-dt);e.phase=e.hp<e.maxHp*.5?2:1;e.timer-=dt;
 for(let i=e.hazards.length-1;i>=0;i--){const h=e.hazards[i];h.delay-=dt;h.life-=dt;if(h.delay<=0&&!h.hit){h.hit=true;if(e.pattern!=='charge'&&hazardContains(h,p)&&line(e,p))damage(e.damage);}if(h.life<=0)e.hazards.splice(i,1);}
 if(e.mode==='windup'){if(e.timer>0)return;e.mode='strike';e.timer=.45;e.attackPulse=.45;cue('attack');for(const h of e.hazards)h.delay=Math.min(h.delay,.01);return;}
 if(e.mode==='strike'){if(e.pattern==='charge'){const d=dist(e,e.aim)||1,step=Math.min(d,dt*12);const n=Math.ceil(step/.08);for(let i=0;i<n;i++){const x=e.x+(e.aim.x-e.x)/d*step/n,y=e.y+(e.aim.y-e.y)/d*step/n;if(clear(x,y)){e.x=x;e.y=y;}}if(!e.chargeHit&&dist(e,p)<1.25&&line(e,p)){damage(e.damage);e.chargeHit=true;}}
 if(e.timer<=0){e.mode='recover';e.timer=e.phase===2?1.75:2.3;}return;}
 if(e.mode==='recover'&&e.timer>0)return;
 const d=dist(e,p);if(d>6&&e.timer<0){const step=dt*1.5*(e.skillSlow>0?.65:1),x=e.x+(p.x-e.x)/d*step,y=e.y+(p.y-e.y)/d*step;if(clear(x,y)){e.x=x;e.y=y;}e.mode='pursuit';return;}
 e.mode='windup';e.cycle++;e.windup=e.phase===2?1.05:1.4;e.timer=e.windup;e.aim={...p};e.chargeHit=false;e.hazards=[];const add=h=>e.hazards.push({...h,delay:e.windup,life:e.windup+.8,hit:false});
 if(e.pattern==='clamp'){add({kind:'circle',...p,radius:2});if(e.phase===2)add({kind:'ring',x:e.x,y:e.y,radius:4});e.tellText='STRAPS DRAW TIGHT · LEAVE THE CIRCLE';}
 if(e.pattern==='lanes'){const gap=Math.floor(p.y/3)%3;for(let i=0;i<6;i++)if(i%3!==gap)add({kind:'line',x:5,y:5.5+i*2.7,end:{x:28,y:5.5+i*2.7},radius:e.phase===2?.8:.65});e.tellText='DESKS SCRAPE · FIND AN EMPTY AISLE';}
 if(e.pattern==='stamp'){add({kind:'line',x:e.x,y:e.y,end:{...p},radius:1.3});if(e.phase===2){add({kind:'circle',x:p.x+2.5,y:p.y,radius:1.4});add({kind:'circle',x:p.x-2.5,y:p.y,radius:1.4});}e.tellText='CHAIN LOCKS · CROSS THE STAMP LINE';}
 if(e.pattern==='charge'){e.aim={x:Math.max(5,Math.min(28,p.x)),y:Math.max(5,Math.min(21,p.y))};add({kind:'line',x:e.x,y:e.y,end:{...e.aim},radius:1});e.tellText='PRESSURE RISING · STEP ASIDE';}
 if(e.pattern==='orbit'){for(let i=0;i<(e.phase===2?5:3);i++){const a=i*Math.PI*2/(e.phase===2?5:3)+e.cycle;add({kind:'circle',x:p.x+Math.cos(a)*2.3,y:p.y+Math.sin(a)*2.3,radius:1.7});}add({kind:'circle',...p,radius:1.3});e.tellText='THE CARRIAGE TURNS · MOVE OUTSIDE THE LIGHTS';}cue('warning');
}
export function drawBossHazards(g,e,project,cam){g.save();for(const h of e.hazards){const p=project(h.x,h.y),x=p.x+cam.x,y=p.y+cam.y;g.strokeStyle=h.delay>0?'#d5a37dcc':'#d58e75';g.fillStyle=h.delay>0?'#af766025':'#c5715344';g.lineWidth=h.delay>0?1.5:3;g.beginPath();if(h.kind==='line'){const q=project(h.end.x,h.end.y),vx=q.x-p.x,vy=q.y-p.y,l=Math.hypot(vx,vy)||1,w=h.radius*22;g.moveTo(x-vy/l*w,y+vx/l*w);g.lineTo(q.x+cam.x-vy/l*w,q.y+cam.y+vx/l*w);g.lineTo(q.x+cam.x+vy/l*w,q.y+cam.y-vx/l*w);g.lineTo(x+vy/l*w,y-vx/l*w);g.closePath();}else g.ellipse(x,y,h.radius*39,h.radius*21,0,0,Math.PI*2);if(h.kind!=='ring')g.fill();g.stroke();}g.restore();}
export function bossFrame(e,image,x,y,clock){if(!image)return null;const cw=image.width/5,ch=image.height/4,row=e.hp<=0||e.hitFlash>0?3:e.mode==='windup'?1:e.mode==='strike'?2:0,height=145,ratio=cw/ch;return{type:'sprite',actor:true,image,source:{x:e.column*cw,y:row*ch,w:cw,h:ch},x:x-height*ratio/2,y:y-height+Math.sin(clock*2)*1.2,w:height*ratio,h:height,world:e};}
