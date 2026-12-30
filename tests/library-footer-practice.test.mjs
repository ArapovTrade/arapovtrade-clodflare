import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('localized library footer links directly to the workshop while retaining the course and learning routes',()=>{
 const sitemap=readFileSync('public/sitemap.xml','utf8');
 for(const [lang,file,label] of [
 ['ru','src/app/ru-module/ru-home/ru-blog/cover-ru/cover-ru.component.html','Практикум'],
 ['uk','src/app/uk-module/uk-home/ukblog/cover/cover.component.html','Практикум'],
 ['en','src/app/en-module/en-home/eu-blog/cover-en/cover-en.component.html','Trading Practice']]){
  const source=readFileSync(file,'utf8');
  const footer=source.slice(source.indexOf('<footer'),source.indexOf('</footer>'));
  const url='/'+lang+'/freestudying/trading-practice';
  assert.equal(footer.split('routerLink="'+url+'"').length,2,lang);
  assert.ok(footer.includes('>'+label+'</a'),lang);
  assert.ok(!footer.includes('/freestudying/trading-for-beginners'),lang);
  assert.ok(footer.includes('/freestudying/freeeducation'),lang);
  assert.ok(footer.includes('/freestudying/library-knowledge-map'),lang);
  assert.ok(sitemap.includes('<loc>https://arapovtrade.com'+url+'</loc>'),lang);
 }
});
