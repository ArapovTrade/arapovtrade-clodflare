import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import ts from 'typescript';

const source=fs.readFileSync('src/app/servises/article-schema-helpers.ts','utf8');
const exp={};new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exp);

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
