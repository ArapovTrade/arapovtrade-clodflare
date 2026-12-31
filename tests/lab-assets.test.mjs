import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {compileLab,LAB_NAMES} from '../tools/build-lab-module.mjs';

test('each immutable lab exactly matches the current standalone compiler output',async()=>{
 const mapText=await readFile('src/app/strategy-catalog/lab-module-assets.ts','utf8');
 const map=JSON.parse(mapText.match(/LAB_MODULE_ASSETS=(\{.*\}) as const;/)[1]);
 assert.deepEqual(Object.keys(map),LAB_NAMES);
 for(const name of LAB_NAMES){
  const bytes=await compileLab(name),hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
  assert.equal(map[name],'/assets/lab-modules/'+name+'-'+hash+'.js');
  assert.deepEqual(await readFile('public'+map[name]),bytes);
 }
 for(const f of await readdir('public/assets/lab-modules')){
  const m=/^(?:signal-lab|ai-trading|bot-backtest)-([a-f0-9]{16})\.js$/.exec(f);
  assert.ok(m,f);const bytes=await readFile('public/assets/lab-modules/'+f);assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,16),m[1],f);
 }
});
test('lab loaders use only lazy immutable entrypoints, retaining mutable compatibility builds',async()=>{
 const loader=await readFile('src/app/strategy-catalog/strategy-catalog.component.ts','utf8'),pkg=JSON.parse(await readFile('package.json','utf8')),headers=await readFile('public/_headers','utf8');
 assert.ok(pkg.scripts.build.indexOf('node tools/build-lab-assets.mjs')<pkg.scripts.build.indexOf('node tools/build-course-variants.mjs'));
 assert.match(headers,/\/assets\/lab-modules\/\*\.js\s+Cache-Control: public, max-age=2592000, immutable\s+X-Robots-Tag: noindex/);
 for(const name of LAB_NAMES){
  assert.ok(loader.includes("script.src=LAB_MODULE_ASSETS['"+name+"']"));
  assert.match(await readFile('tools/build-'+name+'.mjs','utf8'),/resolve\(out,'lab\.js'\)/);
  assert.ok(pkg.scripts.build.includes('node tools/build-'+name+'.mjs'));
 }
});
