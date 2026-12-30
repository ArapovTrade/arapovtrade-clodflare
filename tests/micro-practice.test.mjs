import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {HtmlParser} from '@angular/compiler';
import {activeChildren} from './helpers/course-template.mjs';
const m={};
new Function('exports',ts.transpileModule(fs.readFileSync('src/app/course-micro-practice/micro-practice.model.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m);
const {minuteCandles,aggregate,scenarios,result,validLevel,touch,planMatches}=m;
test('sixty one-minute candles form exactly twelve five-minute and four fifteen-minute candles over the same hour',()=>{
 assert.equal(minuteCandles.length,60);
 for(let i=0;i<60;i++){
  const [o,h,l,c]=minuteCandles[i];assert.ok(h>=Math.max(o,c)&&l<=Math.min(o,c));if(i)assert.equal(o,minuteCandles[i-1][3]);
 }
 for(const size of [1,5,15]){
  const bars=aggregate(minuteCandles,size);assert.equal(bars.length,60/size);
  assert.equal(bars[0][0],minuteCandles[0][0]);assert.equal(bars.at(-1)[3],minuteCandles.at(-1)[3]);
  for(const [i,b] of bars.entries()){const group=minuteCandles.slice(i*size,(i+1)*size);assert.deepEqual(b,[group[0][0],Math.max(...group.map(x=>x[1])),Math.min(...group.map(x=>x[2])),group.at(-1)[3]]);}
 }
});
test('long and short results use the actual changes in price for one unit',()=>{
 for(let p=95;p<=105;p++){assert.equal(result('long',100,p),p-100);assert.equal(result('short',100,p),100-p);}
 assert.equal(result('long',100,105),5);assert.equal(result('short',100,105),-5);
 assert.equal(result('long',100,95),-5);assert.equal(result('short',100,95),5);
});
test('all four exit scenarios preserve continuous valid OHLC, reach exactly one level for every permitted combination and never reveal an ambiguous dual touch',()=>{
 let cases=0;const outcomes={long:new Set(),short:new Set()};
 for(const s of scenarios){
  for(const [i,c] of [...s.before,...s.after].entries()){assert.ok(c[1]>=Math.max(c[0],c[3])&&c[2]<=Math.min(c[0],c[3]));if(i)assert.equal(c[0],[...s.before,...s.after][i-1][3]);}
  for(let stop=90;stop<=110;stop++)for(let target=90;target<=110;target++){
   if(!validLevel(s.side,'stop',stop)||!validLevel(s.side,'target',target))continue;
   const touches=s.after.map(c=>touch(c,stop,target));assert.ok(!touches.includes('ambiguous'));
   const hit=touches.find(Boolean);assert.ok(hit,JSON.stringify({s:s.side,stop,target}));outcomes[s.side].add(hit);
   assert.equal(Math.sign(result(s.side,100,hit==='stop'?stop:target)),hit==='stop'?-1:1);cases++;
  }
 }
 assert.equal(cases,400);for(const side of ['long','short'])assert.deepEqual(outcomes[side],new Set(['stop','target']));
 assert.equal(touch([100,105,95,101],96,104),'ambiguous');
 assert.equal(validLevel('long','stop',100),false);
 assert.equal(planMatches('long',97,109,98,109),true);assert.equal(planMatches('long',99,109,98,109),false);
 assert.equal(planMatches('short',103,91,102,91),true);assert.equal(planMatches('short',101,91,102,91),false);
});
const attr=(n,k)=>n.attrs?.find(x=>x.name===k)?.value;
const classes=(n,c)=>(attr(n,'class')||'').split(/\s+/).includes(c);
function* all(nodes){for(const n of nodes){yield n;if(n.children)yield* all(n.children)}}
test('three new practices occur once, in the approved chapters after theory and before related links and self-check, all languages',()=>{
 for(const lang of ['ru','uk','en']){
  const f=`src/app/${lang}-module/${lang}-home/${lang}-trading/fourty-five-${lang}-artickle/home-${lang}-fourty-five/home-${lang}-fourty-five.component.html`;
  const parsed=new HtmlParser().parse(fs.readFileSync(f,'utf8'),f);assert.equal(parsed.errors.length,0);
  const ns=[...all(parsed.rootNodes)];assert.equal(ns.filter(n=>n.name==='app-course-micro-practice').length,3);
  for(const [id,mode] of [['terminal','timeframes'],['spredLotLongShort','direction'],['howToLeave','exit']]){
   const part=ns.find(n=>attr(n,'data-course-part')===id),body=part.children.find(n=>classes(n,'course-chapter-body')),nodes=activeChildren(body.children);
   const p=nodes.find(n=>n.name==='app-course-micro-practice');assert.equal(attr(p,'mode'),mode);assert.equal(attr(p,'lang'),lang);assert.equal(attr(p,'id'),'micro-practice-'+mode);
   const last=nodes.indexOf(p);
   assert.ok(nodes.filter(n=>classes(n,'course-practice')||classes(n,'course-selfcheck')).every(n=>nodes.indexOf(n)>last));
   assert.ok(nodes.slice(last+1).every(n=>n.name==='app-course-market-practice'||classes(n,'course-practice')||classes(n,'course-selfcheck')||classes(n,'course-return-nav')));
  }
 }
});
