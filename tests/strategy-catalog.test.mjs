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
  for(const r of records){assert.ok(html.includes('id="strategy-'+r.id+'"'));assert.ok(html.includes('/'+lang+'/freestudying/trading-strategies?rule='+r.id+'#practice-signal-lab'));assert.ok(html.includes('/'+lang+'/freestudying/trading-strategies?rule='+r.id+'#practice-bot-backtest'));}
  for(const id of ['practice-signal-lab','practice-ai-trading','practice-bot-backtest','practice-averaging-backtest','research-study-heading'])assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(html.includes('13,97%')||html.includes('13.97%'));
  assert.ok(html.includes('trading-strategies.webp'));assert.ok(html.includes('practice-and-strategies'));
 }
});
test('three untested theory sections cite exact existing examples and use separate new practice scenarios',()=>{
 const src=readFileSync(join(root,'src/app/strategy-catalog/strategy-theory.data.ts'),'utf8'),tpl=readFileSync(join(root,'src/app/strategy-catalog/strategy-catalog.component.html'),'utf8');
 assert.match(src,/slug:'liquidity-pools',fragment:'topic-06'/);
 assert.match(src,/slug:'price-action',fragment:'pullback-in-trend'/);
 assert.match(src,/slug:'wyckoff-method',fragment:'topic-06'/);
 assert.match(tpl,/<details class="method-practice"[^>]*><summary class="method-practice-heading">/);assert.match(tpl,/class="info-card method-quiz"/);assert.doesNotMatch(tpl,/app-course-entry-practice|app-article-visual-practice|theoryLabels\.openPractice/);
 for(const lang of ['ru','uk','en'])for(const [slug,fragment] of [['liquidity-pools','topic-06'],['price-action','pullback-in-trend'],['wyckoff-method','topic-06'],['simple-trading-strategies-for-beginners','topic-01'],['simple-trading-strategies-for-beginners','topic-02'],['simple-trading-strategies-for-beginners','topic-03'],['breakout-strategy','topic-04'],['trading-system','topic-03'],['smart-money-guide','topic-08']]){
  const f=join(root,'dist/project-arapov/browser',lang,'freestudying',slug,'index.html');if(existsSync(f))assert.ok(readFileSync(f,'utf8').includes('id="'+fragment+'"'),f+'#'+fragment);
 }
});
test('passive method illustrations use actual candle bodies and wicks with source levels, not connecting price lines',async()=>{
 const b=await build({entryPoints:[join(root,'src/app/strategy-catalog/strategy-theory.data.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});
 const {theoryDiagram}=new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});
 for(const id of ['smc','price','wyckoff'])for(const side of ['entry','exit']){
  const svg=theoryDiagram(id,side);assert.match(svg,/viewBox="0 0 160 160"/);const candles=[...svg.matchAll(/<g class="theory-candle"><path d="M([\d.]+) ([\d.]+)V([\d.]+)"[^>]*\/><rect x="([\d.]+)" y="([\d.]+)" width="7.2" height="([\d.]+)"/g)];assert.ok(candles.length>=6&&candles.length<=11);
  for(const c of candles){const [,x,h,l,bx,by,bh]=c.map(Number);assert.ok(h<=by+0.02&&by+Number(bh)<=l+1.6&&Math.abs(x-bx-3.6)<0.02);}
  for(const level of id==='smc'?['110','100','98','100.50']:id==='price'?['110','105','100']:['110','100','98',...(side==='entry'?['101']:[])])assert.ok(svg.includes('>'+level+'</text>'));
 }
});

test('three new independent educational practices have two deterministic stages, valid candle geometry, and localized feedback',async()=>{
 const b=await build({entryPoints:[join(root,'src/app/strategy-catalog/strategy-theory.data.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});
 const {PRACTICE,practiceDiagram}=new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});
 assert.deepEqual(Object.keys(PRACTICE),['smc','price','wyckoff']);
 for(const [id,steps] of Object.entries(PRACTICE)){assert.equal(steps.length,2);assert.notEqual(steps[0].correct,steps[1].correct);for(const q of steps){assert.equal(q.choices.length,2);assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length);for(const lang of ['ru','uk','en']){assert.ok(q.prompt[lang].length>30);assert.ok(q.explanation[lang].length>30);assert.ok(q.choices.every(c=>c[lang].length>7));}for(const [o,h,l,c] of q.candles)assert.ok(q.range[0]<=l&&l<=Math.min(o,c)&&h>=Math.max(o,c)&&h<=q.range[1]);if(q.volumes)assert.equal(q.volumes.length,q.candles.length);assert.match(practiceDiagram(q),/viewBox="0 0 160 160"/);}assert.ok(steps[1].candles.length>steps[0].candles.length);}
});
test('nine source-grounded chart-pattern families each have one candle sketch and one distinct contextual exercise',async()=>{
 const b=await build({entryPoints:[join(root,'src/app/strategy-catalog/strategy-patterns.data.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});
 const {PATTERNS,patternDiagram}=new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});
 assert.equal(PATTERNS.length,9);assert.equal(new Set(PATTERNS.map(p=>p.id)).size,9);
 for(const p of PATTERNS){assert.ok(['topic-02','topic-03','topic-04','topic-05'].includes(p.fragment));assert.ok(p.chart.edges.length>0);assert.ok(p.chart.signal>=0&&p.chart.signal<p.chart.candles.length);for(const c of p.chart.candles){assert.ok(c[2]<=Math.min(c[0],c[3])&&c[1]>=Math.max(c[0],c[3]));}assert.ok(p.chart.edges.some(([a,v,b,z])=>{const value=v+(z-v)*(p.chart.signal-a)/(b-a);return p.chart.side==='buy'?p.chart.candles[p.chart.signal][3]>value:p.chart.candles[p.chart.signal][3]<value}));const svg=patternDiagram(p.chart);assert.equal((svg.match(/class="pattern-diagram"/g)||[]).length,1);assert.equal((svg.match(/class="pattern-candle"/g)||[]).length,p.chart.candles.length);assert.match(svg,/class="pattern-confirmation"/);assert.equal(p.exercise.choices.length,2);assert.ok([0,1].includes(p.exercise.correct));for(const lang of ['ru','uk','en']){assert.ok(p.exercise.question[lang].length>40);assert.ok(p.exercise.why[lang].length>25);assert.ok(p.entry[lang]&&p.invalid[lang]&&p.target[lang]);const f=join(root,'dist/project-arapov/browser',lang,'freestudying','chart-patterns','index.html');if(existsSync(f))assert.ok(readFileSync(f,'utf8').includes('id="'+p.fragment+'"'));}}
 const tpl=readFileSync(join(root,'src/app/strategy-catalog/strategy-catalog.component.html'),'utf8');assert.match(tpl,/<details class="method-practice pattern-practice"[^>]*>/);assert.match(tpl,/theoryHref\(study.slug,pattern.fragment\)/);assert.doesNotMatch(tpl,/<details class="method-practice pattern-practice"[^>]* open/);
});
test('Fibonacci correction and three-point extension show exact source calculations as conditional references',async()=>{
 const b=await build({entryPoints:[join(root,'src/app/strategy-catalog/strategy-fibonacci.data.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});const {FIBONACCI,fibonacciDiagram}=new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});
 assert.equal(FIBONACCI.length,2);const [correction,extension]=FIBONACCI;for(const value of [100,120,112.36,110,107.64])assert.ok(correction.chart.levels.some(x=>x.price===value));assert.ok(extension.chart.levels.some(x=>x.price===142.36&&x.projection));assert.equal(+(110+(120-100)*1.618).toFixed(2),142.36);assert.ok(Math.max(...extension.chart.candles.map(c=>c[1]))<=120);
 for(const c of FIBONACCI){assert.ok(['topic-03','topic-06'].includes(c.fragment));assert.match(fibonacciDiagram(c.chart),/class="fibonacci-diagram"/);for(const lang of ['ru','uk','en']){assert.equal(c.exercise.choices.length,2);assert.ok(c.exercise.why[lang].length>25);const f=join(root,'dist/project-arapov/browser',lang,'freestudying','fibonacci-levels','index.html');if(existsSync(f))assert.ok(readFileSync(f,'utf8').includes('id="'+c.fragment+'"'));}}
});
test('twelve candlestick families retain explicit article examples and distinguish body/range from trade signals',async()=>{
 const b=await build({entryPoints:[join(root,'src/app/strategy-catalog/strategy-candlestick.data.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});const {CANDLESTICKS,candlestickDiagram}=new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});
 assert.equal(CANDLESTICKS.length,12);assert.equal(new Set(CANDLESTICKS.map(x=>x.id)).size,12);const by=Object.fromEntries(CANDLESTICKS.map(x=>[x.id,x]));assert.deepEqual(by['pin-bar'].chart.candles.at(-1),[101.5,102,98,101.8]);assert.deepEqual(by['spinning-top'].chart.candles.at(-1),[105,110,100,106]);assert.deepEqual(by.marubozu.chart.candles.at(-1),[100,108,100,108]);assert.deepEqual(by['soldiers-crows'].chart.candles.slice(-3).map(x=>x[3]),[104,107,110]);assert.equal(by['three-methods'].chart.candles.at(-1)[3],112);
 for(const p of CANDLESTICKS){assert.ok(p.chart.shapeStart>=0&&p.chart.shapeStart<p.chart.candles.length);for(const [o,h,l,c] of p.chart.candles)assert.ok(l<=Math.min(o,c)&&h>=Math.max(o,c));const svg=candlestickDiagram(p.chart);assert.match(svg,/class="candlestick-shape"/);assert.equal((svg.match(/class="pattern-candle"/g)||[]).length,p.chart.candles.length);assert.doesNotMatch(svg,/pattern-confirmation/);for(const lang of ['ru','uk','en']){assert.equal(p.exercise.choices.length,2);assert.ok(p.exercise.why[lang].length>20);const f=join(root,'dist/project-arapov/browser',lang,'freestudying','candlestick-patterns','index.html');if(existsSync(f))assert.ok(readFileSync(f,'utf8').includes('id="'+p.fragment+'"'));}}
 for(const id of ['doji','spinning-top','harami'])assert.match(by[id].target.en,/No target/i);assert.match(by['inside-outside'].target.en,/if confirmation|no fixed numerical target/i);assert.match(by['inside-outside'].entry.en,/wait/i);
});

test('triangle support touches two true lows without crossing the pre-breakout candles; Price Action has a distinct swing high',async()=>{
 const compile=async name=>{const b=await build({entryPoints:[join(root,'src/app/strategy-catalog',name)],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'});return new Function('module','exports',b.outputFiles[0].text+';return module.exports;')({exports:{}},{});};
 const {PATTERNS}=await compile('strategy-patterns.data.ts');const t=PATTERNS.find(p=>p.id==='triangle').chart;
 const [a,v,b,z]=t.edges[1],value=i=>v+(z-v)*(i-a)/(b-a);let touches=0;
 for(let i=a;i<t.signal;i++){assert.ok(value(i)<=t.candles[i][2]+1e-8);if(Math.abs(value(i)-t.candles[i][2])<1e-8)touches++;}
 assert.ok(touches>=2);assert.equal(t.candles[t.signal][3],111);
 const {PRACTICE,theoryDiagram}=await compile('strategy-theory.data.ts');const [first,second]=PRACTICE.price;
 const i=first.candles.findIndex((c,i,all)=>i>0&&i<all.length-1&&c[1]===68&&all[i-1][1]<68&&all[i+1][1]<68);
 assert.ok(i>=0);assert.equal(Math.min(...first.candles.slice(3).map(c=>c[2])),66);assert.equal(first.candles.at(-1)[3],67.4);assert.equal(second.candles.at(-1)[3],69);assert.deepEqual(second.candles.slice(0,-1),first.candles);
 for(const side of ['entry','exit']){const svg=theoryDiagram('price',side),highs=[...svg.matchAll(/class="theory-candle"><path d="M[\d.]+ ([\d.]+)V/g)].map(m=>Number(m[1]));assert.ok(highs[5]<highs[4]&&highs[5]<highs[6]);}
});
