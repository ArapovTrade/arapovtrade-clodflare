import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const root=new URL('../src/app/course-volume-practice/',import.meta.url);
const load=file=>{const exports={};new Function('exports',ts.transpileModule(readFileSync(new URL(file,root),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);return exports;};
const {volumeCandles,MAX_VOLUME,volumeSelection,columnCenter}=load('volume-practice.model.ts');
const {volumeCopy}=load('volume-practice.copy.ts');
test('ten valid schematic OHLC candles have exactly one highest volume',()=>{
 assert.equal(volumeCandles.length,10);
 for(const [o,h,l,c,v] of volumeCandles)assert.ok(h>=Math.max(o,c)&&l<=Math.min(o,c)&&v>0);
 assert.equal(MAX_VOLUME,1000);assert.equal(volumeCandles.filter(c=>c[4]===1000).length,1);
 assert.equal(volumeSelection(6).max,true);assert.equal(volumeSelection(6).previousCount,5);
 assert.equal(volumeSelection(6).previousMean,250);assert.equal(volumeSelection(6).ratio,4);
});
test('all ten selections use matching price and volume; earlier averages use only prior candles',()=>{
 for(let i=0;i<10;i++){
  const s=volumeSelection(i),c=volumeCandles[i];
  assert.equal(s.open,c[0]);assert.equal(s.close,c[3]);assert.equal(s.volume,c[4]);assert.equal(s.priceMove,c[3]-c[0]);assert.equal(s.max,i===6);
  const preceding=volumeCandles.slice(Math.max(0,i-5),i);
  const avg=preceding.length?preceding.reduce((n,x)=>n+x[4],0)/preceding.length:null;
  assert.equal(s.previousMean,avg);assert.equal(s.previousCount,preceding.length);
  assert.equal(s.ratio,avg===null?null:c[4]/avg);
 }
 for(const bad of [-1,10,1.5,NaN,Infinity])assert.equal(volumeSelection(bad),null);
});
test('price candles, volume bars and hitboxes share their aligned column centers',()=>{
 for(const width of [230,620])for(let i=0;i<10;i++)assert.equal(columnCenter(i,12,width),12+(i+.5)*width/10);
 const html=readFileSync(new URL('volume-practice.component.html',root),'utf8');
 assert.match(html,/class="micro-candle volume-price-body" \[attr.x\]="X\(\$index\)-candleW\/2"/);
 assert.match(html,/class="volume-bar" \[attr.x\]="X\(\$index\)-candleW\/2"/);
 assert.match(html,/class="volume-hitbox" \[attr.x\]="X\(\$index\)-slotW\/2"/);
 assert.match(html,/role="button" tabindex="0"/);
 assert.match(html,/\(keydown\)="onKey\(\$event,\$index\)"/);
 assert.match(html,/<select class="volume-select"/);
});
test('all locales avoid interpreting volume alone as prediction; state handles each selection and reset',()=>{
 for(const copy of Object.values(volumeCopy)){assert.ok(copy.context.length>30);assert.ok(copy.correct.length>20);assert.ok(copy.retry.length>20);}
 const source=readFileSync(new URL('volume-practice.component.ts',root),'utf8');
 const ast=ts.createSourceFile('volume-practice.component.ts',source,ts.ScriptTarget.Latest,true);
 const cls=ast.statements.find(s=>ts.isClassDeclaration(s));
 const member=name=>cls.members.find(m=>m.name?.getText(ast)===name).getText(ast);
 const Harness=new Function('volumeSelection',ts.transpileModule('class Harness{'+['choose','reset','onKey'].map(member).join('\n')+'}',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';return Harness;')(volumeSelection);
 let current=null;const h=new Harness();h.selectedIndex={set:v=>current=v};
 for(let i=0;i<10;i++){h.choose(i);assert.equal(current,i);}
 h.choose(-1);assert.equal(current,9);
 h.onKey({key:'Enter',preventDefault(){}},6);assert.equal(current,6);
 h.onKey({key:' ',preventDefault(){}},3);assert.equal(current,3);
 h.reset();assert.equal(current,null);
});
