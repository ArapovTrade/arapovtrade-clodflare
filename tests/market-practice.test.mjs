import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {HtmlParser} from '@angular/compiler';
import {activeChildren} from './helpers/course-template.mjs';
const m={};
new Function('exports',ts.transpileModule(fs.readFileSync('src/app/course-market-practice/market-practice.model.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m);
const {efforts,spreadQuote,spreadPips,sizeFor,distances,limit,pointCost}=m;
test('fixed EUR/USD quotes cost exactly one spread for both long and short, in 10,000 EUR',()=>{
 for(const pip of spreadPips){
  const buy=spreadQuote(pip,'long'),sell=spreadQuote(pip,'short');
  assert.equal(buy.ask-buy.bid,pip);assert.equal(buy.ask,10850);assert.equal(buy.bid,10850-pip);
  assert.equal(buy.entry,buy.ask);assert.equal(buy.exit,buy.bid);assert.equal(sell.entry,sell.bid);assert.equal(sell.exit,sell.ask);
  assert.equal(buy.result,-pip);assert.equal(sell.result,-pip);
 }
});
test('volume comparison has same OHLC history, identical volume and visibly different result/follow-through',()=>{
 assert.deepEqual(efforts[0].initial.slice(0,3),efforts[1].initial.slice(0,3));
 for(const s of efforts){
  const all=[...s.initial,...s.after];
  assert.equal(s.initial[3].volume,1000);
  for(const [i,bar] of all.entries()){
   const c=bar.candle;assert.ok(c[1]>=Math.max(c[0],c[3])&&c[2]<=Math.min(c[0],c[3]));
   if(i)assert.equal(c[0],all[i-1].candle[3]);
  }
 }
 assert.equal(efforts[0].initial[3].candle[3]-efforts[0].initial[3].candle[0],1);
 assert.equal(efforts[1].initial[3].candle[3]-efforts[1].initial[3].candle[0],8);
 assert.deepEqual(efforts[0].after.map(b=>b.candle[3]),[101,100,99]);
 assert.deepEqual(efforts[1].after.map(b=>b.candle[3]),[109,111,113]);
});
test('whole-contract sizing never exceeds risk limit and explicitly yields zero when one contract is too risky',()=>{
 const cases=[[5,50,7,350],[10,100,3,300],[15,150,2,300],[35,350,1,350],[150,1500,0,0]];
 assert.deepEqual(distances,cases.map(x=>x[0]));
 for(const [distance,perContract,contracts,plannedRisk] of cases){
  assert.deepEqual(sizeFor(distance),{distance,perContract,contracts,plannedRisk});
  assert.ok(plannedRisk<=limit);assert.ok((contracts+1)*perContract>limit);assert.equal(perContract,distance*pointCost);
 }
 for(let points=1;points<=300;points++){
  const x=sizeFor(points);assert.ok(x.plannedRisk<=limit&&(x.contracts+1)*x.perContract>limit);
 }
 assert.throws(()=>sizeFor(0));
});
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
const cls=(n,c)=>(attr(n,'class')||'').split(/\s+/).includes(c);
function* all(nodes){for(const n of nodes){yield n;if(n.children)yield* all(n.children)}}
test('three practices are unique and are placed before chapter links and self-check in all languages',()=>{
 for(const lang of ['ru','uk','en']){
  const path=`src/app/${lang}-module/${lang}-home/${lang}-trading/fourty-five-${lang}-artickle/home-${lang}-fourty-five/home-${lang}-fourty-five.component.html`;
  const parsed=new HtmlParser().parse(fs.readFileSync(path,'utf8'),path);assert.equal(parsed.errors.length,0);
  const nodes=[...all(parsed.rootNodes)];assert.equal(nodes.filter(n=>n.name==='app-course-market-practice').length,3);
  for(const [part,mode] of [['spredLotLongShort','spread'],['effort','effort'],['size','size']]){
   const chapter=nodes.find(n=>attr(n,'data-course-part')===part),body=chapter.children.find(n=>cls(n,'course-chapter-body')),content=activeChildren(body.children);
   const practice=content.filter(n=>n.name==='app-course-market-practice');assert.equal(practice.length,1);
   assert.equal(attr(practice[0],'mode'),mode);assert.equal(attr(practice[0],'lang'),lang);assert.equal(attr(practice[0],'id'),'market-practice-'+mode);
   assert.ok(content.slice(content.indexOf(practice[0])+1).every(n=>cls(n,'course-practice')||cls(n,'course-selfcheck')||cls(n,'course-return-nav')));
  }
 }
});
