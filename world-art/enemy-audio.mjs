import {ENEMY_IDENTITIES} from './enemy-presence.mjs?v=20270102-institution-bosses-1';
export const ENEMY_SOUNDS=Object.freeze({...Object.fromEntries(Object.keys(ENEMY_IDENTITIES).map(type=>[type,'./assets/audio/enemy-'+type+'.mp3'])), 'boss-clinic':'./assets/audio/enemy-deferred.mp3',...Object.fromEntries(['school','police','firehouse','park'].map(id=>['boss-'+id,'./assets/audio/boss-'+id+'.mp3']))});
export const ENEMY_FOLEY='./assets/audio/enemy-foley.mp3';
export const FOLEY_CUES=Object.freeze({paper:[0,1.8],stamp:[0,1.8],bellows:[0,1.8],punch:[0,1.8],breath:[1.4,2.1],heels:[7,1.1],buckle:[9.1,2.2],skid:[12.2,1.8],echo:[3.2,2.2],glass:[7.8,1.3],cloth:[6.3,1.8],chain:[15.7,2.2],transform:[8.6,3.1]});
export const FAMILY_PEAKS=Object.freeze({absentee:3,redactor:3,backdraft:3,usher:3,lingering:2.8,watchful:3.9,huddled:.5,rehearsed:3,burdened:3.1,drifting:1.4,deferred:1,remembered:3.1,hollow_warden:.7});
export function enemyMix(e,listener,kind='presence',occluded=false){
 const dx=e.x-listener.x,dy=e.y-listener.y,d=Math.hypot(dx,dy);if(d>14)return null;
 const form=e.presence?.form??'ordinary',key=kind==='transform'?'transform':ENEMY_IDENTITIES[e.type]?.cue??'breath';
 return{key,gain:(kind==='presence'?.28:.55)*Math.max(0,1-d/16)*(occluded?.36:1),pan:Math.max(-.85,Math.min(.85,(dx-dy)/10)),cutoff:occluded?800:4800,rate:form==='restraint'?.82:form==='compulsion'?1.12:1};
}
export function createEnemyAudio(document,settings,options={}){
 let context=null,buffers=new Map(),decoded=new Map(),loading=false,unlocked=false,last=-100,lastKind='',quiet=0;const active=new Set(),cooldowns=new WeakMap();
 const enabled=()=>settings.enabled!==false&&settings.master>0;
 async function unlock(){if(!enabled())return;if(unlocked){if(context?.state==='suspended')try{await context.resume();}catch{}return;}const C=options.AudioContext??globalThis.AudioContext??globalThis.webkitAudioContext;if(!C)return;
  unlocked=true;try{context=new C();await context.resume();if(loading)return;loading=true;
   const entries=Object.entries(ENEMY_SOUNDS);for(let i=0;i<entries.length;i+=3)await Promise.allSettled(entries.slice(i,i+3).map(async([type,path])=>{if(!decoded.has(path))decoded.set(path,(async()=>{const r=await (options.fetch??globalThis.fetch)(path);if(!r.ok)throw Error('Missing Foley');return context.decodeAudioData(await r.arrayBuffer());})());buffers.set(type,await decoded.get(path));}));
  }catch{buffers.clear();}finally{loading=false;}
 }
 document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 function stop(){for(const item of active){try{item.source.stop();}catch{}}active.clear();}
 function cue(e,kind,listener,occluded=false){
  const buffer=buffers.get(e.type);if(!buffer||!context||document.hidden||!enabled()||context.state==='suspended')return false;
  const now=context.currentTime,mix=enemyMix(e,listener,kind,occluded);if(!mix||kind!=='warning'&&kind!=='death'&&now-last<.55&&(kind==='presence'||lastKind!=='presence'))return false;
  const old=cooldowns.get(e)??-100;if(kind==='presence'&&now-old<9)return false;
  if(active.size>=3){if(kind==='presence')return false;const item=[...active].find(a=>a.kind==='presence')??[...active].find(a=>a.kind!=='warning');if(!item)return false;try{item.source.stop();}catch{}active.delete(item);}
  const bespoke=['absentee','redactor','backdraft','usher'].includes(e.type),offset=e.boss?(e.type==='boss-clinic'?0:kind==='presence'?0:kind==='death'||kind==='hurt'?5.5:kind==='attack'?3.8:2.5):bespoke?(kind==='presence'?0:kind==='hurt'?4:kind==='transform'?5.5:2):kind==='presence'?0:Math.max(0,Math.min(2.7,(FAMILY_PEAKS[e.type]??1)-.6)),length=Math.min(e.boss&&e.type!=='boss-clinic'?(kind==='warning'?1.2:kind==='attack'?1.2:kind==='hurt'?.6:2.3):kind==='presence'?1.8:2.3,Math.max(.1,(buffer.duration??5)-offset)),source=context.createBufferSource(),gain=context.createGain(),volume=context.createGain(),filter=context.createBiquadFilter(),pan=context.createStereoPanner?.();
  source.buffer=buffer;source.playbackRate.value=mix.rate;filter.type='lowpass';filter.frequency.value=mix.cutoff;
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(mix.gain,now+.04);gain.gain.setValueAtTime(mix.gain,now+Math.max(.05,length/mix.rate-.18));gain.gain.linearRampToValueAtTime(0,now+length/mix.rate);
  source.connect(filter);filter.connect(gain);gain.connect(volume);volume.gain.value=settings.master*settings.sfx;if(pan){pan.pan.value=mix.pan;volume.connect(pan);pan.connect(context.destination);}else volume.connect(context.destination);
  const item={source,volume,kind};active.add(item);source.onended=()=>{active.delete(item);source.disconnect();filter.disconnect();gain.disconnect();volume.disconnect();pan?.disconnect();};
  source.start(now,offset,length);last=now;lastKind=kind;cooldowns.set(e,now);if(kind==='attack'||kind==='transform'||kind==='warning'||kind==='death')quiet=Math.max(quiet,3.5);return true;
 }
 const api={cue,stop,get stats(){return{active:active.size,buffers:buffers.size,bytes:[...new Set(buffers.values())].reduce((sum,b)=>sum+b.length*b.numberOfChannels*4,0),ready:buffers.size===Object.keys(ENEMY_SOUNDS).length};},update(dt,{paused=false,duck=1}={}){
  quiet=Math.max(0,quiet-dt);if(document.hidden||!enabled()||paused){stop();return quiet>0?.2:1;}
  for(const item of active)item.volume.gain.setTargetAtTime(settings.master*settings.sfx*duck,context.currentTime,.06);
  return quiet>0?.2:1;
 }};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});return api;
}
