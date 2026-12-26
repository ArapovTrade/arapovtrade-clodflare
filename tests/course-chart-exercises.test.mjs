import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import ts from 'typescript';
import {HtmlParser} from '@angular/compiler';
const exp={};
new Function('exports',ts.transpileModule(fs.readFileSync('src/app/course/chart-exercise.data.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exp);
const {chartExercises,pointMatches,scorePoints}=exp;
const values=Object.values(chartExercises);
const attrs=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
function* nodes(list){for(const n of list){yield n;if(n.children)yield* nodes(n.children)}}
test('six separate historic exercises use actual local author frames with bounded crops and source links',()=>{
 assert.equal(values.length,6);assert.equal(new Set(values.map(x=>x.chapter)).size,6);assert.equal(new Set(values.map(x=>x.reviewId)).size,6);
 const replay=fs.readFileSync('src/app/practice/replay/historical-replay-source.data.ts','utf8');
 for(const e of values){
  assert.ok(!replay.includes(e.reviewId),e.reviewId);
  assert.equal(new URL(e.url).protocol,'https:');
  assert.ok(/(^|\.)tradingview\.com$/.test(new URL(e.url).hostname));
  assert.ok(e.url.includes('/'+e.reviewId+'-'));
  for(const f of [e.initial,e.author]){
   assert.ok(fs.existsSync('public/assets/tv/moments/'+f.file),f.file);
   assert.ok(f.file.startsWith(e.reviewId+'-'));
   const x=f.crop[0],y=f.crop[1],w=f.crop[2],h=f.crop[3];
   assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=f.width&&y+h<=f.height);
  }
  for(const l of ['ru','uk','en']){
   assert.ok(e.copy[l].title&&e.copy[l].prompt&&e.copy[l].explanation);
   if(e.areas)assert.equal(e.copy[l].steps.length,e.areas.length);
   else assert.ok(e.correct>=0&&e.correct<e.copy[l].options.length);
  }
  for(const a of e.areas??[]){
   const [x,y,w,h]=e.initial.crop;
   assert.ok(a.x>=x&&a.y>=y&&a.x+a.w<=x+w&&a.y+a.h<=y+h);
   assert.ok(a.w>0&&a.h>0);
  }
 }
});
test('points accept reference areas, reject wrong price/position and score each required mark once',()=>{
 for(const e of values.filter(x=>x.areas)){
  const correct=e.areas.map(a=>({x:a.x+a.w/2,y:a.y+a.h/2}));
  assert.equal(scorePoints(e.areas,correct),e.areas.length);
  assert.equal(scorePoints(e.areas,[...correct].reverse()),e.areas.length);
  assert.equal(scorePoints(e.areas,[correct[0],correct[0]]),1);
  assert.equal(scorePoints(e.areas,[]),0);
  for(const [i,a] of e.areas.entries()){
   assert.equal(pointMatches(a,correct[i]),true);
   assert.equal(pointMatches(a,{x:a.x,y:a.y-1}),false);
   assert.equal(pointMatches(a,{x:NaN,y:a.y}),false);
   assert.equal(pointMatches(a,{x:a.x-1,y:a.y}),a.kind==='level');
  }
 }
});
test('each exercise appears once only inside the intended chapter in each language',()=>{
 for(const l of ['ru','uk','en']){
  const file=`src/app/${l}-module/${l}-home/${l}-trading/fourty-five-${l}-artickle/home-${l}-fourty-five/home-${l}-fourty-five.component.html`;
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file);assert.equal(parsed.errors.length,0);const all=[...nodes(parsed.rootNodes)];
  assert.equal(all.filter(n=>n.name==='app-course-chart-exercise').length,6);
  for(const e of values){
   const part=all.find(n=>attrs(n,'data-course-part')===e.chapter);
   const inst=[...nodes(part.children)].filter(n=>n.name==='app-course-chart-exercise');
   assert.equal(inst.length,1);
   assert.equal(attrs(inst[0],'exerciseId'),e.id);
   assert.equal(attrs(inst[0],'lang'),l);
  }
 }
});

test("range accepts either ordering, including the two boundary placements reported by the learner",()=>{
 const e=chartExercises.range;
 const resistance={x:1010,y:341};
 const support={x:1010,y:501};
 assert.equal(scorePoints(e.areas,[resistance,support]),2);
 assert.equal(scorePoints(e.areas,[support,resistance]),2);
});
