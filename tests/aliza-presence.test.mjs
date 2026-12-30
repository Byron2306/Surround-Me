import test from 'node:test';
import assert from 'node:assert/strict';
import {ALIZA_REACTIONS,reactionFor,npcExchange,mountAlizaPresence} from '../world-art/aliza-presence.mjs';
import {modernAssetPaths} from '../world-art/modern-asset-paths.mjs';
import {existsSync,readFileSync} from 'node:fs';
test('only successful authored discoveries produce Aliza reactions',()=>{
 assert.equal(reactionFor({id:'medicine',ok:false}),null);
 assert.equal(reactionFor({id:'unknown',ok:true}),null);
 assert.equal(reactionFor({ok:true,storyId:'bell-card',fresh:false}),null);
 assert.ok(reactionFor({ok:true,storyId:'bell-card',fresh:true}));
 for(const id of ['briefing','delivery-bag','clinic-threshold','medicine','first-return','records','water','signal','warden','return'])assert.ok(reactionFor({id,ok:true})?.text);
});
test('residents have two-way exchanges and Keeper recognises the return',()=>{
 for(const id of ['keeper','mender','watcher','scholar','drifter'])for(const n of [0,1]){const pair=npcExchange(id,new Set(),n);assert.ok(pair.npc&&pair.aliza);}
 assert.notEqual(npcExchange('keeper',new Set()).npc,npcExchange('keeper',new Set(['first-return'])).npc);
 assert.notEqual(npcExchange('keeper',new Set(['first-return'])).npc,npcExchange('keeper',new Set(['return'])).npc);
});
test('every modern resident, item and remaining enemy form resolves to local art',()=>{
 assert.ok(Object.keys(modernAssetPaths).length>=50);
 for(const path of Object.values(modernAssetPaths))assert.ok(existsSync(new URL('../'+path,import.meta.url)),path);
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.ok(game.indexOf('Object.assign(ASSETS,modernAssetPaths)')>game.indexOf('for (const id of civicAssetIds)'));
});
test('reactions wait behind notes, dismiss, expire and do not replay during the session',()=>{
 class Element {constructor(){this.children=[];this.style={};}append(...c){this.children.push(...c);}appendChild(c){this.append(c);}setAttribute(){}addEventListener(k,f){this[k]=f;}}
 const document={head:new Element(),body:new Element(),createElement:()=>new Element()};
 const ui=mountAlizaPresence(document),box=document.body.children[0],text=box.children[1].children[1];
 ui.cue({id:'delivery-bag',ok:true});ui.update(1,{visible:true,blocked:true});assert.equal(box.hidden,true);
 ui.update(.1,{visible:true});assert.equal(box.hidden,false);assert.equal(text.textContent,ALIZA_REACTIONS['delivery-bag'].text);
 box.children[1].children[2].click();assert.equal(box.hidden,true);
 ui.cue({id:'delivery-bag',ok:true});ui.update(.1,{visible:true});assert.equal(box.hidden,true);
 ui.cue({id:'medicine',ok:true});ui.update(.1,{visible:true});assert.equal(box.hidden,false);
 ui.update(100,{visible:true});assert.equal(box.hidden,true);
});
