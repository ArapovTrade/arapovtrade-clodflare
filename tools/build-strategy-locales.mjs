import fs from 'node:fs';
import ts from 'typescript';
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
const full={};for(const [name,keys] of Object.entries(modules)){const m=load('./'+name);for(const k of keys){if(!Object.hasOwn(m,k))throw Error(k);full[k]=m[k];}}
function project(value,lang){
 if(Array.isArray(value))return value.map(x=>project(x,lang));
 if(value&&typeof value==='object'){
  const localized=['ru','uk','en'].every(k=>Object.hasOwn(value,k));
  return Object.fromEntries(Object.entries(value).filter(([k])=>!localized||!['ru','uk','en'].includes(k)||k===lang).map(([k,v])=>[k,project(v,lang)]));
 }
 return value;
}
for(const lang of ['ru','uk','en']){
 const data={language:lang,...project(full,lang)};
 const text="// Generated from canonical strategy data. Do not edit.\nimport type {StrategyLocalData} from './strategy-local-data';\nexport const strategyData="+JSON.stringify(data)+" as unknown as StrategyLocalData;\n";
 const f=root+'strategy-local-'+lang+'.data.ts';
 if(process.argv.includes('--check')){if(fs.readFileSync(f,'utf8')!==text)throw Error('Stale '+f);}else fs.writeFileSync(f,text);
 console.log(lang,Buffer.byteLength(text),'bytes');
}
