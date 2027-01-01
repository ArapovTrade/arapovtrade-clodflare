import assert from 'node:assert/strict';import {test} from 'node:test';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {buildSync} from 'esbuild';
const code=buildSync({stdin:{contents:"export * from './intraday-history.model';export * from './market-instruments.config';export * from './free-analysis.model';export * from './continuous-history.data';export * from './terminal-indicators.model';export * from './terminal-indicators.config';",resolveDir:process.cwd()+'/src/app/practice/free-analysis',loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports',code)(m,m.exports);const {buildIntradayHistory,continuousCase,groupIndex,framePrefix,frameAdvance,migrateDailyToIntraday,emptyAttempt,restoreFreeState,openDemoTrade,evaluateFree,planFor,withPrice,parseJournal,terminalIndicators,defaultIndicatorSettings,TERMINAL_INDICATORS,INTRADAY_URL}=m.exports;
const bytes=readFileSync('public'+INTRADAY_URL);const h=buildIntradayHistory(JSON.parse(bytes),continuousCase);
test('actual M5 data exactly reproduces all daily OHLC and volume; no gaps are synthesized',()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'c61d9b45668d504f0a291e2d783d57f695edb8956fd3adae1fccb5f9cf9e2051');assert.equal(h.master.candles.length,175682);assert.equal(h.frames.D1.length,2262);assert.equal(h.frames.M15.length,58584);assert.equal(h.frames.H1.length,15776);
 for(const tf of ['H1','M15','M5']){const bars=h.frames[tf];assert.equal(bars[0].start,0);assert.equal(bars.at(-1).end,h.master.candles.length-1);for(let i=1;i<bars.length;i++)assert.equal(bars[i].start,bars[i-1].end+1);assert.equal(bars.reduce((s,b)=>s+b.row[5],0),continuousCase.candles.reduce((s,b)=>s+b[5],0));}
});
test('higher timeframes cannot disclose future prices, and 1/7 steps are proper trading candles',()=>{
 for(const tf of ['D1','H1','M15','M5']){const b=h.frames[tf];for(const idx of [h.master.cutoffIndex,h.master.cutoffIndex+1,12345,87654,h.master.candles.length-2]){const view=framePrefix(h,tf,idx),last=view.at(-1);assert.equal(last.end,idx);const raw=h.master.candles.slice(last.start,idx+1);assert.equal(last.row[4],raw.at(-1)[4]);assert.equal(last.row[2],Math.max(...raw.map(r=>r[2])));assert.equal(last.row[3],Math.min(...raw.map(r=>r[3])));assert.equal(last.row[5],raw.reduce((s,r)=>s+r[5],0));const a=frameAdvance(h,tf,idx,7);let n=idx;for(let i=0;i<7;i++)n=frameAdvance(h,tf,n,1);assert.equal(a,n);assert.ok(a>=idx);}}
});
test('daily position, balance, mark and exact visible price migrate without changing P/L or time',()=>{
 const a={...emptyAttempt(),days:9,marks:[{kind:'level',price:230,createdDays:3}]};const old=openDemoTrade(a,continuousCase,'long','position-1');assert.ok(old);const changed=withPrice(old,220,'stop',continuousCase.candles[continuousCase.cutoffIndex+9][4]);assert.ok(changed);const s={id:continuousCase.id,attempts:{[continuousCase.id]:changed},tradeBarrier:'a',realizedNet:123,journal:[]};const n=migrateDailyToIntraday(s,continuousCase,h);assert.equal(n.realizedNet,123);const q=n.attempts[h.master.id];assert.equal(q.tradeEpoch,changed.tradeEpoch);assert.equal(q.marks[0].price,230);const restored=restoreFreeState(JSON.stringify(n),[h.master]);assert.equal(restored.attempts[h.master.id].entry,changed.entry);assert.equal(h.master.candles[h.master.cutoffIndex+q.days][4],continuousCase.candles[continuousCase.cutoffIndex+9][4]);assert.equal(evaluateFree(planFor(q,h.master),h.master,q.days).result.net,evaluateFree(planFor(changed,continuousCase),continuousCase,changed.days).result.net);
});
test('all intraday journal timestamps survive serialization and indicators stay causal',()=>{
 const row={id:'1',series:'1',caseId:h.master.id,side:'long',entryDate:'2022-06-15T10:00',exitDate:'2022-06-15T10:05',entry:100,exit:102,net:2,fees:0,balanceBefore:10000,balanceAfter:10002,reason:'manual'};assert.deepEqual(parseJournal([row]),[row]);const s=defaultIndicatorSettings();for(const id of TERMINAL_INDICATORS)s[id].enabled=true;const a=terminalIndicators(h.master.candles.slice(0,10000),s),b=terminalIndicators(h.master.candles.slice(0,10001),s);for(let i=0;i<a.length;i++)for(let j=0;j<a[i].lines.length;j++)assert.deepEqual(a[i].lines[j].values,b[i].lines[j].values.slice(0,10000));
});

 test('six additional markets use verified real M5 data, synchronized timeframes, and lazy chart rehydration',()=>{
 const {MARKET_INSTRUMENTS,buildInstrumentHistory,MARKET_CASE_IDS,journalSymbol,switchDemoCase}=m.exports;
 for(const instrument of MARKET_INSTRUMENTS.slice(1)){
  const raw=readFileSync('public'+instrument.url),pack=JSON.parse(raw);
  assert.equal(createHash('sha256').update(raw).digest('hex').slice(0,15),instrument.url.match(/-([a-f0-9]{15})\.json$/)[1]);
  const history=buildInstrumentHistory(pack,instrument,continuousCase);
  assert.equal(history.master.symbol,instrument.symbol);assert.equal(history.master.candles.length,instrument.count);
  assert.equal(history.frames.D1.length,instrument.days);assert.equal(history.frames.D1[0].row[0],instrument.start);assert.equal(history.frames.D1.at(-1).row[0],instrument.end);
  assert.equal(journalSymbol(history.master.id),instrument.symbol);
  const total=history.master.candles.reduce((s,r)=>s+r[5],0);
  for(const tf of ['D1','H1','M15','M5'])assert.equal(history.frames[tf].reduce((s,r)=>s+r.row[5],0),total);
  const s={id:h.master.id,attempts:{[h.master.id]:openDemoTrade(emptyAttempt(),h.master,'long','spy-position'),[history.master.id]:{...emptyAttempt(),days:1,marks:[{kind:'level',price:history.master.candles[history.master.cutoffIndex][4],createdDays:0}]}},tradeBarrier:'start',realizedNet:10};
  const switched=switchDemoCase(s,[h.master,history.master],history.master.id,'next','start');
  assert.equal(switched.id,history.master.id);assert.equal(switched.attempts[h.master.id].side,null);assert.equal(switched.journal?.[0]?.caseId,h.master.id);
  const lazy=restoreFreeState(JSON.stringify(switched),[history.master],MARKET_CASE_IDS);
  assert.equal(lazy.attempts[h.master.id].side,null);assert.equal(lazy.realizedNet,switched.realizedNet);
  const restored=restoreFreeState(JSON.stringify(lazy),[history.master,h.master],MARKET_CASE_IDS);
  assert.equal(restored.attempts[history.master.id].marks.length,1);assert.deepEqual(restored.journal,switched.journal);
 }
 });

test('all 28 market/timeframe combinations: causal indicators, complete default window, truthful scales and 1/7 steps',()=>{
 const {MARKET_INSTRUMENTS,buildInstrumentHistory,indicatorVisible,indicatorPanelRange,chartRange}=m.exports;
 for(const instrument of MARKET_INSTRUMENTS){
  const history=instrument.symbol==='SPY'?h:buildInstrumentHistory(JSON.parse(readFileSync('public'+instrument.url)),instrument,continuousCase);
  for(const tf of ['D1','H1','M15','M5']){
   const i=history.master.cutoffIndex,from=framePrefix(history,tf,i).map(x=>x.row),end=frameAdvance(history,tf,i,7),later=framePrefix(history,tf,end).map(x=>x.row);
   let step=i;for(let j=0;j<7;j++)step=frameAdvance(history,tf,step,1);assert.equal(end,step);
   const s=defaultIndicatorSettings(true);const defaults=indicatorVisible(terminalIndicators(from,s),30);
   assert.equal(defaults.length,2);assert.ok(defaults.every(r=>r.lines.every(l=>l.values.length===30&&l.values.every(Number.isFinite))));
   const a=terminalIndicators(from,s),b=terminalIndicators(later,s);for(let j=0;j<a.length;j++)assert.deepEqual(a[j].lines[0].values,b[j].lines[0].values.slice(0,from.length));
   for(const n of [15,30,45,85,160,240,500]){
    const rows=from.slice(-n),r=chartRange(rows,[],emptyAttempt(),undefined,[],tf!=='D1',true),prices=rows.flatMap(x=>[x[2],x[3]]);
    assert.ok(r.lo<=Math.min(...prices)&&r.hi>=Math.max(...prices));assert.ok(r.hi>r.lo&&r.step>0);assert.ok(r.lo>0,instrument.symbol+' '+tf+' '+n);
   }
   const r=defaults.find(r=>r.id==='rsi'),[lo,hi]=indicatorPanelRange(r);assert.ok(lo>=0&&hi<=100&&r.lines[0].values.every(v=>v>=lo&&v<=hi));
  }
 }
});
