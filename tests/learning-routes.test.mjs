import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = readFileSync(root+'src/app/learning/learning-routes.data.ts','utf8');
const routes = JSON.parse(data.match(/export const learningRoutes: readonly LearningRoute\[\] = ([\s\S]*?);\nexport const courseChapterTitles/)[1]);
const titles = JSON.parse(data.match(/export const courseChapterTitles: Readonly<Record<string, LocalizedText>> = ([\s\S]*?);\nexport const learningUnitIds/)[1]);
const key = token => token.startsWith('#') ? 'course:'+token.slice(1) : 'article:'+token.split('@')[0];
const tokens = routes.flatMap(r => r.modules.flatMap(m => m.tokens));
const slugs = new Set(tokens.filter(t=>!t.startsWith('#')).map(t=>t.split('@')[0]));
const chapterIds = new Set(tokens.filter(t=>t.startsWith('#')).map(t=>t.slice(1)));
const languages = ['ru','uk','en'];
const sitemap = readFileSync(root+'public/sitemap.xml','utf8');
const pages = [...sitemap.matchAll(/<loc>https:\/\/arapovtrade\.com\/(ru|uk|en)\/freestudying\/([^<]+)<\/loc>/g)];
test('all ten guides cover every existing learning article and all 32 chapters', () => {
  assert.equal(routes.length,10);
  const excluded = new Set(['about','arapov-tradingview-ideas-6-years','freeeducation','library-knowledge-map','trading-practice','trading-strategies']);
  // Applied indicator research supplements rather than replaces the 86 theory units.
  for (const slug of ["sma-trading-strategy", "rsi-trading-strategy", "macd-trading-strategy", "bollinger-bands-trading-strategy", "donchian-channel-trading-strategy", "ema-trading-strategy", "stochastic-trading-strategy", "cci-trading-strategy", "dmi-adx-trading-strategy", "supertrend-trading-strategy", "parabolic-sar-trading-strategy", "ichimoku-trading-strategy", "stochastic-rsi-trading-strategy", "williams-r-trading-strategy", "awesome-oscillator-trading-strategy"]) excluded.add(slug);
  // New applied studies supplement the existing theoretical inventory.
  for (const slug of ["how-to-filter-false-trading-signals", "how-to-trade-trend-pullbacks", "how-to-trade-sideways-market", "how-to-combine-indicators-in-trading-system", "how-leverage-affects-trading-results", "how-averaging-affects-trading-results", "how-to-reenter-after-stop-loss", "how-losing-streak-affects-trading-capital", "how-to-use-ai-in-trading"]) excluded.add(slug);
  // New applied studies supplement the existing theoretical inventory.
  for (const slug of ["how-to-use-trading-volume", "how-to-use-effort-and-result", "how-to-trade-spring-upthrust"]) excluded.add(slug);
  // New applied studies supplement the existing theoretical inventory.
  for (const slug of ["how-to-use-liquidity-in-trading", "how-to-trade-liquidity-sweep", "how-to-use-order-block", "how-to-trade-fair-value-gap", "how-to-use-bos-choch"]) excluded.add(slug);
  // New applied studies supplement the existing theoretical inventory.
  for (const slug of ["how-to-use-support-resistance-levels", "how-to-trade-with-trend", "how-to-trade-breakout", "how-to-trade-false-breakout", "how-to-use-level-retest", "how-to-use-chart-patterns", "how-to-use-fibonacci-levels", "how-to-use-elliott-waves", "how-to-use-candlestick-patterns", "how-to-use-price-action"]) excluded.add(slug);
  // Risk management research is optional and does not expand the required learning inventory.
  for (const slug of ["how-to-place-stop-loss", "how-to-choose-take-profit", "how-to-manage-a-trade", "how-to-calculate-position-size-and-risk"]) excluded.add(slug);
  const unique = new Set(tokens.map(key));
  assert.equal(unique.size,118);
  assert.equal(slugs.size,86);
  assert.equal(chapterIds.size,32);
  assert.equal(new Set(routes.map(r=>r.id)).size,10);
  assert.deepEqual([...chapterIds].sort(),Object.keys(titles).sort());
  for(const lang of languages){
    const theory = pages.filter(p=>p[1]===lang).map(p=>p[2]).filter(x=>!excluded.has(x)&&!x.startsWith('trading-faq'));
    assert.deepEqual([...slugs].sort(),theory.sort(),lang);
    const source = root+'src/app/'+(lang==='ru'?'ru-module/ru-home/ru-trading':lang==='uk'?'uk-module/uk-home/uk-trading':'en-module/en-home/en-trading')+'/fourty-five-'+lang+'-artickle/home-'+lang+'-fourty-five/home-'+lang+'-fourty-five.component.html';
    const course = readFileSync(source,'utf8');
    const ids = [...course.matchAll(/<h2[^>]*id="([^"]+)"/g)].map(x=>x[1]).filter(x=>x!=='roadmap');
    assert.deepEqual([...chapterIds].sort(),ids.sort(),lang);
    for(const id of chapterIds) assert.ok(titles[id][lang],id);
  }
  for(const route of routes){
    const units=route.modules.flatMap(m=>m.tokens.map(key));
    assert.equal(new Set(units).size,units.length,route.id);
    for(const lang of languages){
      assert.ok(route.title[lang] && route.summary[lang]);
      for(const module of route.modules) assert.ok(module.title[lang]);
    }
  }
});
test('all existing route targets and anchors are present in prerendered HTML when a build exists', () => {
  const build = root+'dist/project-arapov/browser/';
  if (!existsSync(build+'ru/freestudying/library-knowledge-map/index.html')) return;
  for(const lang of languages){
    const prefix=build+lang+'/freestudying/';
    for(const token of tokens){
      const [slug,fragment] = token.startsWith('#')?['freeeducation',token.slice(1)]:token.split('@');
      const file=prefix+slug+'/index.html';
      assert.ok(existsSync(file),file);
      if(fragment)assert.ok(readFileSync(file,'utf8').includes('id="'+fragment+'"'),file+'#'+fragment);
    }
  }
});


test('route selection suppresses browser scroll anchoring only on the interactive learning map', () => {
  const styles = readFileSync(root+'src/app/learning/learning.scss','utf8');
  assert.match(styles, /@media\(scripting:enabled\)\{html:has\(\.learning-panel\)\{overflow-anchor:none\}\}/);
});


test('all 87 library and course pages per language use the compact author label', () => {
  const build = root+'dist/project-arapov/browser/';
  if (!existsSync(build+'ru/freestudying/library-knowledge-map/index.html')) return;
  for (const lang of languages) for (const slug of [...slugs, 'freeeducation']) {
    const html = readFileSync(build+lang+'/freestudying/'+slug+'/index.html','utf8');
    const label = lang === 'en' ? 'Author:' : 'Автор:';
    assert.match(html, new RegExp('class="article-author-compact"[^>]*><em[^>]*>'+label+'</em>'), lang+'/'+slug);
    assert.doesNotMatch(html, /class="article-author-compact"[^>]*><em[^>]*>(Об авторе:|Про автора:|About the author:)/);
  }
});


test('browser DOM enhancements wait for initial application stability and a render frame', () => {
  const component = readFileSync(root+'src/app/app.component.ts','utf8');
  const constructor = component.slice(component.indexOf('  constructor('), component.indexOf('  langFAQ'));
  const stable = constructor.indexOf('this.applicationRef.isStable.pipe(filter(Boolean), take(1), takeUntil(this.destroy$))');
  const frame = constructor.indexOf('view.requestAnimationFrame(');
  const learning = constructor.indexOf('this.stopLearning = installLibraryScope(');
  const links = constructor.indexOf('this.stopLinkTargets = installLinkTargets(');
  assert.ok(0 <= stable && stable < frame && frame < learning && learning < links);
  assert.doesNotMatch(component, /import .*LearningProgressService|import .*installLearningControls|import .*installReadingResume/);
  const scope = readFileSync(root+'src/app/learning/library-scope.ts','utf8');
  assert.match(scope, /if \(disposed \|\| !inLibrary\(\)\)/);
  assert.match(scope, /import\('.\/library-runtime'\)/);
  const runtime = readFileSync(root+'src/app/learning/library-runtime.ts','utf8');
  assert.ok(runtime.indexOf('progress.init()') < runtime.indexOf('const stopControls = installLearningControls('));
  assert.match(runtime, /progress\.suspend\(\)/);
  assert.match(component, /if \(this\.learningFrame !== undefined\) this\.document\.defaultView\?\.cancelAnimationFrame\(this\.learningFrame\)/);
});

test('core prerequisites precede practice and optional units keep their library keys',()=>{
  const prerequisites={
    beginner:['#demoschet','#ordertypes','can-you-make-money-trading-on-your-phone@topic-03','#size','#demo'],
    markets:['#spredLotLongShort','#ordertypes','market-microstructure'],
    price:['support-and-resistance-levels@topic-01','#pcl','#reversals'],
    volume:['#effort','#wyckoff-large-capital','wyckoff-method'],
    system:['#system','#entry','#math','#tradingJournal','#demo'],
    expectations:['#math','prop-trading','copy-trading','telegram-trading-signals','ai-in-trading']
  };
  for(const [id,order] of Object.entries(prerequisites)){
    const lessons=routes.find(r=>r.id===id).modules.filter(m=>!m.optional).flatMap(m=>m.tokens);
    assert.deepEqual(lessons.filter(t=>order.includes(t)),order,id);
  }
  const optional=routes.flatMap(r=>r.modules.filter(m=>m.optional).flatMap(m=>m.tokens.map(key)));
  assert.deepEqual(optional.sort(),['memecoins','solana-guide','why-beginner-traders-lose-money','xrp-ripple'].map(key));
});
