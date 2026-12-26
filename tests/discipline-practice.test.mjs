import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const exp={};new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/course-discipline-practice/discipline-practice.model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exp);
const {entry,target,originalStop,widenedStop,quantity,before,scenarios,choices,plannedRisk,outcome,pricePath,chart,xAt,yAt}=exp;
test('same entry, decision price, target, position size, and risk doubles',()=>{
 assert.equal(entry,100);assert.equal(before.at(-1),98);assert.equal(quantity,1);assert.equal(target,109);assert.equal(originalStop,97);assert.equal(widenedStop,94);assert.equal(plannedRisk('keep'),3);assert.equal(plannedRisk('widen'),6);
});
test('on decline both stops are reached, original loses 3 and widened loses 6',()=>{
 assert.deepEqual(outcome(scenarios[0],'keep'),{exit:97,result:-3,risk:3,event:'stop',step:4});
 assert.deepEqual(outcome(scenarios[0],'widen'),{exit:94,result:-6,risk:6,event:'stop',step:6});
});
test('same recovery path stops original and reaches target with widened stop',()=>{
 assert.deepEqual(outcome(scenarios[1],'keep'),{exit:97,result:-3,risk:3,event:'stop',step:4});
 assert.deepEqual(outcome(scenarios[1],'widen'),{exit:109,result:9,risk:6,event:'target',step:7});
});
test('both hidden paths are identical and only choice reveals future prices',()=>{
 assert.equal(pricePath(scenarios[0],false),pricePath(scenarios[1],false));
 assert.equal(pricePath(scenarios[0],false).split(' ').length,before.length);
 assert.notEqual(pricePath(scenarios[0],true),pricePath(scenarios[1],true));
 for(const s of scenarios)assert.equal(pricePath(s,true).split(' ').length,before.length+s.after.length);
});
test('each result hits exact level in first crossing segment, and never hits both exit levels on the segment',()=>{
 for(const s of scenarios)for(const c of choices){const r=outcome(s,c),path=[...before,...s.after],stop=c==='keep'?originalStop:widenedStop;
  for(let i=before.length;i<r.step;i++)assert.ok(path[i]>stop&&path[i]<target);
  assert.ok(r.exit>=Math.min(path[r.step-1],path[r.step])&&r.exit<=Math.max(path[r.step-1],path[r.step]));
  assert.ok(!(Math.min(path[r.step-1],path[r.step])<=stop&&Math.max(path[r.step-1],path[r.step])>=target));
  assert.equal(r.result,r.exit-entry);
 }
 assert.equal(xAt(0),chart.left);assert.equal(xAt(7),chart.right);assert.equal(yAt(chart.min),chart.bottom);assert.equal(yAt(chart.max),chart.top);
});
