import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/app/article-trainers/deposit-recovery/deposit-recovery.model.ts',import.meta.url),'utf8');
const exports={};new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {depositRecovery}=exports;
const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1,Math.abs(b))*1e-10,a+' != '+b);
test('drawdown recovery: zero, 20%, half, 90%, total loss',()=>{
 assert.deepEqual(depositRecovery(10000,0),{loss:0,remaining:10000,recoveryPercent:0});
 assert.deepEqual(depositRecovery(10000,20),{loss:2000,remaining:8000,recoveryPercent:25});
 assert.deepEqual(depositRecovery(10000,50),{loss:5000,remaining:5000,recoveryPercent:100});
 assert.deepEqual(depositRecovery(10000,90),{loss:9000,remaining:1000,recoveryPercent:900});
 assert.deepEqual(depositRecovery(10000,100),{loss:10000,remaining:0,recoveryPercent:null});
});
test('all 10001 basis-point drawdowns with varied balances, independent accounting identity',()=>{
 for(const equity of [.01,1,123.45,10000,1e9]) for(let bp=0;bp<=10000;bp++){
  const r=depositRecovery(equity,bp/100);assert.ok(r);
  near(r.loss+r.remaining,equity);
  if(bp===10000){assert.equal(r.recoveryPercent,null);assert.equal(r.remaining,0);}
  else {near(r.remaining*(1+r.recoveryPercent/100),equity);assert.ok(Number.isFinite(r.recoveryPercent));}
 }
});
test('invalid and ambiguous entries do not show a result',()=>{
 for(const n of [0,-1,NaN,Infinity,1e9+1,.001]) assert.equal(depositRecovery(n,20),null);
 for(const n of [-1,100.1,NaN,Infinity,99.999,.001]) assert.equal(depositRecovery(10000,n),null);
});
