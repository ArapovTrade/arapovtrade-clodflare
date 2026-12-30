import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import ts from 'typescript';
const root='src/app/strategy-catalog/',cache=new Map();
function load(name){
 const file=name.replace(/^\.\//,'')+'.ts';
 if(cache.has(file))return cache.get(file);
 const code=ts.transpileModule(fs.readFileSync(root+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const out={};cache.set(file,out);new Function('exports','require',code)(out,load);return out;
}
const modules={
 'strategy-catalog.copy':['COPY','EXIT_COPY','DESCRIPTIONS','FULL_SELL','SECTION_ICONS'],
 'strategy-catalog-runtime.data':['STRATEGIES'],
 'strategy-theory.data':['THEORY','THEORY_LABELS','OTHER_THEORY','PRACTICE','QUIZ_LABELS'],
 'strategy-patterns.data':['PATTERNS','PATTERN_LABELS'],
 'strategy-candlestick.data':['CANDLESTICKS','CANDLE_LABELS'],
 'strategy-fibonacci.data':['FIBONACCI','FIB_LABELS']
};
const canonical={};for(const [name,keys] of Object.entries(modules)){const m=load('./'+name);for(const k of keys)canonical[k]=m[k]}
for(const lang of ['ru','uk','en']){
 test(lang+': localized strategy data retains every selected-language value, all prices, rules and chart geometry',()=>{
  const data=load('./strategy-local-'+lang+'.data').strategyData;
  assert.equal(data.language,lang);
  function eq(a,b,p){
   if(Array.isArray(a)){assert.equal(b.length,a.length,p);for(let i=0;i<a.length;i++)eq(a[i],b[i],p+'/'+i);return;}
   if(a&&typeof a==='object'){
    const localized=['ru','uk','en'].every(k=>Object.hasOwn(a,k));
    const keys=Object.keys(a).filter(k=>a[k]!==undefined&&(!localized||!['ru','uk','en'].includes(k)||k===lang));
    assert.deepEqual(Object.keys(b),keys,p);
    for(const k of keys)eq(a[k],b[k],p+'/'+k);
    return;
   }
   assert.equal(b,a,p);
  }
  for(const k of Object.keys(canonical))eq(canonical[k],data[k],k);
  for(const [k,fn] of [['PATTERNS','patternDiagram'],['CANDLESTICKS','candlestickDiagram'],['FIBONACCI','fibonacciDiagram']]){
    const render=load('./strategy-diagrams')[fn];for(const [i,card] of canonical[k].entries())assert.equal(render(card.chart),render(data[k][i].chart));
  }
  const render=load('./strategy-diagrams');for(const [id,questions] of Object.entries(canonical.PRACTICE))for(const [i,q] of questions.entries())assert.equal(render.practiceDiagram(q),render.practiceDiagram(data.PRACTICE[id][i]));
 });
}
test('three locale routes load only their own strategy data',()=>{
 for(const [lang,folder] of [['ru','ru-module/ru-home/ru-blog/ru-blog.module.ts'],['uk','uk-module/uk-home/ukblog/ukblog.module.ts'],['en','en-module/en-home/eu-blog/eu-blog.module.ts']]){
  const s=fs.readFileSync('src/app/'+folder,'utf8');
  assert.match(s,new RegExp("strategyLang: '"+lang+"'.{0,4}\\n\\s*resolve: \\{ strategyData: \\(\\) => import\\('.*strategy-local-"+lang+"\\.data'"));
 }
});
