import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source = readFileSync(new URL('../src/app/article-trainers/forex-lot/forex-lot.model.ts', import.meta.url),'utf8');
const exports = {};
new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {PAIRS,ACCOUNTS,conversionKind,pipSize,pipValue,lotSize,valuePerStandardLot}=exports;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),a+' != '+b);
test('quote-currency, base-currency and cross-account conversions',()=>{
 assert.equal(conversionKind('EUR/USD','USD'),'none');
 assert.equal(conversionKind('USD/JPY','USD'),'pair');
 assert.equal(conversionKind('EUR/GBP','USD'),'cross');
 assert.equal(pipValue('EUR/USD','USD',0,.1).value,1);
 near(pipValue('USD/JPY','USD',150,1).value,1000/150);
 near(pipValue('EUR/GBP','USD',1.25,1).value,12.5);
 near(pipValue('EUR/JPY','JPY',0,.1).value,100);
 near(pipValue('EUR/USD','UAH',42,1).value,420);
});
test('known position sizing cases, minimum lot step and no position below risk limit',()=>{
 const eu=lotSize('EUR/USD','USD',0,10000,1,50);
 assert.equal(eu.lots,.2);assert.equal(eu.units,20000);assert.equal(eu.plannedLoss,100);
 const jp=lotSize('USD/JPY','USD',150,10000,1,40);
 assert.equal(jp.lots,.37);near(jp.plannedLoss,37/100*40*1000/150);
 const cross=lotSize('EUR/GBP','USD',1.25,10000,1,50);
 assert.equal(cross.lots,.16);near(cross.plannedLoss,100);
 assert.equal(lotSize('EUR/USD','USD',0,100,.1,100).lots,0);
});
test('all 28 pairs and 10 account currencies, independent formulas and conservative rounding',()=>{
 assert.equal(PAIRS.length,28);assert.equal(new Set(PAIRS).size,28);assert.equal(ACCOUNTS.length,10);
 for(const pair of PAIRS) for(const account of ACCOUNTS) for(const rate of [.0067,.91,1.25,150,42]) {
   const [base,quote]=pair.split('/');
   const expectedPip=(quote==='JPY'?.01:.0001)*100000*(quote===account?1:base===account?1/rate:rate);
   near(valuePerStandardLot(pair,account,rate),expectedPip);
   near(pipValue(pair,account,rate,.37).value,expectedPip*.37);
   for(const [balance,risk,stop] of [[1000,.5,15],[10000,1,50],[20000,2,73],[100,.1,100]]) {
     const r=lotSize(pair,account,rate,balance,risk,stop);
     assert.ok(r);
     assert.ok(r.plannedLoss<=r.budget);
     assert.ok((r.lots+.01)*stop*expectedPip>=r.budget-1e-8);
     assert.equal(r.units/100000,r.lots);
   }
 }
});
test('invalid rates, zero and negative inputs, nonfinite values cannot produce trade size',()=>{
 for(const n of [0,-1,NaN,Infinity,1e10]) assert.equal(valuePerStandardLot('USD/JPY','USD',n),null);
 for(const n of [0,-1,NaN,Infinity]) {
  assert.equal(pipValue('EUR/USD','USD',0,n),null);
  assert.equal(lotSize('EUR/USD','USD',0,n,1,50),null);
  assert.equal(lotSize('EUR/USD','USD',0,1000,n,50),null);
  assert.equal(lotSize('EUR/USD','USD',0,1000,1,n),null);
 }
 assert.equal(lotSize('EUR/USD','USD',0,1000,101,50),null);
 assert.equal(lotSize('EUR/USD','USD',0,1e12,100,.00001),null);
});
