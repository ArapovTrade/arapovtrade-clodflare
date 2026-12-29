import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
const inv=JSON.parse(readFileSync('tests/applied-research-inventory.json','utf8'));
const locales=['ru','uk','en'],src='src/app/applied-studies',build='dist/project-arapov/browser';
test('45 applied chart studies have six sections, three exercises, localized historical disclaimer, and real chart assets',()=>{
 const reg=readFileSync('src/app/servises/articles.service.ts','utf8'),sitemap=readFileSync('public/sitemap.xml','utf8');
 for(const [id,m] of Object.entries(inv)) for(const lang of locales){
  const html=readFileSync(join(src,id+'.'+lang+'.html'),'utf8');
  assert.equal((html.match(/<app-applied-study\b/g)||[]).length,1,id+lang);
  assert.equal((html.match(/class="article-fold-section"/g)||[]).length,id==='ai-practical'?7:6,id+lang);
  assert.doesNotMatch(html,/<details class="article-fold-section"[^>]*\bopen(?:=|\s|>)/);
    for(const [img] of html.slice(html.indexOf("<details")).matchAll(/<img\b[^>]*>/g))assert.match(img,/loading="lazy"/,id+lang+" hidden illustrations must not load eagerly");
  assert.equal((html.match(/data-practice-case(?:=|\s|>)/g)||[]).length,3,id+lang);
  assert.match(html,{ru:/Результаты тестирования на исторических данных не гарантируют аналогичных результатов в будущем/,uk:/не гарантують/,en:/do not guarantee/}[lang]);
  for(const [asset] of html.matchAll(/\/assets\/(?:img\/applied-research|tv)\/[\w./-]+\.(?:svg|webp)/g))
    assert.ok(existsSync('public'+asset),asset);
  assert.doesNotMatch(html,/src="skin\//,id+lang);
  assert.doesNotMatch(html,/[₀₁₂]/,id+lang+" semantic subscripts avoid the full font");
  // One responsive request per chart, rather than two hidden/eager image elements.
  assert.doesNotMatch(html,/<div class="(?:desktop-plot|mobile-plot)">/,id+lang);
  assert.ok(html.includes('/'+lang+'/freestudying/'+m.theory));
  assert.ok(html.includes('/'+lang+'/freestudying/trading-practice'));
  assert.ok(sitemap.includes('<loc>https://arapovtrade.com/'+lang+'/freestudying/'+m.slug+'</loc>'));
  const cover='research-'+id+'-cover.webp';
  assert.equal((reg.match(new RegExp('/assets/img/content/'+cover,'g'))||[]).length,3,id);
  for(const file of ['content/'+cover,'covers/544/'+cover+'.webp','covers/896/'+cover+'.webp'])assert.ok(existsSync('public/assets/img/'+file),file);
  if(html.includes('data-study-model')){
   assert.ok(/<option[^>]*value="reverse"[^>]*selected(?:=""|\s|>)/.test(html),id+lang);
   assert.ok(html.includes('data-study-panel="0-reverse"'),id+lang);
  }
  if(id==='chart-patterns'){assert.equal((html.match(/class="tv-chart-attribution"/g)||[]).length,5,id+lang);assert.equal((html.match(/src="\/assets\/tv\/tradingview.svg"/g)||[]).length,5,id+lang);}
  else assert.doesNotMatch(html,/src="\/assets\/tv\/tradingview.svg"/,id+lang);
  assert.doesNotMatch(html,/class="tv-logo-mark"/,id+lang);
 }
});
test('45 applied pages have unique H1, self canonical, reciprocal hreflang and >=3 contextual sources',()=>{
 const slugs=Object.values(inv).map(v=>v.slug);
 if(!existsSync(join(build,'ru/freestudying',slugs[0],'index.html')))return;
 for(const l of locales){
  const base=join(build,l,'freestudying');
  const docs=Object.fromEntries(readdirSync(base,{withFileTypes:true}).filter(e=>e.isDirectory()&&existsSync(join(base,e.name,'index.html'))).map(e=>[e.name,readFileSync(join(base,e.name,'index.html'),'utf8')]));
  for(const m of Object.values(inv)){
   const h=docs[m.slug],url='https://arapovtrade.com/'+l+'/freestudying/'+m.slug,href='/'+l+'/freestudying/'+m.slug;
   assert.ok(h,m.slug);assert.equal((h.match(/<h1(?:\s|>)/g)||[]).length,1);
   assert.ok(h.includes('rel="canonical" href="'+url+'"')||h.includes('href="'+url+'" rel="canonical"'));
   for(const k of [...locales,'x-default'])assert.ok(h.includes('hreflang="'+k+'" href="https://arapovtrade.com/'+(k==='x-default'?'uk':k)+'/freestudying/'+m.slug+'"'));
   assert.ok(h.includes('"@type":"Article"')&&h.includes('"@id":"'+url+'#article"'));
   const inbound=Object.keys(docs).filter(k=>k!==m.slug&&[...docs[k].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)].some(x=>(x[1]===href||x[1]===url)&&!x[0].includes('previous_page')&&!x[0].includes('next_page')&&!x[0].includes('rel="alternate"')));
   assert.ok(inbound.length>=3,l+'/'+m.slug+': '+inbound.join(', '));
   assert.ok(inbound.includes(m.theory)&&inbound.includes('trading-strategies'));
   console.log(l+'/'+m.slug,inbound.length,inbound.join(', '));
  }
 }
});

test('all five Smart Money introductory charts mark the named model in both responsive sizes',()=>{
 const markers={
  liquidity:[/BSL/,/>A<\/text>/,/>B<\/text>/],
  'liquidity-sweep':[/SSL/,/(Прокол|Wick breach)/,/(Возврат|Повернення|Return)/],
  'order-block':[/Order Block/,/>1<\/text>/,/>2<\/text>/],
  fvg:[/FVG/,/>1<\/text>/,/>2<\/text>/,/>3<\/text>/],
  'bos-choch':[/BOS/,/CHoCH/],
 };
 for(const [id,labels] of Object.entries(markers)) for(const lang of locales){
  const page=readFileSync(join(src,id+'.'+lang+'.html'),'utf8').split('<details')[0];
  const files=[...page.matchAll(/\/assets\/img\/applied-research\/[\w.-]+\.svg/g)].map(m=>m[0]);
  assert.equal(files.length,2,id+lang);
  for(const f of files){
   const svg=readFileSync('public'+f,'utf8');
   for(const label of labels) assert.match(svg,label,id+lang+f);
  }
 }
});

test('each of the ten chart-analysis studies has an annotated introductory chart on desktop and mobile',()=>{
 const expected={
 levels:[/(Поддержка|Підтримка|Support)/,/(Сопротивление|Опір|Resistance)/],
 trend:[/H1/,/H2/,/L1/,/L2/],
 breakout:[/(Пробой|Пробій|Breakout)/],
 'false-breakout':[/(Возврат|Повернення|Return)/],
 retest:[/(Ретест|Retest)/],
 'chart-patterns':[/1-2-3/],
 'fibonacci-levels':[/38[,.]2%/,/50%/,/61[,.]8%/],
 'elliott-waves':[/0.{0,6}4/],
 candlestick:[/(Молот|Молот|Hammer)/],
 'price-action':[/(Импульс|Імпульс|Impulse)/,/(Откат|Відкат|Корекція|Pullback)/],
 };
 for(const [id,labels] of Object.entries(expected))for(const lang of locales){
  const page=readFileSync(join(src,id+'.'+lang+'.html'),'utf8').split('<details')[0];
  const files=[...page.matchAll(/\/assets\/img\/applied-research\/[\w.-]+\.svg/g)].map(m=>m[0]);
  assert.equal(files.length,2,id+lang);
  for(const f of files){const svg=readFileSync('public'+f,'utf8');for(const label of labels)assert.match(svg,label,id+lang+' '+f)}
 }
});

test('the three volume and Wyckoff studies show the subject explicitly in both introductory charts',()=>{
 const markers={volume:[/(Объём|Обсяг|Volume)/,/(пробоя|пробою|breakout)/],effort:[/(Усилие|Зусилля|Effort)/,/(результат|result)/], 'spring-upthrust':[/Spring/,/(Поддержка|Підтримка|Support)/,/(Сопротивление|Опір|Resistance)/]};
 for(const [id,labels] of Object.entries(markers))for(const lang of locales){
  const page=readFileSync(join(src,id+'.'+lang+'.html'),'utf8').split('<details')[0];
  const files=[...page.matchAll(/\/assets\/img\/applied-research\/[\w.-]+\.svg/g)].map(m=>m[0]);assert.equal(files.length,2,id+lang);
  for(const f of files){const svg=readFileSync('public'+f,'utf8');for(const label of labels)assert.match(svg,label,id+lang+' '+f)}
 }
});
