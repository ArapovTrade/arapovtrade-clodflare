import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { mergeCourseVariants, regularTemplate, LANGS, coursePage } from '../tools/build-course-variants.mjs';

function fixture(fn) {
 const root=mkdtempSync(join(tmpdir(),'course-variants-'));
 try {
  const normal=join(root,'normal'), special=join(root,'special');
  for(const dir of [normal,special]) mkdirSync(dir);
  const shared='chunk-SHARED00.js', specialMain='main-SPECIAL0.js', normalMain='main-ORDINARY.js';
  const put=(root,file,body)=>{const path=join(root,file);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,body)};
  put(normal,normalMain,'ordinary'); put(normal,shared,'shared');
  put(special,specialMain,'special'); put(special,shared,'shared');
  put(normal,'ru/main/index.html','ordinary home');
  for(const l of LANGS) {
   put(normal,coursePage(l),'ordinary course '+l);
   put(special,coursePage(l),'<div data-course-practice-target></div><script src="/'+specialMain+'"></script>');
  }
  fn({normal,special,shared,specialMain,put});
 } finally {rmSync(root,{recursive:true,force:true})}
}
test('only strips 25 viewport hydration flags, not exercise markup',()=>{
 const t='@defer (on viewport; hydrate on viewport) {<app-widget />}\n'.repeat(25);
 assert.equal(regularTemplate(t),'@defer (on viewport) {<app-widget />}\n'.repeat(25));
 assert.throws(()=>regularTemplate(t+'; hydrate on viewport'));
});
test('merged course pages keep the normal home and hashed assets',()=>fixture(({normal,special,specialMain})=>{
 const result=mergeCourseVariants(normal,special);
 assert.deepEqual(result,{pages:3,extraBundles:1,extraBytes:7});
 assert.equal(readFileSync(join(normal,'ru/main/index.html'),'utf8'),'ordinary home');
 assert.equal(readFileSync(join(normal,specialMain),'utf8'),'special');
 for(const l of LANGS) assert.equal(readFileSync(join(normal,coursePage(l)),'utf8'),readFileSync(join(special,coursePage(l)),'utf8'));
}));
test('a hash collision stops before writing any course output',()=>fixture(({normal,special,shared,specialMain,put})=>{
 put(special,shared,'conflict');
 assert.throws(()=>mergeCourseVariants(normal,special),/conflict/);
 assert.equal(readFileSync(join(normal,coursePage('ru')),'utf8'),'ordinary course ru');
 assert.equal(existsSync(join(normal,specialMain)),false);
}));
test('unavailable JS stops before writing any course output',()=>fixture(({normal,special,specialMain,put})=>{
 put(special,coursePage('en'),'<div data-course-practice-target></div><script src="/main-MISSING0.js"></script>');
 assert.throws(()=>mergeCourseVariants(normal,special),/Missing course bundle/);
 assert.equal(readFileSync(join(normal,coursePage('ru')),'utf8'),'ordinary course ru');
 assert.equal(existsSync(join(normal,specialMain)),false);
}));
