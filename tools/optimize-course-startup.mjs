// Preserve the reviewed lesson code and evaluation order. Start downloading all
// required scripts after the explicit course launch, and share the unchanged
// SPY history between the introduction and the full course.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='public/assets/interactive-course/';
const manifest=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const put=(prefix,suffix,source)=>{
 const bytes=Buffer.from(source),file=prefix+sha(bytes).slice(0,20)+suffix;
 if(existsSync(dir+file))assert.deepEqual(readFileSync(dir+file),bytes);
 else writeFileSync(dir+file,bytes);
 return {file,bytes,hash:sha(bytes)};
};
if(manifest.startup.parallelRuntime===true){
 console.log('Course runtime already optimized');process.exit(0);
}
const previous=manifest.startup.file,original=readFileSync(dir+previous,'utf8');
const marker='  Promise.all([\n    resource("market"';
assert(original.includes(marker),'Unexpected startup source');
const insert=`  // Shared, read-only aggregate. Both the introduction and full course need
  // exactly the same historical SPY arrays; build them once per document.
  var spyHistory=null;
  window.getCourseSPYHistory=function(){return spyHistory||(spyHistory=Core.buildIntradayHistory(window.market,Core.continuousCase))};
  // Course shell is opened only by the learner. Download in parallel, but
  // retain the existing sequence of script evaluation after data is ready.
  list.slice(1).forEach(function(file){var link=document.createElement("link");link.rel="preload";link.as="script";link.href=file;document.head.appendChild(link)});
`;
const startup=put('course-start-','.js',original.replace(marker,insert+marker));
for(const lang of ['ru','uk','en']){
 const name=lang+'.html',html=readFileSync(dir+name,'utf8');
 const list=html.match(/data-runtime="([^"]+)"/)?.[1].split(',');
 assert.equal(list?.length,5);
 const loc=manifest.locales[lang];
 let replaced=html.replace(previous,startup.file);
 for(const entry of list){
  const old=entry.replace(/^\.\//,''),src=readFileSync(dir+old,'utf8'),needle='Core.buildIntradayHistory(market,Core.continuousCase)';
  if(!src.includes(needle))continue;
  assert.equal(src.split(needle).length,2,'Unexpected duplicate construction');
  const runtime=put('runtime-'+lang+'-','.js',src.replace(needle,'window.getCourseSPYHistory()'));
  replaced=replaced.replace(entry,'./'+runtime.file);
  loc.uniqueBytes+=runtime.bytes.length-loc.references[old];delete loc.references[old];loc.references[runtime.file]=runtime.bytes.length;
 }
 assert.equal((replaced.match(/data-runtime="([^"]+)"/)?.[1].split(',').filter((r,i)=>r!==list[i])??[]).length,2);
 writeFileSync(dir+name,replaced);
 loc.shellBytes=Buffer.byteLength(replaced);loc.uniqueBytes+=startup.bytes.length-loc.references[previous];delete loc.references[previous];loc.references[startup.file]=startup.bytes.length;
}
manifest.startup.file=startup.file;manifest.startup.sha256=startup.hash;manifest.startup.parallelRuntime=true;manifest.startup.memoizedSPYHistory=true;
manifest.mobileLayout.revision='stable-feedback-parallel-runtime';
writeFileSync(dir+'course-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(startup.file,startup.bytes.length);
