// The published course uses a prebuilt, reviewed Core bundle. Apply exactly
// the same tested single-scan algorithm to its internal history builder,
// without modifying lesson code or the public Core API.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {transformSync} from 'esbuild';
import assert from 'node:assert/strict';
const dir='public/assets/interactive-course/';
const manifest=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
if(manifest.startup.singlePassFrames){console.log('Frame aggregation already optimized');process.exit(0);}
const ts=readFileSync('src/app/practice/free-analysis/intraday-history.model.ts','utf8');
const source=ts.slice(ts.indexOf('export function groupAllFrames('),ts.indexOf('function decodeMarketRows(')).replace('export function','function').replace('aggregate(rows,start,end,tf)','G2(rows,start,end,tf)');
assert(source.startsWith('function groupAllFrames(')&&source.includes('G2(rows,start,end,tf)'));
const impl=transformSync(source,{loader:'ts',minifyWhitespace:true,minifySyntax:true}).code.trim();
assert(impl.startsWith('function groupAllFrames('));
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b)};
for(const lang of ['ru','uk','en']){
 const path=dir+lang+'.html',html=readFileSync(path,'utf8'),ref=html.match(/data-runtime="([^"]+)"/)[1].split(',')[0],old=ref.replace('./',''),loc=manifest.locales[lang];
 let s=readFileSync(dir+old,'utf8');
 assert(!s.includes('function groupAllFrames('));
 s=once(s,'function X2(e,t,r,n=P(e,"D1")){let a=n[t.cutoffIndex].end,o=e.length-1;return{master:{...t,id:r,candles:e,cutoffIndex:a,revealIndex:o,publishedAt:e[a][0]},frames:{D1:n,H1:P(e,"H1"),M15:P(e,"M15"),M5:P(e,"M5")}}}',impl+'function X2(e,t,r,n=groupAllFrames(e)){let a=n.D1[t.cutoffIndex].end,o=e.length-1;return{master:{...t,id:r,candles:e,cutoffIndex:a,revealIndex:o,publishedAt:e[a][0]},frames:n}}');
 s=once(s,'let r=$2(e,"SPY",175682),n=P(r,"D1");','let r=$2(e,"SPY",175682),all=groupAllFrames(r),n=all.D1;');
 s=once(s,'return X2(r,t,J2,n)','return X2(r,t,J2,all)');
 s=once(s,'let n=$2(e,t.symbol,t.count),a=P(n,"D1"),o=a.map(p=>p.row);','let n=$2(e,t.symbol,t.count),all=groupAllFrames(n),a=all.D1,o=a.map(p=>p.row);');
 s=once(s,'return X2(n,g,t.id,a)','return X2(n,g,t.id,all)');
 const bytes=Buffer.from(s),hash=createHash('sha256').update(bytes).digest('hex'),file='runtime-'+lang+'-'+hash.slice(0,20)+'.js';
 if(existsSync(dir+file))assert.deepEqual(readFileSync(dir+file),bytes);else writeFileSync(dir+file,bytes);
 const output=html.replace(ref,'./'+file);writeFileSync(path,output);
 loc.uniqueBytes+=bytes.length-loc.references[old];delete loc.references[old];loc.references[file]=bytes.length;loc.shellBytes=Buffer.byteLength(output);
 console.log(lang,old,'→',file);
}
manifest.startup.singlePassFrames=true;
manifest.mobileLayout.revision='manual-next-single-pass-frames';
writeFileSync(dir+'course-manifest.json',JSON.stringify(manifest,null,2)+'\n');
