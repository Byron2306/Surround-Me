export const CASE_SCORE=Object.freeze([{title:'Under the Skin',src:'./assets/audio/nerves-main.mp3'},{title:'Pressure Line',src:'./assets/audio/nerves-industrial.mp3'},{title:'Original compulsion machinery',src:'./audio/greyline/compulsion_atmosphere.ogg'},{title:'Original restraint air',src:'./audio/greyline/restraint_atmosphere.ogg'}]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
export function scoreTargets(g=0,inside=false){g=clamp(g,-1,1);const left=Math.max(0,-g),right=Math.max(0,g);return{rate:1-left*.16+right*.14,cutoff:6800-left*5400+right*1000,gains:[(inside?.44:.60)*(1-.3*right),(.06+(inside?.13:0)+right*.48)*(1-left*.6),right*.20,left*.20]};}
// Stream the compositions and reuse the user's original state textures.
export function createCaseScore(document,settings,options={}){
 const Media=options.Media??globalThis.Audio,tracks=CASE_SCORE.map(v=>{const a=new Media();a.preload='none';a.loop=true;a.volume=0;a.preservesPitch=false;a.mozPreservesPitch=false;a.webkitPreservesPitch=false;a.playbackRate=1;return a;}),pending=tracks.map(()=>false),failed=tracks.map(()=>false),wanted=tracks.map(()=>false),filters=[];
 let unlocked=false,epoch=0,context=null,routed=false;
 async function unlock(){unlocked=true;if(routed)return;routed=true;try{const C=options.AudioContext??globalThis.AudioContext??globalThis.webkitAudioContext;context=options.getContext?.()??(C?new C():null);if(!context)return;await context.resume();const limiter=context.createDynamicsCompressor();limiter.threshold.value=-5;limiter.ratio.value=3;limiter.attack.value=.015;limiter.release.value=.3;limiter.connect(context.destination);
  for(const a of tracks){const source=context.createMediaElementSource(a),filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=6800;source.connect(filter);filter.connect(limiter);filters.push(filter);}
 }catch{filters.length=0;}}
 document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 function stop(){epoch++;wanted.fill(false);for(const a of tracks){a.volume=0;a.pause();}}
 const api={stop,get mixing(){return tracks.some(a=>a.volume>.02&&a.paused===false);},get stats(){return{streamingElements:tracks.length,decodedScoreBuffers:0,statePitch:true,filteredStreams:filters.length};},update(dt,{inside=false,playing=false,paused=false,duck=1,g=0}={}){
  if(!unlocked||!playing||paused||document.hidden||settings.enabled===false||settings.master<=0||(settings.music??1)<=0){stop();return;}
  const target=scoreTargets(g,inside),fade=Math.min(1,Math.max(0,dt)*.8);
  for(let i=0;i<tracks.length;i++){const a=tracks[i],volume=Math.min(.65,settings.master*(settings.music??1)*target.gains[i])*(duck<1?.28:1);a.volume=clamp(a.volume+(volume-a.volume)*fade,0,1);a.playbackRate=clamp((a.playbackRate??1)+(target.rate-(a.playbackRate??1))*fade,.8,1.2);if(filters[i])filters[i].frequency.setTargetAtTime(target.cutoff,context.currentTime,.65);
   wanted[i]=volume>.001;if(wanted[i]&&a.paused!==false&&!pending[i]&&!failed[i]){if(!a.src)a.src=CASE_SCORE[i].src;pending[i]=true;const attempt=epoch;try{Promise.resolve(a.play()).then(()=>{if(epoch!==attempt||!wanted[i]||document.hidden)a.pause();}).catch(error=>{if(error?.name!=='AbortError')failed[i]=true;}).finally(()=>pending[i]=false);}catch{pending[i]=false;failed[i]=true;}}
   if(!wanted[i]&&a.volume<.004)a.pause();
  }
 }};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});return api;
}
