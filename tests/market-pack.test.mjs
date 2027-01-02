import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {buildSync} from 'esbuild';
const code=buildSync({stdin:{contents:"export * from './market-pack'; export * from './market-instruments.config';export * from './intraday-history.model';export * from './continuous-history.data';",resolveDir:process.cwd()+'/src/app/practice/free-analysis',loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports',code)(m,m.exports);
const {unpackMarketPack,MARKET_INSTRUMENTS,buildIntradayHistory,buildInstrumentHistory,continuousCase}=m.exports;
for(const instrument of MARKET_INSTRUMENTS)test(instrument.symbol+' packed archive is bit-exact and at least 45% lighter',()=>{
 const a=readFileSync('public'+instrument.url),b=readFileSync('public'+instrument.packedUrl),original=JSON.parse(a),packed=JSON.parse(b);
 assert.equal(createHash('sha256').update(b).digest('hex').slice(0,16),instrument.packedUrl.match(/-([a-f0-9]{16})\.json$/)[1]);
 assert.equal(original.rows.length,instrument.count);
 assert.deepEqual(unpackMarketPack(packed),original);
 assert.ok(gzipSync(b,{level:9}).length<gzipSync(a,{level:9}).length*.55);
 const build=p=>instrument.symbol==='SPY'?buildIntradayHistory(p,continuousCase):buildInstrumentHistory(p,instrument,continuousCase);
 const old=build(original),now=build(packed);
 for(const tf of ['M5','M15','H1','D1'])assert.deepEqual(now.frames[tf],old.frames[tf]);
 assert.deepEqual(now.master,old.master);
});
test('invalid column shapes and numbers are rejected before fallback',()=>{
 const make=()=>({schema:2,count:1,cols:[[30],[100],[5],[5],[2],[9]]});
 assert.deepEqual(unpackMarketPack(make()).rows,[[30,100,105,95,102,9]]);
 for(const corrupt of [p=>p.count=0,p=>p.count=2,p=>p.cols.pop(),p=>p.cols[1].push(3),p=>p.cols[0][0]=0,p=>p.cols[1][0]=NaN,p=>p.cols[2][0]=-1,p=>p.cols[3][0]=101,p=>p.cols[4][0]=6,p=>p.cols[5][0]=0]){const p=make();corrupt(p);assert.throws(()=>unpackMarketPack(p));}
 const old={schema:1,rows:[[30,100,105,95,102,9]]};assert.equal(unpackMarketPack(old),old);
});
test('all course languages share the same packed SPY and TSLA assets, retaining original fallback',()=>{
 const root='public/assets/interactive-course/',m=JSON.parse(readFileSync(root+'course-manifest.json','utf8'));
 const spy=MARKET_INSTRUMENTS.find(i=>i.symbol==='SPY'),tsla=MARKET_INSTRUMENTS.find(i=>i.symbol==='TSLA');
 assert.deepEqual(m.startup.sharedHistory,{market:spy.packedUrl,TSLA_PACK:tsla.packedUrl});
 assert.deepEqual(m.startup.originalJsonFallback,{market:spy.url,TSLA_PACK:tsla.url});
 const startup=readFileSync(root+m.startup.file),s=startup.toString();
 assert.equal(createHash('sha256').update(startup).digest('hex'),m.startup.sha256);
 for(const lang of ['ru','uk','en']){
  const html=readFileSync(root+lang+'.html','utf8');
  assert.ok(html.includes('./'+m.startup.file));assert.ok(m.locales[lang].references[m.startup.file]===startup.length);
 }
 for(const instrument of [spy,tsla]){assert.ok(s.includes(instrument.packedUrl));assert.ok(s.includes(instrument.url));}
 assert.ok(s.includes('ensureCourseTSLA'));assert.ok(s.includes('loadCourseTSLAForNavigation'));
});
