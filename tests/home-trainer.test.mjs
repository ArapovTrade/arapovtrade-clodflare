import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');

test('library landing keeps only the lightweight localized simulator preview in server HTML',()=>{
 const dist='dist/project-arapov/browser/';
 if(!existsSync(new URL(dist,root)))return;
 for(const lang of ['ru','uk','en']){
  const html=read(dist+lang+'/freestudying/index.html');
  assert.match(html,/<app-home-trainer\b/);
  assert.match(html,/spy-history-preview\.svg/);
  assert.doesNotMatch(html,/<app-free-analysis\b/);
  assert.doesNotMatch(html,/free_courses_img\.(png|webp)/);
  assert.ok(html.includes('/'+lang+'/freestudying/trading-practice#practice-free-analysis'));
  assert.ok(html.includes('IEX Historical Data Terms of Use'));
 }
 const controller=read('src/app/home-trainer/home-trainer.component.ts');
 assert.match(controller,/import\('\.\.\/practice\/free-analysis\/free-analysis\.component'\)/);
 assert.match(controller,/ref\.instance\.open\(\)/);
});

test('preview is a small real chart and uses historical candles only through the default cutoff',()=>{
 const data=JSON.parse(read('src/app/practice/free-analysis/continuous-history.data.ts').match(/continuousCandles:readonly ReplayCandle\[\]=(\[.*?\]);/s)[1]);
 const preview=read('public/assets/img/content/spy-history-preview.svg');
 assert.ok(Buffer.byteLength(preview)<15000);
 assert.equal(data[99][0],'2017-05-25');
 assert.equal(data[99][4],241.71);
 assert.match(preview,/>05-25<\/text>/);
 assert.doesNotMatch(preview,/>05-26<\/text>/);
});
