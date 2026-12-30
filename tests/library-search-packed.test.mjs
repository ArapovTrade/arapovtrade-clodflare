import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {gzipSync} from 'node:zlib';
import {packLibraryIndex} from '../tools/build-library-search.mjs';
const src=fs.readFileSync('src/app/faq-explorer/faq-search.model.ts','utf8'),e={};
new Function('exports',ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(e);
const {decodeLibrarySearch,searchLibrary}=e;
const entry=(slug,body)=>({slug,title:slug,description:'',headings:'',categories:['indicators'],study:false,body});
test('packed index is lossless, ordered, and rejects invalid dictionary positions',()=>{
 const original=[entry('one','atr forex smart'),entry('two','atr stop'),entry('empty','')];
 const packed=packLibraryIndex(original);
 const decoded=decodeLibrarySearch(packed);
 assert.deepEqual(decoded.map(x=>({...x,body:x.body.join(' ')})),original);
 assert.deepEqual(decodeLibrarySearch({version:1,articles:original}),original);
 assert.throws(()=>decodeLibrarySearch({...packed,dictionary:[...packed.dictionary].reverse()}));
 assert.throws(()=>decodeLibrarySearch({...packed,articles:[entry('bad','zzzzzz')]}));
 assert.throws(()=>decodeLibrarySearch({...packed,articles:[entry('bad','0 0')]}));
 assert.throws(()=>packLibraryIndex([entry('unsorted','two one')]));
});
const dist=process.env.ARAPOV_BROWSER_DIST??'dist/project-arapov/browser/';
const dir=path.join(dist,'assets/library-search');
test('all real articles and search result order match the legacy index in three locales',{skip:!fs.existsSync(path.join(dir,'ru.json'))?'build library search first':false},()=>{
 for(const lang of ['ru','uk','en']){
  const old=fs.readFileSync(path.join(dir,lang+'.json'));
  const current=fs.readFileSync(path.join(dir,'v2',lang+'.json'));
  const previous=JSON.parse(old),packed=JSON.parse(current),decoded=decodeLibrarySearch(packed);
  assert.deepEqual(packed,packLibraryIndex(previous.articles));
  assert.deepEqual(decoded.map(x=>({...x,body:x.body.join(' ')})),previous.articles,lang);
  const dictionary=packed.dictionary,queries=new Set(['RSI','ATR','смарт мани','STOP LOSS','стоп лосс','Демосчёт','forex','RSI ATR','??','']);
  for(let i=0;i<1000;i++){
   const term=dictionary[Math.floor(i*(dictionary.length-1)/999)];
   queries.add(term);queries.add(term.slice(0,Math.max(2,Math.floor(term.length/2))));
  }
  for(const item of previous.articles)queries.add(item.title);
  for(const q of queries){
   const a=searchLibrary(previous.articles,q).map(x=>x.slug),b=searchLibrary(decoded,q).map(x=>x.slug);
   assert.deepEqual(b,a,lang+' '+q);
  }
  for(const cat of [...new Set(previous.articles.flatMap(x=>x.categories))])for(const q of ['','RSI','ATR','stop loss','смарт мани','forex']){
   assert.deepEqual(searchLibrary(decoded,q,cat).map(x=>x.slug),searchLibrary(previous.articles,q,cat).map(x=>x.slug),lang+' '+cat+' '+q);
  }
  assert.ok(gzipSync(current).length<gzipSync(old).length*.8,lang);
  console.log(lang,queries.size,'queries,',dictionary.length,'tokens,',gzipSync(old).length,'→',gzipSync(current).length,'gzip');
 }
});
