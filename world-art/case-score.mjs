export const CASE_SCORE=Object.freeze([{title:'The Last Admission',src:'./assets/audio/last-admission.mp3'},{title:'A Shift Without End',src:'./assets/audio/shift-without-end.mp3'}]);
// Stream two authored pieces. Never decode a multi-minute score into Web Audio.
export function createCaseScore(document,settings,{Media=globalThis.Audio,random=Math.random}={}){
 let unlocked=false,voice=false,hush=1,epoch=0;const failed=[false,false],pending=[false,false],wanted=[false,false],wait=[0,0],tracks=CASE_SCORE.map((v,i)=>{const a=new Media();a.preload='none';a.loop=false;a.volume=0;a.addEventListener?.('ended',()=>{wait[i]=16+random()*16;});return a;});
 const unlock=()=>{unlocked=true;};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 function stop(){epoch++;wanted.fill(false);for(const a of tracks){a.volume=0;a.pause();}}
 const api={stop,get mixing(){return tracks.some(a=>a.volume>.02&&a.paused===false);},get stats(){return{streamingElements:tracks.length,decodedScoreBuffers:0};},update(dt,{inside=false,playing=false,paused=false,duck=1,space=1}={}){
  const enabled=unlocked&&playing&&!paused&&!document.hidden&&settings.enabled!==false&&settings.master>0&&(settings.music??1)>0;
  if(!enabled){stop();return;}voice=duck<1;hush=space;const chosen=inside?1:0;
  for(let i=0;i<tracks.length;i++){const a=tracks[i];wait[i]=Math.max(0,wait[i]-Math.min(.25,dt));if(a.ended&&wait[i]===0){a.currentTime=0;}
   const target=i===chosen&&wait[i]===0?Math.min(.5,settings.master*(settings.music??1)*.48)*(voice?.25:1)*hush:0;
   a.volume=Math.max(0,Math.min(1,a.volume+(target-a.volume)*Math.min(1,Math.max(0,dt)*.45)));
   wanted[i]=target>0;if(target>0&&a.paused!==false&&!pending[i]&&!failed[i]){if(!a.src)a.src=CASE_SCORE[i].src;pending[i]=true;const attempt=epoch;try{Promise.resolve(a.play()).then(()=>{if(epoch!==attempt||!wanted[i]||document.hidden)a.pause();}).catch(error=>{if(error?.name!=='AbortError')failed[i]=true;}).finally(()=>{pending[i]=false;});}catch{pending[i]=false;failed[i]=true;}}
   if(target===0&&a.volume<.004)a.pause();
  }
 }};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});return api;
}
