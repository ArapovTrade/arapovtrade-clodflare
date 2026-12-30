import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
test('archive JSON assets reproduce the canonical publications and editions with content-addressed names',()=>{
 execFileSync(process.execPath,['tools/build-tradingview-data.mjs','--check']);
 const files=readdirSync('public/assets/tv/data').filter(f=>f.endsWith('.json'));
 assert.ok(files.length>=4);
 for(const file of files){
  const content=readFileSync('public/assets/tv/data/'+file);
  assert.match(file,new RegExp(crypto.createHash('sha256').update(content).digest('hex').slice(0,12)+'\\.json$'));
  assert.ok(JSON.parse(content));
 }
});
test('strategy images preserve original geometry and every inline textual label',()=>{
 execFileSync(process.execPath,['tools/build-strategy-signal-charts.mjs','--check']);
 const originals=JSON.parse(readFileSync('src/app/strategy-catalog/strategy-catalog.data.ts','utf8').match(/STRATEGIES: readonly StrategyRecord\[\] = (\[.*\]);/s)[1]);
 const generated=JSON.parse(readFileSync('src/app/strategy-catalog/strategy-catalog-runtime.data.ts','utf8').split('STRATEGIES:readonly StrategyRenderRecord[]=')[1].slice(0,-2));
 assert.equal(generated.length,24);
 for(let i=0;i<24;i++)for(const side of ['buy','sell']){
  const source=originals[i][side].svg,actual=generated[i][side];
  const text=[...source.matchAll(/<text\b[^>]*>[\s\S]*?<\/text>/g)].map(m=>m[0]);
  assert.deepEqual([...actual.labels.matchAll(/<text\b[^>]*>[\s\S]*?<\/text>/g)].map(m=>m[0]),text);
  assert.equal(actual.alt,source.match(/aria-label="([^"]+)"/)[1]);
  assert.equal(readFileSync('public'+actual.src,'utf8').replace(' xmlns="http://www.w3.org/2000/svg"',''),source.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,''));
  assert.equal(actual.date,originals[i][side].date);
 }
});
