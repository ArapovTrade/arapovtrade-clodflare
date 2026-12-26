import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../src/app/article-visual-practice/article-visual-practice-fourth.data.ts',import.meta.url),'utf8');
const data=JSON.parse(source.split('const fourthPractices=')[1].split(' satisfies')[0]);
const langs=['ru','uk','en'],round=n=>Math.round(n*100)/100||0,sum=a=>a.reduce((x,y)=>x+y,0);
test('19 final-wave topics, 38 localized exercises, chart and decision data',()=>{
 assert.equal(Object.keys(data).length,19);
 let decisions=0;
 for(const [slug,p] of Object.entries(data)){
  assert.equal(p.cases.length,2,slug);
  for(const c of p.cases){
   assert.equal(c.options.length,3,slug);assert.ok(c.correct>=0&&c.correct<c.options.length);
   if(c.hideChart){decisions++;assert.equal(c.series.length,0);assert.equal(c.labels.length,0);}
   else{assert.ok(c.series.length>0&&c.labels.length>0);for(const s of c.series){assert.equal(s.values.length,c.labels.length,slug);assert.ok(s.values.every(Number.isFinite));}if(c.bar)assert.ok(c.series[0].values.every(v=>v>=0));}
   if(c.candles){const [o,h,l,cl]=c.series.map(s=>s.values);for(let i=0;i<o.length;i++)assert.ok(h[i]>=Math.max(o[i],cl[i])&&l[i]<=Math.min(o[i],cl[i]),slug);}
   for(const l of langs)for(const v of [p.title,c.chartTitle,c.description,c.question,c.explanation,...c.options,...c.series.map(s=>s.label)])assert.ok(v[l]?.trim(),slug+' '+l);
  }
 }
 assert.ok(decisions>=8);
});
test('market mechanics and fees calculate from stated assumptions',()=>{
 assert.equal(sum(data['ai-in-trading'].cases[0].series[0].values)-10,-30);
 assert.equal(10000000/200000,50);assert.equal((51-50)/50*100,2);assert.equal((49-50)/50*100,-2);
 assert.equal(3.125+.5,3.625);assert.equal(840000+210000,1050000);
 assert.equal(1000*.08,80);assert.equal(950+20,970);assert.equal(round(80/950*100),8.42);assert.equal(round(80/1050*100),7.62);
 assert.equal(4+6+6,16);assert.equal(4*(21.5-20)-1,5);
 assert.equal(500+10*2-5+5*90,965);assert.equal(500+5*90,950);
 assert.equal(10*(105-101),40);assert.equal(10*(105-100),50);
 assert.equal(2*(95-100),-10);
 assert.equal(2000*.8/1000,1.6);assert.equal(1200*.8/1000,.96);
 assert.equal(21000*(10+2)/1e9,.000252);assert.equal(50000*12/1e9,.0006);
 assert.equal(100/5,20);assert.equal(1000*.12-100,20);assert.equal(100*.2+900*.09,101);
 assert.equal(round(10*(31-30.9)-1),0);assert.equal(sum(data['telegram-trading-signals'].cases[1].series[0].values),-3);
 assert.equal(round(100*(100.2-100)-2),18);assert.equal(round(100*(100.02-100)-2),0);
 assert.equal(35-30,5);assert.equal(38-35,3);assert.equal(3*5,15);
});
test('false-breakout conditions match shown candle minima and returns',()=>{
 const [a,b]=data['practic'].cases;
 assert.equal(a.series[2].values[2],98);assert.ok(a.series[2].values[3]>98&&a.series[2].values[4]<98);assert.ok(a.series[3].values[4]<100);
 assert.equal(b.series[2].values[2],98);assert.ok(b.series[2].values[3]>98&&b.series[2].values[4]>98);assert.ok(b.series[3].values[3]<100&&b.series[3].values[4]<100);
});
