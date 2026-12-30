import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {parseLibraryPage} from '../tools/build-library-search.mjs';
const exported={};new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/faq-explorer/faq-search.model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exported);
const {searchFaq,searchLibrary,searchTokens}=exported;
function readFaq(lang){const t=readFileSync(new URL('../src/app/faq-explorer/faq-index.'+lang+'.ts',import.meta.url),'utf8');return JSON.parse(t.slice(t.indexOf(' = ')+3).trimEnd().slice(0,-1));}
test('case and common spelling variants are equivalent, short prefixes are not arbitrary substrings',()=>{
 for(const lang of ['ru','uk','en']){const entries=readFaq(lang);const eq=(variant,main)=>assert.deepEqual(searchFaq(entries,variant).map(e=>e.id),searchFaq(entries,main).map(e=>e.id),lang+' '+variant);
 for(const query of ['стоп-лосс','стоп лосс','стоплосс','СТОП-ЛОСС','stop loss','STOP LOSS','стоп-лос'])eq(query,'stop loss');for(const query of ['ATR','atr','АТР','атр'])eq(query,'ATR');eq('СТ','ст');eq('Смарт Мани','SMC');}
 const prefix=searchFaq(readFaq('ru'),'ст');assert(prefix.length>0&&prefix.length<100,prefix.length);
 assert(!prefix.some(x=>x.question==='Что такое трейдинг простыми словами?'));
});
test('actual prerender content creates a direct article result including accordion headings and body terms',()=>{
 const page=`<!doctype html><html><head><title>Stop loss | ArapovTrade</title><meta name="description" content="Практическое исследование трёх способов"></head><body><nav>левередж</nav><main><h1>Как устанавливать стоп-лосс</h1><article><p>Сравним фиксированный стоп.</p><details><summary><h2>Стоп по ATR</h2></summary><p>Используем исторические данные и волатильность.</p></details><nav>несвязанный фильтр</nav></article></main></body></html>`;
 const entry=parseLibraryPage(page,'how-to-place-stop-loss');assert(entry.study);assert(entry.categories.includes('risk-psychology'));assert.match(entry.headings,/Стоп по ATR/);assert(searchTokens('волатильность').every(t=>entry.body.split(' ').includes(t)));assert(!entry.body.includes('левередж'));assert(!entry.body.includes('несвязанный'));
 const other=parseLibraryPage('<main><h1>Демосчёт</h1><article><p>Учебная практика</p></article></main>','demo');const list=[other,entry];
 for(const q of ['стоп-лосс','СТОП ЛОСС','стоплосс','stop loss','ATR','атр','волатильность'])assert.equal(searchLibrary(list,q)[0]?.slug,entry.slug,q);
 assert.equal(searchLibrary(list,'ATR','risk-psychology')[0]?.slug,entry.slug);assert.equal(searchLibrary(list,'XYZ123').length,0);
});
