import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import ts from 'typescript';
const base='src/app/practice/';
function values(file,requireFn){
 const code=ts.transpileModule(readFileSync(base+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};new Function('exports','require',code)(exports,requireFn);return exports;
}
test('local workshop bundles preserve every question, answer and stable validation key',()=>{
 execFileSync(process.execPath,['tools/build-practice-locales.mjs','--check']);
 const {practiceTasks}=values('practice.data.ts'),{selfChecks}=values('selfcheck.data.ts'),{practiceValidation,selfValidation}=values('practice-validation.data.ts');
 const adapter=values('practice-localized-content.ts');
 assert.deepEqual(practiceValidation,practiceTasks.map(t=>({id:t.id,correct:t.correct,optionCount:t.options.length})));
 assert.deepEqual(selfValidation,selfChecks.map(t=>t.id));
 for(const lang of ['ru','uk','en']){
  const {practiceContent}=values('practice-content.'+lang+'.ts',name=>{assert.equal(name,'./practice-localized-content');return adapter});
  assert.equal(practiceContent.lang,lang);
  const source=values('practice-page.copy.ts'),free=values('free-analysis/free-analysis.labels.ts');
  for(const key of ['labels','MANUAL','catalogLabels','tileLabels','workshopFaq'])assert.deepEqual(practiceContent.copy[key],source[key][lang]);
  assert.deepEqual(practiceContent.freeAnalysisLabels,free.freeLabels[lang]);
  const task=t=>({...t,title:t.title[lang],prompt:t.prompt[lang],options:t.options.map(x=>x[lang]),explanation:t.explanation[lang]});
  const question=t=>({...t,question:t.question[lang],answer:t.answer[lang],...(t.title?{title:t.title[lang]}:{})});
  assert.deepEqual(practiceContent.practice.map(task),practiceTasks.map(task));
  assert.deepEqual(practiceContent.checks.map(question),selfChecks.map(question));
 }
});
