// Avoid allocating the full revealed prefix when only a fixed visible/warm
// subset is needed. All price values, partial bars and window lengths survive.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='public/assets/interactive-course/',manifest=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
if(manifest.startup.windowedFrames){console.log('Course chart windows already optimized');process.exit(0);}
assert(manifest.startup.singlePassFrames);
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b)};
for(const lang of ['ru','uk','en']){
 const path=dir+lang+'.html';let html=readFileSync(path,'utf8');const refs=html.match(/data-runtime="([^"]+)"/)[1].split(','),loc=manifest.locales[lang];
 for(const i of [0,3,4]){
  const ref=refs[i],old=ref.replace('./','');let s=readFileSync(dir+old,'utf8');
  if(i===0){
   s=once(s,'framePrefix:()=>e1,groupFrames:','framePrefix:()=>e1,framePrefixWindow:()=>courseFramePrefixWindow,groupFrames:');
   s=once(s,'function e1(e,t,r){let n=e.frames[t],a=M2(n,r),o=n[a];return o.end<=r?n.slice(0,a+1):[...n.slice(0,a),{row:G2(e.master.candles,o.start,r,t),start:o.start,end:r}]}','function courseFramePrefixWindow(e,t,r,c=Infinity){let n=e.frames[t],a=M2(n,r),o=n[a],start=Math.max(0,a+1-c);if(c<=0)return[];return o.end<=r?n.slice(start,a+1):[...n.slice(start,a),{row:G2(e.master.candles,o.start,r,t),start:o.start,end:r}]}function e1(e,t,r){return courseFramePrefixWindow(e,t,r)}');
  }else if(i===3){
   s=once(s,'const frames=Core.framePrefix(H,state.tf,cutoff);view=frames.slice(-defaultZoom);','view=Core.framePrefixWindow(H,state.tf,cutoff,defaultZoom);');
  }else{
   s=once(s,'view=Core.framePrefix(H,session.tf,session.inspectCutoff??idx()).slice(-session.zoom);','view=Core.framePrefixWindow(H,session.tf,session.inspectCutoff??idx(),session.zoom);');
   s=once(s,'const frames=Core.framePrefix(H,session.tf,session.inspectCutoff??idx()),warm=frames.slice(-Math.max(session.zoom+300,350));','const warm=Core.framePrefixWindow(H,session.tf,session.inspectCutoff??idx(),Math.max(session.zoom+300,350));');
  }
  const data=Buffer.from(s),file='runtime-'+lang+'-'+createHash('sha256').update(data).digest('hex').slice(0,20)+'.js';
  if(existsSync(dir+file))assert.deepEqual(readFileSync(dir+file),data);else writeFileSync(dir+file,data);
  html=html.replace(ref,'./'+file);loc.uniqueBytes+=data.length-loc.references[old];delete loc.references[old];loc.references[file]=data.length;
 }
 writeFileSync(path,html);loc.shellBytes=Buffer.byteLength(html);
}
manifest.startup.windowedFrames=true;manifest.mobileLayout.revision='manual-next-single-pass-windowed';
writeFileSync(dir+'course-manifest.json',JSON.stringify(manifest,null,2)+'\n');
