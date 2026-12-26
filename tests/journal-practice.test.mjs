import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/app/course-journal-practice/journal-practice.model.ts',import.meta.url),'utf8');
const exports={};new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {trades,filterTrades,netCents,summarize}=exports;
test('expenses are positive deductions; every trade is represented once and both categories include gains and losses',()=>{
 assert.equal(trades.length,8);assert.equal(new Set(trades.map(t=>t.id)).size,8);
 assert.ok(trades.every(t=>t.expenseCents>0&&Number.isInteger(t.expenseCents)&&netCents(t)===t.grossCents-t.expenseCents));
 for(const f of ['adherent','violation']){
  const subset=filterTrades(trades,f);
  assert.equal(subset.length,4);
  assert.ok(subset.some(t=>netCents(t)>0));assert.ok(subset.some(t=>netCents(t)<0));
 }
});
test('subsets have distinct net totals and rounded averages; the full result remains invariant',()=>{
 const before=summarize(trades);
 assert.deepEqual(summarize(filterTrades(trades,'all')),{count:8,gross:1500,expenses:1125,net:375,mean:47});
 const adherent=summarize(filterTrades(trades,'adherent'));
 const violation=summarize(filterTrades(trades,'violation'));
 assert.deepEqual(adherent,{count:4,gross:5000,expenses:575,net:4425,mean:1106});
 assert.deepEqual(violation,{count:4,gross:-3500,expenses:550,net:-4050,mean:-1013});
 assert.equal(adherent.net+violation.net,before.net);
 assert.deepEqual(summarize(trades),before);
});
test('symmetric half-cent rounding and empty summary',()=>{
 const t=(n)=>({id:1,adherent:true,reason:'confirmed',grossCents:n,expenseCents:0});
 assert.equal(summarize([t(-1),t(0)]).mean,-1);
 assert.equal(summarize([t(1),t(0)]).mean,1);
 assert.deepEqual(summarize([]),{count:0,gross:0,expenses:0,net:0,mean:0});
});
