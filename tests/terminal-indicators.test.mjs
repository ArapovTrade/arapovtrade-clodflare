import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildSync} from 'esbuild';
import path from 'node:path';
const dir=path.resolve('src/app/practice/free-analysis');
const code=buildSync({stdin:{contents:"export * from './terminal-indicators.model';export * from './terminal-indicators.config';export * from './continuous-history.data';",resolveDir:dir,loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports',code)(m,m.exports);
const {terminalIndicators,defaultIndicatorSettings,normalizeIndicatorSettings,changeIndicatorParam,indicatorVisible,indicatorPath,histogramPath,indicatorPanelRange,indicatorPanelTicks,restoreIndicatorPreferences,continuousCandles,TERMINAL_INDICATORS,canEnableIndicator,oscillatorCount}=m.exports;
function all(){const s=defaultIndicatorSettings();for(const id of TERMINAL_INDICATORS)s[id].enabled=true;return s}
function close(a,b){assert.ok(Math.abs(a-b)<1e-9, a+' != '+b)}
test('disabled by default, independently selectable six indicators, malformed preferences normalized',()=>{
 assert.equal(terminalIndicators(continuousCandles,defaultIndicatorSettings()).length,0);
 for(const id of TERMINAL_INDICATORS){const s=defaultIndicatorSettings();s[id].enabled=true;assert.deepEqual(terminalIndicators(continuousCandles,s).map(x=>x.id),[id]);}
 const bad=normalizeIndicatorSettings({ma:{enabled:true,period:9999},bb:{deviation:-20},macd:{fast:80,slow:5,signal:0}});
 assert.equal(bad.ma.period,250);assert.equal(bad.bb.deviation,.1);assert.equal(bad.macd.fast,4);assert.equal(bad.macd.slow,5);assert.equal(bad.macd.signal,2);
 assert.equal(changeIndicatorParam(bad,'macd','fast',1000).macd.fast,4);
 assert.equal(changeIndicatorParam(bad,'macd','slow',0).macd.slow,5);
});
test('independent arithmetic reference checks SMA, EMA, RSI, MACD, BB and ATR on known bars',()=>{
 const rows=[10,12,11,14,13,15,12,12,16,17].map((c,i)=>[''+i,c,c+1,c-1,c,100]);
 const s=all();for(const id of TERMINAL_INDICATORS)s[id].period=3;s.macd.fast=2;s.macd.slow=3;s.macd.signal=2;
 const out=Object.fromEntries(terminalIndicators(rows,s).map(x=>[x.id,x]));
 assert.deepEqual(out.ma.lines[0].values.slice(0,2),[null,null]);close(out.ma.lines[0].values[2],11);
 close(out.ema.lines[0].values[2],11);close(out.ema.lines[0].values[3],12.5);
 close(out.rsi.lines[0].values[3],100-100/(1+5)); // 2 up, 1 down, 3 up.
 close(out.atr.lines[0].values[2],(2+3+2)/3);
 const center=11,dev=Math.sqrt(2/3);
 close(out.bb.lines[0].values[2],center+2*dev);close(out.bb.lines[1].values[2],center);close(out.bb.lines[2].values[2],center-2*dev);
 close(out.macd.lines[0].values[2],11-11); // EMA2 seeded by [10,12] and EMA3 [10,12,11]
 close(out.macd.lines[0].values[3],13-12.5);close(out.macd.lines[1].values[3],.25);close(out.macd.lines[2].values[3],.25);
});
test('all six formulas are causal: revealing later candles cannot change earlier indicator values',()=>{
 const s=all(),full=terminalIndicators(continuousCandles,s);
 for(const n of [1,13,14,20,26,34,100,501,1200,2261]){
  const shorter=terminalIndicators(continuousCandles.slice(0,n),s);
  for(let i=0;i<shorter.length;i++)for(let j=0;j<shorter[i].lines.length;j++){
   assert.deepEqual(shorter[i].lines[j].values,full[i].lines[j].values.slice(0,n),shorter[i].id+' prefix '+n);
  }
 }
 const visible=indicatorVisible(full,45);
 assert.ok(visible.every(r=>r.lines.every(l=>l.values.length===45)));
 for(const r of visible.filter(x=>!x.overlay)){const [lo,hi]=indicatorPanelRange(r);assert.ok(Number.isFinite(lo)&&Number.isFinite(hi)&&hi>lo);}
});
test('SVG paths resume at gaps and draw positive and negative histogram bars independently',()=>{
 assert.equal(indicatorPath([null,1,2,null,3],i=>i,v=>v),'M1.00 1.00 L2.00 2.00 M4.00 3.00');
 assert.equal(histogramPath([1,-2,0,null],true,i=>i,v=>v),'M0.00 0.00V1.00');
 assert.equal(histogramPath([1,-2,0,null],false,i=>i,v=>v),'M1.00 0.00V-2.00');
});

test('at most two oscillators can be enabled while overlays remain available',()=>{
 const initial=defaultIndicatorSettings();initial.rsi.enabled=true;initial.macd.enabled=true;
 assert.equal(oscillatorCount(initial),2);assert.equal(canEnableIndicator(initial,'atr'),false);assert.equal(canEnableIndicator(initial,'rsi'),true);assert.equal(canEnableIndicator(initial,'bb'),true);
 initial.atr.enabled=true;initial.ma.enabled=true;const restored=normalizeIndicatorSettings(initial);assert.equal(oscillatorCount(restored),2);assert.equal(restored.atr.enabled,false);assert.equal(restored.ma.enabled,true);restored.rsi.enabled=false;assert.equal(canEnableIndicator(restored,'atr'),true);
});

test('home terminal starts with MA 20 and RSI 14, other trainers and saved preferences remain unchanged',()=>{
 const s=defaultIndicatorSettings(true);
 assert.deepEqual(terminalIndicators(continuousCandles.slice(0,100),s).map(x=>x.id),['ma','rsi']);
 assert.equal(s.ma.period,20);assert.equal(s.rsi.period,14);assert.equal(oscillatorCount(s),1);
 for(const id of TERMINAL_INDICATORS)s[id].enabled=false;
 assert.equal(terminalIndicators(continuousCandles,normalizeIndicatorSettings(s)).length,0);
});

test('adaptive RSI scale is factual, clamps to 0–100 and expands narrow movement',()=>{
 for(const values of [[34,35,38,40,33],[0,0,1],[99,100,100],[1,99],[null,null],[50,50,50]]){
  const r={id:'rsi',levels:[30,70],bounds:[0,100],lines:[{values}]};
  const [lo,hi]=indicatorPanelRange(r);assert.ok(lo>=0&&hi<=100&&hi-lo>=30);
  for(const v of values.filter(v=>v!==null))assert.ok(v>=lo&&v<=hi);
  if(values[0]===34){assert.ok(hi-lo<=40);assert.ok(indicatorPanelTicks(r,lo,hi,100).includes(30));}
  for(const height of [25,40,60,100]){const ticks=indicatorPanelTicks(r,lo,hi,height);assert.ok(ticks.every(v=>v>=lo&&v<=hi));assert.ok(ticks.every((v,i)=>i===0||v<ticks[i-1]));}
 }
});

test('legacy all-disabled indicator settings migrate once, new deliberate choices persist',()=>{
 const legacy=defaultIndicatorSettings(false);const migrated=restoreIndicatorPreferences(null,legacy);
 assert.equal(migrated.ma.enabled,true);assert.equal(migrated.rsi.enabled,true);
 const explicit=defaultIndicatorSettings(false);assert.deepEqual(restoreIndicatorPreferences(explicit,legacy),explicit);
 const custom=defaultIndicatorSettings(false);custom.macd.enabled=true;custom.ma.enabled=true;custom.ma.period=50;
 assert.deepEqual(restoreIndicatorPreferences(null,custom),custom);
 assert.deepEqual(restoreIndicatorPreferences({},null),defaultIndicatorSettings(true));
});
