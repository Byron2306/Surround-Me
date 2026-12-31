import test from 'node:test';
import assert from 'node:assert/strict';
import {publishedDemoUrl} from '../world-art/published-demo.mjs';
test('Pages opens only the current town demo and canonicalises legacy review bookmarks',()=>{
 for(const suffix of ['', '?suburb=1&fringe=4','?district=civic&town-debug=1','?district=town&first-walk=0']){
  const u=new URL(publishedDemoUrl('https://byron2306.github.io/Surround-Me/'+suffix));assert.equal(u.searchParams.get('district'),'town');assert.equal(u.searchParams.get('first-walk'),'1');for(const key of ['suburb','fringe','town-debug'])assert.equal(u.searchParams.has(key),false);
 }
 const u=new URL(publishedDemoUrl('https://byron2306.github.io/Surround-Me/?v=release#clinic'));assert.equal(u.searchParams.get('v'),'release');assert.equal(u.hash,'#clinic');
});
test('local review URLs and unrelated GitHub projects remain untouched',()=>{
 for(const u of ['http://127.0.0.1:8080/?district=civic','http://localhost:8080/?suburb=1&fringe=4','https://byron2306.github.io/Other-Game/?district=civic'])assert.equal(publishedDemoUrl(u),u);
});
