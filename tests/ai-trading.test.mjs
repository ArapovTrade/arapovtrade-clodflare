import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import ts from 'typescript';
function load(path){
 const text=readFileSync(new URL(path,import.meta.url),'utf8'),exports={};
 new Function('exports',ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);return exports;
}
const m=load('../src/app/practice/ai-trading/ai-trading.model.ts');
const {AI_TRIALS:trials,AI_DECISIONS:decisions}=load('../src/app/practice/ai-trading/ai-trading.data.ts');
const {coinloreCandles:data}=load('../src/app/practice/replay/coinlore-candles.data.ts');
const sha=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
test('all 47 predetermined weekly control points, complete future windows, and exactly frozen Russian responses',()=>{
 assert.equal(trials.length,47);assert.deepEqual(decisions,trials.map(t=>[t.i,t.decision]));m.validateTrials(data,trials);
 assert.deepEqual(trials.map(t=>t.i),Array.from({length:47},(_,k)=>29+7*k));
 assert.equal(sha(trials.map(t=>[t.k,t.i,t.decision,t.reason.ru])),'9e7fee6a83a8c99ea867e63f8399541735ce426cf016ced4158e057834684975');
 for(const t of trials){assert.deepEqual(Object.keys(t),['k','i','decision','reason']);assert.deepEqual(Object.keys(t.reason),['ru','uk','en']);assert.ok(t.reason.uk.length&&t.reason.en.length);}
 assert.throws(()=>m.validateTrials(data,trials.slice(0,-1)));
});
test('all 1410 normalized OHLCV rows reconstruct the exact frozen model inputs without a duplicated input archive',()=>{
 const inputs=trials.map(t=>m.normalizedInput(data,t.i));
 assert.equal(inputs.flat().length,1410);assert.equal(sha(inputs),'7fe5ac6b469caf7add5c51ebd99e246c513fc9d7d8d99fae37577418a22315b9');
 for(const [k,rows] of inputs.entries()){
  assert.equal(rows.length,30);assert.equal(rows[0][0],100);
  const i=trials[k].i;
  const altered=data.map((r,j)=>j>i?[r[0],r[1]*10,r[2]*10,r[3]*10,r[4]*10,r[5]*1e5]:r);
  assert.deepEqual(m.normalizedInput(altered,i),rows);
 }
});
test('each evaluation uses the next opening and Nth close; directional sign and excluded skips are exact',()=>{
 for(const trial of trials)for(const h of [1,3,5,10]){
  const e=m.evaluateTrial(data,trial,h);assert.equal(e.reference,trial.i+1);assert.equal(e.end,trial.i+h);
  assert.equal(e.referencePrice,data[e.reference][1]);assert.equal(e.endPrice,data[e.end][4]);
  const movement=(e.endPrice-e.referencePrice)/e.referencePrice*100;assert.equal(e.marketMovement,movement);
  assert.equal(e.directionalMovement,trial.decision==='SKIP'?null:trial.decision==='BUY'?movement:-movement);
 }
});
test('fixed primary and secondary accuracy/average include every Buy or Sell, exclude every Skip',()=>{
 const expected={1:[17,15,.40690502058415967],3:[16,16,.22730455724078058],5:[16,16,-.03840350531510581],10:[20,12,1.0105520371577832]};
 assert.equal(m.PRIMARY_HORIZON,5);
 for(const h of [1,3,5,10]){
  const s=m.aiStatistics(data,trials,h);assert.deepEqual(s,{total:47,buy:11,sell:21,skip:15,evaluated:32,pending:0,correct:expected[h][0],wrong:expected[h][1],flat:0,average:expected[h][2]});
 }
});
test('incomplete and equal-price signals are handled honestly; skip never becomes a result',()=>{
 const t={...trials[0],decision:'BUY',i:0},c=[['a',100,100,100,100,1],['b',100,100,100,100,1]];
 assert.equal(m.evaluateTrial(c,t,1).directionalMovement,0);
 assert.equal(m.evaluateTrial(c,t,3).directionalMovement,null);
 assert.equal(m.evaluateTrial(c,{...t,decision:'SKIP'},1).directionalMovement,null);
 const s=m.aiStatistics(c,[t,{...t,decision:'SKIP'}],1);assert.equal(s.flat,1);assert.equal(s.skip,1);assert.equal(s.evaluated,1);
});

test('frozen AI summaries equal the original calculation at every horizon and are reused across actions',()=>{
 const cached=m.createAiStatisticsCache(data,trials);
 const results=m.AI_HORIZONS.map(h=>cached(h));
 for(const [i,h] of m.AI_HORIZONS.entries()){
  assert.deepEqual(results[i],m.aiStatistics(data,trials,h));
  assert.equal(cached(h),results[i]);
 }
});
