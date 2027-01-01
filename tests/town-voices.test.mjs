import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {npcExchange} from '../world-art/aliza-presence.mjs';
import {townAudioPaths} from '../world-art/town-audio-paths.mjs';
import {createTownAudio} from '../world-art/town-audio.mjs';
test('every town resident line and Keeper phase has a local recording with its authored caption',()=>{
 const scripts=JSON.parse(readFileSync(new URL('../assets/audio/dialogue-lines.json',import.meta.url)));
 const keys=new Set();for(const flags of [new Set(),new Set(['first-return']),new Set(['return'])])for(const id of ['keeper','mender','watcher','scholar','drifter'])for(let i=0;i<2;i++){const e=npcExchange(id,flags,i);keys.add(e.audio);assert.equal(scripts[e.audio],e.npc);assert.ok(existsSync(new URL('../'+townAudioPaths[e.audio],import.meta.url)),e.audio);}assert.equal(keys.size,12);
});
test('recorded dialogue reuses one media element and respects gesture, mute and visibility',()=>{
 const previous=globalThis.Audio,created=[],events={};class Media{constructor(src){this.src=src;this.paused=true;created.push(this);}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}removeAttribute(){this.src='';}load(){}}
 globalThis.Audio=Media;try{const doc={hidden:false,addEventListener:(n,f)=>{events[n]=f;}},settings={enabled:true,master:.8,sfx:.5,ambient:.4},audio=createTownAudio(doc,settings);audio.voice('mender-main');assert.ok(created.every(x=>x.paused));events.pointerdown();for(let i=0;i<20;i++)audio.voice(i%2?'mender-more':'scholar-main');assert.equal(created.length,10);const voice=created.find(x=>x.src===townAudioPaths['mender-more']);assert.ok(voice&&!voice.paused);assert.equal(voice.volume,.4);doc.hidden=true;events.visibilitychange();assert.ok(voice.paused);doc.hidden=false;settings.enabled=false;audio.voice('drifter-main');assert.ok(created.every(x=>x.paused));}finally{globalThis.Audio=previous;}
});
