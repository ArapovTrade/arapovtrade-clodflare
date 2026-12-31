import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
globalThis.HTMLElement=class{
 getAttribute(name){return name==='lang'?this.lang:name==='mode'?this.average:null;}
 attachShadow(){return {};}
};
globalThis.customElements={get:()=>true,define(){}};
const dir=path.resolve('src/app/practice/bot-backtest');
const source=fs.readFileSync(path.join(dir,'bot-backtest.element.ts'),'utf8');
const bundle=buildSync({stdin:{contents:source+'\nexport {BotBacktestElement,grid,portfolio,data,AI_SIGNALS,getDefinitions,DEFAULTS};',resolveDir:dir,loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports',bundle)(m,m.exports);
const {BotBacktestElement,grid,portfolio,data,AI_SIGNALS,getDefinitions,DEFAULTS}=m.exports;
test('bot simulation cache invalidates for every calculation input and preserves all results',()=>{
 const c=new BotBacktestElement();
 for(const mode of ['bot','grid','martin'])for(const source of ['indicators','ai'])for(const rule of ['sma','rsi','ema-rsi-macd'])for(const fee of [0,.1,.5])for(const limitSteps of [true,false]){
  c.average=mode==='bot'?null:'averaging';c.averageMode=mode==='martin'?'martin':'grid';c.source=source;c.rule=rule;
  let settings={...DEFAULTS,fee,limitSteps,mode:'reverse'};
  const isAI=mode==='bot'&&source==='ai';
  for(const [key,value] of [['capital',5000],['allocation',25],['mode','long'],['stake',1000],['multiplier',3],['maxSteps',5],['spacing',10],['take',5],['maxBuys',12],['fee',.2],['limitSteps',!limitSteps]]){
   settings={...settings,[key]:value};
   const expected=mode==='grid'?grid(data,settings):portfolio(data,isAI?AI_SIGNALS:getDefinitions()[rule].signals,settings,mode==='martin');
   const result=c.calculate(settings,isAI);assert.deepEqual(result,expected);
   c.page=2;c.start=100;c.range=45;c.selected=3;c.selectedAI=12;
   assert.equal(c.calculate({...settings},isAI),result);
  }
 }
});
test('cached bot number formatting is exact in all locales and precision settings',()=>{
 const c=new BotBacktestElement();
 for(const lang of ['ru','uk','en'])for(const d of [0,1,2])for(const v of [-12500.125,0,0.05,1.5,99.999,10000,1e8,NaN,Infinity]){
  c.lang=lang;assert.equal(c.fmt(v,d),v.toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d}));
 }
});

test('stable result panels skip equal markup, but a changed result or remounted node is updated',()=>{
 const c=new BotBacktestElement();
 function panel(){return {writes:0,html:'',set innerHTML(value){this.html=value;this.writes++;},get innerHTML(){return this.html;}};}
 const first=panel();c.setResultMarkup(first,'<p>Balance</p>');assert.equal(first.writes,1);
 for(let i=0;i<30;i++)c.setResultMarkup(first,'<p>Balance</p>');
 assert.equal(first.writes,1);
 c.setResultMarkup(first,'<p>New balance</p>');assert.equal(first.writes,2);
 const second=panel();c.setResultMarkup(second,'<p>New balance</p>');assert.equal(second.writes,1);
 c.setResultMarkup(second,'');c.setResultMarkup(second,'');assert.equal(second.writes,2);assert.equal(second.innerHTML,'');
});
