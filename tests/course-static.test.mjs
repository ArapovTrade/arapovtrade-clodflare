import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {HtmlParser} from '@angular/compiler';
test('static course generation is exactly reversible, and all 34 chapter bodies and interactive templates remain',()=>{
 const audit=JSON.parse(execFileSync(process.execPath,['tools/build-course-static.mjs','--check'],{encoding:'utf8'}));
 assert.equal(audit.length,3);
 for(const a of audit){
  assert.equal(a.chapters,34);assert(a.staticBytes>100000);assert(a.runs>=34);
  const dir='src/app/'+a.lang+'-module/'+a.lang+'-home/'+a.lang+'-trading/fourty-five-'+a.lang+'-artickle/home-'+a.lang+'-fourty-five/';
  const original=fs.readFileSync(dir+'home-'+a.lang+'-fourty-five.component.html','utf8'),generated=fs.readFileSync(dir+'home-'+a.lang+'-fourty-five.component.render.html','utf8');
  const fragments=JSON.parse(fs.readFileSync('public/assets/course-static/'+a.lang+'-'+a.digest+'.json','utf8'));
  const rebuilt=generated.replace(/<div data-course-static="[a-z]+:(\d+)" class="course-static-fragment" style="display: contents"><\/div>/g,(_,id)=>fragments[id]);
  assert.equal(rebuilt,original);
  const parser=new HtmlParser();
  assert.equal(parser.parse(generated,dir).errors.length,0);
  for(const content of Object.values(fragments)) assert.doesNotMatch(content,/<(?:script|iframe|app-)|(?:^|\s)\([a-z]+\)=/i);
 }
});
