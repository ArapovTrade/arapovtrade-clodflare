import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const root=new URL('../replay/',import.meta.url);
function load(path,base=root,imports={}){
 const code=ts.transpileModule(readFileSync(new URL(path,base),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};new Function('exports','require',code)(exports,name=>imports[name]);return exports;
}
const positions=load('replay-position.ts');
const chartZoom=load('../chart-zoom.ts');
const replayModel=load('replay-model.ts');
const {createReplayModel}=replayModel;
const {coinloreCandles}=load('coinlore-candles.data.ts');
const {replaySources}=load('historical-replay-source.data.ts');
const marketCore=load('../market-chart-core.ts');
const m=load('free-analysis.model.ts',import.meta.url,{'../market-chart-core':marketCore,'../replay/replay-position':positions,'../replay/replay-model':replayModel,'../chart-zoom':chartZoom});
const cases=replaySources.map(s=>createReplayModel(s,coinloreCandles));
test('all 30 real cases reveal only chosen dates; 180 market outcomes match established replay',()=>{
 assert.equal(cases.length,30);
 for(const c of cases){
  assert.equal(m.visibleRows(c,0).at(-1)[0],c.candles[c.cutoffIndex][0]);
  for(const days of [1,7,c.revealIndex-c.cutoffIndex]){
   const rows=m.visibleRows(c,days);assert.deepEqual(rows,coinloreCandles.slice(c.marketStartIndex+m.startIndex(c),c.marketStartIndex+c.cutoffIndex+days+1));
   for(const side of ['long','short']){
    const entry=c.candles[c.cutoffIndex][4];
    const p={side,entry,stop:entry*(side==='long'?.95:1.05),target:entry*(side==='long'?1.10:.90),kind:'market'};
    const result=m.evaluateFree(p,c,days);
    const pos=positions.planMarketPosition({...p,equity:10000,positionSize:1000,feePercent:.1});
    assert.deepEqual(result.result,positions.evaluateTrade(pos,c.candles.slice(c.cutoffIndex+1,c.cutoffIndex+days+1)));
   }
  }
 }
});
test('sequential valid plan, pending types, explicit no trade, limits',()=>{
 const c=cases[0],e=c.candles[c.cutoffIndex][4];
 let a={...m.emptyAttempt(),side:'long'};
 assert.equal(m.canReveal(a,c),true);
 a=m.withPrice(a,e-100,'entry');assert.equal(m.canReveal(a,c),true);
 assert.equal(m.withPrice(a,e,'stop'),null);
 a=m.withPrice(a,e-200,'stop');
 a=m.withPrice(a,e+200,'target');assert.equal(m.planFor(a,c).kind,'limit');assert.equal(m.canReveal(a,c),true);
 a=m.undoTrade(a);assert.equal(m.stepFor(a),'complete');assert.equal(m.canReveal(a,c),true);
 assert.equal(m.canReveal(m.noTrade(a),c),true);assert.equal(m.canReveal({...m.noTrade(a),marks:[{kind:'level',price:e}]},c),true);
});
const row=(d,o,h,l,c)=>[d,o,h,l,c,100];
const fake=(future)=>({cutoffIndex:0,revealIndex:future.length,candles:[row('2026-01-01',100,105,95,100),...future]});
test('pending order never fills retrospectively; pending execution, gap and intraday ambiguity',()=>{
 const p={side:'long',entry:98,stop:95,target:110,kind:'limit'};
 const c=fake([row('2026-01-02',101,103,99,102),row('2026-01-03',101,103,97,100),row('2026-01-04',101,111,100,109)]);
 assert.equal(m.evaluateFree(p,c,1).status,'pending');
 assert.equal(m.evaluateFree(p,c,2).fill,98);assert.equal(m.evaluateFree(p,c,2).result.reason,'marked');
 assert.equal(m.evaluateFree(p,c,3).result.reason,'target');
 assert.equal(m.evaluateFree(p,fake([row('2026-01-02',93,99,91,98)]),1).status,'cancelled');
 assert.equal(m.evaluateFree(p,fake([row('2026-01-02',100,112,96,99)]),1).entryBarUncertain,true);
 const s={side:'short',entry:98,stop:104,target:90,kind:'stop'};
 assert.equal(m.evaluateFree(s,fake([row('2026-01-02',97,99,89,90)]),1).fill,97);
});
test('storage hydration preserves per-case marks but rejects invalid values and future points',()=>{
 const c=cases[0],d=cases[1];const raw={id:d.id,attempts:{[c.id]:{days:1000,note:'a'.repeat(600),marks:[{kind:'level',price:100},{kind:'trend',a:{index:c.cutoffIndex,price:100},b:{index:c.cutoffIndex+1,price:90}}],side:'long',entry:NaN,compared:true},[d.id]:{...m.emptyAttempt(),note:'saved'}}};
 const state=m.restoreFreeState(JSON.stringify(raw),cases);
 assert.equal(state.id,d.id);assert.equal('note' in state.attempts[d.id],false);assert.equal(state.attempts[c.id].days,c.revealIndex-c.cutoffIndex);
 assert.equal(state.attempts[c.id].marks.length,1);assert.equal('note' in state.attempts[c.id],false);assert.equal(state.attempts[c.id].side,null);
 assert.deepEqual(m.restoreFreeState('{',cases),{id:c.id,attempts:{}});
});
test('language keys aligned and available',()=>{const {freeLabels}=load('free-analysis.labels.ts',import.meta.url);assert.deepEqual(Object.keys(freeLabels.ru),Object.keys(freeLabels.uk));assert.deepEqual(Object.keys(freeLabels.ru),Object.keys(freeLabels.en));});

test('placing any in-range mark or price never changes the visible scale (all 30 cases)',()=>{
 for(const c of cases){const rows=m.visibleRows(c,0),a=m.emptyAttempt(),r=m.chartRange(rows,[],a);
  for(const fraction of [0,.001,.1,.5,.9,.999,1]){
   const p=r.lo+fraction*(r.hi-r.lo);
   assert.deepEqual(m.chartRange(rows,[{kind:'level',price:p}],{...a,entry:p}),r);
  }
  assert.ok(m.chartRange(rows,[{kind:'level',price:r.hi*1.2}],a).hi>r.hi);
 }
});

test('mark review uses revealed dates only, inclusive OHLC, chronological first touch, and no segment extrapolation',()=>{
 const c=fake([row('2026-01-02',101,105,99,104),row('2026-01-03',103,110,101,106),row('2026-01-04',108,115,103,108)]);
 const mark={kind:'level',price:105};
 assert.equal(m.reviewMark(mark,c,0),null);
 const first=m.reviewMark(mark,c,1);assert.equal(first.firstTouch,'2026-01-02');assert.equal(first.relation,'below');
 const later=m.reviewMark(mark,c,3);assert.equal(later.firstTouch,'2026-01-02');assert.equal(later.relation,'above');
 const ray={kind:'ray',a:{index:-1,price:95},b:{index:0,price:100}};
 assert.equal(m.reviewMark(ray,c,1).firstTouch,'2026-01-02');assert.equal(m.reviewMark(ray,c,3).relation,'below');
 assert.equal(m.reviewMark({...ray,kind:'trend'},c,3).kind,'trend');
 const noTouch={kind:'level',price:110};assert.equal(m.reviewMark(noTouch,c,1).firstTouch,null);assert.equal(m.reviewMark(noTouch,c,2).firstTouch,'2026-01-03');
});
test('completion counts only full revealed periods and next situation preserves existing attempts',()=>{
 const a=cases[0],b=cases[1],state={id:a.id,attempts:{[a.id]:{...m.emptyAttempt(),days:a.revealIndex-a.cutoffIndex,marks:[{kind:'level',price:100}]},[b.id]:{...m.emptyAttempt(),days:4}}};
 assert.equal(m.completedCases(state,cases),1);assert.equal(m.nextIncompleteCase(state,cases).id,b.id);assert.equal(state.attempts[b.id].days,4);
 const full={id:cases.at(-1).id,attempts:Object.fromEntries(cases.map(c=>[c.id,{...m.emptyAttempt(),days:c.revealIndex-c.cutoffIndex,marks:[{kind:'level',price:100}]}]))};
 assert.equal(m.completedCases(full,cases),30);assert.equal(m.nextIncompleteCase(full,cases),undefined);
});

test('legacy empty reveals remain viewable but do not count; reserved space geometry has no fake candle index',()=>{
 const c=cases[0],empty={...m.emptyAttempt(),days:1};assert.equal(m.canReveal(empty,c),true);
 const state={id:c.id,attempts:{[c.id]:{...empty,days:c.revealIndex-c.cutoffIndex}}};
 assert.equal(m.completedCases(state,cases),0);assert.equal(m.nextIncompleteCase(state,cases).id,cases[1].id);
 for(const width of [205,260,320,360,600,780,1024,1280,1512,1900]){
  const g=m.chartGeometry(width);const padding=g.right-g.candleRight,plotWidth=g.right-g.left;
  assert.ok(padding>=18);assert.ok(Math.abs(padding-(width<360?plotWidth*.18:Math.min(110,plotWidth*.12)))<1e-9);assert.equal(g.candleWidth,g.candleRight-g.left);
  if(width>=1024)assert.ok(g.candleWidth/plotWidth>=.88);
  for(const count of [15,45,85,160,240,500]){const lastX=g.left+(count-.5)*m.chartCandleSlot(width,count);assert.ok(Math.abs(lastX-(g.candleRight-4))<1e-8);assert.ok(lastX<g.candleRight&&g.candleRight<g.right);}
 }
});

test('all optional boundary combinations work for both sides and all order types on 30 real cases',()=>{
 let n=0;
 for(const c of cases)for(const side of ['long','short'])for(const kind of ['market','limit','stop'])for(const flags of [0,1,2,3]){
  const e=c.candles[c.cutoffIndex][4],sign=side==='long'?1:-1,entry=kind==='market'?e:kind==='limit'?e*(1-.01*sign):e*(1+.01*sign);
  const a={...m.emptyAttempt(),side,entry,stop:flags&1?entry*(1-.05*sign):null,target:flags&2?entry*(1+.05*sign):null};
  const p=m.planFor(a,c);assert.equal(p.kind,kind);assert.equal(m.canReveal(a,c),true);
  const result=m.evaluateFree(p,c,c.revealIndex-c.cutoffIndex);
  assert.ok(result&&['pending','cancelled','filled'].includes(result.status));
  if(kind==='market'){const expected=positions.evaluateTrade(positions.planMarketPosition({...p,equity:10000,positionSize:1000,feePercent:.1}),c.candles.slice(c.cutoffIndex+1,c.revealIndex+1));assert.deepEqual(result.result,expected);}
  if(result.status==='filled'&&!result.entryBarUncertain){assert.ok(Number.isFinite(result.result.net));if(!a.stop&&!a.target)assert.equal(result.result.reason,'marked');}
  n++;
 }
 assert.equal(n,720);
});
test('independent optional bounds, actual opening gaps and uncertain same-entry-candle exit',()=>{
 const c=fake([row('2026-01-02',101,112,97,108),row('2026-01-03',106,111,100,105)]);
 const base={side:'long',entry:98,stop:null,target:null,kind:'limit'};
 const both=m.evaluateFree({...base,stop:95,target:110},c,1);assert.equal(both.entryBarUncertain,true);
 assert.equal(m.evaluateFree({...base,target:110},c,1).entryBarUncertain,true);
 assert.equal(m.evaluateFree({...base,stop:95},c,1).entryBarUncertain,false);
 assert.equal(m.evaluateFree(base,c,1).result.exit,108);
 const gap=fake([row('2026-01-02',93,99,91,98)]);
 assert.equal(m.evaluateFree({...base,stop:95},gap,1).status,'cancelled');
 assert.equal(m.evaluateFree({...base,target:110},gap,1).fill,93);
 assert.equal(m.evaluateFree(base,gap,1).fill,93);
 const short={side:'short',entry:102,stop:null,target:95,kind:'limit'};
 assert.equal(m.evaluateFree(short,fake([row('2026-01-02',100,104,94,98)]),1).entryBarUncertain,true);
 const c0=cases[0],a={...m.emptyAttempt(),side:'long',entry:100,target:110,stop:90};
 assert.equal(m.removeBoundary(a,'stop').target,110);assert.equal(m.removeBoundary(a,'target').stop,90);
 assert.equal(m.restoreFreeState(JSON.stringify({id:c0.id,attempts:{[c0.id]:m.removeBoundary(a,'stop')}}),cases).attempts[c0.id].target,110);
});
test('manual close uses last known close and remains fixed across later candles, never overrides automatic stop or unknown intraday result',()=>{
 const c=fake([row('2026-01-02',100,105,97,104),row('2026-01-03',105,130,100,125)]);
 const p={side:'long',entry:100,stop:null,target:null,kind:'market'};
 const first=m.evaluateFree(p,c,1,1),later=m.evaluateFree(p,c,2,1);
 assert.equal(first.manual,true);assert.equal(first.closed,true);assert.equal(first.result.exit,104);assert.deepEqual(first,later);
 assert.ok(Math.abs(first.result.net-(40-2.04))<1e-9);
 assert.equal(m.evaluateFree({...p,target:102},c,2,1).manual,false);
 const uncertain=m.evaluateFree({side:'long',entry:98,stop:null,target:102,kind:'limit'},c,1,1);
 assert.equal(uncertain.entryBarUncertain,true);assert.equal(uncertain.manual,false);
 const real=cases[0],entry=real.candles[real.cutoffIndex][4],state={id:real.id,attempts:{[real.id]:{...m.emptyAttempt(),side:'short',entry,days:7,closedAtDay:1}}};
 assert.equal(m.restoreFreeState(JSON.stringify(state),cases).attempts[real.id].closedAtDay,1);
});

test('late or edited marks are assessed only against later candles; empty scrolling is always available',()=>{
 const c=fake([row('2026-01-02',100,105,96,102),row('2026-01-03',105,110,104,108),row('2026-01-04',107,110,101,104)]);
 const mark={kind:'level',price:102,createdDays:1};
 assert.equal(m.reviewMark(mark,c,1),null);assert.equal(m.reviewMark(mark,c,2).firstTouch,null);assert.equal(m.reviewMark(mark,c,3).firstTouch,'2026-01-04');
 assert.equal(m.reviewMark({...mark,createdDays:3},c,3),null);
 assert.equal(m.canReveal(m.emptyAttempt(),c),true);
 const real=cases[0],start=real.cutoffIndex;const a={...m.emptyAttempt(),days:2,marks:[{kind:'ray',createdDays:2,a:{index:start+1,price:100},b:{index:start+2,price:102}}]};
 const restored=m.restoreFreeState(JSON.stringify({id:real.id,attempts:{[real.id]:a}}),cases).attempts[real.id];
 assert.equal(restored.marks[0].createdDays,2);
});
test('sticky completion needs a decision that was checked before full reveal, never a final-day mark',()=>{
 const c=cases[0],max=c.revealIndex-c.cutoffIndex,e=m.emptyAttempt();
 const blank=m.advanceAttempt(e,c,max);assert.equal(blank.completed,false);
 const late={...blank,marks:[{kind:'level',price:100,createdDays:max}]};assert.equal(m.hasDecision(late,c),false);
 const started={...e,marks:[{kind:'level',price:100,createdDays:0}]};const reviewed=m.advanceAttempt(started,c,1);assert.equal(reviewed.decisionChecked,true);
 const deleted={...reviewed,marks:[]};const done=m.advanceAttempt(deleted,c,max);assert.equal(done.completed,true);
 const state={id:c.id,attempts:{[c.id]:done}};assert.equal(m.completedCases(state,cases),1);
 assert.equal(m.restoreFreeState(JSON.stringify(state),cases).attempts[c.id].completed,true);
});
test('late trade starts at the last visible close and pending execution never searches earlier revealed candles',()=>{
 const c=fake([row('2026-01-02',100,110,90,105),row('2026-01-03',105,110,103,108),row('2026-01-04',109,112,101,110)]);
 let a={...m.emptyAttempt(),side:'long',days:1};a=m.withPrice(a,105,'entry');const p=m.planFor(a,c);
 assert.equal(p.kind,'market');assert.equal(p.tradeStartDay,1);
 const immediate=m.evaluateFree(p,c,1);assert.equal(immediate.fill,105);assert.equal(immediate.date,'2026-01-02');assert.equal(immediate.result.exit,105);
 const pending=m.planFor(m.withPrice(a,101,'entry'),c);assert.equal(pending.kind,'limit');
 assert.equal(m.evaluateFree(pending,c,1).status,'pending');assert.equal(m.evaluateFree(pending,c,2).status,'pending');
 const fill=m.evaluateFree(pending,c,3);assert.equal(fill.status,'filled');assert.equal(fill.date,'2026-01-04');assert.equal(fill.fill,101);
 const closed=m.evaluateFree(p,c,1,1);assert.equal(closed.manual,true);assert.deepEqual(closed,m.evaluateFree(p,c,3,1));
 const trueStart={...m.emptyAttempt(),side:'short',entry:100,tradeStartDay:0};
 const immediateZero=m.evaluateFree(m.planFor(trueStart,c),c,0,0);assert.equal(immediateZero.manual,true);assert.equal(immediateZero.result.net,-2);
 const real=cases[0],lateDay=4,late={...m.emptyAttempt(),side:'short',days:7,tradeStartDay:lateDay,entry:real.candles[real.cutoffIndex+lateDay][4],closedAtDay:lateDay};
 const restored=m.restoreFreeState(JSON.stringify({id:real.id,attempts:{[real.id]:late}}),cases).attempts[real.id];
 assert.equal(restored.tradeStartDay,lateDay);assert.equal(restored.closedAtDay,lateDay);
});

test('zoom windows preserve absolute candle indices and never add future candles, across all cases',()=>{
 for(const c of cases)for(const days of [0,1,7,c.revealIndex-c.cutoffIndex])for(const kind of ['15','30','45','85','160','240','all']){
  const a={...m.emptyAttempt(),days,viewWindow:kind};
  const all=m.visibleRows(c,days),win=m.visibleWindow(c,a),n=kind==='all'?all.length:Math.min(Number(kind),all.length);
  assert.equal(win.length,n);assert.equal(win.at(-1)[0],c.candles[c.cutoffIndex+days][0]);assert.equal(win[0][0],coinloreCandles[c.marketStartIndex+m.windowStart(c,a)][0]);
 }
});
test('first-view defaults use the device preset, never reveal future candles, and preserve explicit choices',()=>{
 for(const c of cases)for(const preset of ['45','85']){
  const a=m.emptyAttempt(),all=m.visibleRows(c,0),rows=m.visibleWindow(c,a,preset);
  assert.equal(a.viewWindow,'auto');
  assert.equal(rows.length,Math.min(Number(preset),all.length));
  assert.equal(rows.at(-1)[0],c.candles[c.cutoffIndex][0]);
  assert.equal(rows[0][0],coinloreCandles[c.marketStartIndex+m.windowStart(c,a,preset)][0]);
  for(const viewWindow of ['auto','15','45','85','160','240','all']){
   const restored=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:{...a,viewWindow}}}),cases).attempts[c.id];
   assert.equal(restored.viewWindow,viewWindow);
   assert.equal(m.effectiveWindow(restored,preset),viewWindow==='auto'?preset:viewWindow);
  }
 }
});
test('zone and brush coordinates survive zoom/reload, preserve old geometry and bound stroke samples',()=>{
 const c=cases[0],days=7,a={...m.emptyAttempt(),days,viewWindow:'15'},rows=m.visibleWindow(c,a),start=m.windowStart(c,a),range=m.chartRange(rows,[],a);
 const point=m.brushPointFromPlot(250,90,320,rows.length,start,range);assert.ok(Number.isFinite(point.price));assert.ok(Number.isFinite(point.index));assert.equal(m.validBrushPoint(point,c,days),true);
 const p0=m.brushPointFromPlot(20,100,320,rows.length,start,range);const zone={kind:'zone',createdDays:days,a:{index:start,price:rows[0][3]},b:{index:start+2,price:rows[2][2]}};
 const marks=[zone,{kind:'brush',createdDays:days,points:[p0,point]},{kind:'level',price:100}];
 const restored=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:{...a,marks}}}),cases).attempts[c.id];assert.equal(restored.viewWindow,'15');assert.deepEqual(restored.marks[0],zone);assert.deepEqual(restored.marks[1].points,[p0,point]);assert.equal(restored.marks[2].createdDays,0);
 let stroke=[];for(let i=0;i<2000;i++)stroke=m.appendBrushSample(stroke,{index:i,price:100+i});
 assert.ok(stroke.length<=m.MAX_BRUSH_POINTS);assert.equal(stroke[0].index,0);assert.equal(stroke.at(-1).index,1999);
});

test('geometric zone and trend endpoints can occupy the blank margin without becoming future data',()=>{
 for(const c of cases)for(const mode of ['15','all']){
  const a={...m.emptyAttempt(),days:1,viewWindow:mode},rows=m.visibleWindow(c,a),first=m.windowStart(c,a),width=320,g=m.chartGeometry(width),range=m.chartRange(rows,[],a);
  const p=m.brushPointFromPlot(g.candleRight+2,100,width,rows.length,first,range),q=m.brushPointFromPlot(g.right,120,width,rows.length,first,range);
  assert.ok(p.index>c.cutoffIndex+a.days);assert.ok(q.index>p.index);assert.equal(m.validBrushPoint(q,c,a.days),true);
  const mark={kind:'zone',a:p,b:q,createdDays:a.days,geometry:true};
  const old={kind:'zone',a:p,b:q,createdDays:a.days};
  const restored=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:{...a,marks:[mark,old]}}}),cases).attempts[c.id];
  assert.equal(restored.marks.length,1);assert.deepEqual(restored.marks[0],mark);assert.equal(m.visibleWindow(c,a).at(-1)[0],c.candles[c.cutoffIndex+1][0]);
 }
});

test('prospective boundary changes use the current visible close and never retroactively trigger',()=>{
 const c=fake([row('2026-01-02',100,122,85,120),row('2026-01-03',120,124,112,122),row('2026-01-04',120,125,105,115)]);
 let a={...m.emptyAttempt(),side:'long',entry:100,tradeStartDay:0};
 a=m.advanceAttempt(a,c,1);
 assert.equal(m.withPrice(a,121,'stop',120),null);
 a=m.withPrice(a,110,'stop',120);assert.ok(a);
 assert.equal(a.boundaryChanges.at(-1).day,1);assert.equal(m.planFor(a,c).stop,110);
 assert.equal(m.evaluateFree(m.planFor(a,c),c,1).result.reason,'marked');
 a=m.advanceAttempt(a,c,1);assert.equal(m.evaluateFree(m.planFor(a,c),c,2).result.reason,'marked');
 a=m.advanceAttempt(a,c,1);const r=m.evaluateFree(m.planFor(a,c),c,3);assert.equal(r.result.reason,'stop');assert.equal(r.result.exit,110);assert.equal(r.result.date,'2026-01-04');
 assert.ok(Math.abs(r.result.net-(100-2.1))<1e-9);
 const after=m.removeBoundary(a,'stop');assert.deepEqual(m.evaluateFree(m.planFor(after,c),c,3),r);
});
test('prospective take-profit and removal respect actual day, short rules and opening gap',()=>{
 const c=fake([row('2026-01-02',100,106,78,80),row('2026-01-03',80,84,72,74),row('2026-01-04',68,72,64,67)]);
 let a={...m.emptyAttempt(),side:'short',entry:100,tradeStartDay:0,days:1};
 assert.equal(m.withPrice(a,79,'stop',80),null);assert.equal(m.withPrice(a,81,'target',80),null);
 a=m.withPrice(a,70,'target',80);a=m.withPrice(a,90,'stop',80);
 assert.equal(a.boundaryChanges.length,2);assert.deepEqual(a.boundaryChanges.at(-1),{day:1,target:70,stop:90});
 a=m.advanceAttempt(a,c,1);assert.equal(m.evaluateFree(m.planFor(a,c),c,2).result.reason,'marked');
 const removed=m.removeBoundary(a,'target'),r=m.evaluateFree(m.planFor(removed,c),c,3);assert.equal(r.result.reason,'marked');assert.equal(r.result.exit,67);
 const active=m.evaluateFree(m.planFor(a,c),c,3);assert.equal(active.result.reason,'target');assert.equal(active.result.exit,68);
});
test('historical boundaries remain after reload, even when later stop is above original buy entry',()=>{
 const c=cases[0],entry=c.candles[c.cutoffIndex][4];
 // choose an actual later observed close different from entry; use the appropriate side
 const day=Array.from({length:10},(_,i)=>i+1).find(i=>c.candles[c.cutoffIndex+i][4]!==entry),close=c.candles[c.cutoffIndex+day][4],side=close>entry?'long':'short';
 const a={...m.emptyAttempt(),side,entry,tradeStartDay:0,days:day};
 const moved=m.withPrice(a,(entry+close)/2,'stop',close);assert.ok(moved);const saved=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:moved}}),cases).attempts[c.id];
 assert.deepEqual(saved.boundaryChanges,moved.boundaryChanges);assert.equal(saved.stop,moved.stop);assert.equal(m.evaluateFree(m.planFor(saved,c),c,day).result.reason,'marked');
});

test('same-case conflict merge preserves independently added marks, sticky completion, and refuses stale trade entries',()=>{
 const c=cases[0],base=m.emptyAttempt(),mark1={kind:'level',price:90000,createdDays:0},mark2={kind:'level',price:91000,createdDays:0};
 const combined=m.mergeAttemptChanges(base,{...base,marks:[mark2]},{...base,marks:[mark1]},c);
 assert.deepEqual(combined.marks,[mark1,mark2]);
 const latest=m.advanceAttempt({...base,marks:[mark1]},c,c.revealIndex-c.cutoffIndex);
 const merged=m.mergeAttemptChanges(base,{...base,marks:[mark2]},latest,c);
 assert.equal(merged.completed,true);assert.equal(merged.days,latest.days);assert.equal(merged.marks.at(-1).createdDays,latest.days);
 const trade=m.withPrice({...base,side:'long'},c.candles[c.cutoffIndex][4],'entry');
 const moved=m.mergeAttemptChanges(base,trade,m.advanceAttempt(base,c,1),c);assert.equal(moved.entry,null);assert.equal(moved.days,1);
 assert.deepEqual(m.mergeAttemptChanges(latest,base,latest,c,true),base);
});
test('ray clipping computes the price on the exact visible intersection, including a second anchor beyond zoom',()=>{
 const a={index:16.3,price:91200},b={index:26.1,price:97800},maxIndex=25.4,range={lo:85000,hi:100000};
 const end=m.clippedRayEnd(a,b,maxIndex,range);
 assert.equal(end.index,maxIndex);
 const expected=a.price+(b.price-a.price)*(maxIndex-a.index)/(b.index-a.index);
 assert.ok(Math.abs(end.price-expected)<1e-8);assert.ok(Math.abs(end.price-b.price)>400);
 assert.deepEqual(m.clippedRayEnd(a,b,10,range),a);
 const yClip=m.clippedRayEnd(a,b,40,{lo:85000,hi:95000});assert.ok(Math.abs(yClip.price-95000)<1e-8);
});

test('random selection prioritizes untouched cases, then incomplete, then preserved cases, never current',()=>{
 const [a,b,c,d]=cases;const state={id:a.id,attempts:{[b.id]:{...m.emptyAttempt(),marks:[{kind:'level',price:100}]},[c.id]:{...m.emptyAttempt(),days:1}}};
 const before=JSON.stringify(state);assert.equal(m.randomCasePool(state,[a,b,c,d]).fresh,true);assert.equal(m.randomCaseId(state,[a,b,c,d],()=>0),d.id);
 const allStarted={...state,attempts:{...state.attempts,[d.id]:{...m.emptyAttempt(),days:1}}};assert.equal(m.randomCasePool(allStarted,[a,b,c,d]).fresh,false);assert.equal(m.randomCaseId(allStarted,[a,b,c,d],()=>0),b.id);
 const done={id:a.id,attempts:Object.fromEntries([a,b,c,d].map(x=>[x.id,{...m.emptyAttempt(),days:x.revealIndex-x.cutoffIndex,completed:true,decisionChecked:true}]))};
 assert.equal(m.randomCaseId(done,[a,b,c,d],()=>.999),d.id);assert.equal(m.randomCaseId(done,[a],()=>0),null);assert.equal(JSON.stringify(state),before);
});
test('fullscreen-height brush mapping preserves exact normalized price coordinates',()=>{
 const range={lo:80000,hi:110000},width=400,start=10,count=24,g=m.chartGeometry(width);
 for(const fraction of [0,.2,.5,.8,1]){const normal=m.brushPointFromPlot(g.left+.5*g.candleWidth,12+214*fraction,width,count,start,range),expanded=m.brushPointFromPlot(g.left+.5*g.candleWidth,12+414*fraction,width,count,start,range,426);assert.deepEqual(normal,expanded);}
});

test('confirmed reset epoch prevents stale pre-reset operations from resurrecting a case; bounded operation ids restore',()=>{
 const c=cases[0],base={...m.emptyAttempt(),marks:[{kind:'level',price:100}]},next={...base,marks:[...base.marks,{kind:'level',price:101}]};
 const reset={...m.emptyAttempt(),resetEpoch:'new-reset'};
 assert.deepEqual(m.mergeAttemptChanges(base,next,reset,c),reset);
 assert.deepEqual(m.mergeAttemptChanges(base,reset,base,c,true),reset);
 const ids=Array.from({length:200},(_,i)=>String(i));
 const state=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:reset},appliedOps:ids,revision:14}),cases);
 assert.equal(state.revision,14);assert.equal(state.appliedOps.length,128);assert.equal(state.appliedOps.at(-1),'199');assert.equal(state.attempts[c.id].resetEpoch,'new-reset');
});

test('extended 100-day past preserves every legacy coordinate, and negative prefix drawings and trade state survive reload',()=>{
 for(const c of cases){
  const old=m.emptyAttempt(),globalCutoff=c.marketStartIndex+c.cutoffIndex;
  assert.equal(m.visibleRows(c,0).length,Math.min(100,globalCutoff+1));
  assert.equal(m.visibleRows(c,999).length,Math.min(100,globalCutoff+1)+c.revealIndex-c.cutoffIndex);
  assert.equal(m.startIndex(c),Math.max(0,globalCutoff-99)-c.marketStartIndex);
  const a={...old,days:7,side:'long',entry:c.candles[c.cutoffIndex+2][4],tradeStartDay:2,closedAtDay:7};
  const oldMark={kind:'trend',a:{index:Math.max(0,c.cutoffIndex-29),price:c.candles[Math.max(0,c.cutoffIndex-29)][3]},b:{index:c.cutoffIndex,price:c.candles[c.cutoffIndex][4]},createdDays:0};
  const marks=[oldMark],first=m.startIndex(c);
  if(first<0){
   const rows=m.visibleRows(c,0);
   marks.push({kind:'ray',geometry:true,a:{index:first+.3,price:rows[0][3]},b:{index:first+2.5,price:rows[3][2]},createdDays:0});
   marks.push({kind:'zone',geometry:true,a:{index:first,price:rows[0][3]},b:{index:first+2,price:rows[2][2]},createdDays:0});
   marks.push({kind:'brush',points:[{index:first-.1,price:rows[0][3]},{index:first+1.2,price:rows[1][4]}],createdDays:0});
  }
  const input={...a,marks,viewWindow:'all'};
  const restored=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:input}}),cases).attempts[c.id];
  assert.deepEqual(restored.marks,marks);assert.equal(restored.tradeStartDay,2);assert.equal(restored.closedAtDay,7);
  assert.deepEqual(m.evaluateFree(m.planFor(restored,c),c,7,7),m.evaluateFree(m.planFor(a,c),{...c,historyBefore:[]},7,7));
  assert.ok(m.visibleRows(c,0).every((row,i)=>row[0]===coinloreCandles[c.marketStartIndex+first+i][0]));
 }
});

test('repeated market positions start at the current visible close, keep markup and prior progress, and never inspect earlier candles',()=>{
 const c=cases[8],marks=[{kind:'level',price:c.candles[c.cutoffIndex][4],createdDays:0}];
 let a={...m.emptyAttempt(),marks,viewWindow:'15',days:3};
 for(let generation=1;generation<=6;generation++){
  const start=a.days,side=generation%2?'long':'short',expectedEntry=c.candles[c.cutoffIndex+start][4];
  assert.equal(m.canOpenPosition(a,c),true);
  const old=a;a=m.openMarketTrade(a,c,side,'position-'+generation);
  assert.equal(a.entry,expectedEntry);assert.equal(a.tradeStartDay,start);assert.equal(a.closedAtDay,null);
  assert.equal(a.stop,null);assert.equal(a.target,null);assert.deepEqual(a.boundaryChanges,[]);
  assert.equal(a.days,start);assert.deepEqual(a.marks,marks);assert.equal(a.viewWindow,'15');assert.equal(a.tradeEpoch,'position-'+generation);
  assert.equal(m.openMarketTrade(a,c,'short','other'),null);
  assert.equal(m.canOpenPosition(a,c),false);
  a=m.advanceAttempt(a,c,1);
  const result=m.evaluateFree(m.planFor(a,c),c,a.days);
  const pos=positions.planMarketPosition({side,equity:10000,positionSize:1000,feePercent:.1,entry:expectedEntry,stop:null,target:null});
  assert.deepEqual(result.result,positions.evaluateTrade(pos,[c.candles[c.cutoffIndex+start+1]]));
  a={...a,closedAtDay:a.days};
  assert.equal(m.canOpenPosition(a,c),true);assert.equal(m.evaluateFree(m.planFor(a,c),c,a.days,a.closedAtDay).closed,true);
  const restored=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:a}}),cases).attempts[c.id];
  assert.equal(restored.tradeEpoch,a.tradeEpoch);assert.equal(restored.closedAtDay,a.closedAtDay);assert.equal(restored.tradeStartDay,start);assert.deepEqual(restored.marks,marks);
  assert.ok(restored.decisionChecked);assert.equal(old.days,start);
 }
});

test('stop and target exits release the position without resetting the visible candle or reusing old trade boundaries',()=>{
 const c=fake([row('2026-01-02',100,105,95,102),row('2026-01-03',102,111,101,109),row('2026-01-04',109,115,108,114)]);
 let first=m.openMarketTrade(m.emptyAttempt(),c,'long','one');
 first=m.withPrice(first,98,'stop',100);first=m.advanceAttempt(first,c,1);
 const stopped=m.evaluateFree(m.planFor(first,c),c,first.days);assert.equal(stopped.result.reason,'stop');assert.equal(stopped.closed,true);
 let second=m.openMarketTrade(first,c,'long','two');assert.equal(second.entry,102);assert.equal(second.tradeStartDay,1);assert.equal(second.stop,null);
 second=m.withPrice(second,108,'target',102);second=m.advanceAttempt(second,c,1);
 assert.equal(m.evaluateFree(m.planFor(second,c),c,second.days).result.reason,'target');
 const third=m.openMarketTrade(second,c,'short','three');assert.equal(third.entry,109);assert.equal(third.days,2);assert.equal(third.tradeStartDay,2);assert.equal(third.target,null);assert.equal(third.closedAtDay,null);
});

test('trade generation blocks concurrent reopening, stale closes/boundaries, and same-day ABA without dropping independent marks',()=>{
 const c=cases[4],a=m.openMarketTrade({...m.emptyAttempt(),days:3},c,'long','first');
 const closed={...a,closedAtDay:3};
 const next=m.openMarketTrade(closed,c,'long','second');
 const concurrent=m.openMarketTrade(closed,c,'short','competing');
 assert.equal(m.mergeAttemptChanges(closed,concurrent,next,c).tradeEpoch,'second');
 const nextClosed={...next,closedAtDay:3},third=m.openMarketTrade(nextClosed,c,'long','third');
 // Old trade had exactly the same side, entry, start day and close day.
 assert.equal(a.entry,third.entry);assert.equal(a.tradeStartDay,third.tradeStartDay);
 const staleStop=m.withPrice(a,a.entry*.98,'stop',a.entry);
 const staleClose={...a,closedAtDay:3,marks:[{kind:'level',price:a.entry,createdDays:3}]};
 const merged=m.mergeAttemptChanges(a,staleClose,third,c);
 assert.equal(merged.tradeEpoch,'third');assert.equal(merged.closedAtDay,null);assert.equal(merged.stop,null);assert.equal(merged.marks.length,1);
 assert.equal(m.mergeAttemptChanges(a,staleStop,third,c).stop,null);
 assert.equal(m.mergeAttemptChanges(closed,next,m.advanceAttempt(closed,c,1),c).tradeEpoch,'first');
 // Decoding journal operations or authoritative IndexedDB state preserves IDs.
 const decoded=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:third}}),cases).attempts[c.id];
 assert.equal(decoded.tradeEpoch,'third');assert.equal(m.mergeAttemptChanges(a,staleClose,decoded,c).tradeEpoch,'third');
 // Legacy state without a generation remains readable and can be reopened once.
 const {tradeEpoch,...legacy}=closed;
 assert.equal(m.openMarketTrade(legacy,c,'short','migration').tradeEpoch,'migration');
});

test('free-only archive extension retains all 30 original case coordinates and reveals exactly to the downloaded archive end',()=>{
 const archiveEnd=coinloreCandles.at(-1)[0];assert.equal(archiveEnd,'2026-12-24');
 for(const original of cases){
  const c=m.extendFreeCase(original,coinloreCandles),legacy=original.revealIndex-original.cutoffIndex;
  const max=c.revealIndex-c.cutoffIndex;assert.equal(c.legacyRevealIndex,original.revealIndex);
  assert.equal(c.cutoffIndex,original.cutoffIndex);assert.equal(c.marketStartIndex,original.marketStartIndex);
  assert.deepEqual(c.candles.slice(0,original.candles.length),original.candles);
  assert.equal(c.candles.at(-1)[0],archiveEnd);assert.ok(max>=legacy);
  assert.equal(original.revealIndex-original.cutoffIndex,legacy);
  assert.deepEqual(m.visibleRows(c,0),m.visibleRows(original,0));
  for(let day=0;day<=max;day++){
   const rows=m.visibleRows(c,day),elapsed=day+Math.min(100,c.marketStartIndex+c.cutoffIndex+1);
   assert.equal(rows.length,elapsed);assert.equal(rows.at(-1)[0],c.candles[c.cutoffIndex+day][0]);
   if(day<max)assert.notEqual(rows.at(-1)[0],c.candles[c.cutoffIndex+day+1][0]);
   if(day<=legacy)assert.deepEqual(rows,m.visibleRows(original,day));
  }
  const opened=m.openMarketTrade(m.emptyAttempt(),c,'long','archive');
  for(const day of [1,7,legacy]){
   const p=m.planFor(opened,c);assert.deepEqual(m.evaluateFree(p,c,day),m.evaluateFree(p,original,day));
  }
  const near=m.advanceAttempt(opened,c,max-1);assert.equal(near.completed,false);
  const end=m.advanceAttempt(near,c,1);assert.equal(end.days,max);assert.equal(end.completed,true);assert.equal(m.canReveal(end,c),false);
 }
 const first=m.extendFreeCase(cases[0],coinloreCandles);assert.equal(first.revealIndex-first.cutoffIndex,341);
 assert.equal(m.extendFreeCase(cases.at(-1),coinloreCandles).revealIndex-cases.at(-1).cutoffIndex,27);
 const corrupted=coinloreCandles.map((r,i)=>i===0?[r[0],r[1]+1,...r.slice(2)]:r);
 assert.throws(()=>m.extendFreeCase(cases[0],corrupted));
});

test('legacy completion credit and trade state survive full archive migration; more than 30 prospective boundary edits survive persistence',()=>{
 const original=cases[0],c=m.extendFreeCase(original,coinloreCandles),legacy=original.revealIndex-original.cutoffIndex;
 let old=m.openMarketTrade(m.emptyAttempt(),original,'long','old');old=m.advanceAttempt(old,original,legacy);old={...old,closedAtDay:legacy};
 const state=m.restoreFreeState(JSON.stringify({id:old.id??c.id,attempts:{[c.id]:old}}),[c]).attempts[c.id];
 assert.equal(state.completed,true);assert.equal(state.days,legacy);assert.equal(state.closedAtDay,legacy);assert.equal(state.tradeEpoch,'old');assert.equal(m.canReveal(state,c),true);
 assert.deepEqual(m.evaluateFree(m.planFor(old,original),original,legacy,legacy),m.evaluateFree(m.planFor(state,c),c,legacy,legacy));
 let a=m.openMarketTrade(state,c,'short','long-archive');
 for(let i=1;i<=45;i++){
  a=m.advanceAttempt(a,c,1);
  const price=c.candles[c.cutoffIndex+a.days][4];
  // Very distant boundaries avoid accidental earlier exits.
  a=m.withPrice(a,price*5,'stop',price);
 }
 assert.equal(a.boundaryChanges.length,46);
 const restored=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:a}}),[c]).attempts[c.id];
 assert.equal(restored.days,a.days);assert.equal(restored.tradeEpoch,'long-archive');assert.deepEqual(restored.boundaryChanges,a.boundaryChanges);
 assert.equal(restored.completed,true);
 assert.deepEqual(m.evaluateFree(m.planFor(restored,c),c,restored.days),m.evaluateFree(m.planFor(a,c),c,a.days));
});

test('all persisted shared chart zoom presets round-trip, including legacy 30, without modifying marks or trade generation',()=>{
 const c=m.extendFreeCase(cases[8],coinloreCandles),days=100,entry=c.candles[c.cutoffIndex+days][4];
 const base={...m.openMarketTrade({...m.emptyAttempt(),days,marks:[{kind:'level',price:entry,createdDays:0}]},c,'short','zoom-trade')};
 for(const viewWindow of ['15','30','45','85','160','240','all']){
  const a=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:{...base,viewWindow}}}),[c]).attempts[c.id];
  assert.equal(a.viewWindow,viewWindow);assert.equal(a.tradeEpoch,'zoom-trade');assert.deepEqual(a.marks,base.marks);
  const rows=m.visibleWindow(c,a),total=m.visibleRows(c,days).length;
  assert.equal(rows.length,chartZoom.chartWindowCount(viewWindow,total));
  assert.equal(rows.at(-1)[0],c.candles[c.cutoffIndex+days][0]);
 }
 assert.equal(chartZoom.nextChartWindow('30',128,'in'),'15');
 assert.equal(chartZoom.nextChartWindow('30',128,'out'),'45');
});


test('previous and next case navigation is chronological and independent of partial progress or completion',()=>{
 const state={id:cases[0].id,attempts:{}};
 assert.equal(m.adjacentCase(state,cases,'previous'),undefined);
 assert.equal(m.adjacentCase(state,cases,'next').id,cases[1].id);
 state.id=cases[10].id;state.attempts[state.id]={...m.emptyAttempt(),days:6};
 const before=JSON.stringify(state);
 assert.equal(m.adjacentCase(state,cases,'previous').id,cases[9].id);
 assert.equal(m.adjacentCase(state,cases,'next').id,cases[11].id);
 assert.equal(JSON.stringify(state),before);
 state.id=cases.at(-1).id;assert.equal(m.adjacentCase(state,cases,'next').id,cases[0].id);
});

test('demo account four positions same chart, exact realized/unrealized fees and reload',()=>{
 const c=cases[0],cs=cases;let state={id:c.id,attempts:{}};
 const attempt=()=>state.attempts[c.id]??m.emptyAttempt();
 const update=(next,reset=false)=>{state=m.applyDemoAttempt(state,cs,c.id,attempt(),next,reset);};
 const open=(side,id)=>update(m.openDemoTrade(attempt(),c,side,id));
 const close=(id)=>{update(m.selectDemoPosition(attempt(),c,id));update({...attempt(),closedAtDay:attempt().days});};
 const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
 for(let i=0;i<4;i++)open(i%2?'short':'long','trade-'+i);
 let a=m.demoAccount(state,cs);assert.equal(a.positions.length,4);approx(a.openNet,-8);approx(a.balance,10000);approx(a.equity,9992);approx(a.free,5992);
 assert.equal(m.canOpenDemoTrade(state,cs),false);open('long','blocked');assert.equal(m.demoAccount(state,cs).positions.length,4);
 update(m.advanceAttempt(attempt(),c,7));a=m.demoAccount(state,cs);
 const result=id=>{const p=a.positions.find(v=>v.position.tradeEpoch===id);return p.outcome.result.net};
 const net0=result('trade-0');close('trade-0');let b=m.demoAccount(state,cs);assert.equal(b.positions.length,3);approx(b.balance,10000+net0);approx(b.equity,a.equity);approx(b.free,a.free+1000);
 // Replay old close and old opening ID after it was pruned: neither may duplicate.
 const oldClosed=attempt();update(m.selectDemoPosition(attempt(),c,'trade-1'));update(m.openDemoTrade(attempt(),c,'short','new'));assert.equal(m.demoAccount(state,cs).positions.length,4);
 const beforeBalance=m.demoAccount(state,cs).balance;state=m.applyDemoAttempt(state,cs,c.id,oldClosed,oldClosed);approx(m.demoAccount(state,cs).balance,beforeBalance);
 state=m.restoreFreeState(JSON.stringify(state),cs);assert.equal(m.demoAccount(state,cs).positions.length,4);approx(m.demoAccount(state,cs).balance,beforeBalance);
 assert.equal(new Set(m.demoAccount(state,cs).positions.map(x=>x.position.tradeEpoch)).size,4);
});
test('demo account close all actual positions on reset, never erase realized loss or double settle',()=>{
 const c=cases[0],cs=cases;let s={id:c.id,attempts:{}};
 let a=m.emptyAttempt();for(let i=0;i<3;i++){let n=m.openDemoTrade(a,c,i%2?'short':'long','r'+i);s=m.applyDemoAttempt(s,cs,c.id,a,n);a=s.attempts[c.id];}
 s=m.applyDemoAttempt(s,cs,c.id,a,m.advanceAttempt(a,c,3));a=s.attempts[c.id];const previous=m.demoAccount(s,cs),reset={...m.emptyAttempt(),resetEpoch:'reset1'};
 s=m.applyDemoAttempt(s,cs,c.id,a,reset,true);const after=m.demoAccount(s,cs);assert.equal(after.positions.length,0);assert.ok(Math.abs(after.balance-previous.equity)<1e-8);assert.equal(after.balance,after.free);
 assert.deepEqual(m.applyDemoAttempt(s,cs,c.id,a,reset,true),s);
 // Previously accepted closed generation remains retired, even if old operation resurfaces.
 const fresh=s.attempts[c.id],repeat=m.openDemoTrade(fresh,c,'long','r0');s=m.applyDemoAttempt(s,cs,c.id,fresh,repeat);assert.equal(m.demoAccount(s,cs).positions.length,0);
});
test('demo account concurrent opens and targeted mutations across same/different cases',()=>{
 const c=cases[0],d=cases[1],cs=cases;let s={id:c.id,attempts:{}};const empty=m.emptyAttempt();
 const left=m.openDemoTrade(empty,c,'long','A'),right=m.openDemoTrade(empty,c,'short','B');
 s=m.applyDemoAttempt(s,cs,c.id,empty,left);s=m.applyDemoAttempt(s,cs,c.id,empty,right);assert.equal(m.demoAccount(s,cs).positions.length,2);
 const base=s.attempts[c.id],one=m.selectDemoPosition(base,c,'A');s=m.applyDemoAttempt(s,cs,c.id,base,one);
 const stop=m.withPrice(one,one.entry*.95,'stop',one.entry);const two=m.selectDemoPosition(one,c,'B');s=m.applyDemoAttempt(s,cs,c.id,one,two);
 s=m.applyDemoAttempt(s,cs,c.id,one,stop);assert.equal(s.attempts[c.id].tradeEpoch,'B');assert.equal(s.attempts[c.id].otherPositions.find(x=>x.tradeEpoch==='A').stop,stop.stop);
 s=m.applyDemoAttempt(s,cs,d.id,empty,m.openDemoTrade(empty,d,'long','C'));s=m.applyDemoAttempt(s,cs,d.id,empty,m.openDemoTrade(empty,d,'short','D'));assert.equal(m.demoAccount(s,cs).positions.length,4);
 const blocked=m.openDemoTrade(s.attempts[d.id],d,'short','E');s=m.applyDemoAttempt(s,cs,d.id,s.attempts[d.id],blocked);assert.equal(m.demoAccount(s,cs).positions.length,4);
 const before=m.demoAccount(s,cs),selected=s.attempts[c.id];s=m.applyDemoAttempt(s,cs,c.id,selected,{...selected,closedAtDay:0});const after=m.demoAccount(s,cs);assert.equal(after.positions.length,3);assert.equal(after.balance,before.balance-2);
 const onlyLow={id:c.id,attempts:{},realizedNet:-9500};assert.equal(m.canOpenDemoTrade(onlyLow,cs),false);assert.equal(m.demoAccount(m.applyDemoAttempt(onlyLow,cs,c.id,empty,left),cs).positions.length,0);
});
test('demo account legacy migration excludes old closed results, includes open, settles actual auto stop and target',()=>{
 const c=cases[0],d=cases[1],cs=cases;const old={...m.emptyAttempt(),days:3,side:'long',entry:c.candles[c.cutoffIndex][4]},closed={...m.emptyAttempt(),days:3,side:'short',entry:d.candles[d.cutoffIndex][4],closedAtDay:3};
 let s=m.restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:old,[d.id]:closed}}),cs),a=m.demoAccount(s,cs);assert.equal(a.balance,10000);assert.equal(a.positions.length,1);assert.ok(a.positions[0].position.tradeEpoch.startsWith('legacy-'));
 const prev=s.attempts[c.id];s=m.applyDemoAttempt(s,cs,c.id,prev,{...prev,closedAtDay:3});assert.ok(Math.abs(m.demoAccount(s,cs).balance-a.equity)<1e-8);
 // Deterministically create closeable stops on the next real candle, using the actual range.
 const f=c.candles[c.cutoffIndex+1],e=c.candles[c.cutoffIndex][4];s={id:c.id,attempts:{}};let p=m.emptyAttempt();
 for(const [side,id] of [['long','SL'],['short','TP']]){let n=m.openDemoTrade(p,c,side,id);s=m.applyDemoAttempt(s,cs,c.id,p,n);p=s.attempts[c.id];const price=(e+f[3])/2;if(price<e){n=m.withPrice(p,price,side==='long'?'stop':'target',e);s=m.applyDemoAttempt(s,cs,c.id,p,n);p=s.attempts[c.id];}}
 const next=m.advanceAttempt(p,c,1),expected=m.activeCasePositions(p,c).map(v=>m.evaluateFree(m.planFor(m.positionAttempt(p,v.position),c),c,1)).filter(o=>o.closed).reduce((sum,o)=>sum+o.result.net,0);s=m.applyDemoAttempt(s,cs,c.id,p,next);assert.ok(Math.abs(m.demoAccount(s,cs).balance-10000-expected)<1e-8);const again=m.applyDemoAttempt(s,cs,c.id,p,next);assert.equal(m.demoAccount(again,cs).balance,m.demoAccount(s,cs).balance);
});

test('switching graphs settles every active position exactly once and retains case markup, days and progress',()=>{
 const c=cases[0],d=cases[1],e=cases[2],cs=cases;let s={id:c.id,attempts:{},realizedNet:37,tradeBarrier:'initial'};
 for(const [k,side,id] of [[c,'long','A'],[c,'short','B'],[d,'long','C'],[d,'short','D']]){
  const a=s.attempts[k.id]??m.emptyAttempt();s=m.applyDemoAttempt(s,cs,k.id,a,m.openDemoTrade(a,k,side,id));}
 for(const k of [c,d]){const a=s.attempts[k.id],advanced=m.advanceAttempt(a,k,3);s=m.applyDemoAttempt(s,cs,k.id,a,{...advanced,marks:[{kind:'level',price:k.candles[k.cutoffIndex][4],createdDays:0}],viewWindow:'15'});}
 const original=s,expected=m.demoAccount(s,cs).equity;const next=m.switchDemoCase(s,cs,d.id,'switch-one','initial',c.id);
 assert.equal(next.id,d.id);assert.equal(next.tradeBarrier,'switch-one');assert.ok(Math.abs(m.demoAccount(next,cs).balance-expected)<1e-8);assert.equal(m.demoAccount(next,cs).positions.length,0);assert.equal(m.demoAccount(next,cs).free,m.demoAccount(next,cs).balance);
 for(const k of [c,d]){const before=original.attempts[k.id],after=next.attempts[k.id];for(const key of ['days','marks','decisionChecked','completed','viewWindow'])assert.deepEqual(after[key],before[key]);assert.equal(after.entry,null);assert.equal(after.otherPositions,undefined);}
 assert.deepEqual(m.switchDemoCase(next,cs,e.id,'stale-switch','initial',c.id),next);
 assert.deepEqual(m.switchDemoCase(next,cs,d.id,'same','switch-one',d.id),next);
 const decoded=m.restoreFreeState(JSON.stringify(next),cs);assert.equal(decoded.tradeBarrier,'switch-one');assert.equal(decoded.realizedNet,next.realizedNet);assert.equal(m.demoAccount(decoded,cs).positions.length,0);
});
test('account reset preserves every progress field and drops all old trade generations without settlement',()=>{
 const c=cases[0],cs=cases;let s={id:c.id,attempts:{},realizedNet:-425,tradeBarrier:'navigation-1'};
 let a=m.emptyAttempt();s=m.applyDemoAttempt(s,cs,c.id,a,m.openDemoTrade(a,c,'long','old'));a=s.attempts[c.id];s=m.applyDemoAttempt(s,cs,c.id,a,{...m.advanceAttempt(a,c,7),marks:[{kind:'level',price:a.entry,createdDays:0}],viewWindow:'45'});a=s.attempts[c.id];
 const reset=m.resetDemoAccount(s,cs,'account-reset-1','navigation-1'),x=m.demoAccount(reset,cs);assert.deepEqual([x.balance,x.equity,x.free,x.openNet,x.positions.length],[10000,10000,10000,0,0]);assert.equal(reset.tradeBarrier,'account-reset-1');
 for(const key of ['days','marks','decisionChecked','completed','viewWindow'])assert.deepEqual(reset.attempts[c.id][key],a[key]);
 assert.deepEqual(m.resetDemoAccount(reset,cs,'duplicate','navigation-1'),reset);
 const fresh=m.openDemoTrade(reset.attempts[c.id],c,'short','new'),opened=m.applyDemoAttempt(reset,cs,c.id,reset.attempts[c.id],fresh);assert.equal(m.demoAccount(opened,cs).positions.length,1);
 const stale=m.mergeObsoleteChartEdit(opened,cs,c.id,a,{...a,closedAtDay:a.days,marks:[...a.marks,{kind:'level',price:a.entry+100,createdDays:a.days}]},false);assert.equal(m.demoAccount(stale,cs).balance,10000);assert.equal(m.demoAccount(stale,cs).positions[0].position.tradeEpoch,'new');assert.equal(stale.attempts[c.id].marks.length,2);
 // An old reveal cannot move a newly opened trade's clock.
 const advanced=m.mergeObsoleteChartEdit(stale,cs,c.id,a,m.advanceAttempt(a,c,7),false);assert.equal(advanced.attempts[c.id].days,a.days);assert.equal(m.demoAccount(advanced,cs).positions.length,1);
});
test('legacy migration closes only stranded other-graph positions and never credits old closed results',()=>{
 const c=cases[0],d=cases[1],e=cases[2],cs=cases;let s={id:c.id,attempts:{},realizedNet:11};
 for(const [k,id] of [[c,'current'],[d,'stranded'],[e,'already-closed']]){let a=m.emptyAttempt();s=m.applyDemoAttempt(s,cs,k.id,a,m.openDemoTrade(a,k,'long',id));a=s.attempts[k.id];s=m.applyDemoAttempt(s,cs,k.id,a,m.advanceAttempt(a,k,4));if(k===e){a=s.attempts[k.id];s=m.applyDemoAttempt(s,cs,k.id,a,{...a,closedAtDay:4});}}
 const expected=m.demoAccount(s,cs).balance+m.demoAccount(s,cs).positions.find(p=>p.caseId===d.id).outcome.result.net;
 const migrated=m.migrateDemoContext(s,cs);assert.equal(migrated.tradeBarrier,'initial');assert.ok(Math.abs(m.demoAccount(migrated,cs).balance-expected)<1e-8);assert.deepEqual(m.demoAccount(migrated,cs).positions.map(p=>p.position.tradeEpoch),['current']);assert.deepEqual(m.migrateDemoContext(migrated,cs),migrated);assert.equal(migrated.attempts[d.id].days,4);assert.equal(migrated.attempts[e.id].days,4);
});

test('chart projection removes manually and automatically closed positions and their out-of-scale prices',()=>{
 const c=cases[0],cs=cases,e=c.candles[c.cutoffIndex][4],next=c.candles[c.cutoffIndex+1];let s={id:c.id,attempts:{}};
 const attempt=()=>s.attempts[c.id]??m.emptyAttempt();const update=n=>{s=m.applyDemoAttempt(s,cs,c.id,attempt(),n);};
 update(m.openDemoTrade(attempt(),c,'short','keep'));update(m.openDemoTrade(attempt(),c,'long','manual'));
 update(m.withPrice(attempt(),e*10,'target',e));let a=attempt(),rows=m.visibleWindow(c,a),base=m.chartRange(rows,[],m.emptyAttempt(),c);assert.ok(m.chartRange(rows,[],a,c).hi>base.hi);assert.equal(m.plottedCasePositions(a,c).length,2);
 update({...a,closedAtDay:0});a=attempt();assert.deepEqual(m.plottedCasePositions(a,c).map(v=>v.position.tradeEpoch),['keep']);assert.deepEqual(m.chartRange(rows,[],a,c),base);assert.equal(m.demoAccount(s,cs).balance,9998);assert.equal(a.tradeEpoch,'keep');assert.equal(m.evaluateFree(m.planFor(a,c),c,a.days,a.closedAtDay).closed,false);
 const side=next[3]<e?'long':'short',stop=side==='long'?(next[3]+e)/2:(next[2]+e)/2;
 assert.ok(side==='long'?stop<e:stop>e);update(m.openDemoTrade(attempt(),c,side,'auto'));update(m.withPrice(attempt(),stop,'stop',e));assert.equal(m.plottedCasePositions(attempt(),c).length,2);update(m.advanceAttempt(attempt(),c,1));a=attempt();assert.deepEqual(m.plottedCasePositions(a,c).map(v=>v.position.tradeEpoch),['keep']);assert.equal(a.tradeEpoch,'keep');assert.equal(m.evaluateFree(m.planFor(a,c),c,a.days,a.closedAtDay).closed,false);assert.equal(m.demoAccount(s,cs).positions.length,1);
 const restored=m.restoreFreeState(JSON.stringify(s),cs).attempts[c.id];assert.deepEqual(m.plottedCasePositions(restored,c).map(v=>v.position.tradeEpoch),['keep']);
});

test('the last candle allows settlement but never a new entry, across all 30 histories',()=>{
 for(const source of cases){
  const c=m.extendFreeCase(source,coinloreCandles), cs=[c], id=c.id;
  const before={...m.emptyAttempt(),days:c.revealIndex-c.cutoffIndex-1};
  const state={id,attempts:{[id]:before}};
  assert.ok(m.canOpenDemoTrade(state,cs));
  const buy=m.openDemoTrade(before,c,'long','buy');
  const started=m.applyDemoAttempt(state,cs,id,before,buy);
  const end=m.advanceAttempt(buy,c,1);
  const final=m.applyDemoAttempt(started,cs,id,buy,end);
  assert.equal(m.demoAccount(final,cs).positions.length,1);
  assert.equal(m.canOpenDemoTrade(final,cs),false);
  for(const side of ['long','short'])assert.equal(m.openDemoTrade(end,c,side,'late'),null);
  const settled=m.applyDemoAttempt(final,cs,id,end,{...end,closedAtDay:end.days});
  assert.equal(m.demoAccount(settled,cs).positions.length,0);
  assert.equal(m.demoAccount(settled,cs).balance,m.demoAccount(final,cs).equity);
  assert.equal(m.canOpenDemoTrade(settled,cs),false);
 }
});

test('journal records each settled trade with exact existing balance, fees, actual entry and exit dates',()=>{
 const c=cases[0],d=cases[1],cs=cases;let s={id:c.id,attempts:{},realizedNet:37,tradeBarrier:'initial'};
 const update=n=>{s=m.applyDemoAttempt(s,cs,c.id,s.attempts[c.id]??m.emptyAttempt(),n);};
 const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,[a,b]);
 let a=m.emptyAttempt();update(m.openDemoTrade(a,c,'long','A'));a=s.attempts[c.id];update(m.openDemoTrade(a,c,'short','B'));
 a=s.attempts[c.id];update(m.advanceAttempt(a,c,3));a=s.attempts[c.id];const before=m.demoAccount(s,cs);
 const b=before.positions.find(p=>p.position.tradeEpoch==='B').outcome;
 update({...a,closedAtDay:a.days});assert.equal(s.journal.length,1);
 const record=s.journal[0];assert.equal(record.id,'B');assert.equal(record.reason,'manual');assert.equal(record.entry,b.fill);assert.equal(record.exit,b.result.exit);assert.equal(record.entryDate,b.date);assert.equal(record.exitDate,b.result.date);approx(record.fees,b.result.fees);approx(record.net,b.result.net);approx(record.balanceBefore,10037);approx(record.balanceAfter,m.demoAccount(s,cs).balance);
 const retry=m.applyDemoAttempt(s,cs,c.id,a,{...a,closedAtDay:a.days});assert.deepEqual(retry.journal,s.journal);
 const switched=m.switchDemoCase(s,cs,d.id,'switch','initial',c.id);assert.equal(switched.journal.length,2);assert.equal(switched.journal[1].reason,'forced');approx(switched.journal[1].balanceAfter,before.equity);
 const restored=m.restoreFreeState(JSON.stringify(switched),cs);assert.deepEqual(restored.journal,switched.journal);
 const reset=m.resetDemoAccount(restored,cs,'reset','switch');assert.deepEqual(reset.journal,restored.journal);assert.equal(reset.journalSeries,'reset');assert.equal(m.demoAccount(reset,cs).balance,10000);
 const discarded=m.openDemoTrade(reset.attempts[d.id]??m.emptyAttempt(),d,'long','discarded');const opened=m.applyDemoAttempt(reset,cs,d.id,reset.attempts[d.id]??m.emptyAttempt(),discarded);const rere=m.resetDemoAccount(opened,cs,'reset-2','reset');assert.deepEqual(rere.journal,reset.journal);
 assert.equal(m.parseJournal([...switched.journal,record,{...record,id:'bad',net:Infinity}]).length,2);
});
test('journal 40-trade series calculates exact realized statistics, zero trades excluded from gain/loss averages',()=>{
 const series=Array.from({length:40},(_,i)=>i%4===0?100:i%4===1?-50:0);let balance=10000;
 const rows=series.map(net=>{const before=balance;balance+=net;return {net,balanceBefore:before,balanceAfter:balance};});
 const stats=m.journalStats(rows);assert.equal(stats.start,10000);assert.equal(stats.end,10500);assert.equal(stats.net,500);assert.equal(stats.win,10);assert.equal(stats.loss,10);assert.equal(stats.flat,20);assert.equal(stats.winRate,25);assert.equal(stats.avgWin,100);assert.equal(stats.avgLoss,-50);assert.ok(Math.abs(stats.drawdown-50/10100*100)<1e-12);
 assert.equal(m.journalStats([]).winRate,null);
});
test('40 actual historical trades reconcile journal entries, account balance and closed-balance drawdown',()=>{
 let s={id:cases[0].id,attempts:{},tradeBarrier:'initial'};const cs=cases;
 for(let i=0;i<40;i++){
  const c=cs[Math.floor(i/5)];
  if(s.id!==c.id)s=m.switchDemoCase(s,cs,c.id,'nav-'+i,m.demoBarrier(s),s.id);
  const base=s.attempts[c.id]??m.emptyAttempt();s=m.applyDemoAttempt(s,cs,c.id,base,m.openDemoTrade(base,c,i%2?'short':'long','journal-'+i));
  const a=s.attempts[c.id];s=m.applyDemoAttempt(s,cs,c.id,a,m.advanceAttempt(a,c,1));
  const advanced=s.attempts[c.id];s=m.applyDemoAttempt(s,cs,c.id,advanced,{...advanced,closedAtDay:advanced.days});
 }
 assert.equal(s.journal.length,40);assert.equal(new Set(s.journal.map(r=>r.id)).size,40);
 const total=s.journal.reduce((acc,r)=>acc+r.net,0);assert.ok(Math.abs(total-s.realizedNet)<1e-8);
 assert.ok(Math.abs(m.journalStats(s.journal).end-m.demoAccount(s,cs).balance)<1e-8);
 assert.deepEqual(m.restoreFreeState(JSON.stringify(s),cs).journal,s.journal);
});
test('independent journal reset archives previous trades without touching balance, positions, drawings or trade barrier',()=>{
 const c=cases[0],cs=cases;let s={id:c.id,attempts:{},tradeBarrier:'initial'};
 const update=n=>{s=m.applyDemoAttempt(s,cs,c.id,s.attempts[c.id]??m.emptyAttempt(),n);};
 update(m.openDemoTrade(m.emptyAttempt(),c,'long','old-series'));
 let a=s.attempts[c.id];update(m.advanceAttempt(a,c,1));a=s.attempts[c.id];update({...a,closedAtDay:a.days});
 update(m.openDemoTrade(s.attempts[c.id],c,'short','open-position'));const prior=s,account=m.demoAccount(s,cs);
 const reset=m.resetJournalSeries(s,'series-2','initial');
 assert.equal(reset.journalSeries,'series-2');assert.deepEqual(reset.journal,prior.journal);assert.deepEqual(reset.attempts,prior.attempts);assert.deepEqual(m.demoAccount(reset,cs),account);assert.equal(m.demoBarrier(reset),m.demoBarrier(prior));
 assert.deepEqual(m.resetJournalSeries(reset,'stale','initial'),reset);
 s=reset;a=s.attempts[c.id];update({...a,closedAtDay:a.days});
 assert.equal(s.journal.length,2);assert.equal(s.journal[0].series,'initial');assert.equal(s.journal[1].series,'series-2');
 assert.ok(Math.abs(s.journal[1].balanceAfter-m.demoAccount(s,cs).balance)<1e-8);
 assert.deepEqual(m.restoreFreeState(JSON.stringify(s),cs).journal,s.journal);
});


test('multi-day closes settle chronologically regardless of reveal size or selected position',()=>{
 const c={id:'journal-chronology',cutoffIndex:0,revealIndex:2,candles:[row('2026-01-01',100,100,100,100),row('2026-01-02',100,126,99,120),row('2026-01-03',120,121,49,60)]},cs=[c];
 const at=s=>s.attempts[c.id],apply=(s,n)=>m.applyDemoAttempt(s,cs,c.id,at(s),n),advance=(s,n)=>apply(s,m.advanceAttempt(at(s),c,n));
 let s={id:c.id,attempts:{[c.id]:m.emptyAttempt()}};
 s=apply(s,m.openDemoTrade(at(s),c,'long','A'));s=apply(s,m.withPrice(at(s),50,'stop',100));
 s=apply(s,m.openDemoTrade(at(s),c,'long','B'));s=apply(s,m.withPrice(at(s),125,'target',100));
 const daily=advance(advance(s,1),1),batch=advance(s,7),other=advance(apply(s,m.selectDemoPosition(at(s),c,'A')),7);
 assert.deepEqual(daily.journal.map(r=>[r.id,r.exitDate,r.balanceBefore,r.balanceAfter]),[['B','2026-01-02',10000,10247.75],['A','2026-01-03',10247.75,9746.25]]);
 assert.deepEqual(batch.journal,daily.journal);assert.deepEqual(other.journal,daily.journal);
 assert.equal(m.demoAccount(batch,cs).balance,9746.25);
 assert.ok(Math.abs(m.journalStats(batch.journal).drawdown-501.5/10247.75*100)<1e-10);
 assert.deepEqual(m.restoreFreeState(JSON.stringify(batch),cs).journal,daily.journal);
 assert.deepEqual(advance(batch,7).journal,batch.journal);
});

test('same-day closures use a stable tie and earlier learner history is never reordered',()=>{
 const c={id:'journal-same-day',cutoffIndex:0,revealIndex:1,candles:[row('2026-01-01',100,100,100,100),row('2026-01-02',100,126,49,110)]},cs=[c];
 const at=s=>s.attempts[c.id],apply=(s,n)=>m.applyDemoAttempt(s,cs,c.id,at(s),n);
 const previous={id:'previous',series:'initial',caseId:'another-case',side:'long',entryDate:'2026-12-01',exitDate:'2026-12-02',entry:100,exit:110,net:100,fees:2,balanceBefore:10000,balanceAfter:10100,reason:'manual'};
 let s={id:c.id,attempts:{[c.id]:m.emptyAttempt()},journal:[previous],realizedNet:100};
 s=apply(s,m.openDemoTrade(at(s),c,'long','A'));s=apply(s,m.withPrice(at(s),50,'stop',100));
 s=apply(s,m.openDemoTrade(at(s),c,'long','B'));s=apply(s,m.withPrice(at(s),125,'target',100));
 const close=s=>apply(s,m.advanceAttempt(at(s),c,1));const one=close(s),two=close(apply(s,m.selectDemoPosition(at(s),c,'A')));
 assert.deepEqual(one.journal,two.journal);assert.deepEqual(one.journal[0],previous);
 assert.deepEqual(one.journal.slice(1).map(r=>r.id),['A','B']);
 assert.equal(one.journal[1].balanceBefore,10100);assert.equal(one.journal[2].balanceBefore,one.journal[1].balanceAfter);
});

const {continuousCase,continuousCandles}=load('continuous-history.data.ts',import.meta.url);
test('continuous SPY history contains exactly 2262 actual regular weekday candles and reveals all 2162 following sessions',()=>{
 assert.equal(continuousCandles.length,2262);assert.equal(continuousCandles[0][0],'2017-01-03');assert.equal(continuousCandles.at(-1)[0],'2025-12-31');
 assert.ok(continuousCandles.every((r,i)=>marketCore.validMarketCandle(r)&&![0,6].includes(new Date(r[0]+'T00:00:00Z').getUTCDay())&&(i===0||r[0]>continuousCandles[i-1][0])));
 assert.equal(m.visibleRows(continuousCase,0).length,100);
 for(let day=0;day<=2162;day++)assert.equal(m.visibleRows(continuousCase,day).at(-1)[0],continuousCandles[99+day][0]);
 assert.equal(m.canReveal({...m.emptyAttempt(),days:2162},continuousCase),false);
});
test('legacy BTC positions are not mixed with SPY; closed records and realized balance survive',()=>{
 const journal=[{id:'old',series:'initial',caseId:'btc-old',side:'long',entryDate:'2026-01-01',exitDate:'2026-01-02',entry:100,exit:101,net:8,fees:2,balanceBefore:10000,balanceAfter:10008,reason:'manual'}];
 const old={id:'btc-old',attempts:{'btc-old':{...m.emptyAttempt(),side:'long',entry:100}},realizedNet:8,journal};
 const migrated=m.migrateLegacyFreeState(old,continuousCase.id);
 assert.equal(migrated.realizedNet,8);assert.deepEqual(migrated.journal,journal);assert.deepEqual(migrated.attempts,{});assert.equal(migrated.id,continuousCase.id);assert.notEqual(migrated.journalSeries,'initial');
 assert.equal(m.journalSymbol(journal[0].caseId),'BTC/USD');assert.equal(m.journalSymbol(continuousCase.id),'SPY');assert.ok(old.attempts['btc-old'].side);
});

test('compact close settles the exact non-selected open position once and preserves the other',()=>{
 const c=cases[0],cs=[c],id=c.id;let s={id,attempts:{},tradeBarrier:'initial'};
 const apply=n=>{const a=s.attempts[id]??m.emptyAttempt();s=m.applyDemoAttempt(s,cs,id,a,n);};
 apply(m.openDemoTrade(m.emptyAttempt(),c,'long','A'));
 apply(m.openDemoTrade(s.attempts[id],c,'short','B'));
 const base=s.attempts[id];assert.equal(base.tradeEpoch,'B');assert.equal(m.demoAccount(s,cs).positions.length,2);
 const close=m.closeDemoPosition(base,c,'A');assert.ok(close);assert.equal(close.tradeEpoch,'A');
 apply(close);assert.deepEqual(m.demoAccount(s,cs).positions.map(p=>p.position.tradeEpoch),['B']);assert.equal(s.journal.length,1);assert.equal(s.journal[0].side,'long');
 const retry=m.applyDemoAttempt(s,cs,id,base,close);assert.deepEqual(retry.journal,s.journal);assert.equal(m.closeDemoPosition(s.attempts[id],c,'A'),null);
 apply(m.closeDemoPosition(s.attempts[id],c,'B'));assert.equal(m.demoAccount(s,cs).positions.length,0);assert.equal(s.journal.length,2);
});

test('fit-visible terminal scale ignores distant trading prices and drawings without changing their values',()=>{
 const c=cases[0],rows=m.visibleRows(c,0),a=m.emptyAttempt(),base=m.chartRange(rows,[],a,c,[],false,true);
 const distant=base.hi*3,mark={kind:'level',price:distant,createdDays:0},entry={...a,side:'long',entry:base.lo/2,tradeStartDay:0,target:distant};
 assert.deepEqual(m.chartRange(rows,[mark],entry,undefined,[],false,true),base);assert.ok(m.chartRange(rows,[mark],entry).hi>base.hi);assert.equal(mark.price,distant);assert.equal(entry.entry,base.lo/2);
});


test('close button selection survives manual and automatic closure and an old saved unselected open position',()=>{
 const c={id:'close-selection-regression',cutoffIndex:0,revealIndex:3,candles:[row('2026-01-01',100,100,100,100),row('2026-01-02',100,104,95,102),row('2026-01-03',102,106,101,105),row('2026-01-04',105,108,103,104)]},cs=[c];
 let s={id:c.id,attempts:{[c.id]:m.emptyAttempt()}},at=()=>s.attempts[c.id],apply=n=>{assert.ok(n);s=m.applyDemoAttempt(s,cs,c.id,at(),n);};
 const selected=()=>m.demoAccount(s,cs).positions.filter(p=>p.selected).map(p=>p.position.tradeEpoch);
 for(const [side,id] of [['long','A'],['short','B'],['long','C']])apply(m.openDemoTrade(at(),c,side,id));
 assert.deepEqual(selected(),['C']);
 apply(m.closeDemoPosition(at(),c,'C'));assert.deepEqual(selected(),['B']);
 apply(m.closeDemoPosition(at(),c,'B'));assert.deepEqual(selected(),['A']);
 // Old storage can contain a closed selected trade and the sole remaining
 // valid position in otherPositions. Restore should select, not settle it.
 const liveA=at(),old={...s,attempts:{[c.id]:{...liveA,tradeEpoch:'B',side:'short',entry:100,tradeStartDay:0,closedAtDay:0,otherPositions:[m.tradeSnapshot(liveA,c.id)]}}};
 const oldNet=old.realizedNet,oldJournal=old.journal;
 s=m.restoreFreeState(JSON.stringify(old),cs);assert.deepEqual(selected(),['A']);assert.equal(s.realizedNet,oldNet);assert.deepEqual(s.journal,oldJournal);
 apply(m.closeDemoPosition(at(),c,'A'));assert.equal(m.demoAccount(s,cs).positions.length,0);assert.deepEqual(s.journal.map(r=>r.id),['C','B','A']);
 s=m.restoreFreeState(JSON.stringify(s),cs);assert.deepEqual(s.journal.map(r=>r.id),['C','B','A']);assert.equal(m.demoAccount(s,cs).balance,9994);
 s={id:c.id,attempts:{[c.id]:m.emptyAttempt()}};
 apply(m.openDemoTrade(at(),c,'long','keep'));apply(m.openDemoTrade(at(),c,'long','stop'));
 apply(m.withPrice(at(),97,'stop',100));apply(m.advanceAttempt(at(),c,1));
 assert.deepEqual(selected(),['keep']);assert.deepEqual(s.journal.map(r=>[r.id,r.reason]),[['stop','stop']]);
});
