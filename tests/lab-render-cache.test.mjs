import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
// Exercise the exact lazy element methods without mounting a browser. Browser
// interaction/visual checks remain separate.
globalThis.HTMLElement=class{
 getAttribute(){return this.lang??'ru';}
 attachShadow(){return {querySelector:()=>null,activeElement:null,innerHTML:''};}
};
globalThis.customElements={get:()=>true,define(){}};
globalThis.innerWidth=1200;globalThis.innerHeight=900;
function load(name,symbol){
 const dir=path.resolve('src/app/practice',name), file=path.join(dir,name+'.element.ts');
 const code=buildSync({stdin:{contents:fs.readFileSync(file,'utf8')+'\nexport {'+symbol+'};',resolveDir:dir,loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node',define:{AI_CSS:'""',LAB_CSS:'""'}}).outputFiles[0].text;
 const m={exports:{}};new Function('module','exports',code)(m,m.exports);return m.exports[symbol];
}
test('AI views keep exactly the same SVG across locale, dimensions, selection, horizon and disclosure changes',()=>{
 const C=load('ai-trading','AiTradingElement'), c=new C();
 for(const lang of ['ru','uk','en'])for(const W of [390,760])for(const height of [700,900]){
  c.lang=lang;c.W=W;globalThis.innerHeight=height;
  for(const chosen of [0,15,46])for(const h of [1,5,10])for(const reveal of [0,h])for(const unit of ['norm','usd']){
   c.s={...c.s,chosen,h,reveal,unit};assert.equal(c.draw(true),c.buildPlot(true));assert.equal(c.draw(false),c.buildPlot(false));
   c.s={...c.s,page:1};assert.equal(c.draw(true),c.buildPlot(true));assert.equal(c.draw(false),c.buildPlot(false));
  }
 }
});
test('signal chart cache stays exact through indicator, horizon, filter, selection, time window and resize',()=>{
 const C=load('signal-lab','SignalLabElement'), c=new C();
 for(const lang of ['ru','uk','en'])for(const [W,width,height] of [[390,390,700],[760,1200,700],[760,1200,900],[760,700,900]]){
  c.lang=lang;c.W=W;globalThis.innerWidth=width;globalThis.innerHeight=height;
  for(const kind of ['rsi','ichimoku','macd','ema-rsi-macd'])for(const horizon of [1,5,10])for(const filter of ['all',1,-1])for(const window of [45,365]){
   c.s={...c.s,kind,horizon,filter,window,start:365-window,selected:null,page:0};
   const signals=c.signals();assert.equal(c.draw(signals),c.buildPlot(signals));
   c.s={...c.s,selected:signals.at(-1)?.i??null,page:1};assert.equal(c.draw(signals),c.buildPlot(signals));
   c.s={...c.s,page:2};assert.equal(c.draw(signals),c.buildPlot(signals));
  }
 }
});
