import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {HtmlParser} from '@angular/compiler';
import {activeChildren} from './helpers/course-template.mjs';
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
const cls=(n,c)=>(attr(n,'class')||'').split(/\s+/).includes(c);
function* all(nodes){for(const n of nodes){yield n;if(n.children)yield* all(n.children)}}
test('pending orders and journal practice are unique and precede links and self-check in each language',()=>{
 for(const lang of ['ru','uk','en']){
  const file=`src/app/${lang}-module/${lang}-home/${lang}-trading/fourty-five-${lang}-artickle/home-${lang}-fourty-five/home-${lang}-fourty-five.component.html`;
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file);assert.equal(parsed.errors.length,0);
  const nodes=[...all(parsed.rootNodes)];
  for(const [part,kind,id] of [['ordertypes','pending','orders'],['tradingJournal','journal','review']]){
   const tag='app-course-'+kind+'-practice';
   assert.equal(nodes.filter(n=>n.name===tag).length,1);
   const chapter=nodes.find(n=>attr(n,'data-course-part')===part),body=chapter.children.find(n=>cls(n,'course-chapter-body')),content=activeChildren(body.children);
   const practice=content.find(n=>n.name===tag);assert.ok(practice);
   assert.equal(attr(practice,'lang'),lang);assert.equal(attr(practice,'id'),kind+'-practice-'+id);
   assert.ok(content.slice(content.indexOf(practice)+1).every(n=>cls(n,'course-practice')||cls(n,'course-practice-cta')||cls(n,'course-selfcheck')||cls(n,'course-final-task')||cls(n,'course-return-nav')));
   assert.ok(content.slice(content.indexOf(practice)+1).some(n=>cls(n,'course-selfcheck')));
  }
 }
});
