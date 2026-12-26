import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const text=readFileSync(new URL('../src/app/article-visual-practice/article-visual-practice.data.ts',import.meta.url),'utf8');
const data=JSON.parse(text.split('const practiceData=')[1].split(' satisfies')[0]);
const rounded=v=>Math.round(v*100)/100;
const langs=['ru','uk','en'];
test('14 article topics, 28 complete localized scenario records, series align',()=>{
 assert.equal(Object.keys(data).length,14);
 for(const [slug,p] of Object.entries(data)){
  assert.equal(p.cases.length,2,slug);
  for(const c of p.cases){
   assert.equal(c.options.length,3,slug);assert.ok(c.correct>=0&&c.correct<c.options.length);
   for(const s of c.series){assert.equal(s.values.length,c.labels.length,slug);assert.ok(s.values.every(Number.isFinite));}
   for(const lang of langs){for(const v of [p.title,c.description,c.question,c.explanation,c.chartTitle,...c.options,...c.series.map(s=>s.label)])assert.ok(v[lang]?.trim().length,slug+' '+lang);}
   if(c.candles){const [o,h,l,cl]=c.series.map(s=>s.values);for(let i=0;i<o.length;i++)assert.ok(h[i]>=Math.max(o[i],cl[i])&&l[i]<=Math.min(o[i],cl[i]),slug);}
   if(c.volume){assert.equal(c.volume.length,c.labels.length);assert.ok(c.volume.every(v=>v>0));}
  }
 }
});
test('Bollinger bands from two valid 23-close sequences using SMA20 ±2 population SD',()=>{
 const histories=[[88,112,95,100,101,101,101,102,100,100,100,100,100,100,100,100,100,100,100,100,97,98,100],[101,101,101,96,96,98,102,102,106,102,102,102,102,102,102,102,102,102,102,101,103,107,109]];
 for(const [j,a] of histories.entries()){
  const c=data['bollinger-bands'].cases[j];
  for(let i=0;i<4;i++){const z=a.slice(i,i+20);const m=z.reduce((x,y)=>x+y,0)/20;const sd=Math.sqrt(z.reduce((s,v)=>s+(v-m)**2,0)/20);
   assert.equal(c.series[1].values[i],rounded(m+2*sd));assert.equal(c.series[2].values[i],rounded(m-2*sd));
   assert.equal(c.series[0].values[i],j?z[19]:rounded(m));
  }
 }
 assert.equal(rounded((109-96)/(108-96)),1.08);
});
test('ADX Wilder smoothing, MACD EMA9, VWAP volume-weighted and stochastic SMA3 agree with displayed readings',()=>{
 for(const c of data['adx-indicator'].cases){const [plus,minus,adx]=c.series.map(s=>s.values);let prev=adx[0];for(let i=1;i<4;i++){prev=(13*prev+100*Math.abs(plus[i]-minus[i])/(plus[i]+minus[i]))/14;assert.equal(rounded(prev),adx[i]);}}
 for(const c of data['macd-indicator'].cases){const [m,s]=c.series.map(s=>s.values);let prev=s[0];for(let i=1;i<m.length;i++){prev=.8*prev+.2*m[i];assert.equal(rounded(prev),s[i]);}}
 for(const [j,c] of data['vwap-indicator'].cases.entries()){const [p,vwap]=c.series.map(s=>s.values),v=j?[10,10,50]:[10,30,10];let sum=0,n=0;for(let i=0;i<p.length;i++){sum+=p[i]*v[i];n+=v[i];assert.equal(rounded(sum/n),vwap[i]);}}
 const [k,d]=data['stochastic-oscillator'].cases[1].series.map(s=>s.values);for(let i=2;i<k.length;i++)assert.equal(rounded((k[i]+k[i-1]+k[i-2])/3),d[i]);
 assert.equal(rounded((3*13+9)/14),data['atr-indicator'].cases[1].series[1].values[2]);
});
