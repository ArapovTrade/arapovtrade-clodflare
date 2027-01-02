import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
const dir='public/assets/interactive-course/',m=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
for(const lang of ['ru','uk','en'])test(lang+' uses explicit learner navigation and ordered preloaded script execution',()=>{
 const html=readFileSync(dir+lang+'.html','utf8'),files=html.match(/data-runtime="([^"]+)"/)[1].split(',').map(x=>x.replace('./',''));
 assert.equal(files.length,5);
 for(const file of files){const data=readFileSync(dir+file);assert.equal(createHash('sha256').update(data).digest('hex').slice(0,20),file.match(/-([a-f0-9]{20})\.js$/)[1]);assert.equal(m.locales[lang].references[file],data.length);}
 const intro=readFileSync(dir+files[3],'utf8'),main=readFileSync(dir+files[4],'utf8'),startup=readFileSync(dir+m.startup.file,'utf8');
 assert.match(intro,/function scheduleIntro\(\)\{\/\* Feedback stays until the learner chooses Next\. \*\/\}/);
 assert.match(intro,/function renderInstruction\(\)\{creditIntro\(\);syncCourseNavigation/);
 assert.match(main,/if\(p\)\{advanceCurrentFeedback\(p,true\);return\}/);
 assert.match(main,/function scheduleAdvance\(\).*micro\.pending\(\).*micro\.skipPending\(\).*validationTried=s;validate\(\)/);
 assert.doesNotMatch(main,/if\(phase==='micro'\)|phase==='topic'\)\{if\(store\.done/);
 assert.match(main,/&&CourseNav\.end,link=/);
 assert.match(intro,/const H=window\.getCourseIntroHistory\(\)/);
 assert.match(main,/SPY_HISTORY=window\.getCourseSPYHistory\(\)/);
 assert.match(startup,/link\.rel="preload";link\.as="script"/);
 assert.match(startup,/list\.slice\(1\)\.reduce/);
 assert.equal(m.startup.parallelRuntime,true);
 assert.match(main,/window\.courseInitialRender=window\.ensureCourseSPY\(\)\.then\(startFull\)/);
 assert.match(intro,/window\.loadCourseSPYForNavigation\(\)/);
 assert.match(startup,/if\(!spyReady\)window\.ensureCourseSPY\(\)\.catch/);
});
