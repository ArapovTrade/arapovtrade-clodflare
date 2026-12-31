import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const common=['library-knowledge-map#learning-route-volume','order-types#topic-03','how-to-trade-false-breakout#practice','market-microstructure#topic-04','how-to-use-trading-volume#section-5','wyckoff-method#topic-06','how-losing-streak-affects-trading-capital#section-4','platforms-broker#topic-03','trading-practice#practice-free-analysis'];
const ruOnly=['trading-for-beginners#topic-02','how-leverage-affects-trading-results#reading','chart-reading#topic-04','chart-patterns#topic-07','how-to-calculate-position-size-and-risk#reading','trading-system#topic-08'];
test('course teaching links stay within the localized library; social channel remains',()=>{
 const sitemap=readFileSync('public/sitemap.xml','utf8');
 for(const lang of ['ru','uk','en']){
  const s=readFileSync('src/app/'+lang+'-module/'+lang+'-home/'+lang+'-trading/fourty-five-'+lang+'-artickle/home-'+lang+'-fourty-five/home-'+lang+'-fourty-five.component.html','utf8');
  assert.doesNotMatch(s,/youtube\.com\/watch|youtu\.be\//i);
  assert.match(s,/youtube\.com\/@arapovtrade/);
  const parts=new Set([...s.matchAll(/data-course-part="([^"]+)"/g)].map(m=>m[1]));
  assert.equal(parts.size,33);assert.ok(parts.has('roadmap'));
  for(const slug of [...common,...(lang==='ru'?ruOnly:[])]){
   const path='/'+lang+'/freestudying/'+slug;
   assert.ok(s.includes('href="'+path+'"'),path);
   assert.ok(sitemap.includes('https://arapovtrade.com'+path.split('#')[0]),path);
  }
 }
});
