import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/app/deal-builder/deal-builder.model.ts',import.meta.url),'utf8');
const exports={};
new Function('exports', ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {SCENES,entry,entryKind,plannedEntry,entryCompatible,entryFill,initialPlan,initialProgress,restoreProgress,sizing,startLevel,validStops,evaluate,advance,revealAll}=exports;
const plan=(extra={})=>({...initialPlan(),step:6,side:'buy',level:100,reason:2,...extra});
test('all five educational situations use finite, valid OHLC and exactly 20 initial candles',()=>{
 assert.equal(SCENES.length,5);
 for(const sc of SCENES){assert.equal(sc.past.length,20);assert.equal(sc.future.length,6);
  for(const [o,h,l,c] of [...sc.past,...sc.future]){
   assert.ok([o,h,l,c].every(v=>Number.isFinite(v)&&v>0));assert.ok(h>=Math.max(o,c));assert.ok(l<=Math.min(o,c));
  }
  assert.equal(entry(sc),sc.future[0][0]);
 }
});
test('position sizing uses actual stop distance and caps to available capital',()=>{
 const sc=SCENES[0];
 assert.deepEqual(sizing(sc,plan()),{units:25,distance:4,actualRisk:100,targetProfit:200,ratio:2,capped:false});
 const capped=sizing(sc,plan({stop:101.9,risk:10,capital:1000}));
 assert.ok(capped.capped);assert.equal(capped.units,1000/102);assert.ok(capped.actualRisk<100);
 const short=sizing(sc,plan({side:'sell',stop:106,target:94}));assert.equal(short.units,25);assert.equal(short.targetProfit,200);
 for(const p of [plan({stop:102}),plan({target:102}),plan({stop:104}),plan({target:98}),plan({risk:101}),plan({risk:0}),plan({capital:0}),plan({stop:null}),plan({target:null}),plan({capital:null}),plan({risk:null})])assert.equal(sizing(sc,p),null);
 assert.equal(validStops(sc,plan({side:'sell',stop:98,target:110})),false);
});
test('future is hidden until plan confirmation and only revealed prefix affects outcome',()=>{
 const sc=SCENES[0];assert.equal(evaluate(sc,plan({reveal:0})),null);
 assert.equal(evaluate(sc,plan({step:5,reveal:6})),null);
 for(let i=1;i<6;i++)assert.equal(evaluate(sc,plan({reveal:i})),null);
 assert.deepEqual(evaluate(sc,plan({reveal:6})),{kind:'target',candle:6,price:110,pnl:200,r:2});
 assert.deepEqual(evaluate(SCENES[1],plan({side:'sell',stop:106,target:94,reveal:6})),{kind:'target',candle:6,price:94,pnl:200,r:2});
});
test('same-bar ambiguity remains indeterminate; gaps through stop use open; target gaps fill limit',()=>{
 const scene=future=>({past:[[100,102,98,100]],future});
 const p=plan({stop:98,target:104,reveal:1});
 assert.deepEqual(evaluate(scene([[100,105,97,101]]),p),{kind:'ambiguous',candle:1,price:null,pnl:null,r:null});
 assert.deepEqual(evaluate(scene([[96,105,95,104]]),p),{kind:'gap-stop',candle:1,price:96,pnl:-200,r:-2});
 assert.deepEqual(evaluate(scene([[105,107,97,100]]),p),{kind:'target',candle:1,price:104,pnl:200,r:2});
 const q=plan({side:'sell',stop:102,target:96,reveal:1});
 assert.deepEqual(evaluate(scene([[100,103,95,100]]),q),{kind:'ambiguous',candle:1,price:null,pnl:null,r:null});
 assert.deepEqual(evaluate(scene([[104,105,95,96]]),q),{kind:'gap-stop',candle:1,price:104,pnl:-200,r:-2});
 assert.deepEqual(evaluate(scene([[95,105,95,102]]),q),{kind:'target',candle:1,price:96,pnl:200,r:2});
});
test('reveal stops at first exit or end and supports skip without financial result',()=>{
 const sc=SCENES[0];
 const p=plan({target:103}),replay=revealAll(sc,p);
 assert.equal(replay.reveal,1);assert.equal(evaluate(sc,replay).kind,'target');
 assert.equal(advance(sc,replay),replay);
 const skipped=revealAll(sc,plan({side:'skip'}));assert.equal(skipped.reveal,6);assert.equal(evaluate(sc,skipped),null);
 const end=revealAll(sc,plan({stop:50,target:150}));assert.equal(end.reveal,6);assert.equal(evaluate(sc,end).kind,'end');
 const open=plan({step:4});assert.equal(advance(sc,open),open);
});
test('storage preserves plan, per-scenario progress and locks result at first exit; invalid restored state resets',()=>{
 const base=initialProgress();
 base.index=3;base.plans[0]=plan({reveal:6,target:103});base.plans[2]=plan({step:4,reveal:5});
 const r=restoreProgress(JSON.parse(JSON.stringify(base)));
 assert.equal(r.index,3);assert.equal(r.plans[0].step,6);assert.equal(r.plans[0].reveal,1);assert.equal(r.plans[2].step,4);assert.equal(r.plans[2].reveal,0);
 assert.deepEqual(restoreProgress({index:99,plans:[]}),initialProgress());
 const bad=initialProgress();bad.plans[0]=plan({side:'',reveal:6});assert.deepEqual(restoreProgress(bad).plans[0],initialPlan());
 const invalid=initialProgress();invalid.plans[0]=plan({stop:999,reveal:6});assert.deepEqual(restoreProgress(invalid).plans[0],initialPlan());
});
test('all three locale dictionaries cover the same keys, six steps and four reasons',()=>{
 const code=readFileSync(new URL('../src/app/deal-builder/deal-builder.copy.ts',import.meta.url),'utf8'),out={};
 new Function('exports',ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(out);
 const {DEAL_COPY}=out;
 for(const lang of ['ru','uk','en']){const c=DEAL_COPY[lang];assert.deepEqual(Object.keys(c),Object.keys(DEAL_COPY.ru));assert.equal(c.names.length,6);assert.equal(c.questions.length,6);assert.equal(c.descriptions.length,6);assert.equal(c.labels.length,6);assert.equal(c.reasons.length,4);}
});

test('Russian and Ukrainian trainer copy consistently uses formal forms of address',()=>{
 const source=readFileSync(new URL('../src/app/deal-builder/deal-builder.copy.ts',import.meta.url),'utf8');
 const copy={};new Function('exports',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(copy);
 const ru=copy.DEAL_COPY.ru,uk=copy.DEAL_COPY.uk;
 assert.equal(ru.questions[0],'Куда, по вашему мнению, может двигаться цена?');
 assert.equal(uk.questions[0],'Куди, на вашу думку, може рухатися ціна?');
 for(const [locale,words] of [[ru,['ты','твой','твоего','твоему','собери','оцени','выбери','кликни','впиши','введи','задай','открывай','укажи']],[uk,['ти','твій','твого','твою','побудуй','оціни','обери','натисни','введи','задай','відкривай','вкажи']]]){
  const tokens=JSON.stringify(locale).toLocaleLowerCase().match(/\p{L}+/gu)??[];
  for(const word of words)assert.ok(!tokens.includes(word),word);
 }
});

test('price step starts at current visible whole-dollar quote and preserves meaningful old levels',()=>{
 for(const sc of SCENES){
  assert.equal(startLevel(sc,null),Math.round(entry(sc)));
  assert.equal(startLevel(sc,.01),Math.round(entry(sc)));
  assert.equal(startLevel(sc,99.7),99.7);
 }
 const v=initialProgress();v.plans[0]=plan({step:2,level:.01});
 assert.equal(restoreProgress(v).plans[0].level,102);
 v.plans[0]=plan({step:2,level:99.7});assert.equal(restoreProgress(v).plans[0].level,99.7);
 v.plans[0]=plan({step:6,level:.01,reveal:6});assert.equal(restoreProgress(v).plans[0].level,.01);
 const html=readFileSync(new URL('../src/app/deal-builder/deal-builder.component.html',import.meta.url),'utf8');
 for(const key of ['level','stop','target'])assert.match(html,new RegExp('data-field="'+key+'"[^>]*min="0.01"[^>]*step="0.01"'));
});

test('entry condition and direction govern the planned entry and sizing',()=>{
 const sc=SCENES[0],long=plan({reason:0,level:103,stop:99,target:111});
 assert.equal(plannedEntry(sc,long),103);assert.equal(entryCompatible(sc,long),true);assert.equal(sizing(sc,long).units,25);
 for(const side of ['buy','sell'])for(const reason of [0,1])for(const level of [101,102,103]){
  const p=plan({side,reason,level});
  assert.equal(entryCompatible(sc,p),reason===0?(side==='buy'?level>102:level<102):(side==='buy'?level<102:level>102));
 }
 assert.equal(plannedEntry(sc,plan({reason:2,level:103})),102);
 assert.equal(plannedEntry(sc,plan({reason:3,level:103})),102);
});
test('pending orders neither fill nor accrue P/L until their level is reached',()=>{
 const sc={past:[[100,102,98,100]],future:[[100,102,99,101],[101,103,100,102],[102,106,101,105]]};
 const p=plan({reason:0,level:104,stop:99,target:110,reveal:2});
 assert.equal(entryFill(sc,p),null);assert.equal(evaluate(sc,p),null);
 const full={...p,reveal:3},f=entryFill(sc,full);assert.equal(f.price,104);assert.equal(f.candle,3);assert.equal(evaluate(sc,full).kind,'end');assert.equal(evaluate(sc,full).pnl,20);
 const none={...p,level:109,target:115,reveal:3};assert.equal(evaluate(sc,none).kind,'unfilled');assert.equal(evaluate(sc,none).pnl,null);
});
test('conditional entry first-candle ordering is conservative on both sides',()=>{
 const scene=future=>({past:[[100,101,99,100]],future});
 const cases=[
  [plan({reason:0,level:103,stop:98,target:108,reveal:1}),[100,109,99,107],'target'],
  [plan({reason:0,level:103,stop:98,target:108,reveal:1}),[100,105,97,103],'ambiguous'],
  [plan({reason:0,level:103,stop:98,target:108,reveal:1}),[100,109,97,103],'ambiguous'],
  [plan({reason:0,side:'sell',level:97,stop:102,target:92,reveal:1}),[100,101,91,94],'target'],
  [plan({reason:0,side:'sell',level:97,stop:102,target:92,reveal:1}),[100,103,96,97],'ambiguous'],
  [plan({reason:1,level:97,stop:92,target:102,reveal:1}),[100,101,91,94],'stop'],
  [plan({reason:1,level:97,stop:92,target:102,reveal:1}),[100,103,96,98],'ambiguous'],
  [plan({reason:1,side:'sell',level:103,stop:108,target:98,reveal:1}),[100,109,99,107],'stop'],
  [plan({reason:1,side:'sell',level:103,stop:108,target:98,reveal:1}),[100,105,97,103],'ambiguous']
 ];
 for(const [p,c,kind] of cases){const x=evaluate(scene([c]),p);assert.equal(x.kind,kind,JSON.stringify(p));}
});
test('gaps execute at opening price while preserving planned risk and capital cap',()=>{
 const scene=future=>({past:[[100,101,99,100]],future});
 let p=plan({reason:0,level:103,stop:99,target:110,reveal:1}),sc=scene([[105,107,104,106]]);
 let f=entryFill(sc,p);assert.equal(f.price,105);assert.equal(f.units,25);assert.equal(f.risk,150);assert.equal(evaluate(sc,p).pnl,25);
 sc=scene([[111,112,109,110]]);assert.equal(evaluate(sc,p).kind,'cancelled');assert.equal(evaluate(sc,p).pnl,null);
 p=plan({reason:1,level:97,stop:92,target:105,reveal:1});sc=scene([[95,96,94,95]]);
 assert.equal(entryFill(sc,p).price,95);assert.equal(entryFill(sc,p).risk,60);
 p=plan({reason:0,level:103,stop:102,target:110,capital:100,risk:100,reveal:1});sc=scene([[106,108,105,107]]);
 assert.ok(entryFill(sc,p).units*106<=100+1e-9);
});
test('confirmed legacy market trades retain their actual historical semantics; drafts use new entry logic',()=>{
 const v=initialProgress();delete v.version;
 v.plans[0]=plan({reason:0,level:103,reveal:6});
 const restored=restoreProgress(v);assert.equal(restored.version,2);assert.equal(restored.plans[0].legacyMarket,true);assert.equal(plannedEntry(SCENES[0],restored.plans[0]),102);assert.equal(evaluate(SCENES[0],restored.plans[0]).pnl,200);
 v.plans[0]=plan({reason:0,level:103,step:4,reveal:0});assert.equal(plannedEntry(SCENES[0],restoreProgress(v).plans[0]),103);
 v.plans[0]=plan({reason:0,level:101,step:4,reveal:0});assert.equal(restoreProgress(v).plans[0].step,3);
});

test('empty numeric fields show an example without inventing a zero trade price',()=>{
 const html=readFileSync(new URL('../src/app/deal-builder/deal-builder.component.html',import.meta.url),'utf8');
 for(const key of ['level','stop','target','capital','risk'])assert.match(html,new RegExp('data-field="'+key+'"[^>]*placeholder="0\.00"'));
});

test('user example closes at 110.5 without reaching the 113 target',()=>{
 const sc=SCENES[0],p=plan({reason:0,level:105,stop:101,target:113,reveal:6});
 assert.deepEqual(evaluate(sc,p),{kind:'end',candle:6,price:110.5,pnl:137.5,r:1.375});
});

test('opposite-side exit on intrabar entry is proven by close at or beyond the sole touched boundary',()=>{
 const real=SCENES[0];
 assert.equal(evaluate(real,plan({reason:0,level:106,stop:105,target:108,reveal:2})),null);
 const buy=evaluate(real,plan({reason:0,level:106,stop:105,target:108,reveal:3}));
 assert.equal(buy.kind,'stop');assert.equal(buy.candle,3);assert.equal(buy.price,105);assert.ok(Math.abs(buy.pnl+10000/106)<1e-9);
 const sell=evaluate(real,plan({side:'sell',reason:1,level:106,stop:108,target:105,reveal:3}));
 assert.deepEqual(sell,{kind:'target',candle:3,price:105,pnl:50,r:.5});
 // All four combinations; exact equality qualifies, and closing on the near
 // side leaves chronological uncertainty. Both touched always stays unknown.
 const cases=[
  {p:plan({reason:0,level:103,stop:98,target:108,reveal:1}),o:100,h:105,l:97,close:97,edge:98,near:99,bothH:109,bothL:97,kind:'stop'},
  {p:plan({side:'sell',reason:0,level:97,stop:102,target:92,reveal:1}),o:100,h:103,l:95,close:103,edge:102,near:101,bothH:103,bothL:91,kind:'stop'},
  {p:plan({reason:1,level:97,stop:92,target:102,reveal:1}),o:100,h:103,l:95,close:103,edge:102,near:101,bothH:103,bothL:91,kind:'target'},
  {p:plan({side:'sell',reason:1,level:103,stop:108,target:98,reveal:1}),o:100,h:105,l:97,close:97,edge:98,near:99,bothH:109,bothL:97,kind:'target'}
 ];
 const scene=c=>({past:[[100,101,99,100]],future:[c,[100,110,90,100]]});
 for(const t of cases){
  for(const close of [t.close,t.edge]){
   const sc=scene([t.o,t.h,t.l,close]);const result=evaluate(sc,t.p);
   assert.equal(result.kind,t.kind); assert.equal(result.price,t.edge);assert.equal(result.candle,1); assert.equal(result.pnl,t.kind==='stop'?-100:100);
   assert.deepEqual(evaluate(sc,{...t.p,reveal:2}),result);assert.equal(evaluate(sc,{...t.p,reveal:0}),null);
  }
  const near=evaluate(scene([t.o,t.h,t.l,t.near]),t.p);
  assert.deepEqual(near,{kind:'ambiguous',candle:1,price:null,pnl:null,r:null});
  const both=evaluate(scene([t.o,t.bothH,t.bothL,t.close]),t.p);
  assert.deepEqual(both,{kind:'ambiguous',candle:1,price:null,pnl:null,r:null});
 }
 // A previously saved plan simply reevaluates its revealed candles; no migration,
 // no additional candle revealed, no invalidation of existing plan values.
 const saved=initialProgress();saved.plans[0]=plan({reason:0,level:106,stop:105,target:108,reveal:3});
 assert.deepEqual(restoreProgress(saved),saved);
});
