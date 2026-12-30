import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const root='src/app/learning/';const cache=new Map();
function load(name){
 const file=name.replace(/^\.\//,'')+'.ts';
 if(cache.has(file))return cache.get(file);
 const code=ts.transpileModule(fs.readFileSync(root+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const out={};cache.set(file,out);new Function('exports','require',code)(out,load);return out;
}
const a=load('./learning-routes.data'),b=load('./learning-runtime-index.data'),r=load('./research-learning.data');
test('runtime route lookup and required/optional reading sequences are exact',()=>{
 assert.equal(b.learningRoutes.length,a.learningRoutes.length);
 for(const [i,full] of a.learningRoutes.entries()){
  const compact=b.learningRoutes[i];assert.equal(compact.id,full.id);
  assert.deepEqual(b.routeTokens(compact),a.routeTokens(full));
  assert.deepEqual(b.allRouteTokens(compact),a.allRouteTokens(full));
  for(const t of a.allRouteTokens(full)){assert.equal(b.unitKey(t),a.unitKey(t));assert.deepEqual(b.unitTarget(t),a.unitTarget(t));}
 }
 assert.deepEqual(b.learningUnitIds,a.learningUnitIds);assert.deepEqual(b.articleUnitSlugs,a.articleUnitSlugs);assert.deepEqual(b.courseChapterIds,a.courseChapterIds);
});
test('research return route and every continue sequence remain identical',()=>{
 assert.deepEqual(b.researchLearningTopics,r.researchLearningTopics.map(t=>({slug:t.slug,routes:t.routes})));
 assert.deepEqual(b.researchTopicSlugs,r.researchTopicSlugs);
 for(const route of a.learningRoutes)assert.deepEqual(b.researchForRoute(route.id).map(x=>x.slug),r.researchForRoute(route.id).map(x=>x.slug));
 assert.deepEqual(b.researchForRoute('unknown'),[]);
});
