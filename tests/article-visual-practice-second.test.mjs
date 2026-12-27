import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const text=readFileSync(new URL('../src/app/article-visual-practice/article-visual-practice-second.data.ts',import.meta.url),'utf8');
const data=JSON.parse(text.split('const secondPractices=')[1].split(' satisfies')[0]);
const langs=['ru','uk','en'];
test('10 second-wave topics with localized and internally coherent graphs',()=>{
 assert.equal(Object.keys(data).length,10);
 for(const [slug,p] of Object.entries(data)){
  assert.equal(p.cases.length,2,slug);
  for(const c of p.cases){
   assert.equal(c.options.length,3,slug);assert.ok(c.correct>=0&&c.correct<c.options.length);
   for(const s of c.series){assert.equal(s.values.length,c.labels.length,slug);assert.ok(s.values.every(Number.isFinite));}
   for(const l of langs)for(const v of [p.title,c.description,c.question,c.explanation,c.chartTitle,...c.options,...c.series.map(s=>s.label)])assert.ok(v[l]?.trim(),slug+' '+l);
   if(c.candles){const [o,h,l,cl]=c.series.map(s=>s.values);for(let i=0;i<o.length;i++)assert.ok(h[i]>=Math.max(o[i],cl[i])&&l[i]<=Math.min(o[i],cl[i]),slug);}
   for(const z of c.zones??[])assert.ok(z.hi>=z.lo&&Number.isFinite(z.lo)&&Number.isFinite(z.hi));
  }
 }
});
test('ordinary impulse wave rules and FVG bounds from actual shown OHLC',()=>{
 const [a,b]=data['elliott-waves'].cases.map(c=>c.series[0].values);
 function check(v){let [z,w1,w2,w3,w4,w5]=v;return [w2>z,w3-w2>=Math.min(w1-z,w5-w4),w4>w1];}
 assert.deepEqual(check(a),[true,true,true]);assert.deepEqual(check(b),[true,false,true]);
 const [f1,f2]=data['imbalance-fvg'].cases;
 assert.deepEqual([f1.series[1].values[0],f1.series[2].values[2]],[102,106]);
 assert.deepEqual([f2.series[1].values[2],f2.series[2].values[0]],[103,108]);
 assert.ok(f2.series[1].values[3]>103&&f2.series[1].values[3]<108);
});
test('re-entry and averaging calculations, limits and stop scenarios',()=>{
 const [r1,r2]=data['re-entering-a-trade-after-a-stop-loss'].cases;
 assert.deepEqual(r1.series[0].values,[1,2,3,4].map(n=>8+n*(32-27)));
 assert.equal(Math.floor((20-8)/(32-27)),2);assert.equal(32+2*(32-27),42);assert.equal(Math.max(...r2.series[0].values),35.5);assert.equal(r2.series[0].values.at(-1),32);
 const [avg,m]=data['averaging-martingale'].cases;const prices=[80,75,70];
 assert.deepEqual(avg.series[0].values,prices.map(p=>p-100));assert.deepEqual(avg.series[1].values,prices.map(p=>p*2-180));
 assert.deepEqual(m.series[1].values,[0,1,2,3].map(i=>m.series[0].values.slice(0,i+1).reduce((x,y)=>x+y,0)));
 assert.equal(600-350,250);assert.ok(m.series[0].values[3]>250);
 const [s1,s2]=data['trading-without-a-stop-loss'].cases;
 assert.deepEqual(s1.series[0].values,[82,79.5,78]);
 assert.equal(20*(s1.series[0].values.at(-1)-82),-80);
 assert.equal(s1.series[0].values.includes(75),false);
 assert.equal(s2.series[0].values[0]-s2.series[0].values[1],60);
});
