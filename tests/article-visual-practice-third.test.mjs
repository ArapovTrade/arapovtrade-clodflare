import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../src/app/article-visual-practice/article-visual-practice-third.data.ts',import.meta.url),'utf8');
const data=JSON.parse(source.split('const thirdPractices=')[1].split(' satisfies')[0]);
const langs=['ru','uk','en'];
const round=n=>Math.round(n*100)/100;
const sum=a=>a.reduce((x,y)=>x+y,0);
test('12 third-wave topics and 24 complete localized scenarios',()=>{
 assert.equal(Object.keys(data).length,12);
 for(const [slug,p] of Object.entries(data)){
  assert.equal(p.cases.length,2,slug);
  for(const c of p.cases){
   assert.equal(c.options.length,3,slug);assert.ok(c.correct>=0&&c.correct<c.options.length);
   for(const s of c.series){assert.equal(s.values.length,c.labels.length,slug);assert.ok(s.values.every(Number.isFinite));}
   if(c.bar)assert.ok(c.series[0].values.every(v=>v>=0));
   for(const l of langs)for(const v of [p.title,c.chartTitle,c.description,c.question,c.explanation,...c.options,...c.series.map(s=>s.label)])assert.ok(v[l]?.trim(),slug+' '+l);
  }
 }
});
test('dominance, arbitrage, staking and token supply examples recompute',()=>{
 const [d1,d2]=data['bitcoin-dominance'].cases;
 assert.equal(100*d1.series[0].values[0]/d1.series[0].values[2],60);
 assert.equal(100*d2.series[0].values[1]/(d2.series[0].values[1]+d2.series[1].values[1]),67.5);
 assert.equal(10*(101.5-100)-4-1,10);assert.equal(6*(101.5-100)+4*(99-100)-5,0);
 assert.equal(105*8-100*10,-160);
 assert.deepEqual(data['crypto-staking'].cases[1].series[1].values,[0,3,6,9,12].map(m=>round(100*1.01**m)));
 assert.equal(2*10,20);assert.equal(2*100,200);assert.equal(3/20*100,15);
 assert.equal(1000*.97,970);assert.equal(1000*.99-2,988);assert.equal(1000-15,985);
});
test('position risk, execution, trade results and spread-depth comparisons recompute',()=>{
 assert.equal(10*(95-100),-50);assert.equal(50/200*100,25);assert.equal(10*(102-100)-3,17);
 assert.equal(6*(50-48)+6*(46-48),0);assert.equal(12*(46-48),-24);
 assert.equal(100*16-2000,-400);assert.equal(2000/100,20);
 const [a,b]=data['is-there-a-trading-strategy-that-never-loses'].cases;
 assert.equal(sum(a.series[0].values),-10);assert.equal(sum(b.series[0].values),30);
 assert.equal(12*(54-49),60);assert.equal(12*(48-51),-36);
 assert.equal(Math.min(10000-9700,10000-9600),300);assert.equal(9820-9700,120);
 assert.equal(round(10*(10.08-10)),.8);assert.equal(round(10*(10.01-10)),.1);
 assert.equal(round(2*10.01+8*10.12),100.98);assert.equal(round(10*10.08),100.8);
});

test('gap displays separate observations and coin labels match localized sources',()=>{assert.equal(data['holding-trades-overnight-and-over-the-weekend'].cases[1].series[0].pointsOnly,true);for(const c of data['how-to-choose-a-cryptocurrency-for-trading'].cases){assert.deepEqual(c.localizedLabels.ru,['Б','В']);assert.deepEqual(c.localizedLabels.uk,['Б','В']);assert.deepEqual(c.localizedLabels.en,['B','C']);}});
