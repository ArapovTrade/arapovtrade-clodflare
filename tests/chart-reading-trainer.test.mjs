import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import ts from 'typescript';
import {HtmlParser} from '@angular/compiler';
const exp={};new Function('exports',ts.transpileModule(fs.readFileSync('src/app/chart-reading-trainer/chart-reading-trainer.data.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exp);
const qs=exp.readingQuestions;
const attrs=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
function* nodes(list){for(const n of list){yield n;if(n.children)yield* nodes(n.children)}}
test('thirty distinct chart-reading questions cover five topics, with valid localized choices, OHLC and annotations',()=>{
 assert.equal(qs.length,30);assert.deepEqual(qs.map(q=>q.id),Array.from({length:30},(_,i)=>i+1));
 for(let topic=0;topic<5;topic++)assert.equal(qs.filter(q=>q.topic===topic).length,6);
 for(const q of qs){
  assert.ok(q.candles.length>0&&q.candles.length<=30);
  for(const [o,h,l,c] of q.candles){assert.ok([o,h,l,c].every(Number.isFinite));assert.ok(l<=Math.min(o,c)&&h>=Math.max(o,c)&&h>l, String(q.id));}
  assert.ok(q.ticks.every((v,i)=>i===0||v>q.ticks[i-1]));
  for(const lang of ['ru','uk','en']){const a=q.copy[lang];assert.ok(a.question&&a.explanation);assert.ok(a.options.length>=2&&a.options.length<=3);assert.equal(new Set(a.options).size,a.options.length);assert.ok(q.correct>=0&&q.correct<a.options.length);}
  for(const a of [...q.before,...q.after]){
   if('index' in a){assert.ok(a.index>=0&&a.index<q.candles.length);}
   if(a.kind==='segment')assert.ok(a.from>=0&&a.to>=a.from&&a.to<q.candles.length);
   if(a.kind==='trend')for(const p of a.points){assert.ok(p.index>=0&&p.index<q.candles.length);assert.ok([q.candles[p.index][1],q.candles[p.index][2]].some(v=>Math.abs(v-p.price)<1e-8));}
  }
 }
});
const q=id=>qs[id-1];
test('correct answers concern the actual displayed candle, extremes and level relations',()=>{
 assert.ok(q(1).candles[0][3]>q(1).candles[0][0]);assert.equal(q(1).correct,0);
 assert.ok(q(2).candles[0][3]<q(2).candles[0][0]);assert.equal(q(2).correct,1);
 for(const [id,k] of [[3,0],[4,3],[5,1],[6,2]]) assert.equal(Number(q(id).copy.ru.options[q(id).correct]),q(id).candles[0][k]);
 for(const [id,side,lowest] of [[13,1,false],[14,2,true],[15,1,false],[16,2,true]]){
  const m=q(id).before.filter(a=>a.kind==='point');const values=m.map(a=>q(id).candles[a.index][side]);
  assert.equal(values[q(id).correct],lowest?Math.min(...values):Math.max(...values),String(id));
  assert.equal(values.filter(v=>v===values[q(id).correct]).length,1);
 }
 const h17=q(17).before.map(a=>q(17).candles[a.index][1]);assert.ok(h17[1]<h17[0]);
 const l18=q(18).before.map(a=>q(18).candles[a.index][2]);assert.deepEqual(l18,[100,100]);
 // Scope 19–24: the boundary at 100 has three distinct touches; 110 has two.
 const count=(id,k,v)=>q(id).candles.filter(c=>c[k]===v).length;
 assert.equal(count(19,2,100),3);assert.equal(count(19,1,110),3);
 assert.equal(count(20,1,110),3);
 assert.ok(q(21).candles.at(-1)[3]>q(21).candles.at(-4)[3]&&q(21).candles.at(-1)[1]<110);
 assert.equal(count(23,2,100),3);assert.equal(count(23,2,96),1);
 assert.equal(count(24,2,100),3);assert.equal(count(24,1,110),2);
 assert.ok(q(25).candles.at(-1)[0]<110&&q(25).candles.at(-1)[3]>110);
 assert.ok(q(26).candles.at(-2)[3]<100&&q(26).candles.at(-1)[3]<q(26).candles.at(-2)[3]);
 assert.ok(q(27).candles[6][1]>110&&q(27).candles[6][3]<110);
 assert.ok(q(28).candles[7][3]<100&&q(28).candles.at(-1)[3]>100&&q(28).candles.at(-1)[3]<110);
 assert.equal(q(29).candles[9][2],110);assert.ok(q(29).candles.at(-1)[3]>q(29).candles[7][3]);
 assert.equal(q(30).candles[9][1],100);assert.ok(q(30).candles.at(-1)[3]<q(30).candles[7][3]);
});
test('one shared trainer per relevant course chapter before self-check, all thirty in chart reading article',()=>{
 const mapping={terminal:'0',ta:'2',phases:'1',pcl:'3','working-with-levels':'4'};
 for(const [lang,blog,short] of [['ru','ru-blog','ru'],['uk','ukblog','uk'],['en','eu-blog','eu']]){
  const base='src/app/'+lang+'-module/'+lang+'-home/';
  const f=base+lang+'-trading/fourty-five-'+lang+'-artickle/home-'+lang+'-fourty-five/home-'+lang+'-fourty-five.component.html';
  const source=fs.readFileSync(f,'utf8'),parsed=new HtmlParser().parse(source,f);assert.equal(parsed.errors.length,0);
  const ns=[...nodes(parsed.rootNodes)];
  assert.equal(ns.filter(n=>n.name==='app-chart-reading-trainer').length,5);
  for(const [chapter,topic] of Object.entries(mapping)){
   const part=ns.find(n=>attrs(n,'data-course-part')===chapter);const inside=[...nodes(part.children)];
   const trainer=inside.find(n=>n.name==='app-chart-reading-trainer');
   assert.ok(trainer);assert.equal(attrs(trainer,'[topic]'),topic);assert.equal(attrs(trainer,'lang'),lang);assert.equal(attrs(trainer,'id'),'reading-practice-'+['candles','trend','extrema','levels','breakout'][Number(topic)]);
   const self=inside.find(n=>attrs(n,'class')==='course-selfcheck');assert.ok(inside.indexOf(trainer)<inside.indexOf(self));
  }
  const a=base+blog+'/fifty-three-'+short+'-blog/home-'+short+'-blog-fifty-three/home-'+short+'-blog-fifty-three.component.html';
  const doc=new HtmlParser().parse(fs.readFileSync(a,'utf8'),a);assert.equal(doc.errors.length,0);
  const tag=[...nodes(doc.rootNodes)].filter(n=>n.name==='app-chart-reading-trainer');assert.equal(tag.length,1);assert.equal(attrs(tag[0],'id'),'chart-reading-trainer');assert.equal(attrs(tag[0],'lang'),lang);assert.equal(attrs(tag[0],'[topic]'),undefined);
 }
});

test('immutable chart subsets and price ranges are reused, with exact old bounds for all 30 questions',()=>{
 for(const topic of [null,0,1,2,3,4]) {
   const selected=exp.questionsForTopic(topic);
   assert.deepEqual(selected,topic===null?qs:qs.filter(q=>q.topic===topic));
   assert.equal(selected,exp.questionsForTopic(topic));
 }
 for(const q of qs){
   const vals=[...q.ticks,...q.candles.flatMap(c=>[c[1],c[2]])];
   const lo=Math.min(...vals),hi=Math.max(...vals),pad=Math.max(1,(hi-lo)*.085);
   const actual=exp.readingChartBounds(q);
   assert.deepEqual(actual,{lo:lo-pad,hi:hi+pad});
   assert.equal(actual,exp.readingChartBounds(q));
   for (const width of [320,390,620,1200]){
     const height=width<460?244:296;
     const old=value=>30+(hi+pad-value)/(hi+pad-(lo-pad))*(height-30-23);
     const now=value=>30+(actual.hi-value)/(actual.hi-actual.lo)*(height-30-23);
     for(const v of vals)assert.equal(now(v),old(v));
   }
 }
});
