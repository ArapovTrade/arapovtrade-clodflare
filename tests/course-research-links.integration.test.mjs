import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HtmlParser } from '@angular/compiler';
import {activeChildren} from './helpers/course-template.mjs';
const attr=(node,key)=>node.attrs?.find(item=>item.name===key)?.value;
const cls=(node,name)=>(attr(node,'class')||'').split(/\s+/).includes(name);
function* all(nodes){for(const node of nodes){yield node;if(node.children)yield* all(node.children);}}
const parts=['ta','phases','pcl','reversals','strength','volume','working-with-levels','wyckoff','effort','entry','size','indicatorsInTrading','system','howToLeave'];
test('optional research precedes each existing practice/self-check without altering course structure',()=>{
 for(const lang of ['ru','uk','en']){
  const file='src/app/'+lang+'-module/'+lang+'-home/'+lang+'-trading/fourty-five-'+lang+'-artickle/home-'+lang+'-fourty-five/home-'+lang+'-fourty-five.component.html';
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file);assert.equal(parsed.errors.length,0);
  const nodes=[...all(parsed.rootNodes)];
  const chapters=nodes.filter(n=>attr(n,'data-course-part')&&attr(n,'data-course-part')!=='roadmap');
  assert.equal(chapters.length,32);
  const lists=nodes.filter(n=>n.name==='app-research-learning-list');assert.equal(lists.length,parts.length);
  for(const part of parts){
   const chapter=chapters.find(n=>attr(n,'data-course-part')===part);
   const body=chapter.children.find(n=>cls(n,'course-chapter-body')),content=activeChildren(body.children);
   const list=content.filter(n=>n.name==='app-research-learning-list');assert.equal(list.length,1);
   assert.equal(attr(list[0],'lang'),lang);assert.equal(attr(list[0],'chapter'),part);assert.equal(attr(list[0],'context'),'course');
   const first=content.find(n=>/^app-course-/.test(n.name)||n.name==='app-chart-reading-trainer'||cls(n,'course-practice')||cls(n,'course-selfcheck')||cls(n,'course-return-nav'));
   assert.ok(first);assert.ok(content.indexOf(list[0])<content.indexOf(first));
   assert.ok(content.slice(content.indexOf(list[0])+1).some(n=>cls(n,'course-selfcheck')));
   assert.ok(content.slice(content.indexOf(list[0])+1).some(n=>cls(n,'course-return-nav')));
  }
 }
});
