export const CASE_SCORE=Object.freeze([{title:'Under the Skin · piano and melancholic guitar',src:'./assets/audio/nerves-main.mp3'},{title:'The Last Admission · piano',src:'./assets/audio/last-admission.mp3'},...Object.entries({school:'After the Last Bell',police:'Names in the Static',firehouse:'The Engine That Never Came',park:'One Ticket Left'}).map(([id,title])=>({id,title,src:'./assets/audio/district-'+id+'.mp3'}))]);
export const scoreIndex=(inside,building)=>inside?Math.max(1,CASE_SCORE.findIndex(v=>v.id===building)):0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
export function scoreTargets(g=0,inside=false){g=clamp(g,-1,1);const left=Math.max(0,-g),right=Math.max(0,g);return{rate:1-left*.16+right*.14,cutoff:6800-left*5400+right*1000,gains:inside?[0,.58]:[.62,0]};}
// Six location themes share two streaming decks. Greyline changes pitch/colour; no decoded music buffers.
export function createCaseScore(document,settings,options={}){
 const Media=options.Media??globalThis.Audio,tracks=[0,1].map(v=>{const a=new Media();a.preload='none';a.loop=true;a.volume=0;a.preservesPitch=false;a.mozPreservesPitch=false;a.webkitPreservesPitch=false;a.playbackRate=1;return a;}),pending=tracks.map(()=>false),failed=tracks.map(()=>false),wanted=tracks.map(()=>false),filters=[];
 let desiredTrack=0,unlocked=false,epoch=0,context=null,routed=false;
 async function unlock(){unlocked=true;if(routed){if(context?.state==='suspended')try{await context.resume();}catch{}return;}routed=true;try{const C=options.AudioContext??globalThis.AudioContext??globalThis.webkitAudioContext;context=options.getContext?.()??(C?new C():null);if(!context)return;await context.resume();const limiter=context.createDynamicsCompressor();limiter.threshold.value=-5;limiter.ratio.value=3;limiter.attack.value=.015;limiter.release.value=.3;limiter.connect(context.destination);
  for(const a of tracks){const source=context.createMediaElementSource(a),filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=6800;source.connect(filter);filter.connect(limiter);filters.push(filter);}
 }catch{filters.length=0;}}
 document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 function stop(){epoch++;wanted.fill(false);for(const a of tracks){a.volume=0;a.pause();}}
 const keys=[0,1],versions=[0,0];
 const api={stop,get mixing(){return tracks.some(a=>a.volume>.02&&a.paused===false);},get stats(){return{streamingElements:tracks.length,decodedScoreBuffers:0,playing:tracks.filter(a=>a.paused===false&&a.volume>.001).length,failures:failed.filter(Boolean).length,statePitch:true,locations:CASE_SCORE.length,current:CASE_SCORE[keys.find(k=>k===desiredTrack)??0]?.title,filteredStreams:filters.length};},update(dt,{inside=false,building=null,playing=false,paused=false,duck=1,g=0}={}){
  if(!unlocked||!playing||paused||document.hidden||settings.enabled===false||settings.master<=0||(settings.music??1)<=0){stop();return;}
  desiredTrack=scoreIndex(inside,building);if(!keys.includes(desiredTrack)){const i=tracks[0].volume<=tracks[1].volume?0:1,a=tracks[i];a.pause();a.volume=0;versions[i]++;pending[i]=false;a.src=CASE_SCORE[desiredTrack].src;keys[i]=desiredTrack;failed[i]=false;}
  const target=scoreTargets(g,inside),fade=Math.min(1,Math.max(0,dt)*.8);
  for(let i=0;i<tracks.length;i++){const a=tracks[i],volume=Math.min(.65,settings.master*(settings.music??1)*(keys[i]===desiredTrack?target.gains[inside?1:0]:0))*(duck<1?.28:1);a.volume=clamp(a.volume+(volume-a.volume)*fade,0,1);a.playbackRate=clamp((a.playbackRate??1)+(target.rate-(a.playbackRate??1))*fade,.8,1.2);if(filters[i])filters[i].frequency.setTargetAtTime(target.cutoff,context.currentTime,.65);
   wanted[i]=volume>.001;if(wanted[i]&&a.paused!==false&&!pending[i]&&!failed[i]){if(!a.src)a.src=CASE_SCORE[keys[i]].src;pending[i]=true;const attempt=epoch,version=versions[i];try{Promise.resolve(a.play()).then(()=>{if(version===versions[i]&&(epoch!==attempt||!wanted[i]||document.hidden))a.pause();}).catch(error=>{if(version===versions[i]&&error?.name!=='AbortError')failed[i]=true;}).finally(()=>{if(version===versions[i])pending[i]=false;});}catch{pending[i]=false;failed[i]=true;}}
   if(!wanted[i]&&a.volume<.004)a.pause();
  }
 }};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});return api;
}
