import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInContext,createContext} from 'node:vm';
import {readFileSync} from 'node:fs';
const dir='public/assets/interactive-course/',old={ru:'runtime-ru-e273f601b0e190a6ec85.js',uk:'runtime-uk-5591072dafee25e2e602.js',en:'runtime-en-1502ce5409dce5563450.js'};
const spy=JSON.parse(readFileSync('public/assets/market-history/spy-m5-2017-2025-c61d9b45668d504f.json'));
const tsla=JSON.parse(readFileSync('public/assets/market-history/tsla-m5-1dd97b2fa0064a0.json'));
const tslaInstrument={symbol:'TSLA',id:'iex-tsla-m5-2022-2025',count:65239,days:841,start:'2022-08-25',end:'2025-12-31'};
const context=f=>{const ctx=createContext({});runInContext(readFileSync(dir+f,'utf8'),ctx);return ctx.Core};
for(const l of Object.keys(old))test(l+' static course Core arrays and dates are identical after single-pass optimization',()=>{
 const html=readFileSync(dir+l+'.html','utf8'),file=html.match(/data-runtime="([^"]+)"/)[1].split(',')[0].replace('./',''),a=context(old[l]),b=context(file);
 for(const [symbol,pack] of [['SPY',spy],['TSLA',tsla]]){
  const x=symbol==='SPY'?a.buildIntradayHistory(pack,a.continuousCase):a.buildInstrumentHistory(pack,tslaInstrument,a.continuousCase);
  const y=symbol==='SPY'?b.buildIntradayHistory(pack,b.continuousCase):b.buildInstrumentHistory(pack,tslaInstrument,b.continuousCase);
  assert.equal(JSON.stringify(x),JSON.stringify(y));
  for(const tf of ['D1','H1','M15','M5'])for(const idx of [0,1,x.master.cutoffIndex,x.master.cutoffIndex+1,x.master.candles.length-2,x.master.revealIndex]){
   const prefix=a.framePrefix(x,tf,idx);
   for(const count of [15,30,85,350,500,Infinity])assert.equal(JSON.stringify(b.framePrefixWindow(y,tf,idx,count)),JSON.stringify(prefix.slice(-count)));
  }
 }
});
