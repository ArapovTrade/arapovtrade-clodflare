import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
function load(path){
 const src=readFileSync(new URL(path,import.meta.url),'utf8'),exports={};
 new Function('exports',ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);return exports;
}
const m=load('../src/app/practice/signal-lab/signal-lab.model.ts');
const {coinloreCandles:c}=load('../src/app/practice/replay/coinlore-candles.data.ts');
const defs=m.calculateIndicators(c),combos=m.calculateCombinations(c,defs),all={...defs,...combos};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const bars=(pts)=>pts.map((v,i)=>[String(i),v,v+1,v-1,v,1]);
test('SMA/EMA and Wilder smoothing have explicit seeds and correct warmup',()=>{
 assert.deepEqual(m.sma([1,2,3,4,5],3),[null,null,2,3,4]);
 assert.deepEqual(m.ema([1,2,3,4,5],3),[null,null,2,3,4]);
 assert.deepEqual(m.wilder([1,2,3,4,5],3).slice(0,3),[null,null,2]);
 close(m.wilder([1,2,3,4,5],3)[3],8/3);
 assert.deepEqual(m.rsi([1,2,3,4,5],3),[null,null,null,100,100]);
 assert.deepEqual(m.rsi([3,2,1,0],2),[null,null,0,0]);
});
test('flat fractional prices stay neutral, no false signals in 24 rules',()=>{
 const f=Array.from({length:110},(_,i)=>[String(i),100.1,100.1,100.1,100.1,0]);
 const flat=m.calculateIndicators(f),cc=flat.cci.oscillator[0].values;
 assert.ok(cc.slice(0,19).every(x=>x===null));assert.ok(cc.slice(19).every(x=>x===0));
 for(const key of ['rsi','stoch','stochrsi'])assert.ok(flat[key].oscillator[0].values.filter(v=>v!==null).every(x=>x===50));
 assert.ok(flat.williams.oscillator[0].values.filter(v=>v!==null).every(x=>x===-50));
 for(const d of Object.values({...flat,...m.calculateCombinations(f,flat)}))assert.equal(d.signals.length,0);
});
test('warm-up, previous 20-day range and Ichimoku displacement are explicit',()=>{
 const warm={sma:[49,'price',1],rsi:[14,'oscillator',0],macd:[33,'oscillator',1],bb:[19,'price',0],range:[20,'price',0],ema:[20,'price',1],stoch:[17,'oscillator',1],cci:[19,'oscillator',0],dmi:[27,'oscillator',2],supertrend:[9,'price',1],sar:[1,'price',0],ichimoku:[77,'price',3],stochrsi:[31,'oscillator',1],williams:[13,'oscillator',0],ao:[33,'oscillator',0]};
 for(const [k,[first,key,line]] of Object.entries(warm)){
  const values=defs[k][key][line].values;
  assert.ok(values.slice(0,first).every(x=>x===null),k);
  if(!['sar','supertrend'].includes(k))assert.notEqual(values[first],null,k);
  assert.ok(defs[k].signals.every(x=>x.i>=(k==='stoch'?16:k==='stochrsi'?30:k==='dmi'?27:k==='ichimoku'?78:first)),k);
 }
 assert.equal(defs.range.price[0].values[20],Math.max(...c.slice(0,20).map(v=>v[2])));
 const cloud=m.ichimoku(c.map(v=>v[2]),c.map(v=>v[3]));
 assert.equal(cloud.spanB[77],(Math.max(...c.slice(0,52).map(v=>v[2]))+Math.min(...c.slice(0,52).map(v=>v[3])))/2);
 assert.equal(cloud.spanA[51],(cloud.tenkan[25]+cloud.kijun[25])/2);
 assert.ok(cloud.top.slice(0,77).every(x=>x===null));
});
test('known supertrend, SAR and DMI values on monotonic bars',()=>{
 const b=bars(Array.from({length:50},(_,i)=>100+i));
 const st=m.supertrend(b),sar=m.parabolicSAR(b),dm=m.directionalMovement(b);
 assert.equal(st.value[8],null);assert.equal(st.value[9],115);assert.equal(st.dir[9],-1);assert.equal(st.dir[16],1);
 assert.equal(sar.value[0],null);assert.equal(sar.value[1],99);assert.equal(sar.dir[1],1);
 for(let i=2;i<b.length;i++)assert.ok(sar.value[i]<=Math.min(b[i-1][3],b[i-2][3]));
 close(dm.plusDI[14],50);close(dm.minusDI[14],0);close(dm.adx[27],100);
});
test('every signal and plotted value on every historical prefix is invariant (no future leakage)',()=>{
 for(let n=1;n<=c.length;n++){
  const p=c.slice(0,n),d=m.calculateIndicators(p),co=m.calculateCombinations(p,d);
  for(const [key,definition] of Object.entries({...d,...co})){
   assert.deepEqual(definition.signals,all[key].signals.filter(s=>s.i<n),key+' '+n);
   const lines=[...definition.price,...definition.oscillator,...(definition.panels??[]).flatMap(x=>x.lines)];
   const reference=[...all[key].price,...all[key].oscillator,...(all[key].panels??[]).flatMap(x=>x.lines)];
   for(let j=0;j<lines.length;j++)assert.equal(lines[j].values[n-1],reference[j].values[n-1],key+' '+n);
  }
 }
});
test('all 24×4×3 combinations of rules, horizons and filters evaluate exact next-open / nth-close returns',()=>{
 let count=0;
 for(const d of Object.values(all))for(const h of m.HORIZONS)for(const f of ['all',1,-1]){
  const rows=m.evaluateSignals(c,d.signals,h,f),st=m.statistics(rows),known=rows.filter(x=>x.result!==null);
  assert.equal(rows.length,d.signals.filter(s=>f==='all'||s.dir===f).length);
  for(const s of rows){
   assert.equal(s.entry,s.i+1);assert.equal(s.end,s.i+h);
   assert.equal(s.entryPrice,c[s.i+1]?.[1]??null);assert.equal(s.endPrice,c[s.i+h]?.[4]??null);
   assert.equal(s.result,s.end>=c.length?null:s.dir*(c[s.end][4]-c[s.entry][1])/c[s.entry][1]*100);
  }
  assert.equal(st.evaluated,known.length);assert.equal(st.pending,rows.length-known.length);
  assert.equal(st.positive+st.negative+st.flat,known.length);
  assert.equal(st.average,known.length?known.reduce((a,s)=>a+s.result,0)/known.length:null);count++;
 }assert.equal(count,288);
});
test('nine predeclared combined rules are fixed; no RSI+DMI signals is a truthful zero',()=>{
 const expected={'ema-rsi':13,'macd-sma':12,'bb-rsi':8,'supertrend-macd':6,'rsi-dmi':0,'range-dmi':12,'ema-rsi-macd':11,'macd-rsi-dmi':6,'supertrend-rsi-macd':6};
 for(const [k,v] of Object.entries(expected))assert.equal(combos[k].signals.length,v,k);
 for(const h of m.HORIZONS)assert.deepEqual(m.statistics(m.evaluateSignals(c,combos['rsi-dmi'].signals,h)),{total:0,evaluated:0,pending:0,positive:0,negative:0,flat:0,average:null});
});
test('incomplete signals never count in evaluated result; flat is separate',()=>{
 const fixture=[['a',100,100,100,100,1],['b',100,100,100,100,1],['c',100,100,100,100,1]];
 const rows=m.evaluateSignals(fixture,[{i:0,dir:1},{i:1,dir:-1},{i:2,dir:1}],1);
 assert.deepEqual(m.statistics(rows),{total:3,evaluated:2,pending:1,positive:0,negative:0,flat:2,average:0});
});

test('laboratory caches exact signal lists and comparison metrics only for the current horizon/filter',()=>{
 const cached=m.createSignalEvaluationCache(c,all);
 for(const horizon of m.HORIZONS) for(const filter of ['all',1,-1]){
   let first;
   for(const kind of [...m.INDICATORS,...m.COMBINATIONS]){
     const result=cached(kind,horizon,filter),signals=m.evaluateSignals(c,all[kind].signals,horizon,filter);
     assert.deepEqual(result,{signals,stats:m.statistics(signals)});
     assert.equal(cached(kind,horizon,filter),result);
     first??=result;
   }
   assert.equal(cached(m.INDICATORS[0],horizon,filter),first);
 }
 const a=cached('rsi',1,'all');
 cached('rsi',3,'all');
 assert.notEqual(cached('rsi',1,'all'),a);
});

test('constant-threshold signal crossings match the original full-array reference exactly',()=>{
 const thresholds={rsi:[30,70],stoch:[20,80],cci:[-100,100],stochrsi:[20,80],williams:[-80,-20]};
 for(const [kind,[lower,upper]] of Object.entries(thresholds)){
  const values=defs[kind].oscillator[0].values,low=values.map(()=>lower),high=values.map(()=>upper);
  const expected=values.flatMap((_,i)=>m.cross(values,low,i)===1?[{i,dir:1}]:m.cross(values,high,i)===-1?[{i,dir:-1}]:[]);
  assert.deepEqual(defs[kind].signals,expected,kind);
 }
 const ao=defs.ao.oscillator[0].values,zero=ao.map(()=>0);
 assert.deepEqual(defs.ao.signals,ao.flatMap((_,i)=>{const dir=m.cross(ao,zero,i);return dir?[{i,dir}]:[]}));
});
