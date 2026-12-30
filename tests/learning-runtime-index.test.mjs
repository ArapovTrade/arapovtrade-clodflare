import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const root='src/app/learning/';const cache=new Map();
function load(name){
 if(name==='@angular/router') return {};
 if(name==='./learning-progress.service') return {appliedStudySlug:key=>{const slug=key.startsWith('article:')?key.slice(8):'';return load('./learning-runtime-index.data').researchTopicSlugs.has(slug)?slug:null;}};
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
test('static route and chapter lookups reuse exact canonical membership',()=>{
 const keys=load('./learning-route-keys');
 for(const route of a.learningRoutes){
  const selected=keys.routeUnitKeys(route);
  assert.deepEqual(selected,[...new Set(keys.routeTokens(route).map(keys.unitKey))]);
  assert.equal(keys.routeUnitKeys(route),selected);
  const topics=r.researchForRoute(route.id);
  assert.equal(r.researchForRoute(route.id),topics);
  assert.deepEqual(new Set(topics.map(t=>t.slug)),new Set(r.researchLearningTopics.filter(t=>t.routes.includes(route.id)).map(t=>t.slug)));
 }
 for(const chapter of Object.keys(a.courseChapterTitles)){
  const topics=r.researchForChapter(chapter);
  assert.deepEqual(topics,r.researchLearningTopics.filter(t=>t.chapters.includes(chapter)));
  assert.equal(r.researchForChapter(chapter),topics);
 }
});

test('cached control links preserve every canonical and optional sequence, locale and entry context',()=>{
 const {learningContinueLink,learningReturnHref}=load('./learning-controls');
 const keys=[...b.learningUnitIds,...[...b.researchTopicSlugs].map(slug=>'article:'+slug),'article:missing'];
 const ids=[...b.learningRoutes.map(route=>route.id),'missing','__proto__',null];
 const belongs=(id,key)=>b.learningRoutes.find(route=>route.id===id&&b.allRouteTokens(route).some(t=>b.unitKey(t)===key));
 for(const lang of ['ru','uk','en'])for(const key of keys)for(const origin of ids){
  for(const from of ['route','route-research','practice',null]){
   const route=b.learningRoutes.find(r=>r.id===origin);
   let sequence=route?(from==='route-research'?b.researchForRoute(route.id).map(t=>t.slug):from==='route'?(b.routeTokens(route).some(t=>b.unitKey(t)===key)?b.routeTokens(route):b.allRouteTokens(route)):[]):[];
   sequence=sequence.filter((token,index,list)=>list.findIndex(t=>b.unitKey(t)===b.unitKey(token))===index);
   const index=sequence.findIndex(t=>b.unitKey(t)===key), prefix='/'+lang+'/freestudying/';
   let expected=null;
   if(index>=0){if(index===sequence.length-1)expected={href:prefix+'library-knowledge-map#learning-route-'+origin,last:true};else{const target=b.unitTarget(sequence[index+1]);expected={href:prefix+target.slug+'?'+new URLSearchParams({learningRoute:origin,learningFrom:from})+(target.fragment?'#'+encodeURIComponent(target.fragment):''),last:false};}}
   assert.deepEqual(learningContinueLink(lang,key,origin,from),expected);
   for(const active of ids){
    const research=b.researchLearningTopics.find(t=>'article:'+t.slug===key);
    let destination;
    if(research){
      const valid=id=>research.routes.includes(id)&&b.learningRoutes.some(route=>route.id===id);
      destination=from==='practice'&&valid(origin)?'trading-practice#practice-route-'+origin:'library-knowledge-map#'+(valid(origin)?'learning-route-'+origin:valid(active)?'learning-route-'+active:research.routes.find(valid)?'learning-route-'+research.routes.find(valid):'learning-routes');
    }else{
      const chosen=belongs(origin,key)??belongs(active,key);
      destination='library-knowledge-map#'+(chosen?'learning-route-'+chosen.id:'learning-routes');
    }
    assert.equal(learningReturnHref(lang,key,active,origin,from),prefix+destination);
   }
  }
 }
});
