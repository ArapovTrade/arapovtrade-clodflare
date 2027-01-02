import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('responsive course preview reserves intrinsic dimensions without loading its image',()=>{
 const css=read('src/app/course/interactive-course-launch.component.scss'),html=read('src/app/course/interactive-course-launch.component.html');
 assert.match(css,/\.course-preview picture\{[^}]*aspect-ratio:1180\/720/);
 assert.match(css,/@media\(max-width:766px\)\{\.course-preview picture\{aspect-ratio:390\/760/);
 assert.match(css,/\.course-preview picture>img\{[^}]*position:absolute[^}]*height:100%/);
 assert.doesNotMatch(css,/\.course-preview img\{aspect-ratio:auto/);
 assert.match(html,/loading="eager" fetchpriority="high"/);
 assert.match(html,/-mobile-2x\.webp 2x/);
 assert.match(html,/<source type="image\/avif" media="\(max-width: 766px\)" sizes="calc\(100vw - 62px\)"/);
 for(const lang of ['ru','uk','en']){
  assert(existsSync('public/assets/interactive-course/preview-v5-'+lang+'-mobile-2x.webp'));
  for(const [width,fallback] of [[390,''],[624,'-2x'],[780,'-2x'],[1170,'-3x']]){
   const stem='public/assets/interactive-course/preview-v5-'+lang+'-mobile';
   const avif=stem+'-'+width+'w.avif';
   assert(existsSync(avif));assert.equal(readFileSync(avif).subarray(4,12).toString(),'ftypavif');
   assert(statSync(avif).size<statSync(stem+fallback+'.webp').size);
  }
 }
});
test('course mobile LCP preload matches the preferred typed picture source and does not prefetch the desktop preview or market data',()=>{
 const server=read('src/app/app.module.server.ts');
 const fn=server.slice(server.indexOf('function preloadCoursePreview'),server.indexOf('// Insert the article'));
 assert.match(fn,/\.course-preview source\[media\]\[srcset\]/);
 assert.match(fn,/setAttribute\('media', media\)/);assert.match(fn,/setAttribute\('imagesrcset', candidates\)/);
 assert.match(fn,/setAttribute\('imagesizes', sizes\)/);assert.match(fn,/setAttribute\('type', type\)/);
 assert.match(fn,/setAttribute\('fetchpriority', 'high'\)/);
 assert.doesNotMatch(fn,/setAttribute\('href'/);
 for(const lang of ['ru','uk','en']){
  const p=(process.env.COURSE_BUILD_DIR||'dist/project-arapov/browser')+'/'+lang+'/freestudying/freeeducation/index.html';
  if(!existsSync(p))continue;
  const doc=read(p),head=doc.slice(0,doc.indexOf('</head>'));
  const tags=[...head.matchAll(/<link[^>]+imagesrcset="[^"]*preview-v5-[^"]+"[^>]*>/g)];
  assert.equal(tags.length,1,lang);
  assert.match(tags[0][0],/media="\(max-width: 766px\)"/);assert.match(tags[0][0],/-mobile-624w\.avif 624w/);assert.match(tags[0][0],/imagesizes="calc\(100vw - 62px\)"/);assert.match(tags[0][0],/type="image\/avif"/);
  const avifSource=doc.match(/<source[^>]+type="image\/avif"[^>]+srcset="([^"]+)"[^>]*>/);
  assert(avifSource);assert.equal(tags[0][0].match(/imagesrcset="([^"]+)"/)?.[1],avifSource[1]);
 }
});
test('practice breadcrumb retains a single stable line while fonts load without clipping navigable links',()=>{
 const css=read('src/app/practice/practice-page.component.scss');
 assert.match(css,/\.practice-page \.practice-crumb\{[^}]*flex-wrap:nowrap[^}]*white-space:nowrap/);
 assert.match(css,/\.practice-crumb>a,\.practice-page \.practice-crumb>span:not\(:last-child\)\{flex:0 0 auto/);
 assert.match(css,/\.practice-crumb>span:last-child\{[^}]*min-width:0[^}]*text-overflow:ellipsis/);
});
