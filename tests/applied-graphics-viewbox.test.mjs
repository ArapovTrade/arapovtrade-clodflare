import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

test('all external practical chart SVGs define a case-sensitive viewBox',()=>{
 const roots=['src/app/applied-studies','src/app/indicator-studies'];
 const urls=new Set();
 for(const root of roots) for(const name of readdirSync(root).filter(x=>x.endsWith('.html'))){
  const page=readFileSync(root+'/'+name,'utf8');
  for(const [asset] of page.matchAll(/\/assets\/img\/(?:applied|indicator)-research\/[\w.-]+\.svg/g)) urls.add(asset);
 }
 assert.ok(urls.size>100);
 for(const asset of urls){
  const svg=readFileSync('public'+asset,'utf8'),tag=svg.match(/<svg\b[^>]*>/)?.[0];
  assert.ok(tag,asset);
  assert.match(tag,/\bviewBox="[^"]+"/,asset);
  assert.doesNotMatch(tag,/\bviewbox=/,asset);
 }
});
