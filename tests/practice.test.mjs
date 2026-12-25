import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
import {parse} from 'parse5';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
function values(p){const code=ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('exports',code)(exports);return exports;}
const {practiceTasks}=values('src/app/practice/practice.data.ts');
const {selfChecks}=values('src/app/practice/selfcheck.data.ts');
const {practiceVisuals}=values('src/app/practice/practice-visuals.data.ts');
const routes=JSON.parse(read('src/app/learning/learning-routes.data.ts').match(/export const learningRoutes: readonly LearningRoute\[\] = ([\s\S]*?);\nexport const courseChapterTitles/)[1]);
const langs=['ru','uk','en'];
const dist='dist/project-arapov/browser/';
function nodes(html){const result=[];function walk(n){result.push({...n,attrs:Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]))});for(const c of n.childNodes??[])walk(c)}walk(parse(html));return result;}
test('50 distinct localized practice tasks, five per learning route, and 64 self-checks',()=>{
 assert.equal(practiceTasks.length,50);assert.equal(new Set(practiceTasks.map(t=>t.id)).size,50);assert.equal(selfChecks.length,64);assert.equal(new Set(selfChecks.map(t=>t.id)).size,64);
 for(const route of routes)assert.equal(practiceTasks.filter(t=>t.route===route.id).length,5,route.id);
 for(const t of practiceTasks){assert.equal(t.options.length,3);assert.ok(Number.isInteger(t.correct)&&t.correct>=0&&t.correct<3);for(const l of langs){assert.ok(t.title[l]&&t.prompt[l]&&t.explanation[l]);assert.equal(new Set(t.options.map(o=>o[l])).size,3);}}
 for(const l of langs){assert.equal(new Set(practiceTasks.map(t=>t.prompt[l])).size,50);for(const t of selfChecks)assert.ok(t.question[l]&&t.answer[l]);}
 for(const t of [...practiceTasks,...selfChecks]){
   const wording=[t.prompt,t.explanation,t.question,t.answer].filter(Boolean).flatMap(x=>Object.values(x)).join(' ');
   assert.doesNotMatch(wording,/(?:^|\s)(?:я|моїй|моей|my|I)(?:\s|[?,.!]|$)/iu,t.id);
   assert.doesNotMatch(wording,/не гарантирует результат|not proof of profitability|не доказательство доходности/iu,t.id);
 }
 assert.match(practiceTasks.find(t=>t.id==='risk-leverage').prompt.ru,/длинной позиции/);
 assert.match(practiceTasks.find(t=>t.id==='market-gap').prompt.ru,/стоп-маркет/);
 assert.ok(!practiceTasks.find(t=>t.id==='sys-expectancy').historical);

 for(const v of Object.values(practiceVisuals)){if(v.historical)assert.ok(existsSync(new URL('public'+v.historical.src,root)));for(const img of Object.values(v.illustration??{}))assert.ok(existsSync(new URL('public'+img.src,root)));}
});
test('static practice pages expose every route, exercise, source and return link in three languages',()=>{
 if(!existsSync(new URL(dist,root)))return;
 for(const l of langs){
 const workshop=l+'/freestudying/trading-practice';const map=l+'/freestudying/library-knowledge-map';
 const html=read(dist+workshop+'/index.html'),p=nodes(html),m=nodes(read(dist+map+'/index.html'));
 assert.equal(p.filter(n=>n.tagName==='h1').length,1);
 assert.equal(p.filter(n=>n.tagName==='main').length,1);
 assert.ok(p.some(n=>n.tagName==='aside'&&n.attrs.class?.includes('free-courses_main-container_side-bar')));
 assert.ok(p.some(n=>n.tagName==='picture'&&n.attrs.class?.includes('workshop-cover')));
 assert.equal(p.filter(n=>n.attrs.id==='library-guide-article').length,0);
 assert.equal(p.filter(n=>n.attrs.id?.startsWith('exercise-')).length,50);
 const buttons=m.filter(n=>n.tagName==='div'&&n.attrs.class?.split(' ').includes('learning-practice-actions'));
 assert.equal(buttons.length,10);
 for(const button of buttons){
   const siblings=button.parentNode.childNodes;
   const index=siblings.findIndex(n=>n.tagName==='div'&&n.attrs?.some(a=>a.name==='class'&&a.value.includes('learning-practice-actions')));
   const theory=siblings.findIndex(n=>n.tagName==='ol'&&n.attrs?.some(a=>a.name==='class'&&a.value==='learning-module-list'));
   assert.ok(theory>=0&&index>theory,'practice must follow the theory modules');
 }
 assert.equal(m.filter(n=>n.tagName==='a'&&n.attrs.href?.includes('/trading-practice#practice-route-')).length,10);

 assert.equal(p.filter(n=>n.attrs.rel==='canonical')[0].attrs.href,'https://arapovtrade.com/'+workshop);
 for(const r of routes){assert.ok(m.some(n=>n.tagName==='a'&&n.attrs.href==='/'+workshop+'#practice-route-'+r.id&&!n.attrs.target),l+r.id);assert.ok(p.some(n=>n.attrs.id==='practice-route-'+r.id&&n.attrs.class?.includes('practice-entry-anchor')));assert.ok(p.some(n=>n.attrs.id==='practice-topic-'+r.id&&n.tagName==='details'));assert.ok(p.some(n=>n.tagName==='a'&&n.attrs.href==='/'+map+'#learning-route-'+r.id&&!n.attrs.target));}
 for(const t of practiceTasks){const [slug,fragment]=t.source.split('#');const filename=dist+l+'/freestudying/'+slug+'/index.html';assert.ok(existsSync(new URL(filename,root)),l+t.source);if(fragment)assert.ok(read(filename).includes('id="'+fragment+'"'),l+t.source);assert.ok(p.some(n=>n.tagName==='a'&&n.attrs.href==='/'+l+'/freestudying/'+t.source),l+t.source);}
 for(const n of p.filter(n=>n.tagName==='a'&&n.attrs.href?.startsWith('https://')&&!n.attrs.href.startsWith('https://arapovtrade.com/'))){assert.equal(n.attrs.target,'_blank',n.attrs.href);assert.match(n.attrs.rel??'',/noopener/);}
 }
});


test('the first visible exercise is practical and each route retains self-check questions', () => {
  if(!existsSync(new URL(dist,root)))return;
  for (const lang of langs) {
    const p=nodes(read(dist+lang+'/freestudying/trading-practice/index.html'));
    const active=p.filter(n=>n.attrs.class?.split(' ').includes('practice-current-exercise'));
    assert.equal(active.length,1);
    assert.match(active[0].attrs.id,/^exercise-/);
    const tabs=p.filter(n=>n.tagName==='button'&&n.parentNode?.attrs?.some(a=>a.name==='class'&&a.value==='practice-tabs'));
    assert.equal(tabs.length,20);
    for(let i=0;i<tabs.length;i+=2){assert.equal(tabs[i].attrs['aria-pressed'],'false');assert.equal(tabs[i+1].attrs['aria-pressed'],'true');}
    assert.equal(active[0].attrs.open,'');
    assert.equal(p.filter(n=>n.attrs.class?.split(' ').includes('practice-selector-panel')).length,1);
    assert.equal(p.filter(n=>n.attrs.class?.split(' ').includes('practice-card-mini')).length,10);
    for (const route of routes) assert.ok(p.some(n=>n.attrs.id?.startsWith('question-'+route.id+'-')),route.id);
  }
});

test('homepage trainer link sits in one normal text paragraph, with no redundant workshop link',()=>{
 const style=read('src/app/homepage/_home.scss');
 assert.match(style,/\.tekst-opisanye\.home-platform-description\s*\{\s*display:\s*block;\s*a\s*\{\s*display:\s*inline;/);
 if(!existsSync(new URL(dist,root)))return;
 for(const l of langs){
  const home=nodes(read(dist+(l==='uk'?'index.html':l+'/main/index.html')));
  const paragraph=home.filter(n=>n.tagName==='p'&&n.attrs.class?.split(' ').includes('home-platform-description'));
  assert.equal(paragraph.length,1,l);
  const links=paragraph[0].childNodes.filter(n=>n.tagName==='a');
  assert.equal(links.length,1,l);
  assert.equal(links[0].attrs.find(a=>a.name==='href').value,'/'+l+'/freestudying/trading-practice#historical-replay');
 }
});
