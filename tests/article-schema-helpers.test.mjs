import assert from 'node:assert/strict';
import { test } from 'node:test';
import {buildSync} from 'esbuild';

const bundle=buildSync({entryPoints:['src/app/servises/article-schema-helpers.ts'],bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const module={exports:{}};new Function('module','exports',bundle)(module,module.exports);const exp=module.exports;

test('shared article cleanup removes precisely the previous schema types without touching unrelated or malformed JSON-LD',()=>{
 const samples=[
  [{ '@type':'Article'},true],
  [{ '@type':'FAQPage'},true],
  [{ '@type':'HowTo'},true],
  [{ '@type':'DefinedTermSet'},true],
  [{ '@type':'Person'},true],
  [{ '@type':'Organization'},false],
  [{ '@type':'WebSite'},false],
  [{ '@type':'BreadcrumbList'},false],
  [{ '@graph':[{'@type':'Organization'},{'@type':'Article'}]},true],
  [[{'@type':'Person'},{'@type':'Organization'}],true],
  [{ '@graph':[{'@type':'Organization'},{'@type':'WebSite'}]},false],
  [{ '@type':['Article','Thing']},false],
  ['{bad',false],
  [null,false],
 ];
 const scripts=samples.map(([value])=>({textContent:typeof value==='string'?value:JSON.stringify(value),removed:false,remove(){this.removed=true}}));
 const doc={querySelectorAll(selector){assert.equal(selector,'script[type="application/ld+json"]');return scripts}};
 exp.removeArticlePageSchemas(doc);
 assert.deepEqual(scripts.map(x=>x.removed),samples.map(x=>x[1]));
});

test('shared renderer insertion preserves the exact JSON and appends it to the document head',()=>{
 const head={children:[]},doc={head};
 const renderer={createElement(name){assert.equal(name,'script');return{}},appendChild(target,child){assert.equal(target,head);target.children.push(child)}};
 const value={'@context':'https://schema.org','@graph':[{'@type':'Article',name:'Пример'}]};
 exp.appendArticlePageSchema(doc,renderer,value);
 assert.deepEqual(head.children,[{type:'application/ld+json',text:JSON.stringify(value)}]);
});
