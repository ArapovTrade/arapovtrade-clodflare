import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('home primary button opens the interactive course and the routes card opens routes; the lower CTA links directly to the localized stop-loss study', () => {
 const locales = [
  ['ru','src/app/ru-module/ru-home/ru-crypto/ru-crypto-homepage/ru-crypto-homepage.component.html','Как ставить стоп-лосс'],
  ['uk','src/app/mainpage/mainpage.component.html','Як ставити стоп-лос'],
  ['en','src/app/en-module/en-home/en-crypto/en-crypto-homepage/en-crypto-homepage.component.html','How to place a stop-loss'],
 ];
 const sitemap=readFileSync('public/sitemap.xml','utf8');
 for (const [lang,file,label] of locales) {
  const html=readFileSync(file,'utf8'), lower=html.slice(html.indexOf('id="choseTheWay"'));
  const primary=html.match(/<a\s+style="cursor: pointer;"\s+routerLink="([^"]+)"\s*>\s*<span\s+class="pochaty-navchannya"/)?.[1];
  assert.equal(primary,'/'+lang+'/freestudying/freeeducation',lang);
  const cards=html.slice(html.indexOf('class="open-ecosystem_cards"'),html.indexOf('id="choseTheWay"'));
  assert.ok(cards.includes('href="/'+lang+'/freestudying/library-knowledge-map#learning-routes"'),lang);
  assert.doesNotMatch(cards,/youtube\.com\/@ArapovTrade/,lang);
  const cta=lower.match(/<a\b[^>]*class="btn-section-one gradient-block-blue"[^>]*>[\s\S]*?<\/a>/)?.[0];
  assert.ok(cta,lang);
  assert.ok(cta.includes('routerLink="/'+lang+'/freestudying/how-to-place-stop-loss"'),lang);
  assert.ok(cta.includes('>'+label+'</span>'),lang);
  assert.doesNotMatch(cta,/fragment=/,lang);
  assert.ok(sitemap.includes('<loc>https://arapovtrade.com/'+lang+'/freestudying/how-to-place-stop-loss</loc>'),lang);
 }
});
