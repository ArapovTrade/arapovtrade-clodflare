import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const code=buildSync({stdin:{contents:"export * from './market-pack';export * from './intraday-history.model';export * from './market-instruments.config';export * from './continuous-history.data';",resolveDir:process.cwd()+'/src/app/practice/free-analysis',loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports',code)(m,m.exports);
const {MARKET_INSTRUMENTS,buildIntradayHistory,buildInstrumentHistory,groupFrames,groupAllFrames,continuousCase}=m.exports;
for(const instrument of MARKET_INSTRUMENTS)test(instrument.symbol+' — one-pass candles and all frame boundaries exactly match the original aggregation',()=>{
 const pack=JSON.parse(readFileSync('public'+instrument.packedUrl));
 const h=instrument.symbol==='SPY'?buildIntradayHistory(pack,continuousCase):buildInstrumentHistory(pack,instrument,continuousCase);
 for(const tf of ['D1','H1','M15','M5'])assert.deepEqual(h.frames[tf],groupFrames(h.master.candles,tf));
 assert.deepEqual(groupAllFrames([]),{D1:[],H1:[],M15:[],M5:[]});
});
test('windowed frame extraction matches full prefix, including partial current candles and zoom boundaries',()=>{
 const {framePrefix,framePrefixWindow}=m.exports;
 for(const instrument of MARKET_INSTRUMENTS){
  const pack=JSON.parse(readFileSync('public'+instrument.packedUrl));
  const h=instrument.symbol==='SPY'?buildIntradayHistory(pack,continuousCase):buildInstrumentHistory(pack,instrument,continuousCase);
  for(const tf of ['D1','H1','M15','M5'])for(const idx of [0,1,h.master.cutoffIndex,h.master.cutoffIndex+1,h.master.candles.length-2,h.master.revealIndex]){
   const b=framePrefix(h,tf,idx);
   for(const count of [15,30,85,500,Infinity])assert.deepEqual(framePrefixWindow(h,tf,idx,count),b.slice(-count));
  }
 }
});
