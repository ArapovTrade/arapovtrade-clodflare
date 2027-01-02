import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const read=p=>fs.readFileSync('src/app/'+p,'utf8');
const compile=source=>{const e={};new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(e);return e;};
test('builder and journal defer initialization until their own native tile first opens',()=>{
 const template=read('practice/practice-page.component.html'),controller=read('practice/practice-page.component.ts');
 for(const [slug,signal,tool] of [['practice-deal-builder','dealOpened','deal'],['practice-trade-journal','journalOpened','journal']]){
  assert.ok(template.includes(`id="${slug}" name="practice-main-module" (toggle)="openToolTile($event,'${tool}')"`));
  assert.match(template,new RegExp('@defer \\(when '+signal+'\\(\\)\\)'));
  assert.match(controller,new RegExp('readonly '+signal+' = signal\\(false\\)'));
  assert.ok(controller.includes("getElementById('"+slug+"')")&&controller.includes(signal+'.set(true)'));
 }
 assert.doesNotMatch(template,/hydrate when/);
 assert.doesNotMatch(read('app.module.ts'),/withIncrementalHydration/);
});
test('dormant tool placeholders preserve the exact original educational introductions and local-data notice',()=>{
 const deal=compile(read('deal-builder/deal-builder.copy.ts')).DEAL_COPY;
 const preview=compile(read('deal-builder/deal-builder-preview.copy.ts')).DEAL_BUILDER_PREVIEW;
 const journal=read('practice/trade-journal/trade-journal.component.ts');
 const full=compile(journal.slice(journal.indexOf('const COPY={'),journal.indexOf('@Component('))+'\nexport const data=COPY;').data;
 const card=compile(read('practice/trade-journal/trade-journal.copy.ts')).JOURNAL_CARD_COPY;
 for(const lang of ['ru','uk','en']){
  for(const key of ['title','intro','chart','hidden','synthetic','note','confirmHint'])assert.equal(preview[lang][key],deal[lang][key]);
  assert.equal(preview[lang].question,deal[lang].questions[0]);assert.equal(preview[lang].description,deal[lang].descriptions[0]);
  for(const key of ['title','description','count','intro','local'])assert.equal(card[lang][key],full[lang][key]);
 }
});

test('practice history parallel loading is gated by the learner opening the terminal',()=>{
 const controller=read('practice/practice-page.component.ts'),component=read('practice/free-analysis/free-analysis.component.ts');
 const start=controller.indexOf('private async loadFreeAnalysis()'),end=controller.indexOf('async retryFreeAnalysis()',start);
 assert.ok(start>=0&&end>start);const segment=controller.slice(start,end);
 const preload="void import('./free-analysis/continuous-history.data').catch(()=>{});";
 assert.equal(controller.split(preload).length,2);
 assert.ok(segment.indexOf('if(!this.analysisRef){')<segment.indexOf(preload));
 assert.ok(segment.indexOf(preload)<segment.indexOf("await import('./free-analysis/free-analysis.component')"));
 assert.ok(segment.includes('await instance.open()'));
 assert.ok(component.includes("await import('./continuous-history.data')"));
});
