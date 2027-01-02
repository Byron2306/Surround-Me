// Input-driven QA controller with protected outdoor navigation; no coordinate assignments or direct kills.
module.exports=async function({d,window,document,frames,root,artifactDir,errors}){
 const fs=require('node:fs');const {interiorClear,INTERIORS}=await import(root+'/world-art/interior-model.mjs');
 const {OBJECTIVES}=await import(root+'/world-art/town-journey.mjs');const {lineClear}=await import(root+'/world-art/town-encounters.mjs');
 const report={combatProtection:true,ticks:0,metres:0,floors:[],routes:[],deaths:0,rooms:0,shots:0},canvas=document.getElementById('game-canvas');
 let navDisplaced=false;let navCache=null;let renderTicks=0,lastPos={x:d.player.x,y:d.player.y},lastInside=false;
 function closeReading(){if(d.runtime.reading)d.runtime.closeReading();const p=document.querySelector('#interior-record');if(p&&!p.hidden)[...p.querySelectorAll('button')].find(b=>b.textContent.includes('Put away'))?.click();for(let i=0;i<2&&document.getElementById('dialogue-box').classList.contains('visible');i++)document.dispatchEvent(new window.CustomEvent('dialogue-dismiss'));}
 const pos=()=>d.interior.active?d.interior.active.pos:d.player;
 async function tick(keys={},draw=false){if(!Object.keys(keys).length)window.__qaDt=.05;
  closeReading();d.player.invulnTimer=2;const inside=!!d.interior.active,actors=inside?d.interior.floorData.enemies:d.enemies,p=pos(),foe=actors.filter(e=>(e.hp??e.health)>0&&!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<9&&lineClear(e,p,inside?(x,y)=>!interiorClear(d.interior.floorData,x,y):d.blocked)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  d.input.keys={...keys};d.input.mouse.aimed=false;const melee=foe&&Math.hypot(foe.x-p.x,foe.y-p.y)<1.5;d.input.mouse.clicked=!!melee;d.input.mouse.rightClicked=!!foe&&!melee;if(foe){report.shots++;if(!inside){const off=d.camera.getOffset(),z=d.camera.zoom;d.input.mouse.x=((foe.x-foe.y)*32+off.x)*z;d.input.mouse.y=((foe.x+foe.y)*16+off.y)*z;}}
  if(d.player.ammo<=0)d.input.keys.r=true;if(d.player.health<45&&d.player.potions>0)d.input.keys.c=true;
  window.__qaSkipDraw=!draw&&++renderTicks%200!==0;await frames();report.ticks++;
  if(report.ticks%1000===0)console.log('WALK_TICK',report.ticks,JSON.stringify({id:d.interior.active?.id,floor:d.interior.active?.floor,pos:{x:pos().x,y:pos().y},hp:d.player.health}));const next=pos();if(inside===lastInside)report.metres+=Math.hypot(next.x-lastPos.x,next.y-lastPos.y)*2;if(!inside&&Math.hypot(next.x-lastPos.x,next.y-lastPos.y)>4){report.deaths++;navDisplaced=true;d.runtime.save();fs.writeFileSync(artifactDir+'/walk-save.json',d.runtime.lastSave);}lastPos={...next};lastInside=inside;
  if(inside&&!d.interior.active){report.deaths++;throw Error('Controller died indoors; health '+d.player.health);}
  if(report.ticks>65000)throw Error('Tour tick budget exceeded');
 }
 function search(goal,{reach=.9,door=false}={}){
  const p=pos(),inside=!!d.interior.active,f=inside?d.interior.floorData:null,clear=inside?(x,y)=>[[0,0],[.1,0],[-.1,0],[0,.1],[0,-.1],[.08,.08],[-.08,-.08]].every(([a,b])=>interiorClear(f,x+a,y+b)):(x,y)=>[[0,0],[.22,0],[-.22,0],[0,.22],[0,-.22]].every(([a,b])=>!d.blocked(x+a,y+b)),step=.5,maxX=inside?63:199,maxY=inside?49:199;
  const sx=Math.round(p.x/step),sy=Math.round(p.y/step),cacheKey=inside?d.interior.active.id+':'+f.n+':'+(f.doorRevision??0)+':'+sx+','+sy:null;let queue,seen,end=null;
  if(cacheKey&&navCache?.key===cacheKey){({queue,seen}=navCache);}else{
   queue=[[sx,sy]];seen=new Map([[sx+','+sy,null]]);
   for(let i=0;i<queue.length;i++){const [x,y]=queue[i];if(!inside&&Math.hypot(x*step-goal.x,y*step-goal.y)<=reach&&clear(x*step,y*step)){end=[x,y];break;}for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,key=a+','+b;if(a<1||b<1||a>maxX||b>maxY||seen.has(key)||!clear(a*step,b*step)||![.25,.5,.75].every(t=>clear((x+dx*t)*step,(y+dy*t)*step)))continue;seen.set(key,[x,y]);queue.push([a,b]);}}
   if(cacheKey)navCache={key:cacheKey,queue,seen};
  }
  if(inside)end=queue.find(([x,y])=>Math.hypot(x*step-goal.x,y*step-goal.y)<=reach&&clear(x*step,y*step));
  if(!end)return null;const path=[];for(let q=end;q;q=seen.get(q[0]+','+q[1]))path.push({x:q[0]*step,y:q[1]*step});return path.reverse();
 }
 async function walk(goal,reach=.9,replans=0){
  if(Math.hypot(pos().x-goal.x,pos().y-goal.y)<=reach)return true;navDisplaced=false;let path=search(goal,{reach});if(!path)return false;let stuck=0;
  for(let i=1;i<path.length;i++){const q=path[i];for(let n=0;n<200&&Math.hypot(pos().x-q.x,pos().y-q.y)>.025;n++){
   if(navDisplaced)return walk(goal,reach,replans);const p=pos();let dx=q.x-p.x,dy=q.y-p.y;if(Math.abs(dx)>.15&&Math.abs(dy)>.025&&Math.abs(dy)<.15)dx=0;else if(Math.abs(dy)>.15&&Math.abs(dx)>.025&&Math.abs(dx)<.15)dy=0;window.__qaDt=Math.max(.004,Math.min(.05,Math.hypot(dx,dy)/5));const sx=dx-dy,sy=dx+dy,m=Math.max(Math.abs(sx),Math.abs(sy)),keys={};if(Math.abs(sx)>m*.3)keys[sx>0?'d':'a']=true;if(Math.abs(sy)>m*.3)keys[sy>0?'s':'w']=true;const old={...p};await tick(keys);if(Math.hypot(pos().x-old.x,pos().y-old.y)<.00001)stuck+=(window.__qaDt??.05);else stuck=0;if(stuck>2){if(replans<12)return walk(goal,reach,replans+1);throw Error('Movement stuck '+JSON.stringify({pos:{x:pos().x,y:pos().y},goal,q,inside:!!d.interior.active,clear:!!d.interior.active&&[.05,.1,.2,.3].map(v=>[v,interiorClear(d.interior.floorData,pos().x+v,pos().y)]),furniture:d.interior.active?d.interior.floorData.furniture.filter(f=>Math.hypot(f.x-pos().x,f.y-pos().y)<4):[]}));
  }}if(Math.hypot(pos().x-q.x,pos().y-q.y)>.15){if(replans<12)return walk(goal,reach,replans+1);return false;}}return Math.hypot(pos().x-goal.x,pos().y-goal.y)<=reach+.4;
 }
 function pressE(){if(d.interior.active)d.interior.interact();else d.interact();closeReading();}
 async function goObjective(id){if(d.runtime.journey.flags.has(id))return;const o=OBJECTIVES.find(o=>o.id===id);if(!o)throw Error('Missing objective '+id);if(!await walk(o,.6))throw Error('Unreachable outdoor objective '+id);d.runtime.update(.05);if(!o.automatic){for(let attempt=0;attempt<100&&!d.runtime.journey.flags.has(id)&&!d.interior.active;attempt++){pressE();if(d.runtime.journey.flags.has(id)||d.interior.active)break;for(let n=0;n<12;n++)await tick({});}}if(!d.interior.active&&!d.runtime.journey.flags.has(id))throw Error('Objective refused '+id+' '+JSON.stringify({notice:d.runtime.notice,near:d.runtime.nearest(),hp:d.player.health}));d.runtime.save();fs.writeFileSync(artifactDir+'/walk-save.json',d.runtime.lastSave);console.log('WALK_OBJECTIVE',id,JSON.stringify({x:d.player.x,y:d.player.y,hp:d.player.health}));}
 async function interior(){
  const id=d.interior.active.id,c=INTERIORS[id];await tick({},true);
  for(let n=d.interior.active.floor;n<c.floors;n++){
   const f=d.interior.floorData,visited=new Set();let work=0;
   while(work++<100){
    const todo=[...(f.looseKeys??[]).filter(k=>!d.interior.active.keys.has(k.id)).map(q=>({kind:'key',q,reach:1.3})),...f.doors.filter(q=>q.state==='closed'&&!q.jammed&&(!q.key||d.interior.active.keys.has(q.key))).map(q=>({kind:'door',q:{x:q.x+1,y:q.y+.5},reach:1.1})),...f.clues.filter(q=>!d.interior.active.clues.has(q.index)).map(q=>({kind:'clue',q,reach:1.25})),...(f.station&&!d.interior.active.stages.includes(f.station.id)?[{kind:'station',q:f.station,reach:1.3}]:[]),...f.rooms.map((r,i)=>({kind:'room',room:i,q:{x:r.x+r.w/2,y:r.y+r.h/2},reach:2})).filter(q=>!visited.has(q.room))];
    const choice=todo.map(t=>({...t,path:search(t.q,{reach:t.reach})})).filter(t=>t.path).sort((a,b)=>(a.kind==='room'?20:0)+a.path.length-(b.kind==='room'?20:0)-b.path.length)[0];
    if(!choice)break;if(work%5===1)console.log('WALK_ACTION',id,n,choice.kind,JSON.stringify(choice.q));
    if(!await walk(choice.q,choice.reach))throw Error('Walk failed '+id+' '+n+' '+choice.kind);
    if(choice.kind==='room'){visited.add(choice.room);report.rooms++;await tick({},true);fs.writeFileSync(artifactDir+'/'+id+'-floor-'+n+'-room-'+choice.room+'.webp',canvas._nativeCanvas.toBuffer('image/webp'));continue;}
    if(choice.kind==='station'){
     d.interior.interact();const panel=document.querySelector('#interior-record');if(require('./solve-institution-puzzle.cjs')(panel)){closeReading();continue;}const options=[...panel.querySelectorAll('button')].filter(b=>!['Put away [Escape]','Set the entries'].includes(b.textContent));if(options.length!==3){closeReading();continue;}options[(f.station.answer+1)%3].click();if(d.interior.active.stages.includes(f.station.id))throw Error('Wrong answer accepted');options[f.station.answer].click();closeReading();
    }else pressE();
   }
   if(visited.size!==f.rooms.length||f.clues.some(q=>!d.interior.active.clues.has(q.index))||f.station&&!d.interior.active.stages.includes(f.station.id))throw Error('Incomplete physical room sweep '+id+' '+n+' '+JSON.stringify({visited:[...visited],work}));
   report.floors.push({id,floor:n,rooms:visited.size,hp:d.player.health});window.__qaSkipDraw=false;await tick({},true);fs.writeFileSync(artifactDir+'/'+id+'-walk-floor-'+n+'.webp',canvas._nativeCanvas.toBuffer('image/webp'));console.log('WALK_FLOOR',JSON.stringify(report.floors.at(-1)));
   if(f.stairsUp){if(!await walk(f.stairsUp,1.1))throw Error('Stair unreachable');d.interior.interact();closeReading();if(d.interior.active.floor!==n+1)throw Error('Stair transition refused');fs.writeFileSync(artifactDir+'/walk-save.json',d.runtime.lastSave);}
  }
  const f=d.interior.floorData;if(!await walk(f.cabinet,.65))throw Error('Cabinet unreachable '+id);d.interior.interact();const panel=document.querySelector('#interior-record');if(panel.querySelector('[data-case-recovery]')){panel.querySelector('[data-case-recovery]').click();console.log('WALK_INTERIOR_COMPLETE',id);return;}for(const word of c.words){const b=[...panel.querySelectorAll('button')].find(b=>b.textContent===word);if(!b)throw Error('Missing card button '+id+' '+panel.textContent+' pos '+JSON.stringify(pos()));b.click();} [...panel.querySelectorAll('button')].find(b=>b.textContent==='Set the entries').click();if(d.interior.active||!d.runtime.journey.interiors[id].complete)throw Error('Recovery failed '+id);d.runtime.save();fs.writeFileSync(artifactDir+'/walk-save.json',d.runtime.lastSave);console.log('WALK_INTERIOR_COMPLETE',id);
 }
 document.dispatchEvent(Object.assign(new window.Event('keydown',{bubbles:true}),{key:'Control'}));
 await goObjective('briefing');
 if(d.runtime.journey.firstWalk)for(const id of ['holdfast-gate','chapel-road','market-turn','delivery-bag','clinic-threshold'])await goObjective(id);
 for(const id of ['medicine','records','police','firehouse','park']){const building={medicine:'clinic',records:'school',police:'police',firehouse:'firehouse',park:'park'}[id];if(d.runtime.journey.interiors[building]?.complete)continue;if(!d.interior.active)await goObjective(id);if(!d.interior.active)throw Error('Did not enter '+id+' '+JSON.stringify({flags:[...d.runtime.journey.flags],notice:d.runtime.notice,nearest:d.runtime.nearest()?.id,enemies:d.enemies.filter(e=>!e.dead&&Math.hypot(e.x-d.player.x,e.y-d.player.y)<8).map(e=>({id:e.encounterId,hp:e.health,x:e.x,y:e.y}))}));await interior();if(id==='medicine'&&d.runtime.journey.firstWalk)await goObjective('first-return');}
 await goObjective('water');await goObjective('signal');
 // Visit the other residential/commercial blocks by actual movement as well.
 for(const [x,y]of (process.env.TOWN_WALK_FINISH_ONLY?[[78,95]]:[[94,36],[74,20],[29,9],[10,36],[29,52],[31,83],[14,95],[78,95]])){if(!await walk({x,y},1.1))throw Error('District route unreachable '+x+','+y);report.routes.push([x,y]);d.runtime.save();fs.writeFileSync(artifactDir+'/walk-save.json',d.runtime.lastSave);console.log('WALK_DISTRICT',x,y);}
 // The normal controller may have already fought the Warden while approaching.
 for(let n=0;n<1800&&!d.runtime.journey.flags.has('warden');n++)await tick({});
 if(!d.runtime.journey.flags.has('warden'))throw Error('Warden did not fall to ordinary ranged attacks');d.runtime.save();fs.writeFileSync(artifactDir+'/walk-save.json',d.runtime.lastSave);await goObjective('return');if(!d.runtime.journey.complete)throw Error('Campaign did not complete');
 report.metres=Math.round(report.metres);fs.writeFileSync(artifactDir+'/world-map.json',JSON.stringify(d.map,null,2));report.audioMedia=window.__qaMedia??[];report.errors=errors;report.complete=true;fs.writeFileSync(artifactDir+'/walk-report.json',JSON.stringify(report,null,2));console.log('INPUT_WALK_CAMPAIGN_PASS',JSON.stringify(report));
};
