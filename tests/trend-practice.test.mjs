import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/app/course-trend-practice/trend-practice.model.ts',import.meta.url),'utf8');
const exports={};new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {examples,measure,risingStructure,strongerExample,TIME_MAX,PRICE_MIN,PRICE_MAX}=exports;
test('both trend charts share scales, start and end time and preserve rising highs and lows',()=>{
 for(const e of examples){
  assert.equal(e.points[0].time,0);assert.equal(e.points[0].price,100);assert.equal(e.points.at(-1).time,TIME_MAX);
  assert.ok(e.points.every(p=>p.price>=PRICE_MIN&&p.price<=PRICE_MAX));
  assert.ok(risingStructure(e.points));
  const m=measure(e.points);
  assert.deepEqual(m.map(w=>w.kind),['impulse','pullback','impulse','pullback','impulse']);
  assert.equal(m.reduce((sum,w)=>sum+w.duration,0),TIME_MAX);
  assert.ok(m.every(w=>w.size>0&&w.duration>0&&w.speed===w.size/w.duration));
 }
});
test('stronger impulses versus shortening slower impulses and deepening faster pullbacks',()=>{
 const [a,b]=examples;
 assert.equal(strongerExample,a.id);
 const waves=id=>measure(id.points);
 const ai=waves(a).filter(w=>w.kind==='impulse'), ap=waves(a).filter(w=>w.kind==='pullback');
 const bi=waves(b).filter(w=>w.kind==='impulse'), bp=waves(b).filter(w=>w.kind==='pullback');
 assert.deepEqual(ai.map(w=>w.size),[12,15,16]);assert.deepEqual(ap.map(w=>w.size),[3,4]);
 assert.deepEqual(bi.map(w=>w.size),[12,10,8]);assert.deepEqual(bp.map(w=>w.size),[4,7]);
 assert.ok(ai.every((w,i)=>i===0||w.speed>ai[i-1].speed));
 assert.ok(bi.every((w,i)=>i===0||w.speed<bi[i-1].speed));assert.ok(bp[1].speed>bp[0].speed);
 assert.ok(ai.at(-1).size/ap.at(-1).size>bi.at(-1).size/bp.at(-1).size);
});
