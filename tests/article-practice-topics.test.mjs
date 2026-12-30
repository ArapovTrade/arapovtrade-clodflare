import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
const root='src/app',shared=join(root,'article-visual-practice');
function* files(dir){for(const e of readdirSync(dir,{withFileTypes:true})){if(e.isDirectory())yield* files(join(dir,e.name));else yield join(dir,e.name)}}
test('every article has exactly its own canonical exercise data, with unchanged three-language content and stable keys',()=>{
 execFileSync(process.execPath,['tools/build-article-practice-topics.mjs','--check']);
 const seen=new Map();
 for(const file of files(root)){
  if(!file.endsWith('.html'))continue;
  const source=readFileSync(file,'utf8');
  for(const [tag] of source.matchAll(/<app-article-visual-practice\b[^>]*>/g)){
   const kind=tag.match(/kind="([^"]+)"/)?.[1],lang=tag.match(/lang="([^"]+)"/)?.[1];
   assert(kind&&['ru','uk','en'].includes(lang),file);
   assert.match(tag,/\[exercise\]="articlePracticeData"/);
   const ts=readFileSync(file.replace(/\.html$/,'.ts'),'utf8');
   assert.ok(ts.includes('/article-visual-practice/topics/'+kind+"'"),file);
   assert.match(ts,/readonly articlePracticeData = practiceForArticle/);
   (seen.get(kind)??seen.set(kind,new Set()).get(kind)).add(lang);
  }
 }
 assert.equal(seen.size,55);
 for(const [k,langs] of seen)assert.equal(langs.size,3,k);
 const component=readFileSync(join(shared,'article-visual-practice.component.ts'),'utf8');
 assert.doesNotMatch(component,/\barticlePractices\b/);
 assert.match(component,/@Input\(\{required:true\}\) set exercise\(value:ArticlePractice\)/);
});
