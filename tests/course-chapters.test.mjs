import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HtmlParser } from '@angular/compiler';
import {activeChildren} from './helpers/course-template.mjs';
const paths = {
 ru:'src/app/ru-module/ru-home/ru-trading/fourty-five-ru-artickle/home-ru-fourty-five/home-ru-fourty-five.component.html',
 uk:'src/app/uk-module/uk-home/uk-trading/fourty-five-uk-artickle/home-uk-fourty-five/home-uk-fourty-five.component.html',
 en:'src/app/en-module/en-home/en-trading/fourty-five-en-artickle/home-en-fourty-five/home-en-fourty-five.component.html',
};
const ids = 'roadmap start terminal demoschet spredLotLongShort ordertypes levarage ta phases pcl reversals strength volume working-with-levels wyckoff effort wyckoff-large-capital entry psychology size fear cognitivebiases reducingbias indicatorsInTrading fundamentalAnalysis system howToLeave math mistakes chooseTheBroker exchange-trade demo tradingJournal'.split(' ');
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
const cls=(n,c)=>(attr(n,'class')||'').split(/\s+/).includes(c);
function* all(nodes){for(const n of nodes){yield n;if(n.children)yield* all(n.children)}}

test('course keeps 32 lessons plus the roadmap in native disclosure sections with unchanged direct anchors',()=>{
 for (const [lang,file] of Object.entries(paths)){
  const src=fs.readFileSync(file,'utf8'),parsed=new HtmlParser().parse(src,file);assert.equal(parsed.errors.length,0);
  const nodes=[...all(parsed.rootNodes)],parts=nodes.filter(n=>n.name==='details'&&cls(n,'course-chapter')&&attr(n,'data-course-part'));
  assert.equal(parts.length,33);assert.deepEqual(parts.map(n=>attr(n,'data-course-part')),ids);
  for (const [index,part] of parts.entries()){
   assert.equal(attr(part,'name'),'course-chapters');assert.equal(attr(part,'open'),undefined);
   const summary=part.children.find(n=>n.name==='summary'),body=part.children.find(n=>n.name==='div'&&cls(n,'course-chapter-body'));
   assert.ok(summary&&body);assert.equal(attr(summary.children.find(n=>n.name==='h2'),'id'),ids[index]);
   assert.equal(nodes.filter(n=>attr(n,'id')===ids[index]).length,1);
   assert.equal([...all(body.children)].filter(n=>n.name==='details'&&cls(n,'course-selfcheck')).length,ids[index]==='wyckoff-large-capital'?0:1);
   const nav=body.children.find(n=>n.name==='nav'&&cls(n,'course-return-nav'));assert.ok(nav);
   const links=[...all(nav.children)].filter(n=>n.name==='a').map(n=>attr(n,'href'));
   assert.deepEqual(links,[`/${lang}/freestudying/freeeducation#course-contents`,`/${lang}/freestudying/library-knowledge-map#learning-routes`]);
   assert.ok(body.children.length>3,'article text is rendered in HTML, not deferred');
  }
 }
});
test('course progress controls stay in chapter content rather than inside clickable headings',()=>{
 const s=fs.readFileSync('src/app/learning/learning-controls.ts','utf8');assert.match(s,/heading\.closest\('details\.course-chapter'\)\?\.querySelector\('\.course-chapter-body'\)/);assert.match(s,/chapterNav\.before\(marker\)/);
});

test('eight visually independent modules contain every lesson once, in configurable methodology order',()=>{
 const modules=JSON.parse(fs.readFileSync('src/app/course/course-modules.json','utf8'));assert.equal(modules.length,8);assert.equal(new Set(modules.flatMap(m=>m.chapters)).size,32);
 for(const [lang,file] of Object.entries(paths)){
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file),nodes=[...all(parsed.rootNodes)],cards=nodes.filter(n=>n.name==='details'&&cls(n,'course-module'));assert.equal(cards.length,8);
  for(const [i,card] of cards.entries()){
   const m=modules[i];assert.equal(attr(card,'data-course-module'),m.id);assert.equal(attr(card,'id'),'course-module-'+m.id);assert.equal(attr(card,'open'),undefined);
   assert.deepEqual([...all(card.children)].filter(n=>n.name==='details'&&cls(n,'course-chapter')&&attr(n,'data-course-part')).map(n=>attr(n,'data-course-part')),m.chapters);
   const footer=[...all(card.children)].find(n=>cls(n,'course-module-footer'));
   const first=ids.indexOf(m.chapters[0]),last=ids.indexOf(m.chapters.at(-1));
   const prefix={ru:'Разделы',uk:'Розділи',en:'Lessons'}[lang];
   const extra=m.id==='practice'?{ru:' + тренажёр',uk:' + тренажер',en:' + simulator'}[lang]:'';
   assert.equal(footer.children[0].children[0].value,`${prefix} ${String(first).padStart(2,'0')}–${String(last).padStart(2,'0')}${extra}`);
   assert.equal(footer.children[1].children[0].value,`0 / ${m.chapters.length}`);
  }
  assert.equal(nodes.filter(n=>n.name==='details'&&cls(n,'course-toc')).length,0);
 }
});

test('un-numbered simulator disclosure is in the practical module and separate from course progress',()=>{
 for(const [lang,file] of Object.entries(paths)){
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file),nodes=[...all(parsed.rootNodes)];
  const practice=nodes.find(n=>attr(n,'data-course-module')==='practice');
  const cards=[...all(practice.children)].filter(n=>cls(n,'course-trainer'));
  assert.equal(cards.length,1);
  assert.equal(attr(cards[0],'data-course-part'),undefined);
  assert.equal([...all(cards[0].children)].filter(n=>cls(n,'course-chapter-number')).length,0);
  const link=[...all(cards[0].children)].find(n=>cls(n,'course-trainer-link'));
  assert.equal(attr(link,'href'),`/${lang}/freestudying/trading-practice#practice-free-analysis`);
 }
});

test('final assignment is a separate, closed native disclosure after the modules and outside course progress',()=>{
 for(const [lang,file] of Object.entries(paths)){
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file);assert.equal(parsed.errors.length,0);
  const nodes=[...all(parsed.rootNodes)],final=nodes.filter(n=>attr(n,'aria-labelledby')==='course-final-task-title');
  assert.equal(final.length,1,lang);const task=final[0];
  assert.equal(task.name,'details');assert.equal(attr(task,'open'),undefined);assert.equal(attr(task,'name'),undefined);assert.equal(attr(task,'data-course-part'),undefined);
  const dashboard=nodes.find(n=>attr(n,'id')==='course-contents');assert.ok(dashboard);
  assert.ok(![...all(dashboard.children)].includes(task));assert.ok(nodes.indexOf(task)>nodes.indexOf(dashboard));
  assert.ok(task.children.find(n=>n.name==='summary'&&n.children.some(c=>attr(c,'id')==='course-final-task-title')));
  const body=task.children.find(n=>cls(n,'course-final-content'));assert.ok(body);
  assert.equal([...all(body.children)].filter(n=>n.name==='li').length,5);
  assert.ok([...all(body.children)].some(n=>attr(n,'href')===`/${lang}/freestudying/freeeducation#size`));
 }
});

test('course practice precedes all related archive links within the chapter',()=>{
 for(const [lang,file] of Object.entries(paths)){
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file);
  let checked=0;
  for(const part of [...all(parsed.rootNodes)].filter(n=>n.name==='details'&&cls(n,'course-chapter'))){
   const body=part.children.find(n=>cls(n,'course-chapter-body'));
   if(!body)continue;
   const children=activeChildren(body.children);
   const practice=children.filter(n=>['app-course-chart-exercise','app-chart-reading-trainer','app-course-micro-practice','app-course-market-practice'].includes(n.name)||cls(n,'course-practice-cta'));
   const links=children.filter(n=>cls(n,'course-practice'));
   if(practice.length&&links.length){
    checked++;
    assert.ok(practice.every(n=>children.indexOf(n)<children.indexOf(links[0])),lang+': '+attr(part,'data-course-part'));
    assert.ok(children.slice(children.indexOf(practice[0]),children.indexOf(links[0])).every(n=>practice.includes(n)));
   }
  }
  assert.equal(checked,9,lang);
 }
});

test('every module has a separate practice index with exact direct exercise links and no added progress unit',()=>{
 const counts=[3,5,7,6,3,1,2,1];
 for(const [lang,file] of Object.entries(paths)){
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file);assert.equal(parsed.errors.length,0);
  const nodes=[...all(parsed.rootNodes)],modules=nodes.filter(n=>n.name==='details'&&cls(n,'course-module'));
  const targets=nodes.filter(n=>attr(n,'data-course-practice-target')!==undefined&&n.name?.startsWith('app-'));assert.equal(targets.length,25);
  const visited=new Set();
  for(const [i,module] of modules.entries()){
   const members=[...all(module.children)],index=members.filter(n=>n.name==='details'&&cls(n,'course-practice-index'));
   assert.equal(index.length,1);assert.equal(attr(index[0],'open'),undefined);assert.equal(attr(index[0],'data-course-part'),undefined);
   assert.ok([...all(index[0].children)].some(n=>n.name==='img'&&attr(n,'src')==='/assets/img/content/course-module-chart.svg'));
   const links=[...all(index[0].children)].filter(n=>n.name==='a');
   assert.equal(links.length,counts[i]);
   for(const link of links){
    const href=attr(link,'href');assert.ok(!visited.has(href));visited.add(href);
    const coursePrefix=`/${lang}/freestudying/freeeducation#`;
    if(href.startsWith(coursePrefix)){
     const id=href.slice(coursePrefix.length),t=members.filter(n=>attr(n,'id')===id&&n.name?.startsWith('app-'));
     assert.equal(t.length,1);assert.equal(attr(t[0],'data-course-practice-target'),'');
     assert.equal(attr(link,'(click)'),`navigateTo('${id}', $event)`);
     assert.equal(new URL(href,'https://arapovtrade.com/').pathname,`/${lang}/freestudying/freeeducation`);
    }else assert.ok([ `/${lang}/freestudying/order-types#order-execution-trainer`, `/${lang}/freestudying/crypto-perpetuals-margin#leverage-trainer`, `/${lang}/freestudying/risk-management#deposit-trainer`].includes(href));
   }
  }
  assert.equal(visited.size,28);
  assert.deepEqual(new Set([...visited].filter(href=>href.startsWith(`/${lang}/freestudying/freeeducation#`)).map(href=>href.split('#')[1])),new Set(targets.map(t=>attr(t,'id'))));
 }
});

test('each course exercise has one deferred main branch and exact same-ID fallback branches',()=>{
 for(const [lang,file] of Object.entries(paths)){
  const parsed=new HtmlParser().parse(fs.readFileSync(file,'utf8'),file);assert.equal(parsed.errors.length,0);
  const bodies=[...all(parsed.rootNodes)].filter(n=>cls(n,'course-chapter-body'));
  const ids=new Set();
  for(const body of bodies){
   const direct=body.children.filter(n=>n.constructor.name==='Element'||n.constructor.name==='Block');
   for(let i=0;i<direct.length;i++){
    const block=direct[i];
    if(block.constructor.name!=='Block'||block.name!=='defer')continue;
    assert.deepEqual(block.parameters.map(p=>p.expression),['on viewport','hydrate on viewport']);
    const widgets=activeChildren(block.children);assert.equal(widgets.length,1);
    const widget=widgets[0];assert.ok(widget.name.startsWith('app-'));assert.equal(attr(widget,'data-course-practice-target'),'');
    const id=attr(widget,'id');assert.ok(id&&!ids.has(id));ids.add(id);assert.equal(attr(widget,'lang'),lang);
    const placeholder=direct[i+1],error=direct[i+2];
    assert.equal(placeholder?.constructor.name,'Block');assert.equal(placeholder.name,'placeholder');
    assert.equal(error?.constructor.name,'Block');assert.equal(error.name,'error');
    const [p]=activeChildren(placeholder.children),[e]=activeChildren(error.children);
    assert.equal(activeChildren(placeholder.children).length,1);assert.equal(activeChildren(error.children).length,1);
    for(const fallback of [p,e]){assert.equal(attr(fallback,'id'),id);assert.equal(attr(fallback,'data-course-practice-target'),'');}
    assert.equal(attr(p,'role'),'status');assert.equal(e.name,'button');assert.equal(attr(e,'type'),'button');assert.equal(attr(e,'(click)'),`retryPractice('${id}')`);
   }
  }
  assert.equal(ids.size,25,lang);
  const allTargets=[...all(parsed.rootNodes)].filter(n=>attr(n,'data-course-practice-target')!==undefined);
  assert.equal(allTargets.length,75,lang);
  for(const id of ids)assert.equal(allTargets.filter(n=>attr(n,'id')===id).length,3,lang);
 }
});


test('dehydrated exercise controls wait for activation only with scripting enabled',()=>{
 for(const file of Object.values(paths)){
  const css=fs.readFileSync(file.replace(/\.html$/,'.scss'),'utf8');
  assert.match(css, /@media \(scripting: enabled\) \{[\s\S]*\[data-course-practice-target\]\[ngh\][\s\S]*min-height: 48px;[\s\S]*> \* \{\s*visibility: hidden !important;[\s\S]*::before/);
 }
});
