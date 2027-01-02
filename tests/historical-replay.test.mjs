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
const {coinloreCandles}=values('src/app/practice/replay/coinlore-candles.data.ts');
const historicalReplay={kind:'historical-ohlcv',cases:replaySources.map(s=>createReplayModel(s,coinloreCandles))};
const {replayMetadata}=values('src/app/practice/replay/historical-replay.metadata.ts');
const {planTrade,evaluateTrade}=values('src/app/practice/replay/replay-position.ts');
const routes=JSON.parse(read('src/app/learning/learning-routes.data.ts').match(/export const learningRoutes: readonly LearningRoute\[\] = ([\s\S]*?);\nexport const courseChapterTitles/)[1]);
const langs=['ru','uk','en'];
const approximate=(a,b)=>assert.ok(Math.abs(a-b)<0.01,a+' != '+b);
test('30 chronological 2026 BTC/USD reviews; exact CoinLore candles and up to 28 UTC days, no interpolation',()=>{
 const cases=historicalReplay.cases;
 assert.equal(cases.length,30);assert.equal(cases.filter(c=>c.revealIndex-c.cutoffIndex===28).length,coinloreCandles.length===366?30:29); assert.equal(new Set(cases.map(c=>c.id)).size,30);
 assert.deepEqual(cases.map(c=>c.publishedAt),cases.map(c=>c.publishedAt).sort());
 assert.deepEqual([...new Set(cases.map(c=>c.symbol))],['COINLORE:BTCUSD']);
 for(const c of cases){
  assert.ok(c.publishedAt.startsWith('2026')); assert.equal(c.quoteAsset,'USD');
  assert.equal(c.revealIndex-c.cutoffIndex,Math.min(28,coinloreCandles.length-1-c.marketStartIndex-c.cutoffIndex));assert.ok(c.cutoffIndex>=23&&c.cutoffIndex<=49);
  assert.equal(c.candles[c.cutoffIndex+1][0],c.publishedAt.slice(0,10));
  assert.deepEqual(c.candles,coinloreCandles.slice(c.marketStartIndex,c.marketStartIndex+c.revealIndex+1));
  assert.equal(c.candles.at(-1)[0],new Date(Date.parse(c.publishedAt.slice(0,10))+(c.revealIndex-c.cutoffIndex-1)*86400000).toISOString().slice(0,10));
  assert.match(publications[c.id].media,/^video/); assert.equal(publications[c.id].symbol,c.sourceSymbol);
  assert.match(publications[c.outcome.id].media,/^video/);assert.ok(c.outcome.publishedAt.slice(0,10)>=c.candles[c.cutoffIndex+21][0]); // Original companion review is retained; the market window can extend beyond it.
  assert.equal(c.outcome.sourceUrl,publications[c.outcome.id].url);
  assert.ok(existsSync(new URL('public/assets/tv/images/'+c.id+'.webp',root)));
  assert.ok(existsSync(new URL('public/assets/tv/images/'+c.outcome.id+'.webp',root)));
  assert.ok(c.anchors.every(a=>a.price>0&&a.evidence.length>0&&a.sourceField.length>0));
  for(const l of langs)for(const k of ['title','originalTitle','prompt','thesis','feedback'])assert.ok(c[k][l].length>5,c.id+' '+k+' '+l);
  const future=c.candles.slice(c.cutoffIndex+1);
  assert.equal(c.stats.windowLow,Math.min(...future.map(r=>r[3])));assert.equal(c.stats.windowHigh,Math.max(...future.map(r=>r[2])));
  assert.equal(c.stats.initialClose,c.candles[c.cutoffIndex][4]);assert.equal(c.stats.endClose,future.at(-1)[4]);
  approximate(c.stats.changePct,100*(c.stats.endClose/c.stats.initialClose-1));
  assert.deepEqual(createReplayModel(replaySources.find(s=>s.id===c.id),coinloreCandles),c);
 }
 assert.ok(cases.some(c=>c.stats.changePct>0)&&cases.some(c=>c.stats.changePct<0));
});
test('provider OHLCV is complete, real dated contiguous rows and valid candle bounds',()=>{
 assert.ok([365,366].includes(coinloreCandles.length));
 for(const [i,[date,o,h,l,c,v]] of coinloreCandles.entries()){
  assert.match(date,/^202[56]-\d{2}-\d{2}$/);assert.ok([o,h,l,c,v].every(Number.isFinite));
  assert.ok(l>0&&l<=Math.min(o,c)&&h>=Math.max(o,c)&&v>0);
  if(i)assert.equal(Date.parse(date)-Date.parse(coinloreCandles[i-1][0]),86400000);
 }
 const example=historicalReplay.cases.find(c=>c.id==='WyqbM2gN');
 assert.equal(example.candles[example.cutoffIndex][0],'2026-11-07');
 assert.equal(example.candles[example.cutoffIndex+7][0],'2026-11-14');
 assert.equal(Math.round(example.candles[example.cutoffIndex+7][4]),64173);
 assert.ok(example.anchors.some(a=>a.price===75000));assert.ok(example.stats.windowLow<60000);
 const broken=coinloreCandles.filter(r=>r[0]!=='2026-11-09');
 assert.throws(()=>createReplayModel(replaySources.find(s=>s.id==='WyqbM2gN'),broken));
});
test('lightweight metadata is exact and contains no future candles or feedback',()=>{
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
test('all locales expose one trading simulator, canonical links and legacy entry anchors in static HTML',()=>{
 const dist=process.env.ARAPOV_BROWSER_DIST??'dist/project-arapov/browser/';
 if(!existsSync(new URL(dist,root)))return;
 for(const l of langs){
  const practice=l+'/freestudying/trading-practice',map=l+'/freestudying/library-knowledge-map';
  const p=nodes(read(dist+practice+'/index.html')),m=nodes(read(dist+map+'/index.html'));
  assert.equal(p.filter(n=>n.attrs.id==='historical-replay').length,1,l+' legacy alias');
  assert.equal(p.filter(n=>n.attrs.id==='practice-free-analysis').length,1,l+' canonical');
  assert.equal(p.filter(n=>n.tagName==='app-free-analysis').length,0,l+' single trainer');
  assert.equal(p.filter(n=>Object.hasOwn(n.attrs,'data-practice-trainer-placeholder')).length,1);
  assert.equal(p.filter(n=>n.tagName==='app-historical-replay').length,0,l+' retired author trainer');
  for(const r of routes)assert.equal(p.filter(n=>n.attrs.id==='replay-route-'+r.id).length,1,l+r.id);
  assert.equal(m.filter(n=>n.attrs.href==='/'+practice+'#practice-free-analysis'&&n.attrs.class?.includes('learning-replay-button')).length,routes.length,l+' route links');
  for(const c of historicalReplay.cases)assert.ok(existsSync(new URL(dist+l+'/freestudying/'+c.theorySlug+'/index.html',root)),l+c.theorySlug);
  const homepage=read(dist+(l==='uk'?'index.html':l+'/main/index.html'));
  const labels={ru:'на реальных исторических данных',uk:'на реальних історичних даних',en:'using real historical data'};
  assert.ok(homepage.includes(labels[l]),l+' homepage continuous history');
  const home=nodes(homepage);assert.ok(home.some(n=>n.attrs.href==='/'+practice+'#practice-free-analysis'),l);
 }
});

test('all annotations refer to visible actual candle dates, and main patterns are confirmed on the daily series',()=>{
 const {replayFocus}=values('src/app/practice/replay/replay-focus.data.ts');
 assert.equal(Object.keys(replayFocus).length,30);
 for(const c of historicalReplay.cases){
  const f=replayFocus[c.id];assert.ok(f);
  for(const a of [f,...(f.extra??[])]){assert.ok(a.from>=0&&a.to<=c.cutoffIndex&&a.from<=a.to);for(const l of langs)assert.ok(a.label[l]);}
  assert.ok(c.anchors.every(a=>a.price>0));
 }
 const get=(c,date)=>c.candles.find(r=>r[0]===date);
 const higher=historicalReplay.cases.find(c=>c.id==='dI0hzk2D');
 assert.ok(get(higher,'2026-02-12')[3]>get(higher,'2026-02-06')[3]);
 const top=historicalReplay.cases.find(c=>c.id==='xHOC4JNX');
 assert.ok(Math.abs(get(top,'2026-05-06')[2]-get(top,'2026-05-10')[2])<1000);
 const low=historicalReplay.cases.find(c=>c.id==='7jiJyd58');
 assert.ok(get(low,'2026-10-12')[2]<get(low,'2026-10-05')[2]);
});
test('all localized source descriptions use impersonal editorial voice',()=>{
 for(const c of historicalReplay.cases){
  for(const l of langs){
   const text=c.thesis[l];
   assert.equal(text.split('\n\n').length,2,c.id+' '+l);
   const firstPerson=l==='en'?/\b(?:I|me|my|mine|we|our|us)\b/ : /(?:^|[^\p{L}])(?:я|меня|мне|мой|моя|моё|мою|мои|мы|наш|мій|моє|мені|мене|ми)(?=$|[^\p{L}])/iu;
   assert.doesNotMatch(text,firstPerson,c.id+' '+l);
   assert.doesNotMatch(text,l==='en'?/\bthe author\b/i:/(?:^|[^\p{L}])автор(?:а|ом|у|ові)?(?=$|[^\p{L}])/iu,c.id+' '+l);
  }
 }
});

test('breakout annotations describe the observed direction, not possible future level roles',()=>{
 const byId=id=>historicalReplay.cases.find(c=>c.id===id);
 const at=(c,price)=>c.anchors.find(a=>a.price===price);
 const entry=byId('ue3Citqs'),bar=entry.candles[entry.cutoffIndex];
 assert.ok(bar[1]<67000&&bar[4]>67000,'67,000 was crossed upward by the visible candle');
 assert.equal(at(entry,67000).kind,'brokenResistance');
 assert.equal(at(entry,60000).kind,'support');
 const {replayFocus}=values('src/app/practice/replay/replay-focus.data.ts');
 assert.equal(replayFocus[entry.id].label.ru,'Пробой сопротивления');
 const zone=byId('Kzvf337Z');
 assert.equal(at(zone,75000).kind,'support');assert.equal(at(zone,80000).kind,'brokenResistance');
 assert.ok(zone.anchors.every(a=>!a.range));
 const breakout=replayFocus[zone.id];assert.equal(zone.candles[breakout.from][0],'2026-05-05');assert.equal(breakout.point,80000);assert.ok(zone.candles[breakout.from][4]>80000);const retest=breakout.extra[0];assert.deepEqual(zone.candles.slice(retest.from,retest.to+1).map(r=>r[0]),['2026-05-07','2026-05-08']);
 assert.ok(zone.candles.slice(retest.from,retest.to+1).every(r=>r[3]<80000&&r[4]>80000));
 for(const price of [75000,80000]){
  assert.ok(zone.candles.slice(0,zone.cutoffIndex).some(r=>r[4]<price));
  assert.ok(zone.stats.initialClose>price);
 }
 for(const id of ['qfni5RKN','Qq7KzddM']){
  const c=byId(id);assert.equal(at(c,75000).kind,'brokenSupport');
  assert.ok(c.candles.slice(0,c.cutoffIndex).some(r=>r[4]>75000));
  assert.ok(c.stats.initialClose<75000);
 }
 assert.equal(at(byId('bppoFc7a'),75000).kind,'support');
 assert.equal(at(byId('FnrtGvJT'),62500).kind,'support');
 assert.equal(at(byId('FnrtGvJT'),64000).kind,'resistance');
 assert.equal(at(byId('8GeCizhR'),80000).kind,'resistance');
 for(const id of ['7jiJyd58','VpwOWyXA']){
  const c=byId(id);assert.equal(at(c,84000).kind,'reference');assert.equal(at(c,85000).kind,'resistance');
  assert.ok(!at(c,84000).range&&!at(c,85000).range,'do not invent a filled range from two distinct author references');
 }
 const secondBreak=byId('Qq7KzddM'),f=replayFocus[secondBreak.id];
 assert.equal(secondBreak.candles[f.from][0],'2026-11-09');assert.equal(f.point,secondBreak.candles[f.from][4]);assert.ok(f.point>75000);
 assert.equal(secondBreak.candles[f.extra[0].from][0],'2026-11-10');assert.equal(f.extra[0].point,75000);assert.ok(secondBreak.candles[f.extra[0].from][4]<75000);
 assert.equal(secondBreak.candles[f.extra[1].from][0],'2026-11-11');
 assert.ok(secondBreak.candles.slice(f.extra[1].from,f.extra[1].to+1).every(r=>r[4]<75000));
 for(const id of ['SOGqr3SG','X8C7ZgOL']){
  const c=byId(id);assert.ok(c.stats.initialClose<60000);assert.equal(at(c,60000).kind,'reference');
  assert.doesNotMatch(c.feedback.ru,/пробила (?:60 000|поддержку)/);
 }
 for(const id of ['E5NO8Hca','WyqbM2gN']){
  const c=byId(id),f=replayFocus[id],visible=c.candles.slice(f.from,f.to+1);
  assert.ok(visible.every(r=>r[3]>75000));
  assert.doesNotMatch(c.title.ru,/ложный пробой|пробой поддержки/i);
 }
 assert.ok(byId('E5NO8Hca').stats.windowLow>75000);
 assert.ok(byId('cVCa9eIL').stats.initialClose>=80000&&byId('cVCa9eIL').stats.initialClose<=90000);
 assert.deepEqual(byId('cVCa9eIL').anchors.map(a=>[a.price,a.kind]),[[75000,'support'],[90000,'target']]);
 assert.ok(byId('cVCa9eIL').stats.windowHigh<90000);
 assert.doesNotMatch(byId('cVCa9eIL').feedback.ru,/вошла в/);
 assert.doesNotMatch(byId('oJNmaWHu').title.ru,/накоплен/);
 assert.equal(replayFocus['aftbwOom'].label.ru,'Объём на падении и отскоке');
});


test('point annotations identify the exact visible wick or crossed level',()=>{
 const {replayFocus}=values('src/app/practice/replay/replay-focus.data.ts');let count=0;
 for(const c of historicalReplay.cases){const root=replayFocus[c.id];for(const f of [root,...(root.extra??[])]){if(f.point===undefined)continue;count++;assert.equal(f.from,f.to,c.id);const r=c.candles[f.from];assert.ok(r&&f.from<=c.cutoffIndex);if(typeof f.point==='number')assert.ok(r[3]<=f.point&&f.point<=r[2],c.id+' '+f.point);else assert.ok(['low','high'].includes(f.point));}}
 assert.ok(count>=20,count);
 const byId=id=>historicalReplay.cases.find(c=>c.id===id);
 for(const [id,points] of [['dI0hzk2D',[['2026-02-06','low'],['2026-02-12','low']]],['xHOC4JNX',[['2026-05-06','high'],['2026-05-08','low'],['2026-05-10','high']]],['QlcuM4CB',[['2026-07-01','low'],['2026-08-03','low']]],['7jiJyd58',[['2026-10-05','high'],['2026-10-12','high']]],['VpwOWyXA',[['2026-10-05','high'],['2026-10-21','high']]]]){
  const c=byId(id),f=replayFocus[id];assert.deepEqual([f,...(f.extra??[])].filter(a=>a.point==='low'||a.point==='high').map(a=>[c.candles[a.from][0],a.point]),points);
  for(const a of [f,...(f.extra??[])].filter(a=>a.point==='low'||a.point==='high')){const ix=a.from,k=a.point==='low'?3:2,r=c.candles[ix];if(a.point==='low')assert.ok(r[k]<=c.candles[ix-1][k]&&r[k]<=c.candles[ix+1][k],id);else assert.ok(r[k]>=c.candles[ix-1][k]&&r[k]>=c.candles[ix+1][k],id);}
 }
 const higher=byId('dI0hzk2D');assert.ok(higher.candles.slice(higher.cutoffIndex+1).some(r=>r[4]<65301.468461538));assert.match(higher.feedback.ru,/65[\s\u00a0]300/);
});

test('teaching marks distinguish breakout, retest, neckline, return and observed volume',()=>{
 const {replayFocus}=values('src/app/practice/replay/replay-focus.data.ts');
 const byId=id=>historicalReplay.cases.find(c=>c.id===id);
 const parts=id=>[replayFocus[id],...(replayFocus[id].extra??[])];
 const at=(id,r)=>byId(id).candles[r.from];
 const [break95,test95]=parts('dr8Q1fRA');
 assert.equal(at('dr8Q1fRA',break95)[0],'2026-01-13');assert.ok(at('dr8Q1fRA',break95)[4]>95000);
 assert.equal(at('dr8Q1fRA',test95)[0],'2026-01-16');assert.ok(at('dr8Q1fRA',test95)[3]<95000&&at('dr8Q1fRA',test95)[4]>95000);
 const [first,neck,second,breakneck]=parts('xHOC4JNX');
 assert.equal(at('xHOC4JNX',neck)[0],'2026-05-08');assert.equal(breakneck.point,at('xHOC4JNX',neck)[3]);
 assert.equal(at('xHOC4JNX',breakneck)[0],'2026-05-15');assert.ok(at('xHOC4JNX',breakneck)[4]<breakneck.point);
 assert.ok(first.point==='high'&&second.point==='high');
 const v=parts('oJNmaWHu')[0],volumeRows=byId('oJNmaWHu').candles.slice(v.from,v.to+1);
 assert.deepEqual(volumeRows.map(r=>r[0]),['2026-06-02','2026-06-03','2026-06-04','2026-06-05']);
 assert.ok(volumeRows.every(r=>r[4]<r[1]));
 const [returnAfter,approach]=parts('WyqbM2gN');
 assert.equal(at('WyqbM2gN',returnAfter)[0],'2026-11-05');assert.ok(at('WyqbM2gN',returnAfter)[4]<at('WyqbM2gN',returnAfter)[1]);
 assert.equal(at('WyqbM2gN',approach)[0],'2026-11-06');assert.ok(at('WyqbM2gN',approach)[3]>75000);
});

test('observed June highs replace projected 67,000–67,500 and 90,000 is absent from October annotations',()=>{
 const {replayFocus}=values('src/app/practice/replay/replay-focus.data.ts');
 const c=historicalReplay.cases.find(c=>c.id==='4c1WUsVF');
 assert.ok(c.anchors.filter(a=>[67000,67500].includes(a.price)).every(a=>a.kind==='target'));
 const peaks=replayFocus[c.id].extra;
 assert.deepEqual(peaks.map(f=>[f.point,c.candles[f.from][0],Math.round(c.candles[f.from][2])]),[['high','2026-06-03',67457],['high','2026-06-15',67256]]);
 const october=historicalReplay.cases.find(c=>c.id==='7jiJyd58');
 assert.ok(!october.anchors.some(a=>a.price===90000));assert.ok(october.anchors.some(a=>a.price===84000&&a.kind==='reference'));assert.ok(october.anchors.some(a=>a.price===85000&&a.kind==='resistance'));
 const projected=[['a5xTR5FI',/77[  ,]000|78[  ,]000/],['NcjlaV9v',/50[  ,]000|80[  ,]000/],['XFciigjC',/100[  ,]000/],['qfni5RKN',/78[  ,]000/],['ZRKeo2bs',/50[  ,]000/],['oJNmaWHu',/50[  ,]000/],['WyqbM2gN',/50[  ,]000/],['cVCa9eIL',/90[  ,]000/]];
 for(const [id,rx] of projected){const row=historicalReplay.cases.find(c=>c.id===id);for(const l of langs)assert.doesNotMatch(row.feedback[l],rx,id+' '+l);}
 for(const c of historicalReplay.cases)for(const l of langs)assert.doesNotMatch(c.feedback[l],/цель|ціль|target|invalidation/i,c.id+' '+l);
 const may=historicalReplay.cases.find(c=>c.id==='xHOC4JNX'),neck=replayFocus[may.id].extra[0],day=replayFocus[may.id].extra[2];
 assert.ok(may.candles.slice(neck.from+1,day.from).every(r=>r[4]>day.point));assert.ok(may.candles[day.from][4]<day.point);
});

test('all 30 chart prefixes contain only earlier real CoinLore candles while legacy case coordinates stay intact',()=>{
 for(const c of historicalReplay.cases){
  const absolute=c.marketStartIndex+c.cutoffIndex,first=Math.max(0,absolute-99);
  assert.deepEqual(c.historyBefore,coinloreCandles.slice(first,c.marketStartIndex));
  const all=[...c.historyBefore,...c.candles.slice(0,c.cutoffIndex+1)];
  assert.equal(all.length,Math.min(100,absolute+1));
  assert.deepEqual(all,coinloreCandles.slice(first,absolute+1));
  assert.equal(all.at(-1)[0],c.candles[c.cutoffIndex][0]);
  for(let day=0;day<=c.revealIndex-c.cutoffIndex;day++){
   const rows=[...c.historyBefore,...c.candles.slice(0,c.cutoffIndex+day+1)],start=c.cutoffIndex+day-rows.length+1;
   assert.equal(start,0-c.historyBefore.length);
   assert.equal(rows.at(-1)[0],coinloreCandles[absolute+day][0]);
   assert.equal(rows.length,all.length+day);
   for(const count of [15,30,rows.length]){
    const window=rows.slice(-count),localStart=c.cutoffIndex+day-window.length+1;
    assert.equal(window[0][0],coinloreCandles[c.marketStartIndex+localStart][0]);
   }
  }
 }
});
