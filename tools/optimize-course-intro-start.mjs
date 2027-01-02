// The first eight lessons use only the final 60 revealed D1/H1 bars of the
// same IEX history. Render those exact bars before downloading the full archive.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInContext,createContext} from 'node:vm';
import assert from 'node:assert/strict';
const dir='public/assets/interactive-course/',manifest=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
if(manifest.startup.introSnapshot){console.log('Intro snapshot already available');process.exit(0)}
assert(manifest.startup.windowedFrames);
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b)};
const hash=b=>createHash('sha256').update(b).digest('hex');
const save=(prefix,s)=>{const b=Buffer.from(s),file=prefix+hash(b).slice(0,20)+'.js';if(existsSync(dir+file))assert.deepEqual(readFileSync(dir+file),b);else writeFileSync(dir+file,b);return [file,b.length]};
const ru=readFileSync(dir+'ru.html','utf8'),coreFile=ru.match(/data-runtime="([^"]+)"/)[1].split(',')[0].replace('./','');
const context=createContext({});runInContext(readFileSync(dir+coreFile,'utf8'),context);
const Core=context.Core,pack=JSON.parse(readFileSync('public'+manifest.startup.originalJsonFallback.market));
const H=Core.buildIntradayHistory(pack,Core.continuousCase),cutoff=H.frames.D1.find(b=>b.row[0]==='2025-10-23').end;
const snapshot={frames:Object.fromEntries(['D1','H1'].map(tf=>[tf,Core.framePrefixWindow(H,tf,cutoff,60)]))};
for(const tf of ['D1','H1']){assert.equal(snapshot.frames[tf].at(-1).end,cutoff);for(const n of [20,24,45,60])assert.equal(JSON.stringify(Core.framePrefixWindow(snapshot,tf,cutoff,n)),JSON.stringify(Core.framePrefixWindow(H,tf,cutoff,n)))}
const startupOld=manifest.startup.file;let startup=readFileSync(dir+startupOld,'utf8');
startup=once(startup,'var spyHistory=null;','var spyHistory=null,spyPromise=null,spyReady=false;\n  window.getCourseIntroHistory=function(){return '+JSON.stringify(snapshot)+'};\n  window.courseSPYReady=function(){return spyReady};\n  window.ensureCourseSPY=function(){if(spyReady)return Promise.resolve();if(!spyPromise)spyPromise=resource("market","'+manifest.startup.sharedHistory.market+'","'+manifest.startup.originalJsonFallback.market+'","./history-market-644cfd03eda5bee7fba4.js").then(function(){spyReady=true}).catch(function(e){spyPromise=null;throw e});return spyPromise};');
startup=once(startup,'window.loadCourseTSLAForNavigation=function(){\n    if(tslaReady)return Promise.resolve(true);','function loadCourseHistoryForNavigation(symbol){\n    var ready=symbol==="SPY"?spyReady:tslaReady,ensure=symbol==="SPY"?window.ensureCourseSPY:window.ensureCourseTSLA;\n    if(ready)return Promise.resolve(true);');
startup=once(startup,'overlay.id="course-boot-status";','if(symbol==="SPY")labels=labels.map(function(s){return s.replace(/TSLA/g,"SPY")});\n      overlay.id="course-boot-status";');
startup=once(startup,'window.ensureCourseTSLA().then(function(){finish(true)}','ensure().then(function(){finish(true)}');
startup=once(startup,'  };\n  // Shared, read-only aggregate.','  }\n  window.loadCourseTSLAForNavigation=function(){return loadCourseHistoryForNavigation("TSLA")};\n  window.loadCourseSPYForNavigation=function(){return loadCourseHistoryForNavigation("SPY")};\n  // Shared, read-only aggregate.');
const oldResource='resource("market","'+manifest.startup.sharedHistory.market+'","'+manifest.startup.originalJsonFallback.market+'","./history-market-644cfd03eda5bee7fba4.js"),\n    loadScript(list[0])';
startup=once(startup,oldResource,'loadScript(list[0])');
startup=once(startup,'box.remove();message("arapov-course-ready");','box.remove();message("arapov-course-ready");\n    // The learner already opened the course. Prefetch the long history only\n    // after showing the first interactive chart; a resumed lesson awaits it.\n    if(!spyReady)window.ensureCourseSPY().catch(function(){});');
const [startupNew,startupBytes]=save('course-start-',startup);
for(const lang of ['ru','uk','en']){
 const path=dir+lang+'.html';let html=readFileSync(path,'utf8');const loc=manifest.locales[lang],refs=html.match(/data-runtime="([^"]+)"/)[1].split(',');
 for(const i of [3,4]){
  const ref=refs[i],old=ref.replace('./','');let s=readFileSync(dir+old,'utf8');
  if(i===3){
   s=once(s,'const H=window.getCourseSPYHistory(),KEY=','const H=window.getCourseIntroHistory(),KEY=');
   s=once(s,'function moveIntro(i){cancelIntroTimer();','let introTransitionPending=false;\nfunction moveIntro(i){if(introTransitionPending)return false;cancelIntroTimer();');
   s=once(s,' if(i>=LESSONS.length){state.finished=true;save();CourseNav.move(8);cleanup();onComplete();return true}',' if(i>=LESSONS.length){if(!window.courseSPYReady()){introTransitionPending=true;window.loadCourseSPYForNavigation().then(ok=>{introTransitionPending=false;if(ok)moveIntro(i);else render()},()=>{introTransitionPending=false;render()});return true}state.finished=true;save();CourseNav.move(8);cleanup();onComplete();return true}');
  }else{
   s=once(s,"if(needsTSLA(store.step)&&typeof TSLA_PACK==='undefined')window.courseInitialRender=window.ensureCourseTSLA().then(mountCourse);else mountCourse();","if(needsTSLA(store.step)&&typeof TSLA_PACK==='undefined')return window.ensureCourseTSLA().then(mountCourse);return mountCourse();");
   s=once(s,'if(introFinished())startFull();else startIntro(startFull);','if(introFinished())window.courseInitialRender=window.ensureCourseSPY().then(startFull);else startIntro(startFull);');
  }
  const [file,bytes]=save('runtime-'+lang+'-',s);html=html.replace(ref,'./'+file);loc.uniqueBytes+=bytes-loc.references[old];delete loc.references[old];loc.references[file]=bytes;
 }
 html=once(html,'./'+startupOld,'./'+startupNew);loc.uniqueBytes+=startupBytes-loc.references[startupOld];delete loc.references[startupOld];loc.references[startupNew]=startupBytes;loc.shellBytes=Buffer.byteLength(html);
 writeFileSync(path,html);
}
manifest.startup.file=startupNew;manifest.startup.sha256=hash(Buffer.from(startup));manifest.startup.introSnapshot={symbol:'SPY',cutoff:'2025-10-23',frames:['D1','H1'],bars:60,exact:true,fullArchive:'after intro ready or on resume'};
manifest.mobileLayout.revision='manual-next-blue-intro-snapshot';
writeFileSync(dir+'course-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(startupNew,'snapshot bytes',Buffer.byteLength(JSON.stringify(snapshot)));
