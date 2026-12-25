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
 assert.match(source,/this\.scrollToReveal\(\)/);
});

test('mobile filters and introduction disclose their content without removing desktop controls',()=>{
 const css=readFileSync(new URL('historical-replay.component.scss',root),'utf8');
 assert.match(source,/mobileFiltersExpanded=signal\(false\)/);
 assert.match(html,/class="replay-filter-toggle" \[attr\.aria-expanded\]="mobileFiltersExpanded\(\)" aria-controls="replay-filter-panel replay-recommended-panel"/);
 assert.match(html,/<details class="replay-intro-mobile"><summary>/);
 assert.match(css,/\.replay-intro-mobile,\.replay-filter-toggle\{display:none\}/);
 assert.match(css,/@media\(max-width:650px\)\{[\s\S]*?\.replay-selector:not\(\.replay-filters-expanded\) \.replay-categories,\.replay-selector:not\(\.replay-filters-expanded\) \.replay-recommended-panel\{display:none\}/);
 assert.ok(html.indexOf('id="replay-case"')<html.indexOf('id="replay-recommended-panel"'));
 assert.ok(html.includes('selected().sourceUrl'));
 assert.equal((html.match(/\(click\)="newCase\(\)"/g)||[]).length,1);
});
