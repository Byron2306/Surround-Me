import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createTownAudio,AMBIENT_PALETTES} from '../world-art/town-audio.mjs';
import {townAudioPaths} from '../world-art/town-audio-paths.mjs';
test('location ambience uses real exported beds and distinct cue palettes without automatic knocks',()=>{
 for(const key of ['street','clinic','school',...new Set(Object.values(AMBIENT_PALETTES).flat())])assert.ok(existsSync(new URL('../'+townAudioPaths[key],import.meta.url)),key);
 assert.ok(!Object.values(AMBIENT_PALETTES).flat().includes('knock'));assert.notDeepEqual(AMBIENT_PALETTES.clinic,AMBIENT_PALETTES.school);
});
test('ambient scheduling varies cues, pauses with notes, crossfades scenes and keeps a bounded player pool',()=>{
 const original=globalThis.Audio,created=[],played=[],events={};class Media{constructor(src){this.src=src;this.volume=0;this.paused=true;created.push(this);}play(){this.paused=false;played.push(this.src);return Promise.resolve();}pause(){this.paused=true;}removeAttribute(){this.src='';}load(){}}
 globalThis.Audio=Media;try{const doc={hidden:false,addEventListener:(n,f)=>{events[n]=f;}},settings={enabled:true,master:1,sfx:1,ambient:.6},a=createTownAudio(doc,settings,{random:()=>0});events.pointerdown();for(let i=0;i<160;i++)a.update(.25,{inside:true,building:'clinic',playing:true});const cues=played.filter(p=>p?.includes('/environment-'));assert.deepEqual(cues,[townAudioPaths.pipe,townAudioPaths.fluorescent]);const count=played.length;for(let i=0;i<300;i++)a.update(.25,{inside:true,building:'clinic',playing:true,paused:true});assert.equal(played.length,count);for(let i=0;i<40;i++)a.update(.25,{inside:true,building:'school',playing:true});assert.ok(played.includes(townAudioPaths.school));const clinic=created.find(p=>p.src===townAudioPaths.clinic);assert.ok(clinic.volume<.01);assert.equal(created.length,10);doc.hidden=true;events.visibilitychange();assert.ok(created.every(p=>p.paused));}finally{globalThis.Audio=original;}
});
