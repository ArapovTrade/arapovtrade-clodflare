import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
test('decorative sidebar art uses intrinsic dimensions, lazy loading and empty alt',()=>{
 const files=walk(new URL('src/app',root).pathname).filter(p=>p.endsWith('.html'));
 let count=0;
 for(const f of files){
  const tags=readFileSync(f,'utf8').match(/<img\b[^>]*banner-light\.jpg[^>]*>/gs)??[];
  for(const tag of tags){count++;assert.match(tag,/\balt=""/,f);assert.match(tag,/\bloading="lazy"/,f);assert.match(tag,/\bdecoding="async"/,f);assert.match(tag,/\bwidth="328"/,f);assert.match(tag,/\bheight="512"/,f);}
 }
 assert.ok(count>=229,count);
 const css=readFileSync(new URL('src/styles.scss',root),'utf8');
 assert.match(css,/\.main-container_side-bar_groups \.side-bar_groups-wrapper > \.banner > img\s*\{\s*object-fit:\s*cover !important/);
});
test('static headers add safe MIME and referrer policy without removing noindex',()=>{
 const h=readFileSync(new URL('public/_headers',root),'utf8');
 assert.match(h,/X-Content-Type-Options: nosniff/);
 assert.match(h,/Referrer-Policy: strict-origin-when-cross-origin/);
 assert.match(h,/\/index\.csr\n\s+X-Robots-Tag: noindex/);
 assert.match(h,/\/assets\/build-retention\.json\n\s+X-Robots-Tag: noindex/);
});

test('favicon uses square ICO variants and Apple touch icons are actual lightweight PNGs',()=>{
 const ico=readFileSync(new URL('public/favicon.ico',root));
 assert.equal(ico.readUInt16LE(0),0);
 assert.equal(ico.readUInt16LE(2),1);
 const count=ico.readUInt16LE(4),sizes=[];
 for(let i=0;i<count;i++){const w=ico[6+i*16]||256,h=ico[7+i*16]||256;assert.equal(w,h);sizes.push(w);}
 for(const size of [16,32,48,256])assert.ok(sizes.includes(size));
 assert.ok(ico.length<60000);
 for(const name of ['apple-touch-icon.png','apple-touch-icon-precomposed.png']){
  const png=readFileSync(new URL('public/'+name,root));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),180);assert.equal(png.readUInt32BE(20),180);
  assert.ok(png.length<25000);
 }
});

// The desktop panel follows the document, without a nested scrollbar.
test('desktop sidebar has ordinary document scrolling and no independent scroll area',()=>{
 const css=readFileSync(new URL('src/styles.scss',root),'utf8');
 const block=css.match(/@media \(min-width: 1201px\)\s*\{\s*\.main-container_side-bar_groups\s*\{([^}]+)\}/);
 assert.ok(block,'desktop sidebar rule');
 assert.match(block[1],/position:\s*relative !important/);
 assert.match(block[1],/top:\s*auto !important/);
 assert.match(block[1],/max-height:\s*none/);
 assert.match(block[1],/overflow:\s*visible/);
 assert.doesNotMatch(block[1],/overflow-y:\s*auto|scrollbar-width/);
});


test('research SVG browser cache applies only to content-addressed chart assets',()=>{
  const headers=readFileSync('public/_headers','utf8');
  assert.match(headers,/\/assets\/img\/indicator-research\/\*\.svg\n\s+Cache-Control: public, max-age=2592000, immutable/);
  assert.match(headers,/\/assets\/img\/applied-research\/\*\.svg\n\s+Cache-Control: public, max-age=2592000, immutable/);
  const immutablePaths = [...headers.matchAll(/^([^#\s][^\n]*)\n(?:[ \t]+[^\n]+\n)*?[ \t]+Cache-Control: public, max-age=2592000, immutable$/gm)].map(m => m[1]);
  const uiIcons = readdirSync('public/assets/ui-icons');
  for (const file of uiIcons) {
    const match=file.match(/^contact-([a-f0-9]{16})\.svg$/);
    assert.ok(match,'Decorative icon must have a content-addressed name');
    assert.equal(createHash('sha256').update(readFileSync(join('public/assets/ui-icons',file))).digest('hex').slice(0,16),match[1]);
    assert.ok(headers.includes('/assets/ui-icons/'+file+'\n  Cache-Control: public, max-age=2592000, immutable\n  X-Robots-Tag: noindex'));
  }
  assert.equal(uiIcons.length,1);
  assert.deepEqual(immutablePaths.sort(), ['/assets/img/applied-research/*.svg','/assets/img/indicator-research/*.svg','/assets/tv/data/*.json','/assets/faq-index/*.json','/assets/course-static/*.json','/assets/strategy-signals/*.svg','/assets/lab-modules/*.js','/assets/market-history/*.json','/chunk-*.js','/main-*.js','/polyfills-*.js','/styles-*.css','/assets/fonts/Lato/ArapovUI-v3-*.woff2','/assets/fonts/google-webfonts/webfonts-*.css','/assets/fonts/google-webfonts/adventpro/v33/*.woff2','/assets/fonts/google-webfonts/bigshouldersdisplay/v24/*.woff2','/assets/fonts/google-webfonts/geist/v5/*.woff2','/assets/fonts/google-webfonts/opensans/v44/*.woff2','/assets/fonts/google-webfonts/sora/v17/*.woff2',...uiIcons.map(file=>'/assets/ui-icons/'+file)].sort());
  assert.match(headers,/\/assets\/course-static\/\*\.json\n\s+X-Robots-Tag: noindex\n\s+Cache-Control: public, max-age=2592000, immutable/);
  assert.match(headers,/\/assets\/tv\/data\/\*\.json\n\s+X-Robots-Tag: noindex\n\s+Cache-Control: public, max-age=2592000, immutable/);
  for(const file of readdirSync('public/assets/course-static')){
    const match=file.match(/^(?:ru|uk|en)-([a-f0-9]{16})\.json$/);
    assert.ok(match,'Course asset must be content-addressed');
    assert.equal(createHash('sha256').update(readFileSync(join('public/assets/course-static',file))).digest('hex').slice(0,16),match[1]);
  }
  const config = JSON.parse(readFileSync('angular.json','utf8'));
  assert.equal(config.projects.projectArapov.architect.build.configurations.production.outputHashing,'all');
  assert.match(headers,/\/assets\/library-search\/\*\n\s+X-Robots-Tag: noindex\n\s+Cache-Control: public, max-age=0, must-revalidate/);
  const fileNames = readdirSync('public');
  assert.equal(fileNames.some(n => /^(?:main|chunk|polyfills)-.*\.js$|^styles-.*\.css$/.test(n)), false, 'No mutable public files may occupy hashed bundle routes');
  for(const dir of ['indicator-research','applied-research'])for(const file of readdirSync(join('public/assets/img',dir)).filter(x=>x.endsWith('.svg'))){
    const match=file.match(/([a-f0-9]{16,20})\.svg$/);
    assert.ok(match,dir+'/'+file+' must be content-addressed before immutable caching');
    assert.ok(createHash('sha256').update(readFileSync(join('public/assets/img',dir,file))).digest('hex').startsWith(match[1]),dir+'/'+file+' must match its immutable hash');
  }
});
