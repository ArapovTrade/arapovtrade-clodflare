import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const dir=new URL('../src/app/article-visual-practice/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8');
const parse=(name,key)=>JSON.parse(read(name).split('const '+key+'=')[1].split(' satisfies')[0]);
const data=parse('article-visual-practice.data.ts','practiceData');
const second=parse('article-visual-practice-second.data.ts','secondPractices');
const template=read('article-visual-practice.component.html'),component=read('article-visual-practice.component.ts');
test('calculation exercises keep original values but explicitly conceal calculated output until answering',()=>{
 const [tr,atr]=data['atr-indicator'].cases;
 assert.equal(tr.revealChart,true);assert.equal(atr.series[1].revealLast,1);
 assert.equal(atr.series[1].values.at(-1),3.43);
 for(const c of data['vwap-indicator'].cases){assert.equal(c.series[1].revealAfterAnswer,true);assert.notEqual(c.series[0].revealAfterAnswer,true);}
 for(const [i,c] of data['fibonacci-levels'].cases.entries()){assert.equal(c.series[0].revealLast,1);for(const s of c.series.slice(1))assert.equal(s.revealAfterAnswer,true);assert.equal(c.series[0].values.at(-1),[112.36,142.36][i]);}
 assert.match(template,/@if\(chartVisible\)/); assert.equal((template.match(/@for\(s of visibleSeries/g)||[]).length,3);
 assert.match(component,/this.answer!==null\?this.scenario.series:this.scenario.series.filter\(s=>!s.revealAfterAnswer\)/);
});
test('both Elliott diagrams label wave endpoints and reveal only computed directional lengths after an answer',()=>{
 const lengths=[[10,21,15],[10,6,12]];
 for(const [i,c] of second['elliott-waves'].cases.entries()){
  assert.equal(c.waveLabels,true);assert.deepEqual(c.labels,['0','1','2','3','4','5']);
  assert.deepEqual([1,3,5].map(n=>Math.abs(c.series[0].values[n]-c.series[0].values[n-1])),lengths[i]);
  assert.doesNotMatch(c.options[c.correct].en,/\b(?:6|10|12|15|21)\b/);
 }
 assert.match(template,/scenario.waveLabels&&answer!==null/);
 assert.match(template,/class="visual-wave-label"/);
});
test('axis layout and mobile contact-dock visibility use the exercise scope rather than fixed coordinates',()=>{
 assert.match(component,/plotLeftValue=computed\(\(\)=>.*this\.ticks\.map/);
 assert.match(component,/get plotLeft\(\)\{return this\.plotLeftValue\(\);\}/);
 assert.match(template,/attr.x\]="plotLeft-4"/);
 assert.match(template,/attr.width\]="plotWidth"/);
 assert.match(component,/data-article-practice-visible/);
 assert.match(component,/dockObserver\?\.disconnect\(\)/);
});

test('Wyckoff decisions use the return inside the range and conceal the following close',()=>{
 for(const [i,c] of data['wyckoff-method'].cases.entries()){
  const price=c.series[0];
  assert.equal(price.revealLast,1);
  assert.deepEqual(price.values.slice(-3),[[104,106,110],[114,111,107]][i]);
  for(const lang of ['ru','uk','en']){
   assert.ok(![c.description,c.question,...c.options].some(x=>x[lang].includes(String(price.values.at(-1)))));
   assert.ok(c.explanation[lang].includes(String(price.values.at(-1))));
  }
 }
});
