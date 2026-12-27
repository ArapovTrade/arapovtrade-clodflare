import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';

const root=new URL('../src/app/practice/replay/',import.meta.url);
const source=readFileSync(new URL('historical-replay.component.ts',root),'utf8');
const html=readFileSync(new URL('historical-replay.component.html',root),'utf8');
const ast=ts.createSourceFile('historical-replay.component.ts',source,ts.ScriptTarget.Latest,true);
const grouping=ast.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='groupReplayControls');
const exports={};
new Function('exports',ts.transpileModule(grouping.getText(ast),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {groupReplayControls}=exports;
const anchor=(price,kind,evidence='Known control level')=>({price,kind,evidence,sourceField:'original'});

test('control rows exclude forecast targets and invalidation zones before grouping and deduplication',()=>{
 const pound='Рост выше зоны 1,37–1,38 поставил бы эту оценку под сомнение.';
 const groups=groupReplayControls([anchor(1.37,'invalidation',pound),anchor(1.38,'invalidation',pound),anchor(1.37,'invalidation'),anchor(1.4,'invalidation'),anchor(1.32,'support')]);
 assert.deepEqual(groups,[{kind:'support',values:[[1.32]]}]);
 assert.deepEqual(groupReplayControls([anchor(42500,'target'),anchor(40000,'target')]),[]);
 assert.deepEqual(groupReplayControls([anchor(45000,'support','Диапазон от 42 000 до 45 000'),anchor(42000,'support')]),[{kind:'support',values:[[42000,45000]]}]);
 assert.deepEqual(groupReplayControls([anchor(45000,'target'),anchor(45000,'support')]),[{kind:'support',values:[[45000]]}]);
});

test('reveal controls follow chart and precede decisions without author forecast',()=>{
 assert.equal((html.match(/class="replay-reveal"/g)||[]).length,1);
 const chart=html.indexOf('class="replay-chart-block"'),controls=html.indexOf('class="replay-reveal"'),decision=html.indexOf('class="replay-decision"');
 assert.ok(chart<controls&&controls<decision);
 for (const action of ['reveal(1)','reveal(7)','reveal(maxDays())'])assert.ok(html.slice(controls,decision).includes(action));
 assert.doesNotMatch(html,/replay-original-context|t.outlook|selected\(\).thesis/);
 assert.doesNotMatch(html,/group of controlGroups\(\)/);
 assert.match(source,/reveal\(step:number\)\{[\s\S]*?if\(!this\.canReveal\(\)[^\n]*\)return;[\s\S]*?this\.confirmed\.set\(true\)/);
});

test('one compact, accessible situation selector contains every assignment on desktop and mobile',()=>{
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');
 const selector=html.slice(html.indexOf('class="replay-selector"'),html.indexOf('class="replay-case-header"'));
 assert.match(selector,/<label for="replay-case">/);
 assert.match(selector,/<select id="replay-case"/);
 assert.match(selector,/@for\(c of cases;track c.id\)/);
 assert.match(selector,/c.title\[lang\]/);
 assert.doesNotMatch(selector,/<button|type="checkbox"|replay-category|replay-filter|replay-recommended/);
 assert.doesNotMatch(source,/mobileFiltersExpanded|onlyIncomplete|setCategory\(/);
 assert.match(html,/<details class="replay-how"><summary>/);
 assert.match(css,/\.replay-intro-mobile\{display:none\}/);
 assert.match(html,/archiveHref\(\)/);
 assert.match(source,/cases.slice\(cases.indexOf\(this.selectedMeta\(\)\)\+1\)/);
});

test('the calculator starts collapsed and the first replay step locks the trade, with observation still available',()=>{
 assert.doesNotMatch(source,/tradeEnabled|toggleTrade/);
 assert.match(source,/tradeExpanded=signal\(false\)/);
 assert.match(source,/this\.tradeExpanded\.set\(false\)/);
 assert.match(html,/id="replay-trade-content" \[hidden\]="!tradeExpanded\(\)"/);
 assert.match(source,/canReveal=computed\(\(\)=>this\.ready\(\)&&!this\.dataEnd\(\)\)/);
 assert.doesNotMatch(html,/replay-steps|replay-action-row|id="replay-support"|id="replay-resistance"|id="replay-condition"|useTradeLevels/);
 assert.equal((html.match(/!canReveal\(\)/g)||[]).length,3);
 assert.ok(html.includes('id="replay-trade-fields"'));
 assert.doesNotMatch(html,/toggleTrade\(\)|tr.enable|tr.disable/);
 assert.match(html,/<div class="replay-decision"/);
 assert.doesNotMatch(html,/@if\(!confirmed\(\)\|\|tradeEnabled\(\)\)/);
 assert.ok(html.includes('id="replay-size"'));
 assert.match(source,/planFixedPosition\(/);
 assert.match(html,/plan.riskPercent/);
 assert.match(html,/tr.decisionPrompt/);
});

test('interactive chart renders author levels and selected source observations before replay',()=>{
 assert.match(html,/graph\(\).authorLevels/);
 assert.match(html,/graph\(\).highlights/);
 assert.match(html,/class="replay-author-label"/);
 assert.match(html,/class="replay-focus-outline"/);
 assert.doesNotMatch(html,/class="replay-outcome-chart"/);
 assert.match(html,/archiveHref\(\)/);
 assert.match(source,/this.controlGroups\(\).flatMap/);
});

// Exercise the actual component methods and computed fields with tiny synchronous signals.
// This isolates replay state transitions without spinning up Angular or generating a build.
const component=ast.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text==='HistoricalReplayComponent');
const member=name=>component.members.find(m=>m.name?.getText(ast)===name).getText(ast);
const positionSource=readFileSync(new URL('replay-position.ts',root),'utf8');
const positionExports={};
new Function('exports',ts.transpileModule(positionSource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(positionExports);
const zoomExports={};
new Function('exports',ts.transpileModule(readFileSync(new URL('../chart-zoom.ts',root),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(zoomExports);
const harnessCode='class ReplayHarness { '+['calculatorPlan','tradePlan','activeTradePlan','tradeResult','originalPosition','displayedPosition','finished','revealLimit','dataEnd','canReveal','canClosePractice','canOpenPractice','continuedInputs','openContinuedTrade','closePracticeTrade','leaveQuickMode','startQuickTrade','cancelQuickTrade','acceptQuickPrice','setTradeSide','setTradeValue','reveal','reset'].map(member).join('\n')+' }';
const computed=fn=>fn;
const sig=initial=>{let value=initial;const read=()=>value;read.set=v=>{value=v};read.update=fn=>{value=fn(value)};return read;};
const Harness=new Function('computed','planFixedPosition','planMarketPosition','evaluateTrade','valueTrade',ts.transpileModule(harnessCode,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return ReplayHarness;')(computed,positionExports.planFixedPosition,positionExports.planMarketPosition,positionExports.evaluateTrade,positionExports.valueTrade);
function makeHarness(overrides={}){
 const c={cutoffIndex:0,revealIndex:2,candles:[['S0',100,100,100,100,1],['S1',100,105,99,103,1],['S2',103,111,103,110,1]]};
 const h=new Harness();
 Object.assign(h,{ready:sig(true),confirmed:sig(false),visibleIndex:sig(0),recent:sig(false),chartWindow:sig('all'),zoom15:sig(false),tradeExpanded:sig(false),manualLevelsExpanded:sig(false),quickTrade:sig(false),quickStage:sig(null),quickError:sig(null),selected:()=>c,selectedMeta:()=>c,focus:()=>undefined,tradeEntry:()=>100,playbackCandles:()=>c.candles,playbackEnd:()=>c.candles.length-1,latest(){return this.playbackCandles()[this.visibleIndex()]},originalClosedAt:sig(null),continuedTrades:sig([]),continuedEquity:sig(''),continuedSize:sig(''),continuedFee:sig(''),continuedError:sig(false),tradeSide:sig('long'),tradeEquity:sig('10000'),tradeSize:sig('1000'),tradeFee:sig('0.1'),tradeStop:sig(''),tradeTarget:sig(''),completionCount:0,persistAttempt(){},storeCompletion(){this.completionCount++},...overrides});
 return h;
}
test('blank calculator permits observation, incomplete or invalid manual input must not silently discard the position',()=>{
 const empty=makeHarness();empty.reveal(1);assert.equal(empty.confirmed(),true);assert.equal(empty.tradeResult(),null);
 empty.reveal(7);assert.equal(empty.finished(),true);assert.equal(empty.completionCount,1);
 for(const fields of [{tradeStop:sig('95')},{tradeTarget:sig('110')},{tradeStop:sig('105'),tradeTarget:sig('110')},{tradeSize:sig('20000'),tradeStop:sig('95'),tradeTarget:sig('110')}]) {
  const h=makeHarness(fields),stop=h.tradeStop(),target=h.tradeTarget();assert.equal(h.tradePlan(),null);
  h.reveal(1);assert.equal(h.confirmed(),false);assert.equal(h.visibleIndex(),0);assert.equal(h.tradeResult(),null);
  assert.equal(h.tradeExpanded(),true);assert.equal(h.manualLevelsExpanded(),true);
  assert.equal(h.tradeStop(),stop);assert.equal(h.tradeTarget(),target);
  h.setTradeValue('stop','');h.setTradeValue('target','');h.reveal(7);
  assert.equal(h.finished(),true);assert.equal(h.completionCount,1);assert.equal(h.tradeResult(),null);
 }
 const fixed=makeHarness({tradeStop:sig('95')});fixed.reveal(1);fixed.setTradeValue('target','110');fixed.reveal(1);assert.ok(fixed.tradeResult());
 assert.match(html,/t.manualIncomplete/);
});
test('valid plan is locked on first reveal, and reset allows a new valid trade',()=>{
 const h=makeHarness({tradeStop:sig('95'),tradeTarget:sig('110')});
 assert.equal(h.canReveal(),true);const original=h.tradePlan();assert.ok(original);
 h.reveal(1);assert.equal(h.confirmed(),true);
 assert.ok(h.tradeResult());assert.equal(h.tradeResult().reason,'marked');
 h.setTradeValue('stop','90');h.setTradeValue('size','5000');h.setTradeSide('short');
 assert.deepEqual(h.tradePlan(),original);
 h.reveal(7);assert.equal(h.tradeResult().reason,'target');assert.equal(h.completionCount,1);
 h.reset();assert.equal(h.confirmed(),false);assert.equal(h.visibleIndex(),0);assert.equal(h.tradePlan(),null);assert.equal(h.canReveal(),true);
 h.setTradeValue('stop','90');h.setTradeValue('target','110');assert.ok(h.tradePlan());
 h.reveal(1);assert.ok(h.tradeResult());
});
test('replay waits for readiness and ignores nonpositive steps',()=>{
 const h=makeHarness({ready:sig(false)});
 assert.equal(h.canReveal(),false);h.reveal(1);assert.equal(h.confirmed(),false);assert.equal(h.visibleIndex(),0);
 h.ready.set(true);h.reveal(0);h.reveal(-1);h.reveal(NaN);assert.equal(h.confirmed(),false);assert.equal(h.visibleIndex(),0);
});

test('actual data source and intermediate outcome are shown, and progression is chronological',()=>{
 assert.match(html,/href="https:\/\/www\.coinlore\.com\/"/);
 assert.match(html,/t\.dataSource/);
 for(const label of ['Данные предоставлены CoinLore','Дані надано CoinLore','Data provided by CoinLore']) assert.ok(source.includes(label));
 assert.match(source,/newCase\(\)\{const next=this.candidates\(\)\[0\]\?\?cases\[0\]/);
 assert.match(source,/this.daysRevealed\(\)<7/);
 assert.match(html,/checkpoint\(\);as snapshot/);
 assert.match(html,/selected\(\).feedback\[lang\]/);
 assert.doesNotMatch(source,/Math.random/);
});

test('historical resistance levels have contrasting dashed lines and labels',()=>{
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');
 assert.match(html,/class="replay-author-level" \[class\.replay-author-bearish\]="a.kind==='resistance'"/);
 assert.match(html,/class="replay-author-label" \[class\.replay-author-bearish\]/);
 assert.match(css,/stroke-width:1\.85;stroke-dasharray:7 4;opacity:1/);
 assert.match(css,/replay-author-level\.replay-author-bearish\{stroke:var\(--replay-author-red\)\}/);
});

test('next exercise is present at every stage and selecting it wraps to the first without scoring skipped examples',()=>{
 const nav=html.slice(html.indexOf('class="replay-case-navigation"'),html.indexOf('</nav>',html.indexOf('class="replay-case-navigation"')));assert.match(nav,/\(click\)="nextCase\(\)"/);assert.match(nav,/\[disabled\]="!previousCandidate\(\)"/);assert.doesNotMatch(nav,/class="replay-primary next-exercise"[^>]*disabled/);assert.match(nav,/candidates\(\).length\?t.nextCase:t.firstCase/);
 const rows=[{id:'one',cutoffIndex:0},{id:'two',cutoffIndex:1},{id:'three',cutoffIndex:2}];
 const code='class NavHarness { '+['candidates','previousCandidate','newCase','nextCase','previousCase'].map(member).join('\n')+' }';
 const Nav=new Function('computed','cases',ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return NavHarness;')(computed,rows);
 const n=new Nav();let current=rows[0],scrolls=0;n.selectedMeta=()=>current;n.chooseCase=id=>{current=rows.find(row=>row.id===id)};n.scrollToTrainer=()=>{scrolls++};
 for(const id of ['two','three','one','two']){n.nextCase();assert.equal(current.id,id)}n.previousCase();assert.equal(current.id,'one');n.previousCase();assert.equal(current.id,'one');assert.equal(scrolls,5);
});

test('chart has a real right-hand candle margin, compact legend and no permanent candle readout',()=>{
 assert.match(source,/rightGap=Math\.min/);
 assert.match(source,/spacing=\(plotW-rightGap\)\/rows\.length/);
 assert.match(source,/compact=w<520/);
 assert.match(html,/class="replay-chart-key"/);
 assert.match(html,/\{\{a\.displayLabel\}\}/);
 assert.match(html,/\{\{f\.displayLabel\}\}/);
 assert.match(html,/\{\{a\.label\}\}/);
 assert.match(html,/\{\{f\.label\}\}/);
 assert.match(html,/class="replay-author-tag"/);
 assert.doesNotMatch(html,/class="replay-ohlc"/);
 assert.doesNotMatch(html,/chartPointer|hovered\(\)/);
});

test('final review contains only the conclusion, signed price change and source links',()=>{
 const finished=html.slice(html.indexOf('@if(finished()){'),html.indexOf('<div class="replay-decision"'));
 assert.match(finished,/class="replay-result replay-final-result"/);
 assert.match(finished,/<h3>{{t.result}}<\/h3>/);
 assert.match(finished,/<p>{{selected\(\).feedback\[lang\]}}<\/p>/);
 assert.match(finished,/class="replay-period-change"/);
 assert.match(finished,/signed\(selected\(\).stats.changePct\)/);
 assert.match(finished,/class="replay-sources"/);
 assert.doesNotMatch(finished,/replay-metrics|t.conclusion|stats.(initialClose|endClose|windowLow|windowHigh)/);
 assert.ok(finished.indexOf('feedback')<finished.indexOf('replay-period-change'));
});

test('chart domain includes historical price levels but excludes forecast levels',()=>{
 assert.match(source,/const controlPrices=author.flatMap\(a=>a.prices\)/);
 assert.match(source,/Math.min\(rowLow,\.\.\.controlPrices\),upper=Math.max\(rowHigh,\.\.\.controlPrices\)/);
 assert.doesNotMatch(source,/localSpan|clipped/);
 assert.doesNotMatch(html,/a.clipped/);
 const graphCode='class GraphHarness { '+member('authorControls')+' '+member('graph')+' }';
 const G=new Function('computed','replayPrice',ts.transpileModule(graphCode,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return GraphHarness;')(computed,v=>v===''?null:Number(v));
 for(const w of [280,900]){
  const g=new G(),rows=[['2026-01-01',88000,91000,87000,90000,10],['2026-01-02',90000,98000,89000,95000,20]];
  Object.assign(g,{rows:()=>rows,width:()=>w,height:()=>300,axisPrecision:()=>0,controlGroups:()=>groupReplayControls([anchor(77000,'target'),anchor(78000,'target'),anchor(105000,'resistance'),anchor(86000,'support'),anchor(120000,'invalidation')]),confirmed:()=>false,tradeStop:()=>'',tradeTarget:()=>'',continuedTrades:()=>[],showTradeEntry:()=>false,chartTradeSide:()=> 'long',focus:()=>undefined,cat:{target:'Target',resistance:'Resistance',support:'Support'},tr:{keyLevel:'Key level',keyZone:'Key zone'},controlPrices:values=>values.flat().join('–')});
  const a=g.graph();assert.ok(a.lo>78000&&a.hi>105000&&a.hi<120000);assert.deepEqual(a.authorLevels.map(x=>x.marker),['1','2']);
  for(const l of a.authorLevels){assert.ok(l.y1>a.top&&l.y2<a.top+a.plotH);assert.doesNotMatch(l.label,/[↑↓]/);}
  assert.ok(!a.authorLevels.some(l=>['target','invalidation'].includes(l.kind)));
  g.tradeStop=()=> '50000';g.tradeTarget=()=> '200000';const withLevels=g.graph();assert.equal(withLevels.lo,a.lo);assert.equal(withLevels.hi,a.hi);
  assert.deepEqual(withLevels.levels.map(l=>[l.type,l.price,l.edge]),[['target',200000,'above'],['stop',50000,'below']]);
  assert.ok(withLevels.levels.every(l=>l.y>=a.top&&l.y<=a.top+a.plotH&&l.labelY>=a.top&&l.labelY<=a.top+a.plotH));
  assert.match(html,/level.type!=='entry'&&!level.edge/);
  g.rows=()=>Array.from({length:365},(_,i)=>['2026-01-'+String(i+1),88000,91000,87000,90000,10]);
  const dense=g.graph();assert.equal(dense.candles.length,365);assert.ok(dense.bodyW<dense.spacing);assert.ok(dense.wickW<=dense.bodyW);
 }
});

test('quick trade chooses stop and target on the correct side and preserves the manual calculator',()=>{
 for(const side of ['long','short']){
  const h=makeHarness(),long=side==='long';
  h.startQuickTrade(side);assert.equal(h.quickStage(),'stop');assert.equal(h.tradeExpanded(),false);
  h.acceptQuickPrice(null);assert.equal(h.quickError(),'area');
  h.acceptQuickPrice(long?105:95);assert.equal(h.quickError(),'side');assert.equal(h.tradeStop(),'');
  h.acceptQuickPrice(long?95:105);assert.equal(h.quickStage(),'target');assert.equal(h.tradeStop(),long?'95':'105');
  h.acceptQuickPrice(long?90:110);assert.equal(h.quickError(),'side');assert.equal(h.tradeTarget(),'');
  h.acceptQuickPrice(long?110:90);assert.equal(h.quickStage(),null);assert.ok(h.tradePlan());assert.equal(h.tradeExpanded(),false);
  assert.equal(h.tradeSize(),'1000');assert.equal(h.tradeEquity(),'10000');assert.equal(h.tradeFee(),'0.1');
  const initial=h.tradePlan();h.reveal(1);h.startQuickTrade(long?'short':'long');h.cancelQuickTrade();assert.deepEqual(h.tradePlan(),initial);
  h.reset();assert.equal(h.quickTrade(),false);assert.equal(h.quickStage(),null);assert.equal(h.tradeStop(),'');assert.equal(h.tradeTarget(),'');
 }
 const h=makeHarness();h.startQuickTrade('long');h.acceptQuickPrice(95);h.cancelQuickTrade();assert.equal(h.tradeStop(),'');assert.equal(h.quickTrade(),false);assert.equal(h.tradePlan(),null);
 h.startQuickTrade('short');h.setTradeValue('stop','105');assert.equal(h.quickTrade(),true);assert.equal(h.quickStage(),null);assert.equal(h.tradeStop(),'105');
 h.startQuickTrade('long');h.acceptQuickPrice(95);h.reveal(1);assert.ok(h.tradeResult());assert.equal(h.quickStage(),null);assert.equal(h.quickTrade(),true);
});
test('chart input rejects clicks outside the price region and calculates by exact visible scale',()=>{
 const fn=ast.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='quickChartPrice'),x={};
 new Function('exports',ts.transpileModule(fn.getText(ast),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(x);
 const g={left:8,top:25,plotW:250,plotH:200,hi:100000,span:30000};
 assert.equal(x.quickChartPrice(150,25,g,2),100000);assert.equal(x.quickChartPrice(150,125,g,2),85000);assert.equal(x.quickChartPrice(150,225,g,2),70000);
 for(const [a,b] of [[2,125],[259,125],[150,24],[150,226],[NaN,125]])assert.equal(x.quickChartPrice(a,b,g,2),null);
 assert.match(html,/\(click\)="placeQuickLevel\(\$event\)"/);assert.match(html,/quickStage\(\)/);assert.match(html,/replay-quick-trade/);
});

test('trade entry line and candle marker remain visible after revealing a valid trade',()=>{
 assert.match(source,/showTradeEntry=computed\(\(\)=>!!this.continuedTrades\(\).length\|\|this.quickTrade\(\)\|\|!!this.tradePlan\(\)\)/);
 assert.match(source,/this.graph\(\).candles.find\(item=>item.r\[0\]===date\)/);
 assert.match(html,/@if\(showTradeEntry\(\)&&chartTradeEntry\(\)>=graph\(\).lo&&chartTradeEntry\(\)<=graph\(\).hi\)\{<line class="replay-quick-entry-line"/);
 assert.match(html,/class="replay-trade-entry-marker"/);
 assert.match(html,/\[attr.data-entry-date\]="point.date"/);
});

test('a one-click buy or sell is a valid practice position on reveal without exit levels',()=>{
 for(const side of ['long','short']){
  const h=makeHarness();h.startQuickTrade(side);assert.equal(h.tradePlan(),null);assert.ok(h.activeTradePlan());
  assert.equal(h.activeTradePlan().stop,null);assert.equal(h.activeTradePlan().target,null);assert.equal(h.activeTradePlan().riskPercent,null);
  h.reveal(1);assert.equal(h.quickTrade(),true);assert.equal(h.quickStage(),null);assert.equal(h.tradeResult().reason,'marked');
  const result=h.tradeResult();assert.equal(result.exit,103);assert.ok(side==='long'?result.net>0:result.net<0);
  h.reveal(7);assert.equal(h.finished(),true);assert.equal(h.tradeResult().exit,110);assert.equal(h.quickTrade(),true);
  h.reset();assert.equal(h.activeTradePlan(),null);assert.equal(h.quickTrade(),false);
 }
 const h=makeHarness();h.startQuickTrade('long');h.acceptQuickPrice(99);h.reveal(1);assert.equal(h.tradeResult().reason,'stop');assert.equal(h.tradeResult().exit,99);
 assert.match(html,/class="replay-level-label" \[class.replay-entry-axis\]/);
});

test('terminal preview updates from entry to each candle and remains fixed after an exit',()=>{
 const h=makeHarness();assert.equal(h.displayedPosition(),null);h.startQuickTrade('long');
 const initial=h.displayedPosition();assert.ok(initial);assert.equal(initial.result.exit,100);assert.equal(initial.result.net,-2);assert.equal(h.tradeResult(),null);
 h.reveal(1);assert.equal(h.displayedPosition().result.exit,103);assert.ok(h.displayedPosition().result.net>0);
 h.reveal(7);assert.equal(h.displayedPosition().result.exit,110);assert.ok(h.displayedPosition().result.net>initial.result.net);
 h.reset();h.startQuickTrade('long');h.acceptQuickPrice(99);h.reveal(1);const stop=h.displayedPosition().result;assert.equal(stop.reason,'stop');assert.equal(stop.exit,99);
 h.reveal(7);assert.deepEqual(h.displayedPosition().result,stop);
});
test('terminal panel sits below playback controls and original screenshot is replaced with a site link',()=>{
 const controls=html.indexOf('class="replay-reveal"'),position=html.indexOf('class="replay-result replay-trade-result replay-terminal"'),calculator=html.indexOf('class="replay-decision"');
 const final=html.indexOf('class="replay-result replay-final-result"'),next=html.indexOf('class="replay-case-navigation"');assert.ok(controls<next&&next<position&&position<final&&final<calculator);
 assert.equal((html.match(/class="replay-result replay-trade-result/g)||[]).length,1);
 assert.doesNotMatch(html,/replay-reference-chart|selected\(\).sourceImageSize/);
 assert.match(html,/@if\(finished\(\)\)\{[\s\S]*class="replay-archive-link" \[href\]="archive"/);
 assert.doesNotMatch(source,/forecast\?\(a.prices.length/);
 assert.match(html,/displayedPosition\(\);as position/);
});

test('the enclosing workshop tile owns expand/collapse and progress; trainer has a compact instructions disclosure',()=>{
 assert.match(html,/<details class="replay-how"><summary>\{\{t.aboutTrainer\}\}/);
 assert.doesNotMatch(html,/class="replay-start"|class="replay-progress"|class="replay-total"/);
 assert.match(html,/class="replay-save-note"/);
});

test('calculator preview computes position volume without opening a trade and exact inputs remain optional',()=>{
 const h=makeHarness();assert.equal(h.calculatorPlan().quantity,10);assert.equal(h.activeTradePlan(),null);h.setTradeValue('size','500');assert.equal(h.calculatorPlan().quantity,5);h.reveal(1);assert.equal(h.tradeResult(),null);h.reset();assert.equal(h.manualLevelsExpanded(),false);
 assert.match(html,/id="replay-exact-levels" \[hidden\]="!manualLevelsExpanded\(\)"/);assert.match(html,/calculatorPlan\(\);as preview/);
});

test('final link names a specific author analysis, using the established translated label',()=>{
 assert.match(html,/class="replay-archive-link" \[href\]="archive">\{\{cat.archive\}\}/);
});


test('active mobile attempt survives a new document, duplicate case selection and explicit reset',()=>{
 const rows=[{id:'one',cutoffIndex:49,revealIndex:70,publishedAt:'2026-11-01'},{id:'two',cutoffIndex:49,revealIndex:70,publishedAt:'2026-11-01'}];
 const code='class AttemptHarness { '+['attemptInProgress','persistAttempt','restoreAttempt','chooseCase','reset','leaveQuickMode','toggleRecent','setChartWindow'].map(member).join('\n')+' }';
 const helperSource=ast.statements.filter(s=>ts.isFunctionDeclaration(s)&&['maxStoredReplayIndex','parseContinuedTrades'].includes(s.name?.text)).map(s=>s.getText(ast).replace(/^export /,'')).join('\n');
 const Attempt=new Function('cases','ATTEMPT_KEY','MARKET_END','parseChartWindow',ts.transpileModule(helperSource+'\n'+code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return AttemptHarness;')(rows,'attempt','2026-12-24',zoomExports.parseChartWindow);
 const stored=new Map(),storage={getItem:key=>stored.get(key)??null,setItem:(key,val)=>stored.set(key,val),removeItem:key=>stored.delete(key)};
 const make=()=>Object.assign(new Attempt(),{document:{defaultView:{sessionStorage:storage}},selectedId:sig('one'),selectedMeta(){return rows.find(row=>row.id===this.selectedId())},ready:sig(true),expanded:sig(false),confirmed:sig(false),visibleIndex:sig(49),recent:sig(false),chartWindow:sig('all'),zoom15:sig(false),tradeExpanded:sig(false),manualLevelsExpanded:sig(false),quickTrade:sig(false),quickStage:sig(null),quickError:sig(null),tradeSide:sig('long'),tradeEquity:sig('10000'),tradeSize:sig('1000'),tradeFee:sig('0.1'),tradeStop:sig(''),tradeTarget:sig(''),originalClosedAt:sig(null),continuedTrades:sig([]),continuedEquity:sig(''),continuedSize:sig(''),continuedFee:sig('')});
 const a=make();a.selectedId.set('two');a.quickTrade.set(true);a.tradeSide.set('short');a.tradeStop.set('85000');a.quickStage.set('target');a.persistAttempt();
 const b=make();b.restoreAttempt();assert.equal(b.selectedId(),'two');assert.equal(b.quickStage(),'target');assert.equal(b.tradeSide(),'short');assert.equal(b.tradeStop(),'85000');assert.equal(b.expanded(),true);
 b.chooseCase('two');assert.equal(b.quickTrade(),true);b.confirmed.set(true);b.visibleIndex.set(57);b.toggleRecent();
 const c=make();c.restoreAttempt();assert.equal(c.visibleIndex(),57);assert.equal(c.confirmed(),true);assert.equal(c.quickTrade(),true);assert.equal(c.quickStage(),null);assert.equal(c.recent(),true);
 c.visibleIndex.set(74);c.originalClosedAt.set(70);c.continuedTrades.set([{entryIndex:72,closeIndex:null,side:'long',equity:10000,positionSize:1000,feePercent:0.1}]);c.setChartWindow('85');c.persistAttempt();
 const extended=make();extended.restoreAttempt();assert.equal(extended.visibleIndex(),74);assert.equal(extended.originalClosedAt(),70);assert.equal(extended.chartWindow(),'85');assert.deepEqual(extended.continuedTrades(),c.continuedTrades());
 const legacy=JSON.parse(stored.get('attempt'));delete legacy.window;delete legacy.marketEnd;legacy.index=70;legacy.recent=true;legacy.zoom15=true;stored.set('attempt',JSON.stringify(legacy));
 const migrated=make();migrated.restoreAttempt();assert.equal(migrated.chartWindow(),'15');assert.equal(migrated.visibleIndex(),70);assert.equal(migrated.continuedTrades().length,0);
 c.reset();assert.equal(c.quickTrade(),false);assert.equal(c.visibleIndex(),49);assert.equal(stored.size,0);const d=make();d.restoreAttempt();assert.equal(d.expanded(),false);
 stored.set('attempt',JSON.stringify({id:'two',index:99}));d.restoreAttempt();assert.equal(d.expanded(),false);
});

test('invalid quick position is never silently discarded when revealing days',()=>{
 const h=makeHarness({tradeSize:sig('20000')});h.startQuickTrade('long');h.reveal(1);assert.equal(h.visibleIndex(),0);assert.equal(h.confirmed(),false);assert.equal(h.quickTrade(),true);assert.equal(h.tradeExpanded(),true);h.setTradeValue('size','1000');h.reveal(1);assert.ok(h.tradeResult());
});


test('mobile terminal compacts controls and position details without reducing the chart',()=>{
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');
 assert.match(css,/\.replay-chart\{height:300px\}/);
 assert.match(css,/grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\) minmax\(0,1.4fr\)/);
 assert.match(css,/replay-position-metrics dd\{[^}]*white-space:normal;overflow-wrap:anywhere/);
 assert.match(html,/replay-reveal-short/);assert.match(html,/replay-terminal-locked/);
});


test('replay controls reserve the same toolbar height and legend slots throughout playback',()=>{
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');
 assert.match(css,/replay-chart-block \.replay-quick-trade\{padding:0 8px 4px;min-height:44px/);
 assert.match(css,/replay-chart-block \.replay-locked-entry\{min-height:44px/);
 assert.match(html,/replay-step-hint-short/);
 const code='class LegendHarness { '+member('chartFocusKey')+' }';
 const Legend=new Function('computed',ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return LegendHarness;')(computed);
 const h=new Legend();h.lang='ru';h.focusLabel=f=>f.label[h.lang];h.focusPeriod=()=> '01.01';h.focus=()=>({label:{ru:'Первый'},extra:[{label:{ru:'Второй'}}]});
 let visible=[{i:0},{i:1}];h.graph=()=>({authorLevels:[{},{}],highlights:visible});
 assert.deepEqual(h.chartFocusKey(),[{marker:'A',label:'Первый',period:'01.01',visible:true},{marker:'B',label:'Второй',period:'01.01',visible:true}]);
 visible=[{i:1}];h.graph=()=>({authorLevels:[],highlights:visible});assert.deepEqual(h.chartFocusKey(),[{marker:'A',label:'Первый',period:'01.01',visible:false},{marker:'B',label:'Второй',period:'01.01',visible:true}]);
});


test('rapid taps on replay controls do not request double-tap magnification',()=>{
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');
 assert.match(css,/\.replay-section button,\.replay-section select,\.replay-data-source a\{touch-action:manipulation\}/);
 const index=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(index,/user-scalable\s*=\s*no|maximum-scale\s*=\s*1/);
});

test('grouped prices cannot break inside mobile legend numbers',()=>{
 const fn=ast.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='keepPriceGroups');
 const out={};new Function('exports',ts.transpileModule(fn.getText(ast),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(out);
 const group=out.keepPriceGroups;
 assert.equal(group('Підхід до 80 000'),'Підхід до 80\u00a0000');
 assert.equal(group('79 000–80 000'),'79\u00a0000–80\u00a0000');
 assert.equal(group('1 000 000'),'1\u00a0000\u00a0000');
 assert.equal(group('Approach to 80,000'),'Approach to 80,000');
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');
 assert.match(css,/replay-chart-key li>span:last-child\{overflow-wrap:normal;word-break:normal/);
});

test('all thirty cases retain observed controls and all 54 events without forecast levels',()=>{
 const values=name=>{const code=ts.transpileModule(readFileSync(new URL(name,root),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const out={};new Function('exports',code)(out);return out;};
 const {replaySources}=values('historical-replay-source.data.ts');
 const {replayFocus}=values('replay-focus.data.ts');
 const {coinloreCandles}=values('coinlore-candles.data.ts');
 const code='class ControlsHarness { '+['authorControls','focusPeriod'].map(member).join(' ')+' }';
 const H=new Function('computed',ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return ControlsHarness;')(computed);
 let events=0,empty=0,forecastCases=0;
 for(const c of replaySources){
  const h=new H(),f=replayFocus[c.id],parts=[f,...(f.extra??[])];
  h.controlGroups=()=>groupReplayControls(c.anchors);h.focus=()=>f;
  h.selected=()=>({candles:coinloreCandles.slice(c.marketStartIndex,c.marketStartIndex+c.revealIndex+1)});
  h.shortDate=s=>s.slice(8,10)+'.'+s.slice(5,7);
  const controls=h.authorControls();if(c.anchors.some(a=>['target','invalidation'].includes(a.kind)))forecastCases++;
  if(!controls.length){empty++;assert.equal(c.id,'NcjlaV9v');}
  assert.ok(controls.every(a=>!['target','invalidation'].includes(a.kind)));
  if(c.id==='dr8Q1fRA')assert.deepEqual(controls,[{kind:'reference',prices:[95000]}]);
  for(const event of parts){events++;assert.ok(event.to<=c.cutoffIndex);for(const lang of ['ru','uk','en']){h.lang=lang;const period=h.focusPeriod(event);assert.ok(period.length>=5);if(event.from!==event.to)assert.ok(period.includes('–'))}}
 }
 assert.equal(events,54);assert.equal(empty,1);assert.equal(forecastCases,14);
 assert.match(html,/@if\(graph\(\).compact\)\{\s*<div class="replay-chart-key">/);
 assert.match(html,/t.chartLevels/);assert.match(html,/t.chartEvents/);assert.match(html,/f.period/);
});

test('visible plus and minus zoom controls share at most five smooth steps',()=>{
 const code='class ZoomHarness { '+['zoomChartIn','zoomChartOut','zoomChart','setChartWindow'].map(member).join('\n')+' }';
 const Zoom=new Function('nextChartWindow',ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return ZoomHarness;')(zoomExports.nextChartWindow);
 for(const count of [24,30,60,100,128,365]){
  let calls=0;
  const z=Object.assign(new Zoom(),{chartWindow:sig('all'),recent:sig(false),zoom15:sig(false),totalVisibleCandles:()=>count,rows(){return Array(zoomExports.chartWindowCount(this.chartWindow(),count)).fill(0)},persistAttempt(){calls++;}});
  const inwards=[count];for(let i=0;i<6;i++){z.zoomChartIn();if(inwards.at(-1)!==z.rows().length)inwards.push(z.rows().length);}
  assert.equal(z.rows().length,15);assert.ok(inwards.length<=6);
  if(count===128)assert.deepEqual(inwards,[128,85,45,15]);if(count===365)assert.deepEqual(inwards,[365,240,160,85,45,15]);
  const before=calls;z.zoomChartIn();assert.equal(calls,before);
  const outwards=[15];for(let i=0;i<6;i++){z.zoomChartOut();if(outwards.at(-1)!==z.rows().length)outwards.push(z.rows().length);}
  assert.deepEqual(outwards,[...inwards].reverse());assert.equal(z.chartWindow(),'all');
  const end=calls;z.zoomChartOut();assert.equal(calls,end);
  z.setChartWindow('30');if(count>30){z.zoomChartOut();assert.ok(z.rows().length>30);}
 }
 assert.match(html,/class="replay-zoom-controls"/);assert.match(html,/\(click\)="zoomChartIn\(\)"/);assert.match(html,/\(click\)="zoomChartOut\(\)"/);
});

test('all 30 archives retain the original checkpoint and only reveal real contiguous future candles',()=>{
 const values=name=>{const code=ts.transpileModule(readFileSync(new URL(name,root),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const out={};new Function('exports',code)(out);return out;};
 const {replaySources}=values('historical-replay-source.data.ts'),{coinloreCandles}=values('coinlore-candles.data.ts');
 const code=ast.statements.filter(s=>ts.isFunctionDeclaration(s)&&['continuedReplayCandles','replaySlice','maxStoredReplayIndex'].includes(s.name?.text)).map(s=>s.getText(ast)).join('\n');
 const out={};new Function('exports','HISTORY_DAYS','MARKET_END',ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(out,100,'2026-12-24');
 let extended=0;
 for(const c of replaySources){
  const original={...c,candles:coinloreCandles.slice(c.marketStartIndex,c.marketStartIndex+c.revealIndex+1),historyBefore:coinloreCandles.slice(0,c.marketStartIndex)};
  const all=out.continuedReplayCandles(original,coinloreCandles);
  assert.deepEqual(all.slice(0,original.candles.length),original.candles);
  assert.equal(all.at(-1)[0],'2026-12-24');assert.equal(out.maxStoredReplayIndex(c),all.length-1);
  assert.equal(c.revealIndex-c.cutoffIndex,c.id==='X8C7ZgOL'?27:28);
  if(all.length>original.candles.length)extended++;
  for(const i of [c.cutoffIndex,c.revealIndex,all.length-1]){
   const visible=out.replaySlice(original,i,false,all);assert.equal(visible.at(-1)[0],all[i][0]);assert.equal(new Set(visible.map(r=>r[0])).size,visible.length);assert.ok(visible.every(r=>r[0]<=all[i][0]));
  }
 }
 assert.equal(extended,29);
});

test('first end stops at author checkpoint, subsequent playback admits multiple learner trades without resetting feedback or completion',()=>{
 const h=makeHarness();
 const original=h.playbackCandles(),all=[...original,['S3',110,112,103,105,1],['S4',105,117,104,115,1],['S5',115,116,99,100,1]];
 h.playbackCandles=()=>all;h.playbackEnd=()=>all.length-1;
 h.startQuickTrade('long');h.reveal(7);assert.equal(h.visibleIndex(),2);assert.equal(h.completionCount,1);assert.equal(h.canClosePractice(),true);assert.equal(h.canOpenPractice(),false);
 h.closePracticeTrade();const before=h.originalPosition();assert.equal(before.manual,true);assert.equal(before.result.exit,110);
 h.openContinuedTrade('short');assert.equal(h.displayedPosition().plan.entry,110);assert.equal(h.displayedPosition().continuation,true);
 h.reveal(1);assert.equal(h.visibleIndex(),3);assert.equal(h.displayedPosition().result.exit,105);h.closePracticeTrade();const closed=h.displayedPosition();assert.equal(closed.manual,true);
 h.reveal(1);assert.deepEqual(h.displayedPosition(),closed);assert.deepEqual(h.originalPosition(),before);
 h.openContinuedTrade('long');assert.equal(h.displayedPosition().plan.entry,115);h.reveal(10);assert.equal(h.visibleIndex(),5);assert.equal(h.completionCount,1);assert.equal(h.canReveal(),false);assert.equal(h.canClosePractice(),true);
 h.closePracticeTrade();assert.equal(h.canOpenPractice(),false);assert.equal(h.continuedTrades().length,2);assert.deepEqual(h.originalPosition(),before);
 h.reset();assert.equal(h.continuedTrades().length,0);assert.equal(h.originalClosedAt(),null);
});

test('close button remains in one fixed slot and enables immediately; early exits do not unlock author feedback',()=>{
 const h=makeHarness();
 assert.equal(h.canClosePractice(),false);
 h.startQuickTrade('long');assert.equal(h.canClosePractice(),true);
 h.closePracticeTrade();assert.equal(h.originalClosedAt(),0);assert.equal(h.canClosePractice(),false);assert.equal(h.canOpenPractice(),true);
 const initial=h.originalPosition();assert.equal(initial.manual,true);assert.equal(initial.result.exit,100);
 h.openContinuedTrade('short');assert.equal(h.canClosePractice(),true);assert.equal(h.finished(),false);
 h.reveal(1);assert.equal(h.displayedPosition().result.exit,103);h.closePracticeTrade();assert.equal(h.canClosePractice(),false);assert.equal(h.finished(),false);
 h.reveal(1);assert.equal(h.finished(),true);assert.equal(h.completionCount,1);assert.deepEqual(h.originalPosition(),initial);
 assert.equal((html.match(/class="replay-close-practice"/g)||[]).length,1);assert.match(html,/class="replay-close-practice" \[disabled\]="!canClosePractice\(\)"/);
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');assert.match(css,/replay-close-practice:disabled\{[^}]*opacity:1/);
});
