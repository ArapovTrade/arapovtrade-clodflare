import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const exp={};new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/course-pending-practice/pending-practice.model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exp);
const {pendingState,scenarios,orders,quotePath,quantity,trigger,cap,limitPrice}=exp;
test('all six order/path combinations at every step reproduce exact activation/fill and persistent terminal state',()=>{
 const expected=[
  {limit:[null,6,98],stop:[2,2,105],stopLimit:[2,4,103]},
  {limit:[null,null,null],stop:[2,2,105],stopLimit:[2,null,null]}
 ];
 for(const [j,s] of scenarios.entries())for(const o of orders)for(let i=0;i<s.quotes.length;i++){
  const [a,f,p]=expected[j][o],r=pendingState(o,s.quotes,i);
  assert.equal(r.activationStep,a!==null&&i>=a?a:null);
  assert.equal(r.activationPrice,a!==null&&i>=a?s.quotes[a]:null);
  assert.equal(r.fillStep,f!==null&&i>=f?f:null);
  assert.equal(r.fillPrice,f!==null&&i>=f?p:null);
  assert.equal(r.status,f!==null&&i>=f?'executed':o==='limit'?'waitingLimit':a!==null&&i>=a?'activatedLimit':'waitingTrigger');
  assert.deepEqual(r,pendingState(o,s.quotes.slice(0,i+1),i));
 }
});
test('equality triggers, equality limit fills, and stop-limit can fill on activation quote',()=>{
 assert.equal(quantity,1);assert.equal(trigger,102);assert.equal(cap,103);assert.equal(limitPrice,98);
 assert.equal(pendingState('limit',[100,98],1).fillPrice,98);
 assert.equal(pendingState('stop',[100,102],1).fillPrice,102);
 assert.deepEqual(pendingState('stopLimit',[100,102],1),{status:'executed',activationStep:1,activationPrice:102,fillStep:1,fillPrice:102});
 assert.equal(pendingState('stopLimit',[100,103],1).fillPrice,103);
});
test('actual eligible Ask can be better than limit; no fill at skipped levels or before activation',()=>{
 assert.equal(pendingState('limit',[100,97],1).fillPrice,97);
 assert.equal(pendingState('stop',[100,105],1).fillPrice,105);
 assert.equal(pendingState('stopLimit',[100,105,97],1).status,'activatedLimit');
 assert.equal(pendingState('stopLimit',[100,105,97],2).fillPrice,97);
 assert.equal(pendingState('stopLimit',[100,99,98],2).fillPrice,null);
});
test('no re-execution after filled, later quotes do not change first actual price',()=>{
 for(const o of orders){const q=[100,105,103,98,110,90],first=pendingState(o,q,q.length-1);assert.deepEqual(first,pendingState(o,q,first.fillStep));}
});
test('hidden future quotes have no effect on visible path or initial state',()=>{
 assert.equal(quotePath(scenarios[0].quotes,0),quotePath(scenarios[1].quotes,0));
 for(const s of scenarios)for(let i=0;i<s.quotes.length;i++)assert.equal(quotePath(s.quotes,i).split(' ').length,i+1);
});

test('active order and scenario are idempotent; switching scenarios preserves order and rewinds; repeat is separate from reset',()=>{
 const source=readFileSync(new URL('../src/app/course-pending-practice/pending-practice.component.ts',import.meta.url),'utf8');
 const ast=ts.createSourceFile('pending-practice.component.ts',source,ts.ScriptTarget.Latest,true);
 const cls=ast.statements.find(s=>ts.isClassDeclaration(s));
 const member=name=>cls.members.find(m=>m.name?.getText(ast)===name).getText(ast);
 const Harness=new Function('scenarios','orders',ts.transpileModule('class Harness{'+['choose','selectScenario','next','repeat','reset'].map(member).join('\n')+'}',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return Harness;')(scenarios,orders);
 const sig=initial=>{let v=initial;const read=()=>v;read.set=x=>v=x;read.update=f=>v=f(v);return read;};
 const h=new Harness();Object.assign(h,{scenarioIndex:sig(0),selectedOrder:sig(null),step:sig(0),completed:()=>h.step()===6});
 h.next();assert.equal(h.step(),0);
 h.choose('stopLimit');h.next();h.next();assert.equal(h.step(),2);
 h.choose('stopLimit');h.selectScenario(0);assert.equal(h.step(),2);assert.equal(h.selectedOrder(),'stopLimit');
 h.selectScenario(1);assert.equal(h.step(),0);assert.equal(h.selectedOrder(),'stopLimit');
 for(let i=0;i<8;i++)h.next();assert.equal(h.step(),6);
 h.repeat();assert.equal(h.step(),0);assert.equal(h.selectedOrder(),'stopLimit');
 h.reset();assert.equal(h.selectedOrder(),null);
});
