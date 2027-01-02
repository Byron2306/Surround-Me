// Native engine smoke driver: requires linkedom and @napi-rs/canvas; run with --experimental-vm-modules.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {parseHTML}=require(process.env.TOWN_DOM_MODULE||'linkedom');
const {createCanvas,loadImage,DOMMatrix,clearAllCache}=require('@napi-rs/canvas');
const {webcrypto}=require('node:crypto');
const root=process.argv[2]||process.cwd();
const artifactDir=process.env.TOWN_ARTIFACT_DIR||'/tmp';fs.mkdirSync(artifactDir,{recursive:true});
const {window}=parseHTML(fs.readFileSync(root+'/index.html','utf8'));const {document}=window;window.__qaTrace=label=>{global.gc?.();console.log('RIGID_TRACE',label,Math.round(process.memoryUsage().rss/1048576));};
window.__qaBeforeFit=(world,layout)=>{fs.writeFileSync(process.env.TOWN_CAPTURE_PREFIT,JSON.stringify({world,layout},null,2));console.log('PRE_FIT_CAPTURE_PASS');process.exit(0);};
const realTimeout=setTimeout,errors=[],raf=new Map();let rafId=0;let clock=performance.now();
const imageSource=i=>i?._image??i?._nativeCanvas??i;
const proto=Object.getPrototypeOf(document.createElement('canvas'));
for(const [name,def]of [['width',300],['height',150]])Object.defineProperty(proto,name,{configurable:true,get(){return this._nativeCanvas?.[name]??def;},set(v){this._nativeCanvas??=createCanvas(300,150);this._nativeCanvas[name]=v;}});
proto.getContext=function(){this._nativeCanvas??=createCanvas(300,150);this._proxyContext??=new Proxy(this._nativeCanvas.getContext('2d'),{get:(obj,key)=>{
 if(key==='drawImage')return(i,...a)=>obj.drawImage(imageSource(i),...a);
 if(key==='createPattern')return(i,...a)=>obj.createPattern(imageSource(i),...a);
 const v=obj[key];return typeof v==='function'?v.bind(obj):v;},set:(obj,k,v)=>{obj[k]=v;return true;}});return this._proxyContext;};
proto.getBoundingClientRect=()=>({x:0,y:0,left:0,top:0,right:1440,bottom:900,width:1440,height:900});
class TestImage{
 set src(v){this._src=String(v);this._promise=(async()=>{let p=this._src;if(p.startsWith('file:'))p=new URL(p).pathname;
 if(/^https?:/.test(p))throw Error('External art disabled in smoke harness');if(!path.isAbsolute(p))p=path.join(root,p.split('?')[0]);
 this._image=await loadImage(p);this.onload?.();return this;})();this._promise.catch(e=>this.onerror?.(e));}
 get src(){return this._src;}get width(){return this._image?.width??0;}get height(){return this._image?.height??0;}
 get naturalWidth(){return this.width;}get naturalHeight(){return this.height;}decode(){return this._promise;}close(){}
}
const param=()=>new Proxy({value:0},{get:(o,k)=>k in o?o[k]:()=>{}});
const audioNode=()=>new Proxy({gain:param(),frequency:param(),Q:param(),detune:param(),playbackRate:param(),pan:param()},{get:(o,k)=>k in o?o[k]:()=>audioNode()});
class SilentContext{constructor(){this.state='running';this.sampleRate=44100;this.currentTime=0;this.destination=audioNode();}resume(){return Promise.resolve();}suspend(){return Promise.resolve();}createBuffer(c,l,s){return{duration:l/s,getChannelData:()=>new Float32Array(l)};}decodeAudioData(){return Promise.resolve({duration:1});}}
for(const k of ['createGain','createOscillator','createBufferSource','createBiquadFilter','createStereoPanner','createConvolver','createDynamicsCompressor','createWaveShaper','createDelay'])SilentContext.prototype[k]=audioNode;
const saveKey='surround-me:unfinished-circuit:v1'+(process.env.TOWN_SEPARATE?':first-walk':'');const local=new Map();if(process.env.TOWN_SEPARATE)local.set('surround-me:unfinished-circuit:v1','Existing chapter sentinel');if(process.env.TOWN_SAVE_PATH)local.set(saveKey,fs.readFileSync(process.env.TOWN_SAVE_PATH,'utf8'));Object.assign(window,{innerWidth:1440,innerHeight:900,devicePixelRatio:1,location:{search:'?district=town&town-debug=1'+(process.env.TOWN_SEPARATE?'&first-walk=1':''),href:'http://localhost/?district=town&town-debug=1'+(process.env.TOWN_SEPARATE?'&first-walk=1':''),reload(){}},localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},AudioContext:SilentContext,webkitAudioContext:SilentContext,Image:TestImage,matchMedia:()=>({matches:false,addEventListener(){}})});
const requestAnimationFrame=f=>{raf.set(++rafId,f);return rafId;};
const fetchLocal=async input=>{let p=String(input);if(/^https?:/.test(p))return new Response('',{status:404});if(p.startsWith('file:'))p=new URL(p).pathname;if(!path.isAbsolute(p))p=path.join(root,p.split('?')[0]);try{return new Response(fs.readFileSync(p));}catch{return new Response('',{status:404});}};
const logger={log(){},info(){},warn(){},error(...a){errors.push(a.map(String).join(' '));}};
let benchSeed=2306;const engineMath=Object.create(Math);if(process.env.TOWN_BENCH||process.env.TOWN_TRAVERSE)engineMath.random=()=>{benchSeed=(Math.imul(benchSeed,1664525)+1013904223)>>>0;return benchSeed/4294967296;};
const context=vm.createContext({window,document,console:logger,Image:TestImage,DOMMatrix,URL,URLSearchParams,Blob,Response,crypto:webcrypto,performance,Math:engineMath,Date,JSON,Float32Array,Uint8Array,Uint32Array,Uint8ClampedArray,ArrayBuffer,Map,Set,Promise,location:window.location,localStorage:window.localStorage,
 requestAnimationFrame,cancelAnimationFrame:id=>raf.delete(id),setTimeout:(f,t,...a)=>{const h=realTimeout(f,t,...a);h.unref();return h;},clearTimeout,
 fetch:fetchLocal,createImageBitmap:async blob=>loadImage(Buffer.from(await blob.arrayBuffer())),getComputedStyle:()=>({fontSize:'28px'}),CustomEvent:window.CustomEvent,Event:window.Event,
 Audio:class{constructor(src=''){window.__qaMediaInstances??=[];window.__qaMediaInstances.push(this);this.src=src;this.paused=true;this.currentTime=0;this.volume=1;this.playbackRate=1;}play(){this.paused=false;window.__qaMedia??=[];if(this.src&&!window.__qaMedia.some(a=>a.src===this.src))window.__qaMedia.push({src:this.src,volume:this.volume,rate:this.playbackRate});return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}removeEventListener(){}removeAttribute(name){if(name==='src')this.src='';}load(){}}});
Object.assign(window,{requestAnimationFrame,cancelAnimationFrame:id=>raf.delete(id),fetch:fetchLocal});
const modules=new Map();
function sourceFor(file){let s=process.env.TOWN_BASELINE&&['game.js','world-art/intact-buildings.mjs','world-art/town-render-budget.mjs','world-art/town-fog.mjs'].some(p=>file===root+'/'+p)?require('node:child_process').execFileSync('git',['show','HEAD:'+path.relative(root,file)],{cwd:root,encoding:'utf8'}):fs.readFileSync(file,'utf8');if((process.env.TOWN_WALK_CAMPAIGN||process.env.TOWN_LOGIC_SMOKE)&&file.endsWith('/game.js'))s=s.replace('function render() {','function render() { if(window.__qaSkipDraw)return;').replaceAll('interiorSystem.draw(ctx,canvas.width,canvas.height)','!window.__qaSkipDraw&&interiorSystem.draw(ctx,canvas.width,canvas.height)');if(process.env.TOWN_ART_PLATE&&file.endsWith('/game.js'))s=s.replace('if(townFinish)townFog.draw(ctx,W,H,','if(false)townFog.draw(ctx,W,H,');if(process.env.TOWN_BENCH&&file.endsWith('/game.js'))s=s.replace('for (const r of renderables) {',"window.__qaVisibleStructures=renderables.filter(r=>r.type==='structure').length;for (const r of renderables) {");if(process.env.TOWN_RIGID_TRACE&&file.endsWith('/game.js')){for(const token of ['townFinish=finishTown','townFinish.groundReview=auditTownGround','townScenes=buildTownScenes','townCollision=indexTownCollision','civicGround=compositeTownGround','await warmGroundChunks','const warmCanvas=document.createElement','warmStreetProps(loadedImages)'])s=s.replace(token,'window.__qaTrace('+JSON.stringify(token)+');'+token);}if(process.env.TOWN_CAPTURE_PREFIT&&file.endsWith('/game.js'))s=s.replace('townFinish.groundReview=prepareTownGroundFit','window.__qaBeforeFit(world,townFinish.city.streetLayout);townFinish.groundReview=prepareTownGroundFit');return s;}
function moduleAt(file){file=file.split('?')[0];if(modules.has(file))return modules.get(file);const promise=(async()=>{const m=new vm.SourceTextModule((process.env.TOWN_TRAVERSE&&file.endsWith('/validation/fringe-street.mjs')?sourceFor(file).replace('function bakeGround(slabs,project,images) {','function bakeGround(slabs,project,images) { window.__traverseBakes=(window.__traverseBakes??0)+1;'):sourceFor(file)),{context,identifier:file,initializeImportMeta:meta=>{meta.url='file://'+file;},importModuleDynamically:async(spec,from)=>{const d=await moduleAt(path.resolve(path.dirname(from.identifier),spec.split('?')[0]));if(d.status==='linked')await d.evaluate();return d;}});await m.link((spec,from)=>moduleAt(path.resolve(path.dirname(from.identifier),spec.split('?')[0])));return m;})();modules.set(file,promise);return promise;}
(async()=>{
 const game=await moduleAt(root+'/game.js');await game.evaluate();
 for(let i=0;i<2400&&!window.__townDebug;i++)await new Promise(r=>realTimeout(r,25));
 window.__qaSkipDraw=!!process.env.TOWN_LOGIC_SMOKE;const d=window.__townDebug;if(!d)throw Error('Engine startup did not reach the town debug surface: '+errors.join('\n'));
 if(process.env.TOWN_CITY_EXPORT){fs.writeFileSync(process.env.TOWN_CITY_EXPORT,JSON.stringify({structures:d.world.structures,wallSegments:d.world.wallSegments,props:d.world.props,trees:d.world.trees,finish:d.finish,map:d.map},null,2));console.log('CITY_EXPORT_PASS');process.exit(0);}
 if(process.env.TOWN_GROUND_REVIEW)fs.writeFileSync(artifactDir+'/placement.json',JSON.stringify({structures:d.world.structures,review:d.finish.groundReview},null,2));
 if(process.env.TOWN_GROUND_REVIEW)console.log('GROUND_PLACEMENT',JSON.stringify({failed:d.finish.groundReview.failed,roads:d.finish.groundReview.violations.map(e=>e.id),paths:d.finish.groundReview.approaches.failed}));
 console.log('ENGINE_START',JSON.stringify({structures:d.world.structures.length,enemies:d.enemies.length,chapterFlags:[...d.runtime.journey.flags],player:{x:d.player.x,y:d.player.y}}));
 if(document.getElementById('town-journey').style.display!=='none'||document.getElementById('town-boss').style.display!=='none')throw Error('Town HUD leaked onto title screen');
 if(d.blocked(d.player.x,d.player.y))throw Error('Player checkpoint is blocked');
 for(const e of d.enemies)if(d.blocked(e.x,e.y))throw Error('Enemy blocked at '+e.encounterId);
 if(d.interior){const {urbanAssetPaths}=await import(root+'/world-art/urban-district.mjs');for(const file of Object.values(urbanAssetPaths))await loadImage(path.join(root,file));const {INTERIORS}=await import(root+'/world-art/interior-model.mjs');for(const c of Object.values(INTERIORS))for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])if(d.blocked(c.entrance.x+dx,c.entrance.y+dy))throw Error('Interior entrance blocked: '+c.id+' '+JSON.stringify(d.world.structures.filter(s=>{const b=s.collisionBounds;return b&&c.entrance.x>s.x+b.minX&&c.entrance.x<s.x+b.maxX&&c.entrance.y>s.y+b.minY&&c.entrance.y<s.y+b.maxY;}).map(s=>({id:s.id,bounds:s.collisionBounds,shift:s.artShift}))));console.log('INTERIOR_ENTRANCES_PASS');}
 if(!process.env.TOWN_BENCH){
  const {FIRST_WALK_ROUTE}=await import(root+'/world-art/first-walk.mjs');
  for(let i=1;i<FIRST_WALK_ROUTE.length;i++){const a=FIRST_WALK_ROUTE[i-1],b=FIRST_WALK_ROUTE[i];for(let n=0;n<=200;n++){
   const x=a.x+(b.x-a.x)*n/200,y=a.y+(b.y-a.y)*n/200;
   for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])if(d.blocked(x+dx,y+dy))throw Error('Full world opening route blocked at '+x+','+y);
  }}console.log('FIRST_WALK_FULL_WORLD_ROUTE_PASS');
 }
 if(process.env.TOWN_GROUND_REVIEW){const r=d.finish.groundReview;if(r.failed.length||r.violations.length||r.approaches.failed.length)throw Error('Rendered ground admission failed '+JSON.stringify({failed:r.failed,roads:r.violations.map(e=>e.id),paths:r.approaches.failed}));const {polygonsOverlap}=await import(root+'/world-art/town-ground-fit.mjs');for(let i=0;i<r.entries.length;i++)for(let j=i+1;j<r.entries.length;j++)if(polygonsOverlap(r.entries[i].polygon,r.entries[j].polygon,.05))throw Error('Rendered foundations overlap '+r.entries[i].id+' / '+r.entries[j].id);fs.writeFileSync(artifactDir+'/ground-audit.json',JSON.stringify(r,null,2));console.log('RENDERED_GROUND_PASS',JSON.stringify({checked:r.checked,roads:r.roadCells,roadOverlaps:r.violations.length,failed:r.failed.length,paths:r.approaches.updated.length}));}
 if(process.env.TOWN_STREET_LIFE_REVIEW){const scene=d.streetDressing;fs.writeFileSync(artifactDir+'/street-dressing.json',JSON.stringify({props:scene.props,lamps:scene.lamps,report:scene.report,life:d.streetLife,variety:d.finish.variety},null,2));if(scene.report.roadFurniture)throw Error('Furniture remains on asphalt');if(scene.props.length>100)throw Error('Street dressing over budget');if(scene.props.filter(p=>p.storyId).length!==25)throw Error('Investigation props missing');if(scene.props.filter(p=>p.kind==='barrel').length!==3)throw Error('Fire barrel placements missing');if(scene.lamps.length<12||d.streetLife.glowBakes!==1)throw Error('Prepared light effects missing');fs.writeFileSync(artifactDir+'/street-dressing.json',JSON.stringify({props:scene.props,lamps:scene.lamps,report:scene.report,life:d.streetLife,variety:d.finish.variety},null,2));console.log('STREET_LIFE_PASS',JSON.stringify({props:scene.props.length,lamps:scene.lamps.length,barrels:3,roadFurniture:0,life:d.streetLife,variety:d.finish.variety}));}
 // Exercise actual engine E-interaction path and reward integration.
 if(process.env.TOWN_PROLOGUE_REVIEW){const title=(window.__qaMediaInstances??[]).filter(a=>a.src==='./Surround Me.mp3');if(title.length!==1||title[0].paused)throw Error('Original title recording not started');window.__qaTitleDeck=title[0];document.getElementById('title-screen').click();if(d.gameState!=='title')throw Error('Background click skipped title');document.getElementById('title-options').click();if(document.getElementById('settings-overlay').style.display!=='flex'||d.gameState!=='title')throw Error('Title Options failed');document.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'Escape'}));if(document.getElementById('settings-overlay').style.display==='flex')throw Error('Title Options failed to close');}
 document.dispatchEvent(new window.CustomEvent('title-start'));document.dispatchEvent(new window.CustomEvent('controls-dismiss'));
 if(process.env.TOWN_PROLOGUE_REVIEW){if(!window.__qaTitleDeck?.paused||window.__qaTitleDeck.src)throw Error('Title music was not released on leaving title');if(document.getElementById('title-screen').querySelectorAll('button').length!==2||document.getElementById('sound-button'))throw Error('Title clutter remains');if(!document.getElementById('replay-return').closest('#journey-options'))throw Error('Replay not moved to Options');const spoken=(window.__qaMediaInstances??[]).filter(a=>a.src.includes('intro-aliza-'));if(spoken.length!==1)throw Error('Narrator deck count');const prologue=document.getElementById('return-intro');if(!prologue)throw Error('Fresh introduction not shown');const buttons=[...prologue.querySelectorAll('button')],next=buttons[2];if(!prologue.textContent.includes('Iris Vale'))throw Error('Motivation missing');buttons[1].click();if(!prologue.classList.contains('motion-paused'))throw Error('Pause failed');if(!spoken[0].paused)throw Error('Narration did not pause');buttons[1].click();for(let n=0;n<3;n++)next.click();if(!prologue.textContent.includes('The second cup'))throw Error('Last plate missing');buttons[0].click();if(!prologue.textContent.includes('A road with no other end'))throw Error('Previous failed');next.click();next.click();if(document.getElementById('return-intro'))throw Error('Intro did not close');if(!spoken[0].paused||spoken[0].src)throw Error('Narration not released');document.getElementById('replay-return').click();if(!document.getElementById('return-intro'))throw Error('Replay missing');document.querySelector('[data-intro-skip]').click();if(document.getElementById('return-intro'))throw Error('Replay skip failed');console.log('PROLOGUE_CONTROLS_PASS');if(!process.env.TOWN_WEST_REVIEW)process.exit(0);}
 document.querySelector('[data-intro-skip]')?.click();
 clock=performance.now();
 // Periodically read the complete native surface to drain deferred commands.
 // Single-pixel reads alone can leave off-pixel work queued in the native addon.
 // Batched full reads and optional GC keep harness scratch buffers bounded.
 let flushed=0;
 async function frames(count=1){for(let n=0;n<count;n++){clock+=process.env.TOWN_WALK_CAMPAIGN?(window.__qaDt??.05)*1000:16;const callbacks=[...raf.values()];raf.clear();for(const f of callbacks)f(clock);const surface=document.getElementById('game-canvas')._nativeCanvas;if(surface&&(!(process.env.TOWN_WALK_CAMPAIGN||process.env.TOWN_LOGIC_SMOKE)||!window.__qaSkipDraw)){const full=process.env.TOWN_FULL_READBACK||++flushed%4===0;surface.getContext('2d').getImageData(0,0,full?surface.width:1,full?surface.height:1);}if(surface&&(!(process.env.TOWN_WALK_CAMPAIGN||process.env.TOWN_LOGIC_SMOKE)||!window.__qaSkipDraw)&&flushed%16===0)global.gc?.();await new Promise(r=>realTimeout(r,1));}}
 if(process.env.TOWN_ARSENAL_REVIEW){
  for(const e of d.enemies)e.dead=true;Object.assign(d.player,{x:50,y:60,stamina:100});
  const original={x:d.player.x,y:d.player.y};window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'d'}));window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:' '}));await frames(21);window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'d'}));window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:' '}));const travel=Math.hypot(d.player.x-original.x,d.player.y-original.y);if(travel<3||travel>4.5)throw Error('Outdoor dodge distance '+travel);await frames(40);
  const ammo=d.player.arsenal.pistol;d.input.mouse.rightClicked=true;await frames();if(d.player.arsenal.pistol!==ammo)throw Error('Outdoor pistol fired instantly');await frames(30);if(d.player.arsenal.pistol!==ammo-1)throw Error('Outdoor pistol did not commit');
  d.player.arsenal.bat=d.player.arsenal.shotgun=true;window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'i'}));await frames();const rack=document.getElementById('inv-arsenal');if(!rack||rack.querySelectorAll('[data-field-weapon]').length!==4)throw Error('Arsenal missing from satchel');rack.querySelector('[data-field-weapon=bat]').click();if(d.player.arsenal.melee!=='bat')throw Error('Satchel weapon selection failed');document.dispatchEvent(new window.CustomEvent('inv-close'));await frames();
  d.runtime.save();const saved=JSON.parse(window.localStorage.getItem(saveKey));if(saved.progress.arsenal.melee!=='bat'||saved.progress.arsenal.pistol!==ammo-1)throw Error('Arsenal save lost');console.log('ARSENAL_FIELD_CONTROLS_PASS',JSON.stringify({dodgeDistance:travel,ammo:saved.progress.arsenal.pistol,weapon:saved.progress.arsenal.melee}));if(errors.length)throw Error(errors.join('\n'));process.exit(0);
 }
 if(process.env.TOWN_BOSS_VISUAL_REVIEW){
  for(const key of ['medicine','records','police','firehouse','park','clinic-threshold'])d.runtime.journey.flags.add(key);
  for(const id of ['clinic','school','police','firehouse','park']){
   const {INTERIORS}=await import(root+'/world-art/interior-model.mjs');d.runtime.journey.interiors[id]={floor:INTERIORS[id].floors,bossUnlocked:true,bossSupplied:true,clues:[0,1,2],stages:[]};
   d.interior.enter(id);Object.assign(d.interior.active.pos,{x:18,y:12});d.runtime.journey.field.lampOn=true;
   const e=d.interior.floorData.enemies[0];e.timer=10;for(let n=0;n<22;n++)d.interior.update(.05,{keys:{},mouse:{}});e.mode='recover';e.timer=0;const surface=document.getElementById('game-canvas');d.input.mouse.x=surface.width/2+128*1.85;d.input.mouse.y=surface.height*.58+64*1.85;d.input.mouse.aimed=true;await frames(3);
   fs.writeFileSync(artifactDir+'/boss-'+id+'-warning.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));e.hp=e.maxHp*.45;e.timer=.03;await frames(3);fs.writeFileSync(artifactDir+'/boss-'+id+'-strike.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
   if(d.interior.shellStats.bytes>96*1024*1024)throw Error('Boss shell budget '+id);console.log('BOSS_VISUAL_PASS',id,JSON.stringify(d.interior.shellStats));d.interior.leave();
  }
  if(errors.length)throw Error(errors.join('\n'));console.log('BOSS_VISUAL_REVIEW_PASS');process.exit(0);
 }
 if(process.env.TOWN_WEST_REVIEW){
  for(const e of d.enemies)e.dead=true;
  fs.writeFileSync(artifactDir+'/world-map.json',JSON.stringify(d.map,null,2));if(process.env.TOWN_CITY_CONNECTIVITY_ONLY){console.log('CITY_CONNECTIVITY_ONLY_PASS');process.exit(0);}fs.writeFileSync(artifactDir+'/buildings.json',JSON.stringify(d.world.structures,null,2));
  const groundBakes=d.groundStats.bakes,architectureBakes=d.architectureStats.bakes,propBakes=d.streetPropStats.bakes;if(process.env.TOWN_ART_PLATE)d.camera.zoom=.75;
  for(const [label,x,y]of (process.env.TOWN_FINAL_TOWN_REVIEW?[['holdfast-exit',41,63],['ticket-office',50.5,70],['collection-office',55,70],['gate-home',39,67],['west-market',14,66],['clinic-entrance',86.25,49],['school-entrance',92.5,80],['police-entrance',8,77],['firehouse-entrance',8,94],['cbd',66,18],['rail-ward',35,95],['western-ground',24,59],...(process.env.TOWN_PERSPECTIVE_REVIEW?[['roxy',62.4,75.6],['town-hall',76.7,75.5],['pump-house',85.9,83.7],['rail-gantry',65,84.3],['pier',8,10.7],...(process.env.TOWN_STREET_LIFE_REVIEW?[['fracture-west',3,52],['fracture-south',14,97],['fracture-north',29,6],...d.streetDressing.props.filter(p=>p.kind==='barrel').map((p,i)=>['fire-yard-'+i,p.x,p.y])]:[])]:[])]:process.env.TOWN_SKYLINE_REVIEW?[['meridian-office',54,18],['meridian-apartments',66,18],['north-link',44,20],['rail-ward',35,95],['quarry-verge',6,58],['hospital-link',79,52]]:process.env.TOWN_GATE_REVIEW?[['holdfast-exit',41,63],['old-house',39,67],['bakery',26,71],['records',41,71],['south-east-join',57,71],['west-ground',24,59]]:[['west-homes',14,30],['cedar-edge',10,52],['west-market',14,66],['west-police',14,77],['west-firehouse',14,92],['compact-frontage',29,61]])){Object.assign(d.player,{x,y,invulnTimer:999});Object.assign(d.camera,{x:(x-y)*32,y:(x+y)*16,targetX:(x-y)*32,targetY:(x+y)*16});if(process.env.TOWN_ART_PLATE){d.camera.y-=350;d.camera.targetY-=350;}await frames(2);fs.writeFileSync(artifactDir+'/'+label+'.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));}
  if(errors.length)throw Error(errors.join('\n'));if(process.env.TOWN_SURFACE_CACHE_REVIEW&&d.groundStats.bakes!==groundBakes)throw Error('Ground rebaked while moving between districts');if(process.env.TOWN_SURFACE_CACHE_REVIEW&&(d.architectureStats.bakes!==architectureBakes||d.streetPropStats.bakes!==propBakes))throw Error('Architecture or props rebaked while traversing warmed town');console.log('SURFACE_STATS',JSON.stringify(d.groundStats));console.log('ARCHITECTURE_STATS',JSON.stringify(d.architectureStats));console.log('PROP_STATS',JSON.stringify(d.streetPropStats));console.log('WEST_REVIEW_PASS');process.exit(0);
 }
 if(process.env.TOWN_IDENTITY_REVIEW){
  const {interiorClear}=await import(root+'/world-art/interior-model.mjs');
  for(const [id,n,x,y]of [['clinic',0,17,5],['school',1,19,5],['police',0,5,6],['police',1,24,6],['firehouse',0,7,6],['firehouse',1,24,5],['park',1,7,6]]){if(!d.interior.enter(id))throw Error('Identity entrance failed '+id);d.interior.active.floor=n;const f=d.interior.floorData;let safe={x,y};if(!interiorClear(f,x,y)){safe=null;for(let radius=.25;radius<=3&&!safe;radius+=.25)for(let i=0;i<16;i++){const a=x+Math.cos(i*Math.PI/8)*radius,b=y+Math.sin(i*Math.PI/8)*radius;if(interiorClear(f,a,b)){safe={x:a,y:b};break;}}}if(!safe)throw Error('Review position blocked '+id);Object.assign(d.interior.active.pos,safe);d.input.mouse.aimed=true;d.input.mouse.x=window.innerWidth*.55;d.input.mouse.y=window.innerHeight*.42;await frames(2);const stats=d.interior.shellStats;if(stats.bytes+d.interior.flashlight.maskBytes>96*1024*1024)throw Error('Identity shell budget exceeded '+id);fs.writeFileSync(artifactDir+'/'+id+'-'+n+'.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));console.log('IDENTITY_VIEW',JSON.stringify({id,n,bytes:stats.bytes+d.interior.flashlight.maskBytes,props:stats.propSprites}));d.interior.leave();}
  if(errors.length)throw Error(errors.join('\n'));console.log('IDENTITY_REVIEW_PASS');process.exit(0);
 }
 if(process.env.TOWN_CONTROLS_REVIEW){
  d.greyline.knobs.eco.stamDrain=2;
  for(const [method,key,base]of [['predatoryMotion','predatory',18],['adaptiveSnare','snare',15],['reclamation','reclaim',20],['attack',null,8]]){d.player.stamina=base;d.player.state='idle';d.player.attackCooldown=0;if(key)d.player.cooldowns[key]=0;d.player[method]();if(d.player.stamina!==base||(key&&d.player.cooldowns[key]!==0))throw Error('Modified stamina guard failed '+method);}
  d.player.stamina=100;d.player.potions=0;d.input.keys={c:true};await frames();if(d.player.actionState.active?.key==='predatory'||d.player.dashTimer>0)throw Error('Empty care triggered a dash');
  const zones=d.player.reclaimZones.length;d.player.ammo=0;d.input.keys={r:true};await frames();if(!d.player.reloading||d.player.reclaimZones.length!==zones||d.player.actionState.active?.key==='reclaim')throw Error('Reload also cast Reclamation');
  console.log('TOWN_CONTROLS_REVIEW_PASS');process.exit(0);
 }
 if(process.env.TOWN_WALK_CAMPAIGN){await require('./walk-town-campaign.cjs')({d,window,document,frames,root,artifactDir,errors});process.exit(0);}
 if(process.env.TOWN_CITY_REVIEW){
  const {MAP_STOPS,cityMapSVG}=await import(root+'/world-art/world-map.mjs');
  const clear=(x,y)=>[[0,0],[.22,0],[-.22,0],[0,.22],[0,-.22]].every(([dx,dy])=>!d.blocked(x+dx,y+dy));
  const queue=[[100,120]],seen=new Set(['100,120']);for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,key=a+','+b;if(a<0||b<0||a>200||b>200||seen.has(key)||!clear(a/2,b/2))continue;seen.add(key);queue.push([a,b]);}}
  for(const p of MAP_STOPS)if(!queue.some(([x,y])=>Math.hypot(x/2-p.x,y/2-p.y)<1.1))throw Error('Disconnected quest location: '+p.name);
  console.log('CITY_CONNECTIVITY_PASS',JSON.stringify({buildings:d.world.structures.length,newBuildings:d.finish.city.structures.length,reachable:seen.size,stops:MAP_STOPS.length}));
  fs.writeFileSync(artifactDir+'/world-map.json',JSON.stringify(d.map,null,2));if(process.env.TOWN_CITY_CONNECTIVITY_ONLY){console.log('CITY_CONNECTIVITY_ONLY_PASS');process.exit(0);}fs.writeFileSync(artifactDir+'/world-map.svg',cityMapSVG(d.map));
  const mapKey=()=>document.dispatchEvent(Object.assign(new window.Event('keydown',{bubbles:true}),{key:'m'}));mapKey();if(document.getElementById('city-map').hidden)throw Error('Map did not open');const before={x:d.player.x,y:d.player.y},timer=d.enemies[0]?.stateTimer;await frames(3);if(d.enemies[0]?.stateTimer!==timer)throw Error('Exterior map did not pause');mapKey();if(!document.getElementById('city-map').hidden)throw Error('Map did not close');console.log('CITY_MAP_EXTERIOR_PAUSE_PASS');
  for(const e of d.enemies)e.dead=true;
  for(const [label,x,y]of [['meridian-cbd',54,18],['west-market',29,71],['hospital-row',76,50],['rail-ward',35,95],['reservoir-road',29,9],['fracture-east',97,61],['fracture-south',78,97]]){Object.assign(d.player,{x,y,invulnTimer:999});Object.assign(d.camera,{x:(x-y)*32,y:(x+y)*16,targetX:(x-y)*32,targetY:(x+y)*16});await frames(2);fs.writeFileSync(artifactDir+'/'+label+'.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));}
  for(const id of ['briefing','medicine','records','police','firehouse'])d.runtime.journey.flags.add(id);
  for(const [id,type]of Object.entries({school:'absentee',police:'redactor',firehouse:'backdraft',park:'usher'})){
   if(!d.interior.enter(id))throw Error('New monster interior entry failed '+id);const f=d.interior.floorData,e=f.enemies[0];if(e.type!==type)throw Error('Wrong monster family');Object.assign(d.interior.active.pos,{x:15,y:12});for(const other of f.enemies)if(other!==e)other.hp=0;Object.assign(e,{x:17.2,y:12,mode:'windup',timer:.9,windup:1.1});d.interior.update(.01,{keys:{},mouse:{}});await frames(2);
   const cv=document.getElementById('game-canvas');const px=cv.width*.5+160,py=cv.height*.58+30;document.getElementById('ui-overlay').dispatchEvent(Object.assign(new window.Event('pointermove',{bubbles:true}),{clientX:px*1440/cv.width,clientY:py*900/cv.height}));await frames(2);fs.writeFileSync(artifactDir+'/'+type+'-tell.webp',cv._nativeCanvas.toBuffer('image/webp'));
   mapKey();if(document.getElementById('city-map').hidden)throw Error('Map unavailable indoors');const timer=e.timer;await frames(3);if(e.timer!==timer)throw Error('Interior map did not pause');mapKey();
   Object.assign(e,{mode:'charge',timer:.3,aim:{...d.interior.active.pos},attackPulse:.28});await frames(2);fs.writeFileSync(artifactDir+'/'+type+'-attack.webp',cv._nativeCanvas.toBuffer('image/webp'));
   const bytes=d.interior.shellStats.bytes+d.interior.flashlight.maskBytes;if(bytes>96*1024*1024)throw Error('New creature exceeded accounted interior surface budget');console.log('INSTITUTION_MONSTER_PASS',JSON.stringify({id,type,hp:e.hp,bytes}));d.interior.leave();
  }
  console.log('CITY_REVIEW_ERRORS',JSON.stringify(errors));if(errors.length)throw Error('City review errors');console.log('CITY_REVIEW_PASS');process.exit(0);
 }
 if(process.env.TOWN_TRAVERSE){
  for(const id of ['briefing','holdfast-gate','chapel-road','market-turn','delivery-bag','clinic-threshold','medicine','first-return'])d.runtime.journey.flags.add(id);d.runtime.sync(true);
  const route=[[50,60],[39,61],[41,63],[44,67],[50,67],[58,67],[64,67],[72,67],[72,71],[66,71],[60,71],[54,71],[48,71],[44,71],[38,71],[30,71],[20,71],[14,76],[14,83],[24,83],[34,83],[44,83],[54,83],[54,76],[54,71]];
  await frames(12);
  const initial=window.__traverseBakes??0,samples=[],legs=[],slowFrames=[],stageSamples={};let previous=route[0],peakRss=process.memoryUsage().rss;
  for(const target of route.slice(1,process.env.TOWN_TRAVERSE_SHORT?9:undefined)){const n=Math.max(1,Math.ceil(Math.hypot(target[0]-previous[0],target[1]-previous[1])/.8)),times=[];
   for(let i=1;i<=n;i++){Object.assign(d.player,{x:previous[0]+(target[0]-previous[0])*i/n,y:previous[1]+(target[1]-previous[1])*i/n,invulnTimer:999});const t=performance.now();await frames();const elapsed=performance.now()-t;peakRss=Math.max(peakRss,process.memoryUsage().rss);times.push(elapsed);const stages={};let last=t;for(const [k,v]of Object.entries(window.__townFrameCosts??{})){const ms=v-last;stages[k]=+ms.toFixed(2);(stageSamples[k]??=[]).push(ms);last=v;}if(elapsed>130)slowFrames.push({x:d.player.x,y:d.player.y,elapsed:+elapsed.toFixed(2),stages});}
   legs.push({to:target,maxMs:+Math.max(...times).toFixed(2),firstFrameMs:+times[0].toFixed(2)});samples.push(...times);previous=target;
  }
  samples.sort((a,b)=>a-b);console.log('TOWN_TRAVERSE',JSON.stringify({frames:samples.length,peakRssBytes:peakRss,medianMs:+samples[Math.floor(samples.length*.5)].toFixed(2),p95Ms:+samples[Math.floor(samples.length*.95)].toFixed(2),maxMs:+samples.at(-1).toFixed(2),coldGroundBakes:(window.__traverseBakes??0)-initial,preparedGroundBytes:d.groundStats?.bytes,legs,slowFrames,stageTimes:Object.fromEntries(Object.entries(stageSamples).map(([key,a])=>{a.sort((a,b)=>a-b);return[key,{medianMs:+a[Math.floor(a.length*.5)].toFixed(2),p95Ms:+a[Math.floor(a.length*.95)].toFixed(2)}];}))}));process.exit(0);
 }
 if(process.env.TOWN_BENCH){
  if(process.env.TOWN_BENCH_OPENING){for(const id of ['briefing','holdfast-gate','chapel-road','market-turn','delivery-bag','clinic-threshold'])d.runtime.journey.flags.add(id);d.runtime.sync(true);}
  const samples=[];
  for(const [x,y]of (process.env.TOWN_BENCH_POINT?[JSON.parse(process.env.TOWN_BENCH_POINT)]:process.env.TOWN_BENCH_CARS?[[57,20],[92,42],[89,61]]:process.env.TOWN_BENCH_WALLS?[[50,60],[40,63],[50,65],[64,52]]:process.env.TOWN_BENCH_URBAN?[[14,77],[14,92],[54,20],[94,79]]:process.env.TOWN_BENCH_BLOCKS?[[44,71],[62,71],[68,67],[31,83]]:process.env.TOWN_BENCH_CITY?[[50,60],[23,36],[72,20],[80,36],[74,49],[74,61]]:[[50,60],[72,20],[80,36],[74,61]])){
   Object.assign(d.player,{x,y,invulnTimer:999});await frames(process.env.TOWN_BENCH_SHORT?3:12);
   const costs={};const times=[];for(let i=0;i<(process.env.TOWN_BENCH_SHORT?8:30);i++){const t=performance.now();await frames();times.push(performance.now()-t);let last;for(const [k,v]of Object.entries(window.__townFrameCosts||{})){if(last!==undefined)costs[k]=(costs[k]||0)+(v-last)/(process.env.TOWN_BENCH_SHORT?8:30);last=v;}}
   if(process.env.TOWN_BENCH_IMAGES){fs.mkdirSync(process.env.TOWN_BENCH_IMAGES,{recursive:true});fs.writeFileSync(`${process.env.TOWN_BENCH_IMAGES}/scene-${x}-${y}.webp`,document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));}
   times.sort((a,b)=>a-b);samples.push({x,y,visibleStructures:window.__qaVisibleStructures,architecture:d.architectureStats,medianMs:+times[Math.floor(times.length*.5)].toFixed(2),p95Ms:+times[Math.floor(times.length*.95)].toFixed(2),costs});
  }
  console.log('TOWN_BENCH',JSON.stringify(samples));process.exit(0);
 }
 await frames(8);
 if(!d.runtime.journey.complete){window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'e'}));await frames(2);window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'e'}));if(!d.runtime.journey.flags.has('briefing'))throw Error('Briefing did not complete through E input');}
 if(d.runtime.reading){if(document.getElementById('town-reading').style.display!=='flex')throw Error('Opening note not visible');const t=d.enemies[0]?.stateTimer;await frames(2);if(d.enemies[0]?.stateTimer!==t)throw Error('Reading did not pause simulation');document.getElementById('town-reading').querySelector('button').click();}

 if(process.env.TOWN_CLIP_REVIEW){
  d.runtime.journey.flags.add('clinic-threshold');d.runtime.journey.flags.add('medicine');d.runtime.journey.flags.add('records');d.interior.enter('clinic');
  const cv=document.getElementById('game-canvas');
  for(const [floor,x,y,angle,label]of [[0,10,12,0,'corridor-east'],[0,10,12,.7,'corridor-wall'],[0,5,5,.2,'reception-desks'],[1,17,12,0,'isolation-door'],[1,17,12,1.25,'isolation-front'],[1,4,5,.4,'ward-beds'],[1,26,5,2.5,'observation']]){
   d.interior.active.floor=floor;Object.assign(d.interior.active.pos,{x,y});for(const enemy of d.interior.floorData.enemies)enemy.hp=0;d.player.health=100;d.interior.update(.9,{keys:{},mouse:{}});await frames();const px=cv.width*.5+300*Math.cos(angle),py=cv.height*.58-24*d.interior.zoom+300*Math.sin(angle);document.getElementById('ui-overlay').dispatchEvent(Object.assign(new window.Event('pointermove',{bubbles:true}),{clientX:px*1440/cv.width,clientY:py*900/cv.height}));await frames(2);
   fs.writeFileSync(artifactDir+'/'+label+'.webp',cv._nativeCanvas.toBuffer('image/webp'));const l=d.interior.flashlight,bytes=d.interior.shellStats.bytes+l.maskBytes;if(l.wallFaces>32||l.propMasks>24||bytes>96*1024*1024)throw Error('Clipping review exceeded surface or light budget');console.log('CLIP_REVIEW',JSON.stringify({label,light:l,bytes}));
  }
  console.log('ENGINE_ERRORS',JSON.stringify(errors));if(errors.length)throw Error(errors.join('\n'));console.log('CLIPPING_REVIEW_PASS');process.exit(0);
 }
 if(process.env.TOWN_LANTERN_REVIEW){
  for(const id of ['briefing','medicine','records','police','firehouse'])d.runtime.journey.flags.add(id);Object.assign(d.player,{x:13,y:13,invulnTimer:999});Object.assign(d.camera,{x:0,y:416,targetX:0,targetY:416});await frames(3);fs.writeFileSync(artifactDir+'/lantern-pier-exterior.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
  if(!d.interior.enter('park'))throw Error('Park entry failed');const cv=document.getElementById('game-canvas');for(let floor=0;floor<3;floor++){d.interior.active.floor=floor;Object.assign(d.interior.active.pos,{x:6,y:5});for(const e of d.interior.floorData.enemies)e.hp=0;d.interior.update(.9,{keys:{},mouse:{}});await frames(2);const px=cv.width*.5+260,py=cv.height*.58-24*d.interior.zoom+60;document.getElementById('ui-overlay').dispatchEvent(Object.assign(new window.Event('pointermove',{bubbles:true}),{clientX:px*1440/cv.width,clientY:py*900/cv.height}));await frames(2);fs.writeFileSync(artifactDir+'/lantern-pier-area-'+floor+'.webp',cv._nativeCanvas.toBuffer('image/webp'));if(d.interior.shellStats.bytes+d.interior.flashlight.maskBytes>96*1024*1024)throw Error('Park surface budget exceeded');}
  if(errors.length)throw Error(errors.join('\n'));console.log('LANTERN_PIER_REVIEW_PASS');process.exit(0);
 }
 if(process.env.TOWN_CASEBOOK){
  d.progression.level=6;d.progression.skillPoints=5;
  window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'p'}));await frames(2);window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'p'}));
  const tree=document.getElementById('upgrade-skills');if(tree.querySelectorAll('[data-node]').length!==30)throw Error('Insight tree did not render thirty nodes');
  tree.querySelector('[data-node="predatory:1"]').click();tree.querySelector('.tree-detail button').click();if(d.progression.skillUpgrades.predatory.level!==1||d.progression.skillPoints!==4)throw Error('Tree investment did not reach live progression');
  tree.querySelector('[data-node="shadow:3"]').click();if(!tree.querySelector('.tree-detail button').disabled)throw Error('Locked insight has an active purchase');
  if(document.querySelectorAll('.tree-links path').length<12)throw Error('Prerequisite connectors missing');
  tree.querySelector('[data-node="sidestep:1"]').click();tree.querySelector('.tree-detail button').click();if(d.progression.skillUpgrades.sidestep.level!==1)throw Error('New discipline did not unlock');
  tree.querySelector('.tree-detail button:last-child').click();if(d.progression.loadout[0]!=='sidestep')throw Error('New active ability did not bind through the illustrated UI');
  fs.writeFileSync(artifactDir+'/insight-panel.html',document.getElementById('upgrade-panel').outerHTML);
  document.dispatchEvent(new window.CustomEvent('upgrade-close'));
  const beforeStep={x:d.player.x,y:d.player.y};d.player.stamina=100;window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'1'}));await frames();window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'1'}));if(d.player.cooldowns.sidestep<=0||Math.hypot(d.player.x-beforeStep.x,d.player.y-beforeStep.y)<.2)throw Error('Bound outdoor specialist did not execute');
  d.runtime.journey.flags.add('records');d.runtime.journey.flags.add('clinic-threshold');if(!d.interior.enter('clinic'))throw Error('Clinic entry failed');Object.assign(d.interior.active.pos,{x:5,y:5});d.player.health=60;d.player.stamina=100;await frames(3);
  window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'3'}));await frames();window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'3'}));
  if(d.interior.techniqueStats.zones!==1||d.player.cooldowns.reclaim<=0)throw Error('Indoor Reclamation key did not create a real zone/cooldown');await frames(90);if(d.player.health<=60)throw Error('Indoor Reclamation failed to heal Aliza');
  if(d.interior.atmosphereStats.lamps===0||d.interior.atmosphereStats.lamps>4||d.interior.atmosphereStats.extraSurfaceBytes!==0)throw Error('Room lighting exceeded budget');
  const indoorStart={...d.interior.active.pos};d.player.cooldowns.sidestep=0;window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'1'}));await frames();window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'1'}));if(d.player.cooldowns.sidestep<=0||Math.hypot(d.interior.active.pos.x-indoorStart.x,d.interior.active.pos.y-indoorStart.y)<.2)throw Error('Bound indoor specialist did not execute');
  const door=d.interior.doors.find(q=>!q.jammed&&!q.key);Object.assign(d.interior.active.pos,{x:door.x+1,y:door.y+1.6});d.interior.interact();if(door.state!=='open')throw Error('Runtime door did not open');d.interior.interact();if(door.state!=='closed')throw Error('Runtime door did not close');if(!d.runtime.journey.interiors.clinic.doors[door.id]?.tested)throw Error('Door testing did not reach saved journey');
  Object.assign(d.interior.active.pos,{x:5,y:5});await frames(2);
  const bytes=d.interior.shellStats.bytes+d.interior.flashlight.maskBytes;if(bytes>96*1024*1024)throw Error('Casebook effects exceeded surface budget');
  fs.writeFileSync(artifactDir+'/clinic-lamps.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
  console.log('CASEBOOK_UI_AND_SKILLS_PASS',JSON.stringify({nodes:30,connectors:document.querySelectorAll('.tree-links path').length,points:d.progression.skillPoints,health:d.player.health,techniques:d.interior.techniqueStats,atmosphere:d.interior.atmosphereStats,bytes}));
  console.log('ENGINE_ERRORS',JSON.stringify(errors));if(errors.length)throw Error(errors.join('\n'));process.exit(0);
 }
 if(process.env.TOWN_PRESSURE){
  const {bodyClear,hubSafe}=await import(root+'/world-art/town-encounters.mjs');
  for(const id of ['holdfast-gate','chapel-road','market-turn','delivery-bag','clinic-threshold','medicine','first-return'])d.runtime.journey.flags.add(id);
  for(const e of d.enemies)e.dead=true;
  Object.assign(d.player,{x:34,y:83,health:100,stamina:100,ammo:12});
  if(!process.env.TOWN_PRESSURE_INDOOR){
  const camera=()=>{const p=d.player;Object.assign(d.camera,{x:(p.x-p.y)*32,y:(p.x+p.y)*16,targetX:(p.x-p.y)*32,targetY:(p.x+p.y)*16});};camera();
  for(let i=0;i<270;i++)d.tick(.1);
  let warning=false,spawn=null;
  for(let i=0;i<240&&!spawn;i++){
   window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:Math.floor(i/3)%2?'a':'d'}));
   window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:Math.floor(i/3)%2?'d':'a'}));
   d.player.update(.1,.1);camera();if(i%4===0)d.player.shootGun();d.tick(.1);warning||=!!d.runtime.director.pending;spawn=d.enemies.find(e=>e.pressureSpawn&&!e.dead);
  }
  window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'a'}));window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'d'}));
  if(!warning||!spawn)throw Error('Actual movement/fire hooks did not produce a warned town encounter: '+JSON.stringify({pressure:d.runtime.director.pressure,turns:d.runtime.director.turns,shots:d.runtime.director.shots,player:{x:d.player.x,y:d.player.y}}));
  if(!bodyClear(spawn.x,spawn.y,d.blocked)||hubSafe(spawn)||Math.hypot(spawn.x-d.player.x,spawn.y-d.player.y)<5.5||spawn.stunTimer<=0)throw Error('Unsafe town pressure placement');
  const from={x:spawn.x,y:spawn.y};for(let i=0;i<35;i++)d.tick(.1);if(Math.hypot(spawn.x-from.x,spawn.y-from.y)<.2)throw Error('Town stalker failed to investigate the noise');
  const gain={xp:d.progression.insightTotal,gold:d.economy.gold,burden:d.player.burden,drops:d.drops.length,defeated:d.runtime.journey.defeated.size};spawn.takeDamage(1000000,d.player.x,d.player.y,'probe');if(d.progression.insightTotal!==gain.xp||d.economy.gold!==gain.gold||d.player.burden!==gain.burden||d.drops.length!==gain.drops||d.runtime.journey.defeated.size!==gain.defeated)throw Error('Pressure actor generated farmable rewards');
  console.log('TOWN_PRESSURE_PASS',JSON.stringify({sequence:d.runtime.director.sequence,cooldown:d.runtime.director.cooldown}));
  }const baselineSequence=d.runtime.director.sequence;
  d.runtime.journey.flags.add('records');d.interior.enter('clinic');Object.assign(d.interior.active.pos,{x:10,y:12});await frames(2);
  d.player.ammo=d.player.maxAmmo;const axis=d.greyline.value;const f=d.interior.floorData,foe=f.enemies[0],base=foe.hp,ammo=d.player.ammo;
  Object.assign(d.interior.active.pos,{x:foe.x-1,y:foe.y});const cv=document.getElementById('game-canvas'),px=(cv.width*.5+32*d.interior.zoom)*1440/cv.width,py=(cv.height*.58+16*d.interior.zoom-40*d.interior.zoom)*900/cv.height;
  document.getElementById('ui-overlay').dispatchEvent(Object.assign(new window.Event('pointermove',{bubbles:true}),{clientX:px,clientY:py}));
  cv.dispatchEvent(Object.assign(new window.Event('pointerdown',{bubbles:true}),{button:2,clientX:px,clientY:py}));await frames();cv.dispatchEvent(Object.assign(new window.Event('pointerup',{bubbles:true}),{button:2,clientX:px,clientY:py}));
  if(foe.hp<=0||foe.hp>=base||d.player.ammo!==ammo-1)throw Error('Clinic still one-shot or lost damage: '+JSON.stringify({base,hp:foe.hp,ammo,before:d.player.ammo}));
  await frames(6);if(Math.abs(d.greyline.value-axis)<1e-7)throw Error('Greyline did not update inside clinic');
  console.log('CLINIC_RESISTANCE_PASS',JSON.stringify({before:base,after:foe.hp}));
  // Release the native addon's global image cache after the exterior fixture.
  // Actual image objects and authored engine surfaces remain live.
  clearAllCache();global.gc?.();
  for(const e of f.enemies)e.hp=0;const opened=f.doors[0];Object.assign(d.interior.active.pos,{x:opened.x+1,y:opened.y+1.6});d.interior.interact();if(opened.state!=='open')throw Error('Pressure route room did not open through E interaction');Object.assign(d.interior.active.pos,{x:10,y:12});
  for(let i=0;i<1050;i++){d.interior.update(.1,{keys:{},mouse:{}});if(process.env.TOWN_MEMORY_TRACE&&i%100===0)console.log('PRESSURE_MEMORY',i,process.memoryUsage().rss);}
  let inner=false;for(let i=0;i<270&&!inner;i++){const fire=i%4===0;if(d.player.ammo===0)d.interior.update(.1,{keys:{r:true},mouse:{}});d.interior.update(.1,{keys:Math.floor(i/3)%2?{a:true}:{d:true},mouse:{rightClicked:fire}});inner=f.enemies.some(e=>e.pressureSpawn&&e.hp>0);}
  if(!inner)throw Error('Clinic pressure did not stage an encounter: '+JSON.stringify({pressure:d.runtime.director.pressure,turns:d.runtime.director.turns,shots:d.runtime.director.shots,pos:d.interior.active.pos}));
  const added=f.enemies.find(e=>e.pressureSpawn&&e.hp>0);if(added.hp<=28||added.emerge<=0)throw Error('Interior spawn lost resistance/grace');
  d.runtime.save();const saved=JSON.parse(window.localStorage.getItem(saveKey));if(saved.director.used['clinic:0']!==1||saved.director.sequence!==baselineSequence+1)throw Error('Director budget not saved');
  if(process.env.TOWN_MEMORY_TRACE)console.log('PRESSURE_SPAWN_MEMORY',process.memoryUsage().rss);
  const fromInside={x:added.x,y:added.y};if(process.env.TOWN_PRESSURE_SIMULATION){for(let i=0;i<30;i++)d.interior.update(.1,{keys:{},mouse:{}});}else{await frames(150);const costs=[];for(let i=0;i<30;i++){const start=performance.now();await frames();costs.push(performance.now()-start);}costs.sort((a,b)=>a-b);if(d.interior.shellStats.bytes+d.interior.flashlight.maskBytes>96*1024*1024)throw Error('Pressure encounter exceeded interior cache budget');console.log('PRESSURE_RENDER_BUDGET',JSON.stringify({medianMs:costs[15],p95Ms:costs[28],actors:f.enemies.length,bytes:d.interior.shellStats.bytes+d.interior.flashlight.maskBytes}));}
  if(Math.hypot(added.x-fromInside.x,added.y-fromInside.y)<.1)throw Error('Clinic stalker failed to investigate the noise');
  await frames(2);fs.writeFileSync(artifactDir+'/clinic-pressure.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
  console.log('CLINIC_PRESSURE_PASS',JSON.stringify({added:added.type,hp:added.hp,used:saved.director.used,sequence:saved.director.sequence}));process.exit(0);
 }
 if(process.env.TOWN_FINISH){
  const {outsideTown,finishingLots}=await import(root+'/world-art/town-finish.mjs');
  if(d.finish.homes.length!==finishingLots().length)throw Error('Finishing lots rejected: '+d.finish.rejected);
  for(const home of [...d.finish.homes,...d.finish.city.structures,...d.world.structures.filter(s=>['birch-provisions','birch-repairs'].includes(s.id))])for(let i=1;i<home.path.length;i++){const a=home.path[i-1],b=home.path[i];for(let n=0;n<=80;n++)for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])if(d.blocked(a.x+(b.x-a.x)*n/80+dx,a.y+(b.y-a.y)*n/80+dy))throw Error('New door route blocked: '+home.id+' at '+(a.x+(b.x-a.x)*n/80+dx)+','+(a.y+(b.y-a.y)*n/80+dy));}
  for(let n=0;n<=100;n+=.5)for(const p of [[0,n],[99,n],[n,3],[n,99]])if(!outsideTown(...p)||!d.blocked(...p))throw Error('Perimeter escape');
  const scenes=[['reservoir-mews',82.7,10.2],['birch-cottages',61,33.5],['westgate',14,83],['reservoir',29,6.5],['quarry',3.5,52],['ridge',97,61],['railcut',78,97]];
  for(const e of d.enemies)e.dead=true;
  for(const [name,x,y]of scenes){Object.assign(d.player,{x,y,invulnTimer:999});Object.assign(d.camera,{x:(x-y)*32,y:(x+y)*16,targetX:(x-y)*32,targetY:(x+y)*16});await frames(2);fs.writeFileSync(artifactDir+'/'+name+'.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));}
  if(d.fogStats.bytes>256*160*4)throw Error('Fog budget exceeded');
  console.log('TOWN_FINISH_PASS',JSON.stringify({homes:d.finish.homes.length,edges:d.finish.edges.length,fog:d.fogStats,ground:d.groundStats}));process.exit(0);
 }
 if(process.env.TOWN_NIGHT){
  const {FIELD_FINDS}=await import(root+'/world-art/field-evidence.mjs');
  for(const e of d.enemies)e.dead=true;
  for(const find of FIELD_FINDS){
   for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])if(d.blocked(find.x+dx,find.y+dy))throw Error('Evidence body blocked: '+find.id+' at '+find.x+','+find.y);
   Object.assign(d.player,{x:find.x,y:find.y,invulnTimer:999});await frames(2);
   if(find.id==='courier-key')fs.writeFileSync(artifactDir+'/field-key.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
   for(let i=0;i<4&&!d.runtime.journey.field.found.includes(find.id);i++){d.interact();d.runtime.closeReading();}
   if(!d.runtime.journey.field.found.includes(find.id))throw Error('Evidence unreachable through E: '+find.id);
  }
  Object.assign(d.player,{x:50,y:60});d.interact();d.runtime.closeReading();if(!d.runtime.journey.field.complete)throw Error('Optional case return missing');
  d.runtime.journey.flags.add('medicine');d.runtime.journey.flags.add('records');
  for(const id of ['clinic','school']){
   d.interior.enter(id);Object.assign(d.interior.active.pos,{x:10,y:11});await frames(2);
   if(!d.interior.flashlight.on)throw Error('Starter torch unavailable');
   document.getElementById('ui-overlay').dispatchEvent(Object.assign(new window.Event('pointermove',{bubbles:true}),{clientX:1250,clientY:450}));await frames();
   const aimed=d.interior.flashlight.angle;if(Math.abs(aimed)>.12)throw Error('HUD blocked independent mouse aim');
   const beforeAimMove={...d.interior.active.pos};window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'a'}));await frames(3);window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'a'}));if(Math.abs(d.interior.flashlight.angle-aimed)>.01)throw Error('Movement overwrote pointer aim');if(Math.hypot(d.interior.active.pos.x-beforeAimMove.x,d.interior.active.pos.y-beforeAimMove.y)<.02)throw Error('Aim movement test did not move Aliza');
   document.getElementById('ui-overlay').dispatchEvent(Object.assign(new window.Event('pointermove',{bubbles:true}),{clientX:150,clientY:450}));await frames();if(Math.abs(d.interior.flashlight.angle)<3)throw Error('Torch did not aim backwards');

   fs.writeFileSync(artifactDir+'/'+id+'-torch-on.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
   window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'f'}));await frames(3);
   if(d.interior.flashlight.on)throw Error('F hold retriggered torch');
   fs.writeFileSync(artifactDir+'/'+id+'-torch-off.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
   window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'f'}));await frames();
   if(d.runtime.journey.serialize().field.lampOn!==false)throw Error('Torch setting not saved');
   window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'f'}));await frames();window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'f'}));await frames();
   if(!d.interior.flashlight.on)throw Error('F release/repress lost');
   if(d.interior.shellStats.bytes+d.interior.flashlight.maskBytes>96*1024*1024)throw Error('Interior lighting exceeded combined cache budget');
   console.log('NIGHT_LIGHT',JSON.stringify({id,light:d.interior.flashlight,shell:d.interior.shellStats}));
   d.interior.leave();
  }
  d.runtime.save();fs.writeFileSync(artifactDir+'/night-save.json',window.localStorage.getItem(saveKey));
  console.log('NIGHT_WALK_PASS',JSON.stringify(d.runtime.journey.field));process.exit(0);
 }
 if(process.env.TOWN_PRESENTATION){
  const {modernAssetPaths}=await import(root+'/world-art/modern-asset-paths.mjs');
  for(const file of Object.values(modernAssetPaths))await loadImage(path.join(root,file));
  const start={x:d.player.x,y:d.player.y};
  for(const npc of d.world.npcs){
   Object.assign(d.player,{x:npc.x,y:npc.y});await frames(2);
   window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'e'}));await frames(2);window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'e'}));
   if(!document.getElementById('dialogue-box').classList.contains('visible'))throw Error('NPC dialogue unavailable: '+npc.id);
   if(document.getElementById('dialogue-speaker').textContent!==npc.name)throw Error('Wrong NPC speaker');
   const timer=d.enemies[0]?.stateTimer;await frames(2);if(d.enemies[0]?.stateTimer!==timer)throw Error('Dialogue simulation did not pause');
   document.dispatchEvent(new window.CustomEvent('dialogue-dismiss'));
   if(document.getElementById('dialogue-speaker').textContent!=='Aliza')throw Error('Aliza reply missing: '+npc.id);
   document.dispatchEvent(new window.CustomEvent('dialogue-dismiss'));
   if(document.getElementById('dialogue-box').classList.contains('visible'))throw Error('NPC conversation did not close');
   if(npc.id==='mender'){if(!document.getElementById('shop-panel').classList.contains('visible'))throw Error('Sable trade lost');document.dispatchEvent(new window.CustomEvent('shop-close'));}
  }
  Object.assign(d.player,start);console.log('PRESENTATION_PASS',Object.keys(modernAssetPaths).length,'LOCAL_ASSETS 5_NPC_EXCHANGES SABLE_TRADE');
 }

 async function defeatInteriorBoss(){
  if(!d.interior?.floorData?.bossArena)return;
  const name=d.interior.active.id,{hazardContains}=await import(root+'/world-art/institution-bosses.mjs'),f=d.interior.floorData,boss=f.enemies[0];
  if(d.runtime.journey.interiors[name]?.complete&&!d.interior.active.complete)throw Error('Boss gate awarded record early');
  const supplied=JSON.stringify(d.player.arsenal);d.interior.leave();d.interior.enter(name);if(JSON.stringify(d.player.arsenal)!==supplied)throw Error('Boss supplies farmed by reentry');
  let e=d.interior.floorData.enemies[0],warnings=0,phase2=false;const modes=new Set();
  // Scripted arena mechanics check: positions are placed deliberately; damage uses the real action queue.
  // This verifies wiring and resources, not human combat balance or navigation.
  for(let i=0;i<7000&&e.hp>0;i++){
   const q=d.interior.active.pos;let p={x:e.x-1,y:e.y};
   if(e.mode==='windup'||e.mode==='strike'){
    const candidates=[{x:6,y:6},{x:9,y:19},{x:26,y:7},{x:26,y:20},{x:14,y:9}];p=candidates.find(p=>d.interior.floorData.cells[Math.floor(p.y)*32+Math.floor(p.x)]&&e.hazards.every(h=>!hazardContains(h,p))&&Math.hypot(p.x-e.x,p.y-e.y)>3)??candidates[0];
   }
   Object.assign(q,p);const dx=e.x-q.x,dy=e.y-q.y,surface=document.getElementById('game-canvas'),mouse={aimed:true,x:surface.width/2+(dx-dy)*32*1.85,y:surface.height*.58+(dx+dy)*16*1.85-6};
   if(e.mode==='recover'&&i%12===0)mouse.clicked=true;d.player.arsenal.melee='knife';
   d.interior.update(.05,{keys:{},mouse});if(!d.interior.active)throw Error('Scripted boss encounter killed player '+name);
   modes.add(e.mode);phase2 ||= e.phase===2;if(e.mode==='windup')warnings++;
   if(i===15||e.phase===2&&!fs.existsSync(artifactDir+'/boss-'+name+'-phase2.webp')){await frames();fs.writeFileSync(artifactDir+'/boss-'+name+(e.phase===2?'-phase2':'-arena')+'.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));}
  }
  if(e.hp>0||!d.interior.active.bossDefeated||!phase2||!modes.has('windup')||!modes.has('strike')||warnings<5)throw Error('Boss loop/gate failed '+name+' hp='+e.hp);
  if(d.interior.shellStats.bytes>96*1024*1024)throw Error('Boss cache budget exceeded');
  Object.assign(d.interior.active.pos,d.interior.floorData.recovery);d.interior.interact();if(d.interior.active||!d.runtime.journey.interiors[name]?.complete||!d.runtime.journey.interiors[name]?.bossDefeated)throw Error('Boss did not release record '+name);
  d.interior.enter(name);if(d.interior.floorData.enemies[0].hp!==0)throw Error('Defeated boss respawned '+name);d.interior.leave();
  console.log('BOSS_RUNTIME_PASS',name,'PHASES 2','AMMO',JSON.stringify(d.player.arsenal));
 }
 async function completeInterior(){
  if(!d.interior?.active)return;if(d.interior.active.complete){console.log('INTERIOR_REVISIT_PASS',d.interior.active.id);d.interior.leave();return;}
  if(d.interior.zoom!==1.85)throw Error('Interior default framing changed');d.interior.setZoom(99);if(d.interior.zoom!==2.4)throw Error('Interior zoom upper bound lost');d.interior.setZoom(.2);if(d.interior.zoom!==1.4)throw Error('Interior zoom lower bound lost');d.interior.setZoom(1.85);
  const name=d.interior.active.id,firstTimers=d.enemies.map(e=>e.stateTimer);await frames(3);
  if(d.player.invulnTimer>1)throw Error('Exterior invulnerability blink leaked indoors');
  if(d.enemies.some((e,i)=>e.stateTimer!==firstTimers[i]))throw Error('Exterior simulated during interior');
  if(process.env.TOWN_INTERIORS){Object.assign(d.interior.active.pos,{x:10,y:11});await frames(2);fs.writeFileSync(artifactDir+'/interior-'+name+'.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));const times=[];for(let i=0;i<(process.env.TOWN_BENCH_SHORT?8:30);i++){const t=performance.now();await frames();times.push(performance.now()-t);}times.sort((a,b)=>a-b);console.log('INTERIOR_BENCH',JSON.stringify({name,medianMs:+times[Math.floor(times.length*.5)].toFixed(2),p95Ms:+times[Math.floor(times.length*.95)].toFixed(2),maxMs:+times.at(-1).toFixed(2),floorCache:d.interior.floorCacheSize,shell:d.interior.shellStats}));}
  if(process.env.TOWN_INTERIORS){
   const original={...d.interior.active.pos};window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'d'}));await frames(6);window.dispatchEvent(Object.assign(new window.Event('keyup'),{key:'d'}));if(Math.hypot(d.interior.active.pos.x-original.x,d.interior.active.pos.y-original.y)<.01)throw Error('Interior movement input lost');
   window.dispatchEvent(Object.assign(new window.Event('keydown'),{key:'i'}));const stopped={...d.interior.active.pos},timer=d.interior.floorData.enemies[0].timer;await frames(3);if(d.interior.floorData.enemies[0].timer!==timer)throw Error('Interior inventory did not pause');document.dispatchEvent(new window.CustomEvent('inv-close'));
   d.player.arsenal.gun='pistol';const foe=d.interior.floorData.enemies[0],surface=document.getElementById('game-canvas');d.interior.draw(surface.getContext('2d'),surface.width,surface.height);const mouse={aimed:true,x:surface.width/2+32*1.85,y:surface.height*.58+(16-30)*1.85};for(let i=0;i<18;i++){Object.assign(d.interior.active.pos,{x:foe.x-1,y:foe.y});d.interior.update(.05,{keys:{},mouse});}const hp=foe.hp;Object.assign(d.interior.active.pos,{x:foe.x-1,y:foe.y});d.interior.update(.05,{keys:{},mouse:{...mouse,rightClicked:true}});if(foe.hp!==hp)throw Error('Pistol skipped aim windup');for(let n=0;n<9;n++){Object.assign(d.interior.active.pos,{x:foe.x-1,y:foe.y});d.interior.update(.05,{keys:{},mouse});}if(foe.hp>=hp||foe.hp<=0)throw Error('Delayed pistol damage/resistance regression');let hits=1;for(let i=0;i<300&&foe.hp>0;i++){Object.assign(d.interior.active.pos,{x:foe.x-1,y:foe.y});d.interior.update(.05,{keys:{},mouse:{...mouse,clicked:i%24===0}});hits++;}if(foe.hp>0||hits<3)throw Error('Committed melee finish regression');Object.assign(d.interior.active.pos,original);console.log('INTERIOR_CONTROLS_PASS',name,'TICKS',hits);
  }
  const panel=[...document.querySelectorAll('section')].find(e=>e.getAttribute('aria-label')==='Recovered records');
  for(let n=0;n<8;n++){
   const f=d.interior.floorData;
   if(process.env.TOWN_INTERIORS){for(const room of f.rooms){Object.assign(d.interior.active.pos,{x:room.x+4,y:room.y+3});await frames();}if(d.interior.floorCacheSize>2||d.interior.shellStats.bytes>96*1024*1024)throw Error('Interior shell cache budget exceeded');}
   if(['clinic','school','police','firehouse','park'].includes(name)){
    // Exercise actual interlocks and both wrong/right responses, without changing saved flags directly.
    if(name==='school'&&f.n===0){Object.assign(d.interior.active.pos,f.secret);d.interior.interact();if(d.interior.active.secrets.length)throw Error('School secret unlocked before seating correction');[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Put away')).click();}
    if(f.stairsUp&&!d.interior.active.stages.includes(f.station.id)){Object.assign(d.interior.active.pos,f.stairsUp);d.interior.interact();if(d.interior.active.floor!==f.n)throw Error('Clinic stair lock bypassed');[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Put away')).click();}
    if(f.station){Object.assign(d.interior.active.pos,f.station);d.interior.interact();if(require('./solve-institution-puzzle.cjs')(panel)){}else{let opts=[...panel.querySelectorAll('button')].filter(b=>!['Set the entries','Put away [Escape]'].includes(b.textContent));opts[(f.station.answer+1)%3].click();if(d.interior.active.stages.includes(f.station.id))throw Error('Wrong clinic answer accepted');opts[f.station.answer].click();if(!d.interior.active.stages.includes(f.station.id))throw Error('Clinic puzzle did not persist');}[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Put away')).click();}
    Object.assign(d.interior.active.pos,{x:8,y:12});await frames(4);
    const moving=[];for(let step=0;step<24;step++){const t=performance.now();d.interior.update(.08,{keys:{d:true,s:true},mouse:{}});await frames();moving.push(performance.now()-t);}if(d.interior.active.pos.x<13)throw Error('Clinic moving sample did not traverse the corridor');moving.sort((a,b)=>a-b);console.log(name.toUpperCase()+'_MOVING_BENCH',JSON.stringify({floor:f.n,medianMs:+moving[12].toFixed(2),p95Ms:+moving[22].toFixed(2),maxMs:+moving.at(-1).toFixed(2),shell:d.interior.shellStats}));
    Object.assign(d.interior.active.pos,{x:15,y:12});await frames(2);fs.writeFileSync(artifactDir+'/'+name+'-floor-'+f.n+'.webp',document.getElementById('game-canvas')._nativeCanvas.toBuffer('image/webp'));
   }
   for(const clue of f.clues){Object.assign(d.interior.active.pos,clue);d.interior.interact();[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Put away')).click();}
   if(name==='school'&&f.secret&&f.n===2){Object.assign(d.interior.active.pos,f.secret);d.interior.interact();if(!d.interior.active.secrets.includes('letter'))throw Error('School letter missing');[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Put away')).click();}
   if(f.stairsUp){Object.assign(d.interior.active.pos,f.stairsUp);d.interior.interact();if(process.env.TOWN_INTERIORS)await frames(2);}else break;
  }
  if(name==='clinic'||name==='school'){
   for(let i=0;i<2;i++){Object.assign(d.interior.active.pos,d.interior.floorData.stairsDown);d.interior.interact();}
   Object.assign(d.interior.active.pos,d.interior.floorData.secret);d.interior.interact();if(!d.interior.active.secrets.includes(name==='clinic'?'carbon':'ribbon'))throw Error('Return-route secret missing');[...panel.querySelectorAll('button')].find(b=>b.textContent.includes('Put away')).click();
   d.interior.leave();d.interior.enter(name);if(d.interior.active.stages.length!==2||d.interior.active.secrets.length!==(name==='school'?2:1))throw Error('Clinic reentry lost progress');
   for(let i=0;i<2;i++){Object.assign(d.interior.active.pos,d.interior.floorData.stairsUp);d.interior.interact();}
  }
  const f=d.interior.floorData;Object.assign(d.interior.active.pos,f.cabinet);d.interior.interact();
  if(panel.querySelector('[data-case-recovery]')){panel.querySelector('[data-case-recovery]').click();await defeatInteriorBoss();if(d.interior.active||!d.runtime.journey.interiors[name]?.complete)throw Error('Original record recovery failed '+name);console.log('INTERIOR_PASS',name);return;}
  const buttons=[...panel.querySelectorAll('button')],entries=buttons.filter(b=>!['Set the entries','Put away [Escape]'].includes(b.textContent)),submit=buttons.find(b=>b.textContent==='Set the entries');
  entries[0].click();entries[0].click();entries[0].click();submit.click();if(!d.interior.active)throw Error('Wrong riddle accepted');
  for(const i of [1,2,0])entries[i].click();submit.click();await defeatInteriorBoss();if(d.interior.active||!d.runtime.journey.interiors[name]?.complete)throw Error('Interior did not complete: '+name);
  console.log('INTERIOR_PASS',name);
 }
 console.log('BRIEFING_REWARD',d.progression.insightTotal,'ENCOUNTERS',d.enemies.length);
 for(let n=0;n<20;n++)d.tick(.05);
 if(!process.env.TOWN_SAVE_PATH){
  for(const [id,x,y]of [['holdfast-gate',41,63],['chapel-road',44,67],['market-turn',72,67],['delivery-bag',74,61],['clinic-threshold',90,52],['medicine',86.25,50],['first-return',50,60],['records',92.5,80.5],['police',8,76.7],['firehouse',8,93.7],['park',8,10.7],['water',88,88],['signal',64,89.5]]){
   Object.assign(d.player,{x,y,invulnTimer:999});if(d.blocked(x,y))throw Error(id+' interaction point blocked');
   d.runtime.update(.1);
   for(const e of [...d.enemies])if(!e.dead&&Math.hypot(e.x-x,e.y-y)<12)e.takeDamage(1000000,x,y,'probe');
   d.interact();await completeInterior();if(!d.runtime.journey.flags.has(id))throw Error('Objective did not complete: '+id);
   if(id==='records'){d.interact();if(d.runtime.journey.checkpointId!=='records')throw Error('Field rest checkpoint missing');window.handleSkillUpgrade('snare');if(d.progression.skillUpgrades.snare.level!==1)throw Error('Skill upgrade not wired');}
   if(d.runtime.reading){if(document.getElementById('town-reading').style.display!=='flex')throw Error('Reading panel not open at '+id);document.getElementById('town-reading').querySelector('button').click();}
   await frames(2);console.log('OBJECTIVE_PASS',id);
  }
  const boss=d.enemies.find(e=>e.encounterId==='crossing-warden');if(!boss)throw Error('Warden did not spawn');
  Object.assign(d.player,{x:80,y:95,invulnTimer:999});window.frameLag=60;window.perfQuality=.2;const oldBossTime=boss.stateTimer;await frames(2);if(boss.stateTimer<=oldBossTime)throw Error('Low rendering quality froze the Warden');const patterns=new Set();
  for(let n=0;n<360;n++){d.tick(.05);if(boss.town.mode==='windup')patterns.add(boss.town.pattern);}
  if(patterns.size!==3)throw Error('Boss did not execute three patterns: '+[...patterns]);
  boss.takeDamage(1000000,80,95,'probe');if(!d.runtime.journey.flags.has('warden'))throw Error('Native boss death did not advance chapter');
  Object.assign(d.player,{x:50,y:60});d.interact();if(!d.runtime.journey.complete)throw Error('Return objective incomplete');if(d.runtime.reading){if(!document.getElementById('town-reading-title').textContent.includes('Demo complete'))throw Error('Demo ending missing');document.getElementById('town-reading').querySelector('button').click();}
  const points=d.progression.skillPoints;d.interact();if(points!==d.progression.skillPoints)throw Error('Duplicate return reward');
  d.runtime.save();fs.writeFileSync(path.join(artifactDir,'surround-chapter-save.json'),window.localStorage.getItem(saveKey));
  console.log('CHAPTER_COMPLETE',JSON.stringify({rank:d.progression.level,points,defeated:d.runtime.journey.defeated.size,patterns:[...patterns],checkpoint:d.runtime.journey.checkpointId}));
  // Exercise the actual game-loop death path outside the hub.
  Object.assign(d.player,{x:88,y:88,health:0,invulnTimer:0});await frames(3);
  if(Math.hypot(d.player.x-d.runtime.journey.checkpoint.x,d.player.y-d.runtime.journey.checkpoint.y)>.1)throw Error('Death did not restore field checkpoint');
  console.log('DEATH_RECOVERY_PASS');
 }else{if(!d.runtime.journey.complete||d.runtime.journey.checkpointId!=='records'||d.progression.skillUpgrades.snare.level!==1)throw Error('Reload lost journey, checkpoint or purchased skill');if(process.env.TOWN_EXPECT_INTERIORS)for(const id of ['clinic','school','police','firehouse','cbd'])if(!d.runtime.journey.interiors[id]?.complete||d.runtime.journey.interiors[id].clues.length!==3)throw Error('Reload lost interior: '+id);if(process.env.TOWN_EXPECT_CLINIC){const clinic=d.runtime.journey.interiors.clinic;if(clinic.stages?.length!==2||!clinic.secrets?.includes('carbon'))throw Error('Reload lost clinic mechanisms or secret');}if(process.env.TOWN_EXPECT_SCHOOL){const school=d.runtime.journey.interiors.school;if(school.stages?.length!==2||school.secrets?.length!==2)throw Error('Reload lost school puzzles or secrets');}if(process.env.TOWN_EXPECT_BOSSES){const points=d.progression.skillPoints;for(const id of ['clinic','school','police','firehouse','park']){if(!d.runtime.journey.interiors[id]?.bossDefeated)throw Error('Reload lost boss '+id);d.interior.enter(id);if(!d.interior.floorData.bossArena||d.interior.floorData.enemies[0].hp!==0)throw Error('Reload resurrected boss '+id);d.interior.leave();}if(!d.player.arsenal.bat||!d.player.arsenal.shotgun||d.progression.skillPoints!==points)throw Error('Reload arsenal or boss bounty duplicated');console.log('BOSS_RELOAD_PASS');}console.log('ENGINE_RELOAD_PASS');}
 await frames(3);

 if(process.env.TOWN_INTERIORS){
  // The death-recovery test leaves Aliza at 30% integrity. Use the existing
  // field-rest interaction before probing the optional buildings, rather than
  // silently granting health or expecting a tougher combatant never to hurt her.
  Object.assign(d.player,d.runtime.journey.checkpoint);
  for(let i=0;i<230&&d.player.health<d.player.maxHealth;i++){d.interact();if(d.runtime.reading)d.runtime.closeReading();if(d.player.health<d.player.maxHealth)d.tick(.1);}
  if(d.player.health<d.player.maxHealth)throw Error('Field rest unavailable before optional interiors');
  console.log('OPTIONAL_FIELD_REST_PASS');for(const id of ['police','firehouse','cbd']){d.interior.enter(id);await completeInterior();}console.log('ALL_INTERIORS_PASS');
 }
 if(process.env.TOWN_STORIES){
  const {TOWN_STORIES,discoveredConnections}=await import(root+'/world-art/town-stories.mjs');
  if(!process.env.TOWN_SAVE_PATH||process.env.TOWN_STORIES_REVIEW){
   for(const authoredStory of TOWN_STORIES){
    const placedStory=d.streetDressing?.props.find(p=>p.storyId===authoredStory.id),story=placedStory?{...authoredStory,x:placedStory.x,y:placedStory.y}:authoredStory;
    for(const [dx,dy]of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]])if(d.blocked(story.x+dx,story.y+dy))throw Error('Story body blocked: '+story.id);
    Object.assign(d.player,{x:story.x,y:story.y,invulnTimer:999});d.runtime.update(.1);
    for(const e of [...d.enemies])if(!e.dead&&Math.hypot(e.x-story.x,e.y-story.y)<8)e.takeDamage(1000000,story.x,story.y,'probe');
    for(let attempt=0;attempt<2&&!d.runtime.journey.observations.has(story.id);attempt++){d.interact();if(d.runtime.reading){if(!document.getElementById('town-reading-text').textContent)throw Error('Empty story reading');document.getElementById('town-reading').querySelector('button').click();}}
    if(!d.runtime.journey.observations.has(story.id))throw Error('Story interaction missing: '+story.id);await frames();
   }
   d.runtime.save();fs.writeFileSync(path.join(artifactDir,'surround-chapter-save.json'),window.localStorage.getItem(saveKey));
  }
  if(d.runtime.journey.observations.size!==TOWN_STORIES.length||discoveredConnections(d.runtime.journey).length!==4)throw Error('Notebook or connections missing');
  console.log('TOWN_STORIES_PASS',d.runtime.journey.observations.size,'CONNECTIONS',discoveredConnections(d.runtime.journey).length);
 }
 const canvas=document.getElementById('game-canvas');fs.writeFileSync(path.join(artifactDir,'surround-chapter-engine.png'),canvas._nativeCanvas.toBuffer('image/png'));
 if(process.env.TOWN_SEPARATE){if(local.get('surround-me:unfinished-circuit:v1')!=='Existing chapter sentinel')throw Error('Opening overwrote the existing chapter');console.log('SEPARATE_JOURNEY_SAVE_PASS');}
 if(process.env.TOWN_RESTART_CHECK){
  const main='surround-me:unfinished-circuit:v1',alt=main+':first-walk',before=local.get(alt),original=local.get(main);
  window.confirm=()=>false;document.getElementById('new-demo-button').click();if(local.get(alt)!==before)throw Error('Cancelled restart changed the save');
  window.confirm=()=>true;document.getElementById('new-demo-button').click();d.player.potions=0;d.runtime.save();
  if(local.has(alt)||local.get(main)!==original)throw Error('Demo restart overwrote or resurrected a save');
  console.log('DEMO_RESTART_ISOLATION_PASS');
 }
 console.log('ENGINE_ERRORS',JSON.stringify(errors));if(errors.some(x=>!x.includes('asset')&&!x.includes('image')&&!x.includes('Audio')))throw Error('Unexpected engine error');
 console.log('ENGINE_SMOKE_PASS');
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
