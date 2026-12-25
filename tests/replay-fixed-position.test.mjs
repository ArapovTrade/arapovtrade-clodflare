import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/app/practice/replay/replay-position.ts',import.meta.url),'utf8');
const exports={};
new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {planFixedPosition,evaluateTrade}=exports;
const base={side:'long',equity:10000,positionSize:1000,feePercent:.1,entry:100,stop:95,target:110};
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
const candle=(o,h,l,c)=>['S1',o,h,l,c,1];

test('fixed position preserves quantity when stop and target change',()=>{
 const p=planFixedPosition(base);assert.ok(p);
 approx(p.quantity,10);approx(p.notional,1000);
 approx(p.plannedLoss,51.95);approx(p.plannedProfit,97.9);approx(p.riskPercent,.5195);approx(p.riskBudget,p.plannedLoss);
 const adjusted=planFixedPosition({...base,stop:90,target:120});
 approx(adjusted.quantity,p.quantity);approx(adjusted.notional,p.notional);
 approx(adjusted.plannedLoss,101.9);approx(adjusted.plannedProfit,197.8);approx(adjusted.riskPercent,1.019);
});

test('short sizing and actual realized fees agree with plans',()=>{
 const p=planFixedPosition({...base,side:'short',stop:105,target:90});assert.ok(p);
 approx(p.quantity,10);approx(p.plannedLoss,52.05);approx(p.plannedProfit,98.1);approx(p.riskPercent,.5205);
 const result=evaluateTrade(p,[candle(100,101,89,90)]);assert.equal(result.reason,'target');approx(result.net,p.plannedProfit);approx(result.fees,1.9);
 const loss=evaluateTrade(p,[candle(100,106,99,105)]);assert.equal(loss.reason,'stop');approx(loss.net,-p.plannedLoss);approx(loss.equityPercent,-p.riskPercent);
});

test('no leverage: reject excess or zero size and include the entry fee',()=>{
 assert.equal(planFixedPosition({...base,positionSize:10000}),null);
 const max=base.equity/(1+base.feePercent/100);
 assert.ok(planFixedPosition({...base,positionSize:max}));
 assert.equal(planFixedPosition({...base,positionSize:max+.01}),null);
 assert.ok(planFixedPosition({...base,positionSize:10000,feePercent:0}));
 for(const patch of [{positionSize:0},{equity:0},{positionSize:NaN},{feePercent:-.01},{feePercent:5.1},{stop:105},{target:90},{side:'invalid'},{entry:Infinity}])assert.equal(planFixedPosition({...base,...patch}),null);
});

test('fractional prices retain precision; fees may exceed a narrow target gain',()=>{
 const p=planFixedPosition({...base,entry:.00000091,stop:.0000008,target:.00000105});
 assert.ok(p);approx(p.notional,1000);assert.ok(p.quantity>1e9);
 const close=planFixedPosition({...base,target:100.01});
 assert.ok(close);assert.ok(close.plannedProfit<0);
});

test('gap losses and short risk beyond the account are not hidden or clipped',()=>{
 const p=planFixedPosition(base);const gap=evaluateTrade(p,[candle(90,91,89,90)]);
 assert.equal(gap.reason,'stop');approx(gap.exit,90);approx(gap.net,-101.9);
 const short=planFixedPosition({...base,side:'short',stop:1500,target:90});
 assert.ok(short);assert.ok(short.riskPercent>100);
});
