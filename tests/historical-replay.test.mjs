import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
import {parse} from 'parse5';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
function values(p){const code=ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('exports',code)(exports);return exports;}
const {publications}=values('src/app/tradingview/publications.ts');
const {replaySources}=values('src/app/practice/replay/historical-replay-source.data.ts');
const {createReplayModel}=values('src/app/practice/replay/replay-model.ts');
const historicalReplay={kind:'educational-model',cases:replaySources.map(createReplayModel)};
const {replayMetadata}=values('src/app/practice/replay/historical-replay.metadata.ts');
const {planTrade,evaluateTrade}=values('src/app/practice/replay/replay-position.ts');
const routes=JSON.parse(read('src/app/learning/learning-routes.data.ts').match(/export const learningRoutes: readonly LearningRoute\[\] = ([\s\S]*?);\nexport const courseChapterTitles/)[1]);
const langs=['ru','uk','en'];
const approximate=(a,b)=>assert.ok(Math.abs(a-b)<0.01,a+' != '+b);
test('30 individually reviewed video-based models with control prices, independent candles and no market dataset',()=>{
 const cases=historicalReplay.cases;
 assert.equal(cases.length,30);assert.equal(new Set(cases.map(c=>c.id)).size,30);
 assert.equal(new Set(cases.map(c=>c.symbol)).size,6);assert.equal(new Set(cases.map(c=>c.primaryCategory)).size,6);
 assert.equal(cases.reduce((n,c)=>n+c.candles.length,0),2100);
 assert.equal(replaySources.reduce((n,c)=>n+c.anchors.length,0),78);
 for(let j=0;j<cases.length;j++){const c=cases[j],source=replaySources[j];
 assert.equal(c.cutoffIndex,49);assert.equal(c.revealIndex,69);assert.ok(c.routeIds.length);
 assert.ok(!('candles' in source)&&!('stats' in source)&&!('candleSourceUrls' in source));
 assert.ok(source.anchors.every(a=>a.price>0&&a.evidence.length>0&&a.sourceField.length>0));
 assert.ok(source.visual.sourceSecond>=0);
 assert.match(publications[source.id].media,/^video/);
 assert.equal(publications[source.id].symbol,source.symbol);
 assert.match(publications[source.outcome.id].media,/^video/);
 assert.equal(publications[source.outcome.id].symbol,source.symbol);
 assert.ok(source.outcome.publishedAt>source.publishedAt);
 assert.equal(source.outcome.sourceUrl,publications[source.outcome.id].url);
 assert.ok(existsSync(new URL('public/assets/tv/images/'+source.id+'.webp',root)));
 assert.ok(existsSync(new URL('public/assets/tv/images/'+source.outcome.id+'.webp',root)));
 assert.ok(source.visual.activity.length>=4&&source.visual.activity.every(a=>a>0&&a<=100));
 assert.equal(source.visual.observed.at(-1),c.stats.initialClose);
 assert.equal(source.visual.continuation.at(-1),c.stats.endClose);
 const pre=source.visual.observed,post=[c.stats.initialClose,...source.visual.continuation];
 for(let k=0;k<pre.length;k++)assert.equal(c.candles[Math.round(k*49/(pre.length-1))][4],pre[k],c.id+' observed point '+k);
 for(let k=1;k<post.length;k++)assert.equal(c.candles[49+Math.round(k*20/(post.length-1))][4],post[k],c.id+' exercise point '+k);
 assert.match(c.sourceUrl,/^https:\/\/(?:ru|www)\.tradingview\.com\/chart\//);
 for(const l of langs)for(const k of ['title','originalTitle','prompt','thesis','feedback'])assert.ok(c[k][l].length>5,c.id+' '+k+' '+l);
 for(let i=0;i<c.candles.length;i++){const [step,o,h,lo,cl,v]=c.candles[i];assert.equal(step,'S'+(i-49));assert.ok([o,h,lo,cl,v].every(Number.isFinite));assert.ok(lo>0&&lo<=Math.min(o,cl)&&h>=Math.max(o,cl)&&v>=0);}
 const future=c.candles.slice(50);assert.equal(c.stats.windowLow,Math.min(...future.map(r=>r[3])));assert.equal(c.stats.windowHigh,Math.max(...future.map(r=>r[2])));
 assert.equal(c.stats.initialClose,c.candles[49][4]);assert.equal(c.stats.endClose,future.at(-1)[4]);approximate(c.stats.changePct,100*(c.stats.endClose/c.stats.initialClose-1));
 assert.deepEqual(createReplayModel(source),c);}
 assert.ok(cases.some(c=>c.stats.changePct>0)&&cases.some(c=>c.stats.changePct<0));
});
test('publication boundary is not replaced by a forecast level',()=>{
 const c=historicalReplay.cases.find(c=>c.id==='bpgbM2VX');
 assert.equal(c.stats.initialClose,48490.03);
 assert.equal(c.stats.endClose,48677.99);
 assert.ok(c.anchors.some(a=>a.kind==='support'&&a.price===45000));
 assert.ok(c.candles.slice(0,50).some((r,i)=>i>0&&r[4]<c.candles[i-1][4]));
 assert.ok(c.candles.slice(0,50).some((r,i)=>i>0&&r[4]>c.candles[i-1][4]));
});
test('all 2100 illustrative candles have proportionate upper and lower wicks',()=>{
 for(const c of historicalReplay.cases)for(const [step,o,h,lo,cl] of c.candles){
  const body=Math.abs(cl-o),mid=(o+cl)/2;
  const source=c.visual.verifiedBars?.find(b=>b.index===Number(step.slice(1))+49);
  if(source){assert.deepEqual([o,h,lo,cl],source.ohlc);assert.ok(source.reference);continue;}
  const limit=.63*Math.max(body,mid*.00005)+mid*1e-12;
  assert.ok(h-Math.max(o,cl)<=limit,c.id+' '+step+' upper wick');
  assert.ok(Math.min(o,cl)-lo<=limit,c.id+' '+step+' lower wick');
 }
});
test('lightweight metadata is exact and contains no future candles or answers',()=>{
 assert.equal(replayMetadata.length,30);
 for(const m of replayMetadata){const c=historicalReplay.cases.find(c=>c.id===m.id);assert.ok(c);for(const [k,v] of Object.entries(m))assert.deepEqual(v,c[k]);assert.ok(!('candles' in m)&&!('stats' in m)&&!('feedback' in m));}
 for(const route of routes)assert.ok(replayMetadata.some(c=>c.routeIds.includes(route.id)),route.id);
});
test('fractional-price positions retain crypto precision and actual fee P&L',()=>{
 const p=planTrade({side:'long',equity:10000,riskPercent:1,feePercent:.1,entry:.00000091,stop:.00000080,target:.00000105});
 assert.ok(p);assert.ok(p.quantity>1e8);approximate(p.plannedLoss,100);
 const r=evaluateTrade(p,[['2023-05-01',.00000091,.0000011,.00000089,.00000105,1e10]]);assert.equal(r.reason,'target');assert.equal(r.exit,.00000105);approximate(r.net,p.plannedProfit);
});
const defaultInputs={side:'long',equity:10000,riskPercent:1,feePercent:.1,entry:100,stop:95,target:110};
test('position size uses account risk, stop distance, fees and no leverage cap',()=>{
 const p=planTrade(defaultInputs);assert.ok(p);approximate(p.plannedLoss,100);approximate(p.quantity,100/5.195);assert.ok(p.notional*(1+.001)<=10000);
 const capped=planTrade({...defaultInputs,stop:99.99});assert.ok(capped.notional*(1+.001)<=10000.000001);
 for(const i of [{stop:101},{target:99},{feePercent:-1},{riskPercent:0},{equity:NaN}])assert.equal(planTrade({...defaultInputs,...i}),null);
 assert.ok(planTrade({...defaultInputs,side:'short',stop:105,target:90}));
});
test('long and short outcomes, gaps, same candle uncertainty, fees and mark-to-market',()=>{
 const p=planTrade(defaultInputs),s=planTrade({...defaultInputs,side:'short',stop:105,target:90});
 const row=(o,h,l,c)=>['2022-01-01',o,h,l,c,1];
 assert.equal(evaluateTrade(p,[]),null);
 const gain=evaluateTrade(p,[row(100,111,98,109)]);assert.equal(gain.reason,'target');assert.equal(gain.exit,110);approximate(gain.net,p.plannedProfit);
 const loss=evaluateTrade(p,[row(100,102,94,96)]);assert.equal(loss.reason,'stop');approximate(loss.net,-p.plannedLoss);
 const gap=evaluateTrade(p,[row(90,92,89,91)]);assert.equal(gap.exit,90);assert.ok(gap.net<-p.plannedLoss);
 const both=evaluateTrade(p,[row(100,111,94,105)]);assert.equal(both.reason,'ambiguous');assert.equal(both.exit,95);
 const marked=evaluateTrade(p,[row(100,104,98,102)]);assert.equal(marked.reason,'marked');approximate(marked.net,p.quantity*(2-.202));
 assert.equal(evaluateTrade(s,[row(100,101,89,91)]).reason,'target');assert.equal(evaluateTrade(s,[row(100,106,99,101)]).reason,'stop');
 assert.equal(evaluateTrade(s,[row(108,110,107,109)]).exit,108);
 assert.equal(evaluateTrade(s,[row(100,106,89,100)]).reason,'ambiguous');
 const later=evaluateTrade(p,[row(100,111,98,109),row(90,92,89,91)]);assert.equal(later.reason,'target');assert.equal(later.exit,110);
});
function nodes(html){const out=[];function walk(n){out.push({...n,attrs:Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]))});for(const ch of n.childNodes??[])walk(ch);}walk(parse(html));return out;}
test('all locales expose ordinary practice and trainer links, unique entry anchors and original sources in static HTML',()=>{
 const dist='dist/project-arapov/browser/';
 if(!existsSync(new URL(dist,root)))return;
 for(const l of langs){
  const practice=l+'/freestudying/trading-practice',map=l+'/freestudying/library-knowledge-map';
  const p=nodes(read(dist+practice+'/index.html')),m=nodes(read(dist+map+'/index.html'));
  assert.equal(p.filter(n=>n.attrs.id==='historical-replay').length,1,l);
  assert.equal(p.filter(n=>n.attrs.id==='historical-replay-panel').length,0,'model loaded only on interaction');
  for(const r of routes){assert.equal(p.filter(n=>n.attrs.id==='replay-route-'+r.id).length,1,l+r.id);assert.ok(m.some(n=>n.attrs.href==='/'+practice+'#replay-route-'+r.id&&n.attrs.class?.includes('learning-replay-button')),l+r.id);}
  for(const c of historicalReplay.cases){assert.ok(p.some(n=>n.attrs.href===c.sourceUrl),l+c.id);assert.ok(existsSync(new URL(dist+l+'/freestudying/'+c.theorySlug+'/index.html',root)),l+c.theorySlug);}
  const homepage=read(dist+(l==='uk'?'index.html':l+'/main/index.html'));
  const labels={ru:'30 учебных графиков',uk:'30 навчальних графіків',en:'30 educational charts'};
  assert.ok(homepage.includes(labels[l]),l+' homepage case count');
  const home=nodes(homepage);assert.ok(home.some(n=>n.attrs.href==='/'+practice+'#historical-replay'),l);
 }
});

test('all scenarios contain individually matched source focus and the original author prices',()=>{
 const {replayFocus}=values('src/app/practice/replay/replay-focus.data.ts');
 assert.equal(Object.keys(replayFocus).length,30);
 for(const c of historicalReplay.cases){
  const f=replayFocus[c.id];assert.ok(f);
  for(const a of [f,...(f.extra??[])]){assert.ok(a.from>=0&&a.to<=49&&a.from<=a.to);for(const l of langs)assert.ok(a.label[l]);}
  assert.ok(c.anchors.every(a=>a.price>0));
 }
 const btc=historicalReplay.cases.find(c=>c.id==='gT5r62Pj');
 assert.deepEqual(btc.candles[45].slice(1,5),[94628,95369,94041.60,94156.21]);
 assert.equal(replayFocus[btc.id].from,45);
 const gold=historicalReplay.cases.find(c=>c.id==='igRjj6Z1');
 assert.deepEqual(gold.candles[47].slice(1,5),[3260.9,3270.4,3251.8,3257.8]);
 const bottoms=historicalReplay.cases.find(c=>c.id==='NmUjTewM').candles;
 assert.ok(bottoms[40][3]<bottoms[41][3]&&bottoms[43][3]<bottoms[42][3]&&bottoms[47][3]>bottoms[43][3]);
 const tops=historicalReplay.cases.find(c=>c.id==='xHOC4JNX').candles;
 assert.ok(tops[44][2]>tops[45][2]&&tops[47][2]>tops[46][2]&&tops[47][2]>tops[48][2]);
 const higher=historicalReplay.cases.find(c=>c.id==='dI0hzk2D').candles;
 assert.ok(higher[46][3]>higher[38][3]);
});

test('all localized source descriptions use neutral editorial voice',()=>{
 for(const c of historicalReplay.cases){
  for(const l of langs){
   const text=c.thesis[l];
   assert.equal(text.split('\n\n').length,2,c.id+' '+l);
   const firstPerson=l==='en'?/\b(?:I|me|my|mine|we|our|us)\b/ : /(?:^|[^\p{L}])(?:я|меня|мне|мой|моя|моё|мою|мои|мы|наш|мій|моє|мені|мене|ми)(?=$|[^\p{L}])/iu;
   assert.doesNotMatch(text,firstPerson,c.id+' '+l);
  }
 }
});
