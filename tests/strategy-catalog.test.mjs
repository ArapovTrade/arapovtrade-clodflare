import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
const root=process.cwd();
const dataPath=join(root,'src/app/strategy-catalog/strategy-catalog.data.ts');
const text=readFileSync(dataPath,'utf8');
const records=JSON.parse(text.match(/STRATEGIES: readonly StrategyRecord\[\] = (\[.*\]);/s)[1]);
test('generated catalog uses exactly 24 tested rules, with honest real and zero-event squares',()=>{
 assert.equal(records.length,24);assert.equal(records.filter(r=>r.group==='single').length,15);assert.equal(records.filter(r=>r.group==='combo').length,9);
 assert.equal(new Set(records.map(r=>r.id)).size,24);
 for(const r of records){for(const lang of ['ru','uk','en'])assert.equal(r.rules[lang].length>=4,true);
  for(const [side,c] of [['buy',r.buy],['sell',r.sell]]){assert.match(c.svg,/viewBox="0 0 160 160"/);
   if(r.id==='rsi-dmi'){assert.equal(c.date,null);assert.match(c.svg,/schematic/);assert.equal(r.signals.total,0);assert.equal(r.backtest.deals,0);}else{assert.match(c.date,/^2026-\d\d-\d\d$|^2025-12-\d\d$/);assert.match(c.svg,new RegExp(side.toUpperCase()));}
  }
  assert.ok(r.legend.price.length+r.legend.panels.length>0);for(const l of [...r.legend.price,...r.legend.panels.flatMap(p=>p.lines)])assert.match(l.color,/^#[0-9a-f]{6}$/i);assert.ok(r.backtest.wins+r.backtest.losses<=r.backtest.deals);assert.equal(r.signals.positive+r.signals.negative+r.signals.flat,r.signals.evaluated);
 }
});
test('catalog artifact precisely regenerates from existing CoinLore archive and actual model',async()=>{
 const r=await build({entryPoints:[join(root,'tools/strategy-catalog-generate.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});
 const output=execFileSync(process.execPath,['-e',r.outputFiles[0].text],{encoding:'utf8',maxBuffer:2*1024*1024});
 assert.equal(output,text);
});
test('catalog metadata, sitemap, sidebar and precise links exist in all local SSR pages when built',()=>{
 const sitemap=readFileSync(join(root,'public/sitemap.xml'),'utf8');const service=readFileSync(join(root,'src/app/servises/articles.service.ts'),'utf8');
 assert.match(service,/linkUkr: 'trading-strategies'/);assert.match(service,/'trading-strategies': 'trading-strategies.webp'/);
 for(const lang of ['ru','uk','en']){
  const url='https://arapovtrade.com/'+lang+'/freestudying/trading-strategies';
  assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
  const f=join(root,'dist/project-arapov/browser',lang,'freestudying/trading-strategies/index.html');if(!existsSync(f))continue;
  const html=readFileSync(f,'utf8');assert.match(html,/<h1[^>]*>[^<]+<\/h1>/);assert.ok(html.includes('rel="canonical" href="'+url+'"')||html.includes('href="'+url+'" rel="canonical"'));
  for(const r of records){assert.ok(html.includes('id="strategy-'+r.id+'"'));assert.ok(html.includes('?rule='+r.id+'#practice-signal-lab'));assert.ok(html.includes('?rule='+r.id+'#practice-bot-backtest'));}
  assert.ok(html.includes('trading-strategies.webp'));assert.ok(html.includes('trade-examples'));
 }
});
test('three untested theory sections cite exact existing examples and use separate new practice scenarios',()=>{
 const src=readFileSync(join(root,'src/app/strategy-catalog/strategy-theory.data.ts'),'utf8'),tpl=readFileSync(join(root,'src/app/strategy-catalog/strategy-catalog.component.html'),'utf8');
 assert.match(src,/slug:'liquidity-pools',fragment:'topic-06'/);
 assert.match(src,/slug:'price-action',fragment:'confirmation-and-failure'/);
 assert.match(src,/slug:'wyckoff-method',fragment:'topic-06'/);
 assert.match(tpl,/class="info-card method-quiz"/);assert.doesNotMatch(tpl,/app-course-entry-practice|app-article-visual-practice|theoryLabels\.openPractice/);
 for(const lang of ['ru','uk','en'])for(const [slug,fragment] of [['liquidity-pools','topic-06'],['price-action','confirmation-and-failure'],['wyckoff-method','topic-06'],['simple-trading-strategies-for-beginners','topic-01'],['simple-trading-strategies-for-beginners','topic-02'],['simple-trading-strategies-for-beginners','topic-03'],['breakout-strategy','topic-04'],['trading-system','topic-03'],['smart-money-guide','topic-08']]){
  const f=join(root,'dist/project-arapov/browser',lang,'freestudying',slug,'index.html');if(existsSync(f))assert.ok(readFileSync(f,'utf8').includes('id="'+fragment+'"'),f+'#'+fragment);
 }
});
test('passive method illustrations use actual candle bodies and wicks with source levels, not connecting price lines',async()=>{
 const b=await build({entryPoints:[join(root,'src/app/strategy-catalog/strategy-theory.data.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});
 const {theoryDiagram}=new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});
 for(const id of ['smc','price','wyckoff'])for(const side of ['entry','exit']){
  const svg=theoryDiagram(id,side);assert.match(svg,/viewBox="0 0 160 160"/);const candles=[...svg.matchAll(/<g class="theory-candle"><path d="M([\d.]+) ([\d.]+)V([\d.]+)"[^>]*\/><rect x="([\d.]+)" y="([\d.]+)" width="7.2" height="([\d.]+)"/g)];assert.ok(candles.length>=6&&candles.length<=11);
  for(const c of candles){const [,x,h,l,bx,by,bh]=c.map(Number);assert.ok(h<=by+0.02&&by+Number(bh)<=l+1.6&&Math.abs(x-bx-3.6)<0.02);}
  for(const level of id==='smc'?['110','100','98','100.50']:id==='price'?['103.50','102.50','103','100','98',...(side==='exit'?['97.80']:[])]:['110','100','98',...(side==='entry'?['101']:[])])assert.ok(svg.includes('>'+level+'</text>'));
 }
});

test('three new independent educational practices have two deterministic stages, valid candle geometry, and localized feedback',async()=>{
 const b=await build({entryPoints:[join(root,'src/app/strategy-catalog/strategy-theory.data.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});
 const {PRACTICE,practiceDiagram}=new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});
 assert.deepEqual(Object.keys(PRACTICE),['smc','price','wyckoff']);
 for(const [id,steps] of Object.entries(PRACTICE)){assert.equal(steps.length,2);assert.notEqual(steps[0].correct,steps[1].correct);for(const q of steps){assert.equal(q.choices.length,2);assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length);for(const lang of ['ru','uk','en']){assert.ok(q.prompt[lang].length>30);assert.ok(q.explanation[lang].length>30);assert.ok(q.choices.every(c=>c[lang].length>7));}for(const [o,h,l,c] of q.candles)assert.ok(q.range[0]<=l&&l<=Math.min(o,c)&&h>=Math.max(o,c)&&h<=q.range[1]);if(q.volumes)assert.equal(q.volumes.length,q.candles.length);assert.match(practiceDiagram(q),/viewBox="0 0 160 160"/);}assert.ok(steps[1].candles.length>steps[0].candles.length);}
});
