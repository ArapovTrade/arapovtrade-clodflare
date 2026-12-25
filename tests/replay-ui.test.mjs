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

test('control rows group labels, deduplicate and preserve only documented ranges',()=>{
 const pound='Рост выше зоны 1,37–1,38 поставил бы эту оценку под сомнение.';
 const groups=groupReplayControls([anchor(1.37,'invalidation',pound),anchor(1.38,'invalidation',pound),anchor(1.37,'invalidation'),anchor(1.4,'invalidation'),anchor(1.32,'support')]);
 assert.deepEqual(groups,[{kind:'invalidation',values:[[1.37,1.38],[1.4]]},{kind:'support',values:[[1.32]]}]);
 assert.deepEqual(groupReplayControls([anchor(42500,'target'),anchor(40000,'target')]),[{kind:'target',values:[[42500],[40000]]}]);
 assert.deepEqual(groupReplayControls([anchor(45000,'support','Диапазон от 42 000 до 45 000'),anchor(42000,'support')]),[{kind:'support',values:[[42000,45000]]}]);
 assert.deepEqual(groupReplayControls([anchor(1.37,'invalidation','1,371–1,38'),anchor(1.38,'invalidation')]),[{kind:'invalidation',values:[[1.37],[1.38]]}]);
});

test('reveal controls follow chart and precede context and decisions',()=>{
 assert.equal((html.match(/class="replay-reveal"/g)||[]).length,1);
 const chart=html.indexOf('class="replay-chart-block"'),ohlc=html.indexOf('class="replay-ohlc"'),controls=html.indexOf('class="replay-reveal"'),context=html.indexOf('class="replay-original-context"'),decision=html.indexOf('class="replay-decision"');
 assert.ok(chart<ohlc&&ohlc<controls&&controls<context&&context<decision);
 for (const action of ['reveal(1)','reveal(7)','reveal(maxDays())'])assert.ok(html.slice(controls,context).includes(action));
 assert.ok(html.includes('group of controlGroups()'));
 assert.match(source,/reveal\(step:number\)\{[\s\S]*?if\(!this\.canReveal\(\)\)return;[\s\S]*?this\.confirmed\.set\(true\)/);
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
 assert.match(html,/<details class="replay-intro-mobile"><summary>/);
 assert.match(css,/\.replay-intro-mobile\{display:none\}/);
 assert.ok(html.includes('selected().sourceUrl'));
 assert.match(source,/cases.filter\(c=>!this.done\(c.id\)&&c.id!==this.selectedId\(\)\)/);
});

test('the calculator opens immediately and the first replay step locks the trade, with observation still available',()=>{
 assert.match(source,/tradeEnabled=signal\(true\)/);
 assert.match(source,/this\.tradeEnabled\.set\(true\)/);
 assert.match(source,/canReveal=computed\(\(\)=>[\s\S]*?this\.tradePlan\(\)!==null/);
 assert.doesNotMatch(html,/replay-steps|replay-action-row|id="replay-support"|id="replay-resistance"|id="replay-condition"|useTradeLevels/);
 assert.equal((html.match(/!canReveal\(\)/g)||[]).length,3);
 assert.ok(html.includes('id="replay-trade-fields"'));
 assert.ok(html.includes('id="replay-size"'));
 assert.match(source,/planFixedPosition\(/);
 assert.match(html,/plan.riskPercent/);
 assert.ok(html.includes('selected().thesis[lang].split'));
});

test('interactive chart renders author levels and selected source observations before replay',()=>{
 assert.match(html,/graph\(\).authorLevels/);
 assert.match(html,/graph\(\).highlights/);
 assert.match(html,/class="replay-author-label"/);
 assert.match(html,/class="replay-focus-outline"/);
 assert.doesNotMatch(html,/class="replay-outcome-chart"/);
 assert.match(html,/selected\(\).outcome.sourceUrl/);
 assert.match(source,/this.controlGroups\(\).flatMap/);
});
