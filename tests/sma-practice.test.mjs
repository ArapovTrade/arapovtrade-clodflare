import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const exports={};new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/course-sma-practice/sma-practice.model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {closes,periods,firstBar,startBar,smaAt,smaSeries,graph,xAt,yAt,closePath,meanPath}=exports;
test('SMA uses exactly N consecutive closes including current bar, all periods and indices',()=>{
 for(const p of periods)for(let i=0;i<closes.length;i++){
  const actual=smaAt(closes,i,p);
  if(i<p-1)assert.equal(actual,null);
  else{const expected=closes.slice(i-p+1,i+1).reduce((a,b)=>a+b,0);assert.equal(actual.sum,expected);assert.equal(actual.mean,expected/p);assert.equal(actual.firstIndex,i-p+1);assert.equal(actual.close,closes[i]);}
 }
});
test('known mean and sharp move: longer period changes less immediately',()=>{
 assert.equal(smaAt([1,2,3,4,5,6],4,5).mean,3);
 assert.equal(smaAt([1,2,3,4,5,6],5,5).mean,4);
 const drop=24;assert.ok(closes[drop-1]-closes[drop]>20);
 const moves=periods.map(p=>Math.abs(smaAt(closes,drop,p).mean-smaAt(closes,drop-1,p).mean));
 assert.ok(moves[0]>moves[1]&&moves[1]>moves[2]);
});
test('future values cannot affect selected SMA or displayed chart series',()=>{
 for(const p of periods)for(let i=firstBar;i<closes.length;i++){
  const changed=closes.map((v,k)=>k>i?9999:v);assert.deepEqual(smaAt(closes,i,p),smaAt(changed,i,p));assert.deepEqual(smaSeries(closes,p,i),smaSeries(changed,p,i));
  assert.equal(smaSeries(closes,p,i).at(-1).index,i);assert.equal(meanPath(p,i).split(' ').length,i-p+2);assert.equal(closePath(i).split(' ').length,i+1);
 }
});
test('fixed chart axis and adequate warm-up for every selectable bar',()=>{
 assert.equal(firstBar,19);assert.ok(startBar>=firstBar&&startBar<closes.length);assert.ok(closes.length>startBar);
 for(const p of periods){assert.ok(smaAt(closes,firstBar,p));for(const v of smaSeries(closes,p,closes.length-1))assert.ok(yAt(v.mean)>=graph.top&&yAt(v.mean)<=graph.bottom);}
 assert.equal(xAt(0),graph.left);assert.equal(xAt(closes.length-1),graph.right);assert.equal(yAt(graph.max),graph.top);assert.equal(yAt(graph.min),graph.bottom);
});
test('invalid selected bars and non-finite prices do not generate a mean',()=>{
 assert.equal(smaAt(closes,-1,5),null);assert.equal(smaAt(closes,closes.length,5),null);assert.equal(smaAt(closes,1.5,5),null);assert.equal(smaAt([1,2,3,4,NaN],4,5),null);
});
