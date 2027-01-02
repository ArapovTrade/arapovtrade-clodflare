import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('responsive course preview reserves intrinsic dimensions without loading its image',()=>{
 const css=read('src/app/course/interactive-course-launch.component.scss'),html=read('src/app/course/interactive-course-launch.component.html');
 assert.match(css,/\.course-preview picture\{[^}]*aspect-ratio:1180\/720/);
 assert.match(css,/@media\(max-width:766px\)\{\.course-preview picture\{aspect-ratio:390\/760/);
 assert.match(css,/\.course-preview picture>img\{[^}]*position:absolute[^}]*height:100%/);
 assert.doesNotMatch(css,/\.course-preview img\{aspect-ratio:auto/);
 assert.match(html,/loading="eager" fetchpriority="high"/);
 assert.match(html,/-mobile-2x\.webp 2x/);
 for(const lang of ['ru','uk','en'])assert(existsSync('public/assets/interactive-course/preview-v5-'+lang+'-mobile-2x.webp'));
});
test('course mobile LCP preload matches the only picture source and does not prefetch the desktop preview or market data',()=>{
 const server=read('src/app/app.module.server.ts');
 const fn=server.slice(server.indexOf('function preloadCoursePreview'),server.indexOf('// Insert the article'));
 assert.match(fn,/\.course-preview source\[media\]\[srcset\]/);
 assert.match(fn,/setAttribute\('media', media\)/);assert.match(fn,/setAttribute\('imagesrcset', candidates\)/);
 assert.match(fn,/setAttribute\('fetchpriority', 'high'\)/);
 assert.doesNotMatch(fn,/setAttribute\('href'/);
 for(const lang of ['ru','uk','en']){
  const p='dist/project-arapov/browser/'+lang+'/freestudying/freeeducation/index.html';
  if(!existsSync(p))continue;
  const doc=read(p),head=doc.slice(0,doc.indexOf('</head>'));
  const tags=[...head.matchAll(/<link[^>]+imagesrcset="[^"]*preview-v5-[^"]+"[^>]*>/g)];
  assert.equal(tags.length,1,lang);
  assert.match(tags[0][0],/media="\(max-width: 766px\)"/);assert.match(tags[0][0],/-mobile-2x\.webp 2x/);
 }
});
test('practice breadcrumb retains a single stable line while fonts load without clipping navigable links',()=>{
 const css=read('src/app/practice/practice-page.component.scss');
 assert.match(css,/\.practice-page \.practice-crumb\{[^}]*flex-wrap:nowrap[^}]*white-space:nowrap/);
 assert.match(css,/\.practice-crumb>a,\.practice-page \.practice-crumb>span:not\(:last-child\)\{flex:0 0 auto/);
 assert.match(css,/\.practice-crumb>span:last-child\{[^}]*min-width:0[^}]*text-overflow:ellipsis/);
});
