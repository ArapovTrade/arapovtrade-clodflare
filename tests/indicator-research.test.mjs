import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
const source='src/app/indicator-studies', inv=JSON.parse(readFileSync('tests/indicator-research-inventory.json','utf8'));
const locales=['ru','uk','en'], slugs=Object.values(inv).map(v=>v.slug);
const build='dist/project-arapov/browser';
test('45 native articles contain complete, collapsed, historical research and valid chart assets',()=>{
  for(const [id,m] of Object.entries(inv))for(const lang of locales){
    const html=readFileSync(join(source,id+'.'+lang+'.html'),'utf8');
    const divergence=['rsi','macd','stoch','cci','stochrsi','williams','ao'].includes(id);
    assert.equal((html.match(/class="article-fold-section"/g)||[]).length,divergence?7:6,id+lang);
    assert.doesNotMatch(html,/<details class="article-fold-section"[^>]*\bopen(?:=|\s|>)/);
    for(const [img] of html.slice(html.indexOf("<details")).matchAll(/<img\b[^>]*>/g))assert.match(img,/loading="lazy"/,id+lang+" hidden illustrations must not load eagerly");
    assert.equal((html.match(/data-trade-example="/g)||[]).length,4);
    assert.equal((html.match(/data-signal="/g)||[]).length,2);
    assert.equal((html.match(/data-practice-case="/g)||[]).length,3);
    assert.equal((html.match(/data-reading-illustration="/g)||[]).length,1);
    assert.equal((html.match(/[▲◯]/g)||[]).length,(html.match(/class="chart-marker-glyph"/g)||[]).length,id+lang+" rare markers use system fonts");
    // Reading, divergence and decision charts must have visible HTML legends for both breakpoints.
    const explainedCharts=[...html.matchAll(/<section class="(?:indicator-reading|signal-card divergence-example|decision-case)"[^>]*>[\s\S]*?<div class="terminal">[\s\S]*?<\/picture>/g)];
    assert.equal(explainedCharts.length,divergence?6:4,id+lang);
    for(const [chart] of explainedCharts){
      assert.match(chart,/<div class="terminal-legend" data-study-chart-legend="">[\s\S]*?<i class="line-swatch"[^>]*>[\s\S]*?<\/div>(?:<div class="signal-zoom-graphic"[^>]*>)?<picture/,id+lang);
      const desktop=chart.match(/<img[^>]*src="([^"]+\.svg)"/)?.[1];
      assert.ok(desktop,id+lang);
      const svg=readFileSync('public'+desktop,'utf8');
      assert.ok(![...svg.matchAll(/<text\b[^>]*>[^<]*<\/text>/g)].some(([x])=>x.includes('font-weight="bold"')&&!x.includes('fill="#fff"')),id+lang+' legend must not overlap chart marks');
    }
    assert.equal((html.match(/data-backtest-limitation="/g)||[]).length,1);
    assert.deepEqual([...html.matchAll(/data-answer-key="([^"]+)"/g)].map(m=>m[1]).sort(),['buy','none','sell']);
    assert.equal((html.match(/data-divergence-side="/g)||[]).length,divergence?2:0);
    assert.equal(html.includes('id="divergence-backtest"'),divergence);
    if(divergence){
      const fold=html.match(/<h2 id="divergence-backtest">[^<]+<\/h2>[\s\S]*?<\/details>/)?.[0];
      assert.ok(fold,id+lang+' own H2 accordion');
      assert.ok(fold.indexOf('data-divergence-side="1"')>0 && fold.indexOf('data-divergence-side="-1"')>0);
      assert.ok(fold.indexOf('data-divergence-side="-1"')<fold.indexOf('divergence-table'),id+lang+' charts before results');
      assert.equal((fold.match(/class="divergence-table"/g)||[]).length,2);
      for(const [asset] of fold.matchAll(/\/assets\/img\/indicator-research\/[\w.-]+\.svg/g)){
        const chart=readFileSync('public'+asset,'utf8');
        assert.ok((chart.match(/<line\b/g)||[]).length>=2 && (chart.match(/<circle\b/g)||[]).length>=4,id+lang+' '+asset+' marked pivots');
      }
      assert.ok(html.indexOf('id="divergence-backtest"')<html.indexOf('id="practice"'));
    }
    assert.ok(html.indexOf('data-signal="BUY"')<html.indexOf('class="rules"'),id+lang);

    assert.equal((html.match(/data-panel="/g)||[]).length,6);
    assert.equal((html.match(/data-window="/g)||[]).length,18);
    assert.equal((html.match(/data-article-intro-image=""/g)||[]).length,1);
    for(const [asset] of html.matchAll(/\/assets\/img\/indicator-research\/[\w.-]+\.(?:svg|webp)/g))
      assert.ok(existsSync('public'+asset),asset);
    assert.ok(html.includes('/'+lang+'/freestudying/'+m.theory));
    const sitemap=readFileSync('public/sitemap.xml','utf8');
    assert.ok(sitemap.includes('<loc>https://arapovtrade.com/'+lang+'/freestudying/'+m.slug+'</loc>'));
    for(const other of locales)assert.ok(sitemap.includes('hreflang="'+other+'" href="https://arapovtrade.com/'+other+'/freestudying/'+m.slug+'"'));
  }
});
test('all 45 prerendered pages have canonical, language alternatives, unique H1 and Article, plus three distinct contextual incoming pages',()=>{
  if(!existsSync(join(build,'ru/freestudying',slugs[0],'index.html')))return;
  for(const lang of locales){
    const base=join(build,lang,'freestudying'),pages=readdirSync(base,{withFileTypes:true}).filter(e=>e.isDirectory()&&existsSync(join(base,e.name,'index.html')));
    const documents=Object.fromEntries(pages.map(p=>[p.name,readFileSync(join(base,p.name,'index.html'),'utf8')]));
    for(const {slug,theory} of Object.values(inv)){
      const doc=documents[slug],url='https://arapovtrade.com/'+lang+'/freestudying/'+slug;
      assert.ok(doc,slug);assert.equal((doc.match(/<h1(?:\s|>)/g)||[]).length,1,slug);
      assert.ok(doc.includes('rel="canonical" href="'+url+'"')||doc.includes('href="'+url+'" rel="canonical"'),url);
      for(const other of [...locales,'x-default']){
        const alt='https://arapovtrade.com/'+(other==='x-default'?'uk':other)+'/freestudying/'+slug;
        assert.ok(doc.includes('hreflang="'+other+'" href="'+alt+'"'),alt);
      }
      assert.ok(doc.includes('"@type":"Article"')&&doc.includes('"@id":"'+url+'#article"'),url);
      const href='/'+lang+'/freestudying/'+slug;
      // Only contextual anchors, exclude generic previous/next or language navigation.
      const inbound=Object.keys(documents).filter(k=>k!==slug&&[...documents[k].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)].some(m=>
        (m[1]===href||m[1]===url)&&!m[0].includes('previous_page')&&!m[0].includes('next_page')&&!m[0].includes('rel="alternate"')));
      assert.ok(inbound.length>=3,lang+'/'+slug+': '+inbound.join(', '));
      assert.ok(inbound.includes(theory)&&inbound.includes('trading-strategies'),lang+'/'+slug+': '+inbound.join(', '));
      console.log(lang+'/'+slug, inbound.length, inbound.join(', '));
    }
  }
});

test('distinct decorative covers in all locales have optimized desktop and mobile variants',()=>{
  const registry=readFileSync('src/app/servises/articles.service.ts','utf8');
  for(const id of Object.keys(inv)){
    const asset='research-'+id+'-cover.webp';
    assert.equal((registry.match(new RegExp('/assets/img/content/'+asset,'g'))||[]).length,3,id);
    for(const path of ['content/'+asset,'covers/544/'+asset+'.webp','covers/896/'+asset+'.webp'])
      assert.ok(existsSync('public/assets/img/'+path),path);
    for(const lang of locales){
      const html=readFileSync(join(source,id+'.'+lang+'.html'),'utf8');
      assert.ok(html.includes('/assets/img/indicator-research/'),id+lang);
      assert.ok(!html.includes('/assets/img/content/'+asset),id+lang);
      const rendered=join(build,lang,'freestudying',inv[id].slug,'index.html');
      if(existsSync(rendered)){
        const doc=readFileSync(rendered,'utf8');
        const h1=doc.indexOf('<h1'), hero=doc.indexOf('research-cover');
        assert.ok(hero>=0&&hero<h1,id+lang);
        assert.ok(doc.slice(hero,h1).includes(asset),id+lang);
        assert.ok(doc.indexOf('data-article-intro-image',h1)>h1,id+lang);
      }
    }
  }
});
