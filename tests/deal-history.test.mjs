import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildSync} from 'esbuild';
const c=buildSync({stdin:{contents:"export * from './deal-history.model';export * from './deal-builder.model';export * from '../practice/free-analysis/continuous-history.data';",resolveDir:process.cwd()+'/src/app/deal-builder',loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports',c)(m,m.exports);
const {FIRST_INDEX,LAST_INDEX,HISTORY_WINDOW,continuousCandles,dateAt,indexForDate,historyScene,visibleHistory,advanceHistory,nextHistoryIndex,entry,evaluate,initialPlan,readHistoryPlan,saveHistoryPlan,readHistoryIndex,saveHistoryIndex,historyKey}=m.exports;
const ohlc=([,o,h,l,c])=>[o,h,l,c];
test('every start date corresponds exactly to the source history, with no synthetic series or missing dates',()=>{
 assert.equal(LAST_INDEX,continuousCandles.length-2);
 for(let i=FIRST_INDEX;i<=LAST_INDEX;i++){
  assert.equal(indexForDate(dateAt(i)),i);const sc=historyScene(i);
  assert.deepEqual(sc.past[0],ohlc(continuousCandles[i-HISTORY_WINDOW+1]));assert.deepEqual(sc.past.at(-1),ohlc(continuousCandles[i]));assert.deepEqual(sc.future[0],ohlc(continuousCandles[i+1]));
 }
 assert.equal(indexForDate('2000-01-01'),null);assert.equal(indexForDate('2018-06-03'),indexForDate('2018-06-01'));
});
test('rolling chart reveals only real past and selected next candles, including last date',()=>{
 for(const i of [FIRST_INDEX,500,1500,LAST_INDEX]){
  const sc=historyScene(i);for(const n of [0,1,7,50,sc.future.length]){
   const end=i+Math.min(n,sc.future.length);assert.deepEqual(visibleHistory(sc,n),continuousCandles.slice(end-HISTORY_WINDOW+1,end+1).map(ohlc));
  }
 }
});
test('seven-day reveal stops immediately at real trade exit, no fabricated outcome',()=>{
 for(const i of [FIRST_INDEX,200,1100,LAST_INDEX]){
  const sc=historyScene(i),price=entry(sc),p={...initialPlan(),step:6,side:'buy',level:price,reason:2,stop:price*.99,target:price*1.02};
  let q=p;for(let j=0;j<7;j++)q=advanceHistory(sc,q,1);assert.deepEqual(advanceHistory(sc,p,7),q);
  if(evaluate(sc,q))assert.equal(evaluate(sc,q).candle,q.reveal);
  assert.equal(nextHistoryIndex(i,q),Math.min(LAST_INDEX,i+Math.max(1,q.reveal)));
 }
});
test('sparse dated plans retain precision and never overwrite old synthetic plans',()=>{
 const map=new Map([['arapovtrade.deal-builder.v1','legacy']]),s={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 assert.equal(readHistoryIndex(s),FIRST_INDEX);const i=1000,j=2000;
 const a={...initialPlan(),side:'buy',step:2,level:234.78},b={...initialPlan(),side:'sell',step:2,level:345.12};
 saveHistoryPlan(s,i,a);saveHistoryPlan(s,j,b);saveHistoryIndex(s,j);
 assert.deepEqual(readHistoryPlan(s,i),a);assert.deepEqual(readHistoryPlan(s,j),b);assert.equal(readHistoryIndex(s),j);assert.equal(map.size,4);assert.equal(map.get('arapovtrade.deal-builder.v1'),'legacy');
 map.set(historyKey(i),'broken');assert.deepEqual(readHistoryPlan(s,i),initialPlan());
});
