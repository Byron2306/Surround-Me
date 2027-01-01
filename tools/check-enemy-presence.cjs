const fs=require('node:fs'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const {drawEnemyPresence,advancePresence}=await import('../world-art/enemy-presence.mjs');
 const types=['lingering','rehearsed','deferred','drifting','remembered','watchful','huddled','burdened','hollow_warden'];
 const canvas=createCanvas(1440,types.length*180+65),g=canvas.getContext('2d');g.fillStyle='#101817';g.fillRect(0,0,canvas.width,canvas.height);
 const labels=['Quiet','Anticipation','Impact','Restraint transition','Compulsion transition'];g.fillStyle='#d0c4ac';g.font='17px sans-serif';labels.forEach((x,i)=>g.fillText(x,180+i*245,35));
 const all={};for(const t of types)for(const f of ['ordinary','restraint','compulsion']){const source=await loadImage(path.resolve((['lingering','watchful'].includes(t)?'world-art/samsarra/':'assets/narrative/')+t+'-'+f+'.webp'));const c=createCanvas(204,270);c.getContext('2d').drawImage(source,0,0,204,270);all[t+':'+f]=c;}
 for(let row=0;row<types.length;row++){
  const type=types[row],y=210+row*180;g.fillStyle='#a7b6aa';g.fillText(type,12,y-75);
  for(let col=0;col<5;col++){
   const e={type,mode:col===1?'windup':col===2?'recover':'patrol',tell:1,timer:.1,attackPulse:col===2?.28:0,presence:{form:col===3?'restraint':col===4?'compulsion':'ordinary',from:col>=3?'ordinary':null,blend:col>=3?.53:1}};
   drawEnemyPresence(g,all[type+':'+e.presence.form],col>=3?all[type+':ordinary']:null,e,245+col*245,y,102,135,1.5,1);
  }
 }
 const dir=process.env.TOWN_ARTIFACT_DIR||'evidence/town/enemy-presence';fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/enemy-poses.webp',canvas.toBuffer('image/webp'));
 // Warm, isolated native drawing cost. This is not a browser FPS benchmark.
 const e={type:'rehearsed',mode:'windup',tell:1,timer:.2,presence:{form:'ordinary',blend:1}};const image=all['rehearsed:ordinary'];
 const bc=createCanvas(204,270),bg=bc.getContext('2d');const costs={};
 for(const mode of ['patrol','windup','morph']){const samples=[];e.mode=mode==='morph'?'patrol':mode;e.presence.from=mode==='morph'?'restraint':null;e.presence.blend=mode==='morph'?.5:1;
  for(let i=0;i<100;i++){const start=performance.now();bg.clearRect(0,0,204,270);drawEnemyPresence(bg,image,mode==='morph'?all['rehearsed:restraint']:null,e,102,220,102,135,i*.016,1);bg.getImageData(0,0,204,270);if(i>10)samples.push(performance.now()-start);}samples.sort((a,b)=>a-b);costs[mode]={medianMs:samples[Math.floor(samples.length*.5)],p95Ms:samples[Math.floor(samples.length*.95)]};}
 console.log('ENEMY_RIG_DRAW',JSON.stringify({costs,idleDraws:1,attackDraws:12,maxMorphDraws:24,temporaryReviewSurfaceBytes:types.length*3*204*270*4}));
 const a={type:'rehearsed',hp:100,mode:'patrol'},events=[];for(let i=0;i<300;i++)advancePresence(a,.016,i>30?.9:0,k=>events.push(k));if(a.presence.form!=='compulsion'||a.hp!==100||events.filter(x=>x==='transform').length!==1)throw Error('Transformation qualification failed');console.log('ENEMY_TRANSFORMATION_PASS');
})().catch(e=>{console.error(e);process.exit(1);});
