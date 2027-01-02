import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInContext,createContext} from 'node:vm';
import {readFileSync} from 'node:fs';
const dir='public/assets/interactive-course/',m=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
test('intro contains only the exact already-revealed D1/H1 bars and no future bars',()=>{
 const s=readFileSync(dir+m.startup.file,'utf8');
 const snapshot=JSON.parse(s.match(/window\.getCourseIntroHistory=function\(\)\{return (\{.*\})\};/)[1]);
 assert.deepEqual(Object.keys(snapshot.frames),['D1','H1']);
 const pack=JSON.parse(readFileSync('public'+m.startup.originalJsonFallback.market));
 for(const l of ['ru','uk','en']){
  const html=readFileSync(dir+l+'.html','utf8'),file=html.match(/data-runtime="([^"]+)"/)[1].split(',')[0].replace('./',''),ctx=createContext({});
  runInContext(readFileSync(dir+file,'utf8'),ctx);const Core=ctx.Core,H=Core.buildIntradayHistory(pack,Core.continuousCase);
  const cutoff=H.frames.D1.find(b=>b.row[0]===m.startup.introSnapshot.cutoff).end;
  for(const tf of ['D1','H1']){
   assert.equal(snapshot.frames[tf].length,60);assert.equal(snapshot.frames[tf].at(-1).end,cutoff);
   assert.ok(snapshot.frames[tf].every(b=>b.end<=cutoff));
   for(const count of [20,24,45,60])assert.equal(JSON.stringify(Core.framePrefixWindow(snapshot,tf,cutoff,count)),JSON.stringify(Core.framePrefixWindow(H,tf,cutoff,count)));
  }
 }
});
