import {createCaseScore} from './case-score.mjs?v=20270102-street-perspective-1';
import {createEnemyAudio} from './enemy-audio.mjs?v=20270102-street-perspective-1';
import {townAudioPaths} from './town-audio-paths.mjs?v=20270102-street-perspective-1';
export const AMBIENT_PALETTES=Object.freeze({street:['gust','latch','drip'],clinic:['pipe','fluorescent','trolley','drip','latch','footsteps','power'],school:['bell','chair','latch','gust','footsteps'],police:['latch','footsteps','power','drip'],firehouse:['pipe','latch','gust','power'],park:['bell','gust','chair','footsteps']});
export function createTownAudio(document,settings,options={}){
 const score=createCaseScore(document,settings,options),creatures=createEnemyAudio(document,settings,options);const voicePlayer=new Audio();voicePlayer.preload='none';
 let unlocked=false,voice=null,eventClock=0,nextEvent=14,step=0,lastCue='',place='street',breathClock=0,hush=0,nextHush=32;const random=options.random??Math.random;
 const loops=Object.fromEntries(['street','clinic','school'].map(k=>[k,new Audio(townAudioPaths[k])]));const effects=[new Audio(),new Audio()];let effectIndex=0;
 for(const a of Object.values(loops)){a.loop=true;a.volume=0;a.preload='none';}for(const a of effects)a.preload='none';
 const enabled=()=>settings.enabled!==false&&settings.master>0;
 const play=a=>{try{a.play()?.catch?.(()=>{});}catch{}};
 const unlock=()=>{unlocked=true;};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 const stopVoice=()=>{voice?.pause();voice=null;voicePlayer.removeAttribute?.('src');voicePlayer.load?.();};
 function effect(key,gain=1,ambient=false){if(!unlocked||!enabled()||document.hidden||!townAudioPaths[key])return;if(key==='step'&&options.footstep){options.footstep();return;}const a=effects[effectIndex++%effects.length];a.pause();a.src=townAudioPaths[key];a._townGain=gain;a._townAmbient=ambient;a.volume=Math.min(1,settings.master*(ambient?settings.ambient:settings.sfx)*gain*(voice?.paused===false?.35:1));play(a);}
 const api={stopVoice,enemy:(e,kind,listener,occluded)=>creatures.cue(e,kind==='tell'?'warning':kind,listener,occluded),get enemyStats(){return creatures.stats;},get scoreStats(){return score.stats;},voice(key){stopVoice();if(!unlocked||!enabled()||document.hidden||!townAudioPaths[key])return;voice=voicePlayer;voice.src=townAudioPaths[key];voice.volume=Math.min(1,settings.master*settings.sfx);play(voice);},effect,
 environment(key,gain=.7){effect(key,gain,true);},
 update(dt,{inside=false,building=null,floor=0,playing=false,moving=false,paused=false,g=0}={}){if(!unlocked)return;const live=playing&&!document.hidden&&enabled(),duck=voice?.paused===false?.35:1,aftermath=creatures.update(dt,{paused:!playing||paused,duck}),targetPlace=inside?(AMBIENT_PALETTES[building]?building:'clinic'):'street';
 if(targetPlace!==place){place=targetPlace;eventClock=0;nextEvent=10+random()*10;}
 if(live&&!paused){breathClock+=Math.min(.25,dt);hush=Math.max(0,hush-dt);if(breathClock>nextHush){hush=4+random()*4;breathClock=0;nextHush=30+random()*24;}}
 for(const [name,a]of Object.entries(loops)){const target=live&&name===(place==='school'?'school':place==='street'?'street':'clinic')?settings.master*settings.ambient*(score.mixing?.3:.6)*duck*aftermath*(hush>0?.12:1):0;a.volume=Math.max(0,Math.min(1,a.volume+(target-a.volume)*Math.min(1,dt*1.2)));if(target>0&&a.paused!==false)play(a);if(target===0&&a.volume<.005)a.pause();}
 score.update(dt,{inside,building,playing:live,paused,duck:duck*aftermath,g});
 if(voice){voice.volume=live?Math.min(1,settings.master*settings.sfx):0;if(!live)stopVoice();}
 for(const a of effects){a.volume=live?Math.min(1,settings.master*(a._townAmbient?settings.ambient:settings.sfx)*(a._townGain??0)*duck):0;}
 if(live&&!paused&&hush===0&&aftermath===1){eventClock+=Math.min(.25,dt);if(eventClock>=nextEvent){const palette=AMBIENT_PALETTES[place],choices=palette.filter(k=>k!==lastCue);const key=choices[(Math.floor(random()*choices.length)+floor)%choices.length];api.environment(key,inside?.6:.4);lastCue=key;eventClock=0;nextEvent=18+random()*24;}}
 if(live&&!paused&&inside&&moving){step-=dt;if(step<=0){api.effect('step',.45);step=.65;}}else step=0;
 },stop(){score.stop();creatures.stop();stopVoice();for(const a of [...Object.values(loops),...effects])a.pause();}};
 for(const event of ['input','change'])document.addEventListener(event,()=>{if(!enabled())api.stop();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)api.stop();});return api;
}
