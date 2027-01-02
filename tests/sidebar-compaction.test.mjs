import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const base='src/app/servises/';
const cache=new Map();
function load(name){
 if(name==='@angular/core')return {Injectable:()=>x=>x};
 const file=name.replace(/^\.\//,'')+'.ts';
 if(cache.has(file))return cache.get(file);
 const code=ts.transpileModule(fs.readFileSync(base+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,experimentalDecorators:true}}).outputText;
 const out={};cache.set(file,out);new Function('exports','require',code)(out,load);return out;
}
const articles=new (load('./articles.service').ArticlesService)();
const {sidebarArticles,sidebarCounts,sidebarPopular}=load('./article-sidebar.data');
const {routeArticleTitles}=load('./article-route-titles.data');
test('sidebar retains the exact circular navigation order and four original popular cards',()=>{
 assert.deepEqual(sidebarArticles,articles.ukrArtickles.map(a=>({linkUkr:a.linkUkr})));
 assert.deepEqual(sidebarPopular,articles.getRandomUkArticles());
});
test('precomputed sidebar category counts match every article in all three languages',()=>{
 for(const [lang,key] of [['ru','groupsRus'],['uk','groupsUkr'],['en','groupsEng']]){
  const counts={};for(const a of articles.ukrArtickles)for(const g of a[key])counts[g]=(counts[g]??0)+1;
  assert.deepEqual(sidebarCounts[lang],counts);
 }
});
test('route titles are exact source titles for every locale and slug',()=>{
 assert.equal(Object.keys(routeArticleTitles).length,articles.ukrArtickles.length);
 for(const a of articles.ukrArtickles)assert.deepEqual(routeArticleTitles[a.linkUkr],{ru:a.titleRus,uk:a.titleUkr,en:a.titleEn});
});
test('only catalogue homepages retain the local search UI',()=>{
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
 const files=walk('src/app').filter(x=>x.endsWith('.component.html'));
 const bindings=files.filter(f=>/\(input\)="onSearch(?:Change\(\)|Input\(\$event\))"/.test(fs.readFileSync(f,'utf8')));
 assert.equal(bindings.length,3);for(const f of bindings){assert.match(f,/blog-homepage\.component\.html$/);const html=fs.readFileSync(f,'utf8');assert.equal((html.match(/\[value\]="searchQuery"/g)||[]).length,2);assert.equal((html.match(/\(compositionend\)="onSearchInput\(\$event\)"/g)||[]).length,2);assert.doesNotMatch(fs.readFileSync(f.replace(/\.html$/,'.ts'),'utf8'),/FormsModule/);}
 const compact=files.map(f=>f.replace(/\.html$/,'.ts')).filter(f=>fs.existsSync(f)).filter(f=>/this\.artickleServ\.getArticleCounts\(/.test(fs.readFileSync(f,'utf8')));
 assert.equal(compact.length,198);
});
