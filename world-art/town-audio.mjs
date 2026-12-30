import {townAudioPaths} from './town-audio-paths.mjs';
export function createTownAudio(document,settings,options={}){
 const voicePlayer=new Audio();voicePlayer.preload='none';
 let unlocked=false,voice=null,clock=0,nextKnock=17,step=0;const loops={street:new Audio(townAudioPaths.street),interior:new Audio(townAudioPaths.interior)},effects=[new Audio(),new Audio()];let effectIndex=0;
 for(const a of Object.values(loops)){a.loop=true;a.volume=0;a.preload='auto';}
 const enabled=()=>settings.enabled!==false&&settings.master>0;
 const play=a=>{try{a.play()?.catch?.(()=>{});}catch{}};
 const unlock=()=>{unlocked=true;};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 const stopVoice=()=>{voice?.pause();voice=null;voicePlayer.removeAttribute?.('src');voicePlayer.load?.();};
 const api={stopVoice,voice(key){stopVoice();if(!unlocked||!enabled()||!townAudioPaths[key])return;voice=voicePlayer;voice.src=townAudioPaths[key];voice.volume=Math.min(1,settings.master*settings.sfx);play(voice);},
 effect(key,gain=1){if(!unlocked||!enabled()||!townAudioPaths[key])return;if(key==='step'&&options.footstep){options.footstep();return;}const a=effects[effectIndex++%effects.length];a.pause();a.src=townAudioPaths[key];a.volume=Math.min(1,settings.master*settings.sfx*gain);play(a);},
 update(dt,{inside=false,playing=false,moving=false,paused=false}={}){clock+=dt;if(!unlocked)return;const live=playing&&!document.hidden&&enabled(),duck=voice&&voice.paused===false ? .35 : 1;
 for(const [name,a]of Object.entries(loops)){const target=live&&((name==='interior')===inside)?settings.master*settings.ambient*duck:0;const vol=a.volume??0;a.volume=Math.max(0,Math.min(1,vol+(target-vol)*Math.min(1,dt*2)));if(target>0&&a.paused!==false)play(a);if(target===0&&a.volume<.005)a.pause();}
 if(voice){voice.volume=live?Math.min(1,settings.master*settings.sfx):0;if(!live)stopVoice();}
 if(live&&!paused&&clock>nextKnock){api.effect('knock',inside?.45:.25);nextKnock=clock+18+(Math.sin(clock)*.5+.5)*16;}
 if(live&&!paused&&inside&&moving){step-=dt;if(step<=0){api.effect('step',.45);step=.65;}}else step=0;
 },stop(){stopVoice();for(const a of [...Object.values(loops),...effects])a.pause();}};
 for(const event of ['input','change'])document.addEventListener(event,()=>{if(!enabled())api.stop();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)api.stop();});return api;
}
