import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const root=new URL('../src/app/course-entry-practice/',import.meta.url);
const load=file=>{const exports={};new Function('exports',ts.transpileModule(readFileSync(new URL(file,root),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);return exports;};
const {LEVEL,before,scenarios,visibleCandles,decisionAt}=load('entry-practice.model.ts');
const {entryCopy}=load('entry-practice.copy.ts');
test('after the break, wait for retest and wait for renewed downside confirmation',()=>{
 const s=scenarios[0];
 assert.equal(LEVEL,100);assert.ok(before.at(-1)[3]<LEVEL);
 assert.deepEqual(decisionAt(s,0),{choice:'wait',reason:'awaitRetest'});
 assert.deepEqual(decisionAt(s,1),{choice:'wait',reason:'awaitConfirmation'});
 assert.deepEqual(decisionAt(s,2),{choice:'enter',reason:'confirmed'});
});
test('without the required retest, the observation expires; return above invalidates',()=>{
 const s=scenarios[1];for(let i=0;i<3;i++)assert.equal(decisionAt(s,i).choice,'wait');
 assert.deepEqual(decisionAt(s,3),{choice:'skip',reason:'expired'});
 assert.deepEqual(decisionAt(scenarios[2],1),{choice:'wait',reason:'awaitRetest'});
 assert.deepEqual(decisionAt(scenarios[2],2),{choice:'skip',reason:'returned'});
});
test('decision uses only revealed candles and the charts use valid schematic OHLC only',()=>{
 for(const s of scenarios){
  for(let n=0;n<=s.after.length;n++)assert.equal(visibleCandles(s,n).length,before.length+n);
  for(const [o,h,l,c] of visibleCandles(s,3))assert.ok(h>=Math.max(o,c)&&l<=Math.min(o,c)&&l>=94&&h<=104);
  assert.deepEqual(visibleCandles(s,0),before);
 }
 const changed={id:10,after:[[97.5,98.6,97.1,98.2],[98.2,102,97,101],[101,103,100,102]]};
 assert.deepEqual(decisionAt(changed,1),decisionAt(scenarios[1],1));
});
test('every language explains the exact entry plan and all decision reasons',()=>{
 for(const copy of Object.values(entryCopy)){
  assert.match(copy.plan,/100/);assert.ok(copy.plan.length>90);
  for(const reason of ['awaitRetest','awaitConfirmation','confirmed','returned','expired'])assert.ok(copy.reasons[reason].length>20);
 }
 const html=readFileSync(new URL('entry-practice.component.html',root),'utf8');
 assert.match(html,/<details[^>]*\[open\]="opened\(\)"/);assert.match(html,/\[attr.aria-label\]="chartDescription"/);assert.match(html,/role="status"/);
 const source=readFileSync(new URL('entry-practice.component.ts',root),'utf8');
 assert.match(source,/opened=signal\(false\)/);assert.match(source,/hashchange/);
 assert.match(source,/if\(!correct\)return/);
});

test('a wrong choice does not reveal candles; correct waiting advances one, and terminal choices freeze until reset',()=>{
 const source=readFileSync(new URL('entry-practice.component.ts',root),'utf8');
 const ast=ts.createSourceFile('entry-practice.component.ts',source,ts.ScriptTarget.Latest,true);
 const cls=ast.statements.find(s=>ts.isClassDeclaration(s));
 const member=name=>cls.members.find(m=>m.name?.getText(ast)===name).getText(ast);
 const Harness=new Function('decisionAt','scenarios',ts.transpileModule('class Harness{'+['choose','reset','selectScenario'].map(member).join('\n')+'}',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return Harness;')(decisionAt,scenarios);
 const sig=initial=>{let v=initial;const read=()=>v;read.set=x=>v=x;read.update=f=>v=f(v);return read;};
 const h=new Harness();Object.assign(h,{scenarioIndex:sig(0),revealed:sig(0),done:sig(false),feedback:sig(null),selected:()=>scenarios[h.scenarioIndex()]});
 h.choose('enter');assert.equal(h.revealed(),0);assert.equal(h.feedback().correct,false);
 h.choose('wait');assert.equal(h.revealed(),1);assert.equal(h.feedback().correct,true);
 h.choose('skip');assert.equal(h.revealed(),1);assert.equal(h.done(),false);
 h.choose('wait');assert.equal(h.revealed(),2);
 h.choose('enter');assert.equal(h.done(),true);assert.equal(h.revealed(),2);
 h.choose('wait');assert.equal(h.revealed(),2);
 h.reset();assert.equal(h.revealed(),0);assert.equal(h.done(),false);assert.equal(h.feedback(),null);
 h.selectScenario(2);h.choose('wait');h.choose('wait');h.choose('skip');assert.equal(h.done(),true);assert.equal(h.feedback().decision.reason,'returned');
});
