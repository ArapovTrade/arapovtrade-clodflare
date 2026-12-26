import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/app/course-demo-practice/demo-practice.model.ts',import.meta.url),'utf8');
const exports={};new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {createAccount,openLong,movePrice,closePosition,equity,floatingResult,PRICE_PRESETS}=exports;
test('all three price outcomes keep balance unchanged before closing and equity unchanged at close',()=>{
 for(const price of PRICE_PRESETS){
  const before=createAccount();
  assert.equal(before.balance,1000);assert.equal(equity(before),1000);assert.equal(floatingResult(before),0);
  const opened=openLong(before);assert.equal(opened.stage,'open');assert.equal(opened.price,100);
  const changed=movePrice(opened,price);
  assert.equal(changed.balance,1000);assert.equal(floatingResult(changed),price-100);assert.equal(equity(changed),1000+price-100);
  const closed=closePosition(changed);
  assert.equal(closed.stage,'closed');assert.equal(closed.balance,equity(changed));assert.equal(closed.realized,price-100);
  assert.equal(floatingResult(closed),0);assert.equal(equity(closed),equity(changed));
 }
});
test('price movements are revalued, not accumulated; reset restores the original account',()=>{
 let a=openLong(createAccount());
 for(const p of [105,95,105,100,95])a=movePrice(a,p);
 assert.equal(a.balance,1000);assert.equal(equity(a),995);
 const closed=closePosition(a);
 assert.equal(closed.balance,995);assert.equal(createAccount().balance,1000);
});
test('stage guards disallow movement outside open positions, re-opening and repeat closing',()=>{
 const ready=createAccount(),active=openLong(ready),closed=closePosition(movePrice(active,105));
 assert.equal(movePrice(ready,105),ready);assert.equal(closePosition(ready),ready);
 assert.equal(openLong(active),active);assert.equal(openLong(closed),closed);
 assert.equal(movePrice(closed,95),closed);assert.equal(closePosition(closed),closed);
 assert.equal(movePrice(active,200),active);
});
