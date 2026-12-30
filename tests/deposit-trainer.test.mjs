import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source = readFileSync(new URL('../src/app/article-trainers/deposit/deposit-trainer.model.ts', import.meta.url), 'utf8');
const exports = {};
new Function('exports', ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {simulateDeposit,RISK_PRESETS,WIN_PRESETS,REWARD_PRESETS,INITIAL_EQUITY,TRADE_COUNT} = exports;
const close = (a,b) => assert.ok(Math.abs(a-b) <= Math.max(1e-8,Math.abs(b)*1e-10), `${a} != ${b}`);

test('all 48 preset combinations use exactly 100 trades and compound current balance', () => {
  for (const risk of RISK_PRESETS) for (const rate of WIN_PRESETS) for(const reward of REWARD_PRESETS) {
    const result = simulateDeposit(risk,rate,reward,123);
    assert.equal(result.wins.length, TRADE_COUNT);
    assert.equal(result.wins.filter(Boolean).length, rate);
    assert.equal(result.equity.length, TRADE_COUNT+1);
    assert.equal(result.equity[0], INITIAL_EQUITY);
    let peak=INITIAL_EQUITY, drawdown=0;
    result.wins.forEach((won,i) => {
      const current=result.equity[i+1];
      assert.ok(current>0);
      close(current,result.equity[i]*(1+(won?reward:-1)*risk/100));
      peak=Math.max(peak,current);
      drawdown=Math.max(drawdown,(peak-current)/peak*100);
    });
    close(result.final,INITIAL_EQUITY*(1+risk*reward/100)**rate*(1-risk/100)**(TRADE_COUNT-rate));
    close(result.returnPercent,(result.final/INITIAL_EQUITY-1)*100);
    close(result.maxDrawdownPercent,drawdown);
    assert.ok(drawdown>0 && drawdown<100);
  }
});
test('different seeds produce different orders and drawdowns but same ending equity', () => {
  const a=simulateDeposit(2,40,2,17);
  assert.deepEqual(a,simulateDeposit(2,40,2,17));
  const b=simulateDeposit(2,40,2,18);
  assert.notDeepEqual(a.wins,b.wins);
  assert.notEqual(a.maxDrawdownPercent,b.maxDrawdownPercent);
  close(a.final,b.final);
});
test('losses, gains and volatility drag have correct signs', () => {
  assert.ok(simulateDeposit(5,30,1,1).returnPercent<0);
  assert.ok(simulateDeposit(1,60,3,1).returnPercent>0);
  assert.ok(simulateDeposit(1,50,1,1).returnPercent<0);
});

test('chart computed once per simulation exactly reproduces legacy coordinates for every preset and 32 seeds', () => {
  const {depositChart}=exports;
  for (const risk of RISK_PRESETS) for (const rate of WIN_PRESETS) for(const reward of REWARD_PRESETS) for(let seed=0;seed<32;seed++) {
    const {equity}=simulateDeposit(risk,rate,reward,seed);
    // Independent copy of the prior visual formula; compare strings exactly.
    const scale=()=>{const min=Math.min(...equity),max=Math.max(...equity),pad=Math.max((max-min)*.1,100);return {min:Math.max(0,min-pad),max:max+pad};};
    const y=value=>{const {min,max}=scale();return 10+(max-value)/(max-min)*150;};
    const {min,max}=scale();
    assert.deepEqual(depositChart(equity),{baseline:y(INITIAL_EQUITY),levels:[max,(max+min)/2,min],points:equity.map((v,i)=>i*4+','+y(v)).join(' ')});
  }
});
