import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {buildFaqIndex} from '../tools/build-faq-search.mjs';
const {indexes,catalog,files}=buildFaqIndex();
const exports={};
new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/faq-explorer/faq-search.model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {normalizeFaq,searchFaq,formatFaqCount}=exports;
test('generated FAQ index exactly matches all existing questions and answers',()=>{
 for(const [name,expected] of Object.entries(files))assert.equal(readFileSync(new URL('../src/app/faq-explorer/'+name,import.meta.url),'utf8'),expected,name);
 for(const [lang,items] of Object.entries(indexes)){
  assert.equal(new Set(items.map(x=>x.category+'#'+x.id)).size,items.length);
  assert.equal(catalog[lang].reduce((n,c)=>n+c.count,0),items.length);
  assert.equal(catalog[lang].length,8);for(const c of catalog[lang])assert.equal(items.filter(x=>x.category===c.id).length,c.count);
  for(const e of items){assert.ok(e.question&&e.answer&&e.id.startsWith('question-'));assert.ok(!e.answer.includes('<script'));}
 }
});
test('native search, punctuation, empty states, and topic filtering',()=>{
 assert.equal(normalizeFaq('Стоп-лосс, ДЕМОСЧЁТ'),'стоп лосс демосчет');
 for(const [lang,query,category] of [['ru','RSI','indicators'],['ru','стоп-лосс','risk-psychology'],['uk','RSI','indicators'],['uk','стоп-лос','risk-psychology'],['en','RSI','indicators'],['en','stop loss','risk-psychology']]){
  const found=searchFaq(indexes[lang],query,category);assert.ok(found.length>0,lang+' '+query);assert.ok(found.every(x=>x.category===category));
  assert.ok(found.slice(0,3).some(x=>normalizeFaq(x.question+' '+x.label).includes(normalizeFaq(query).split(' ')[0])),JSON.stringify(found.slice(0,3)));
 }
 for(const [lang,items] of Object.entries(indexes)){
  assert.deepEqual(searchFaq(items,''),[]);assert.deepEqual(searchFaq(items,'xyzqwerty999'),[]);
  assert.equal(searchFaq(items,'','getting-started').length,catalog[lang].find(c=>c.id==='getting-started').count);
 }
 assert.equal(formatFaqCount('ru',53),'53 вопроса');assert.equal(formatFaqCount('ru',410),'410 вопросов');assert.equal(formatFaqCount('uk',41),'41 запитання');assert.equal(formatFaqCount('en',405),'405 questions');
});

test('cross-language Smart Money aliases find the same questions and real article links',()=>{
 for(const [lang,entries] of Object.entries(indexes)){
  const expected=searchFaq(entries,'Smart Money');assert(expected.length>0,lang);
  for(const term of ['Смарт Мани','смарт-мані','SMC','Smart Money Concepts','smartmoney']){assert.deepEqual(searchFaq(entries,term).map(x=>x.id),expected.map(x=>x.id),lang+' '+term);}
  assert(expected.slice(0,5).some(x=>x.category==='volume-wyckoff-smc'));
  for(const e of entries){assert(e.topic);assert(e.links.length);for(const link of e.links){assert(link.text);assert(!/trading-faq-/.test(link.href));assert(link.href.startsWith('https://arapovtrade.com/')||link.href.startsWith('/'));}}
 }
});
