import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const base='src/app/servises/';
const cache=new Map();
function load(name){
 if(name==='@angular/core')return {Injectable:()=>x=>x,InjectionToken:class{},inject:()=>{throw Error('not used')}};
 if(name.startsWith('@angular/'))return {};
 const file=name.replace(/^\.\//,'')+'.ts';
 if(cache.has(file))return cache.get(file);
 const code=ts.transpileModule(fs.readFileSync(base+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,experimentalDecorators:true}}).outputText;
 const out={};cache.set(file,out);new Function('exports','require',code)(out,load);return out;
}
const service=new (load('./articles.service').ArticlesService)();
const {normalizeLibrarySearch}=load('./library-catalog');
for(const [lang,title,groups,image] of [['ru','titleRus','groupsRus','imgUkr'],['uk','titleUkr','groupsUkr','imgUk'],['en','titleEn','groupsEng','imgEn']]){
 const data=load('./catalogue-'+lang+'.data').catalogueData;
 test(lang+': exact catalogue data, card covers, category counts and popular cards',()=>{
  const projection=a=>({linkUkr:a.linkUkr,title:a[title],groups:a[groups],image:a[image]??a.imgUkr,...(a.sidebarSrcset?{sidebarSrcset:a.sidebarSrcset}:{})});
  assert.deepEqual(data.entries,service.ukrArtickles.map(projection));
  assert.deepEqual(data.popular,service.getRandomUkArticles().map(projection));
  assert.deepEqual(data.covers,service.libraryCovers(lang));
  const counts={};for(const a of service.ukrArtickles)for(const g of a[groups])counts[g]=(counts[g]??0)+1;
  assert.deepEqual(data.counts,counts);
  assert.deepEqual(data.categories,(lang==='ru'?service.getRussianGroups():lang==='uk'?service.getUkrainianGroups():service.getEnglishGroups()));
 });
 test(lang+': every category and title query returns the identical ordered slugs',()=>{
  for(const g of data.categories)assert.deepEqual(data.entries.filter(a=>a.groups.includes(g)).map(a=>a.linkUkr),service.ukrArtickles.filter(a=>a[groups].includes(g)).map(a=>a.linkUkr));
  const queries=new Set(['ATR','RSI','Smart Money','демосчет','стоп лосс','stop loss','forex','bitcoin','',...service.ukrArtickles.flatMap(a=>[a[title],a[title].toUpperCase(),...a[title].split(/\s+/).slice(0,3)])]);
  for(const q of queries){
   const needle=normalizeLibrarySearch(q);
   assert.deepEqual(data.entries.filter(a=>normalizeLibrarySearch(a.title).includes(needle)).slice(0,5).map(a=>a.linkUkr),service.ukrArtickles.filter(a=>normalizeLibrarySearch(a[title]).includes(needle)).slice(0,5).map(a=>a.linkUkr),q);
  }
  console.log(lang,'queries',queries.size);
 });
}
