import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const root=new URL('../src/app/article-trainers/leverage/',import.meta.url);
const source=readFileSync(new URL('leverage.model.ts',root),'utf8');
const exports={};
new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {LEVERAGE_CAPITAL,LEVERAGE_CHOICES,MOVEMENT_CHOICES,simulateLeverage}=exports;

test('all 16 long scenarios use fully allocated capital and linear notional',()=>{
 assert.equal(LEVERAGE_CAPITAL,1000);assert.deepEqual(LEVERAGE_CHOICES,[1,5,10,20]);assert.deepEqual(MOVEMENT_CHOICES,[2,-1,-2,-5]);
 for(const leverage of LEVERAGE_CHOICES)for(const move of MOVEMENT_CHOICES){
  const r=simulateLeverage(LEVERAGE_CAPITAL,leverage,move);
  assert.equal(r.notional,1000*leverage);
  assert.equal(r.pnl,10*leverage*move);
  assert.equal(r.equity,1000+10*leverage*move);
  assert.equal(r.accountChangePercent,leverage*move);
  assert.equal(r.capitalExhausted,r.equity<=0);
 }
});
test('20× losses reach zero and modeled below-zero equity is not clipped',()=>{
 const zero=simulateLeverage(1000,20,-5);assert.equal(zero.pnl,-1000);assert.equal(zero.equity,0);assert.equal(zero.capitalExhausted,true);
 const below=simulateLeverage(1000,20,-6);assert.equal(below.pnl,-1200);assert.equal(below.equity,-200);assert.equal(below.capitalExhausted,true);
 assert.equal(simulateLeverage(1000,10,-5).capitalExhausted,false);
 assert.equal(simulateLeverage(1000,20,2).equity,1400);
});
test('invalid capital, leverage and impossible price movements are rejected',()=>{
 for(const input of [[0,5,2],[-1000,5,2],[1000,0,2],[1000,.5,2],[1000,5,-101],[NaN,5,2],[1000,Infinity,2],[1000,5,NaN],[Number.MAX_VALUE,20,2]])assert.equal(simulateLeverage(...input),null);
});
test('component exposes accessible choices, comparison, and theoretical warning',()=>{
 const html=readFileSync(new URL('leverage-trainer.component.html',root),'utf8');
 const component=readFileSync(new URL('leverage-trainer.component.ts',root),'utf8');
 const css=readFileSync(new URL('leverage-trainer.component.scss',root),'utf8');
 assert.match(html,/\[attr.aria-pressed\]="leverage\(\)===value"/);
 assert.match(html,/\[attr.aria-pressed\]="movement\(\)===value"/);
 assert.match(html,/aria-live="polite"/);
 assert.match(html,/@if\(result\(\).capitalExhausted\)/);
 assert.match(html,/@for\(row of comparison\(\)/);
 assert.match(component,/реальная ликвидация может наступить раньше/i);
 assert.match(component,/Реальна ліквідація може настати раніше/);
 assert.match(component,/Actual liquidation may occur earlier/);
 assert.match(css,/touch-action:manipulation/);
});
