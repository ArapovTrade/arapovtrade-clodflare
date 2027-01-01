import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const s=readFileSync(new URL('../src/app/practice/chart-zoom.ts',import.meta.url),'utf8');
const e={};new Function('exports',ts.transpileModule(s,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(e);
const {parseChartWindow,chartWindowCount,nextChartWindow}=e;
test('all 365 archive lengths have no more than five reversible zoom transitions',()=>{
 for(let total=1;total<=365;total++){
  let state='all',counts=[total];
  while(true){const next=nextChartWindow(state,total,'in');if(next===state)break;state=next;counts.push(chartWindowCount(next,total));assert.ok(counts.at(-1)<counts.at(-2));assert.ok(counts.length<=6);}
  let out=[counts.at(-1)];while(state!=='all'){state=nextChartWindow(state,total,'out');out.push(chartWindowCount(state,total));assert.ok(out.length<=6);}
  assert.deepEqual(out,counts.reverse());
 }
});
test('128 -> 85 -> 45 -> 15 and archive -> 240 -> 160 -> 85 -> 45 -> 15',()=>{
 for(const [total,expected] of [[128,[128,85,45,15]],[365,[365,240,160,85,45,15]]]){
  let state='all';const actual=[total];while(true){const n=nextChartWindow(state,total,'in');if(n===state)break;state=n;actual.push(chartWindowCount(state,total));}assert.deepEqual(actual,expected);
 }
});
test('legacy 30 remains saved and moves to neighbouring current presets',()=>{
 assert.equal(parseChartWindow('30'),'30');assert.equal(chartWindowCount('30',128),30);assert.equal(nextChartWindow('30',128,'out'),'45');assert.equal(nextChartWindow('30',128,'in'),'15');assert.equal(parseChartWindow('123'),'all');
});

test('the simulator has a reversible 30 candle step without changing archive controls',()=>{
 for(const total of [60,128,500]){
  assert.equal(nextChartWindow('45',total,'in',true),'30');assert.equal(nextChartWindow('15',total,'out',true),'30');assert.equal(nextChartWindow('30',total,'out',true),'45');assert.equal(nextChartWindow('30',total,'in',true),'15');
 }
 assert.equal(nextChartWindow('45',128,'in'),'15');
});
