// Build content-addressed, lossless history packs without changing source history.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {buildSync} from 'esbuild';
import assert from 'node:assert/strict';
const dir='public/assets/market-history';
const {outputFiles}=buildSync({entryPoints:['src/app/practice/free-analysis/market-pack.ts'],bundle:true,write:false,format:'cjs',platform:'node'});
const module={exports:{}};new Function('module','exports',outputFiles[0].text)(module,module.exports);
const {unpackMarketPack}=module.exports;
const manifest={};
for(const file of readdirSync(dir).filter(x=>/-(?:[a-f0-9]{15,16})\.json$/.test(x)&&!x.includes('-packed-v2-'))){
  const raw=readFileSync(dir+'/'+file),original=JSON.parse(raw);
  assert.equal(original.schema,1);let time=0,close=0;
  const cols=Array.from({length:6},()=>[]);
  for(const [t,o,h,l,c,v] of original.rows){const d=[t-time,o-close,h-o,o-l,c-o,v];d.forEach((value,i)=>cols[i].push(value));time=t;close=c;}
  const {rows,...metadata}=original;
  const pack={...metadata,schema:2,count:rows.length,cols};
  assert.deepEqual(unpackMarketPack(pack),original);
  const encoded=Buffer.from(JSON.stringify(pack)),hash=createHash('sha256').update(encoded).digest('hex');
  const out=file.replace(/-[a-f0-9]{15,16}\.json$/,'-packed-v2-'+hash.slice(0,16)+'.json');
  writeFileSync(dir+'/'+out,encoded);
  manifest[original.symbol]={original:'/assets/market-history/'+file,packed:'/assets/market-history/'+out,rows:rows.length,sha256:hash,originalBytes:raw.length,packedBytes:encoded.length,originalGzip:gzipSync(raw,{level:9}).length,packedGzip:gzipSync(encoded,{level:9}).length};
}
assert.equal(Object.keys(manifest).length,7);
console.log(JSON.stringify(manifest,null,2));
