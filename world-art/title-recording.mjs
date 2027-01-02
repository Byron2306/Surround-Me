// Restore the existing project recording. One streaming deck, no synthesized replacement.
export function createTitleRecording(document,{Media=globalThis.Audio,isTitle=()=>true,volume=()=>.45,src='./Surround Me.mp3'}={}){
 const audio=new Media(src);audio.loop=true;audio.preload='metadata';let epoch=0,pending=false,wanted=false;
 const hint=document.getElementById('title-sound-hint'),setHint=show=>{if(hint)hint.hidden=!show;};
 const enabled=()=>isTitle()&&!document.hidden&&volume()>0;
 function stop(reset=true){epoch++;pending=false;wanted=false;audio.pause();if(reset){audio.currentTime=0;audio.removeAttribute?.('src');audio.load?.();}setHint(false);}
 async function start(){if(!enabled()||pending||audio.paused===false)return;if(!audio.src)audio.src=src;const attempt=epoch;wanted=true;pending=true;audio.volume=Math.max(0,Math.min(1,volume()));
 try{await audio.play();if(epoch!==attempt){if(!wanted||!enabled())audio.pause();return;}if(!wanted||!enabled()){audio.pause();return;}setHint(false);}catch(error){if(epoch===attempt)setHint(error?.name==='NotAllowedError'||error?.name==='AbortError');}finally{if(epoch===attempt)pending=false;}}
 const gesture=e=>{if(isTitle()&&!e.target?.closest?.('#title-prompt,#replay-return'))start();};
 document.addEventListener('pointerdown',gesture);document.addEventListener('keydown',gesture);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false);else if(isTitle())start();});
 for(const event of ['input','change'])document.addEventListener(event,()=>{audio.volume=Math.max(0,Math.min(1,volume()));if(!enabled())stop(false);else start();});
 return{start,stop,get stats(){return{source:src,playing:audio.paused===false,pending};}};
}
