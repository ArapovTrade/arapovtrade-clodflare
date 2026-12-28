import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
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

// The desktop sticky panel must allow every link to be reached at laptop heights.
test('desktop sidebar is viewport-bounded, independently scrollable and leaves mobile layouts alone',()=>{
 const css=readFileSync(new URL('src/styles.scss',root),'utf8');
 const block=css.match(/@media \(min-width: 1201px\)\s*\{\s*\.main-container_side-bar_groups\s*\{([^}]+)\}/);
 assert.ok(block,'desktop sidebar rule');
 assert.match(block[1],/max-height:\s*calc\(100vh - 40px\)/);
 assert.match(block[1],/max-height:\s*calc\(100dvh - 40px\)/);
 assert.match(block[1],/overflow-y:\s*auto/);
 const directive=readFileSync(new URL('src/app/servises/library-sidebar.directive.ts',root),'utf8');
 assert.match(directive,/panel\.scrollHeight > panel\.clientHeight \+ 1/);
});
