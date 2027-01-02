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
  assert.match(html,/<app-home-journal\b/);
  assert.match(html,/class="trainer-journal"/);
  assert.match(html,/class="trainer-course"/);
  assert.doesNotMatch(html,/class="home-journal-card"/);
  assert.doesNotMatch(html,/class="(?:coins|cube)"/);
  assert.doesNotMatch(html,/class="trainer-start"/);
  assert.doesNotMatch(html,/class="reading-resume-card"/);
  assert.doesNotMatch(html,/<app-trade-journal\b/);
  assert.ok(html.indexOf('id="home-journal"')<html.indexOf('class="up-block"'));
  const footer=html.slice(html.lastIndexOf('<footer'),html.lastIndexOf('</footer>'));
  assert.ok(footer.includes('href="/'+lang+'/privacy-policy"'),lang);
  assert.ok(footer.includes('href="/'+lang+'/disclaimer"'),lang);
  assert.ok(!footer.includes('/freestudying/wyckoff-method'),lang);
  const practice=read(dist+lang+'/freestudying/trading-practice/index.html');
  const practiceFooter=practice.slice(practice.lastIndexOf('<footer'),practice.lastIndexOf('</footer>'));
  assert.ok(practiceFooter.includes('href="/'+lang+'/privacy-policy"'),lang);
  assert.ok(practiceFooter.includes('href="/'+lang+'/disclaimer"'),lang);
  assert.match(html,/spy-history-preview-30-mobile-readable-ma-rsi(?:-comma)?\.svg/);
  assert.match(html,/spy-history-preview-30-desktop-readable-ma-rsi(?:-comma)?\.svg/);
  assert.match(html,/class="preview-instrument-select"/);
  for(const ticker of ["SPY","QQQ","AAPL","NVDA","TSLA","GLD","USO"])assert.ok(html.includes('value="'+ticker+'"'),ticker);
  assert.doesNotMatch(html,/<app-free-analysis\b/);
  assert.doesNotMatch(html,/free_courses_img\.(png|webp)/);
  assert.ok(html.includes('/'+lang+'/freestudying/trading-practice#practice-trade-journal'));
  assert.ok(html.includes('/'+lang+'/freestudying/freeeducation'));
  assert.ok(html.includes('IEX Historical Data Terms of Use'));
 }
 const controller=read('src/app/home-trainer/home-trainer.component.ts');
 assert.match(controller,/import\('\.\.\/practice\/free-analysis\/free-analysis\.component'\)/);
 assert.match(controller,/ref\.instance\.open\(\)/);
 const journal=read('src/app/home-trainer/home-journal.component.ts');
 assert.match(journal,/import\('\.\.\/practice\/trade-journal\/trade-journal\.component'\)/);
 assert.match(journal,/trainer\.journalState\(\)/);
 assert.match(journal,/trainer\.startJournalSeries/);
});

test('preview is a small real chart and uses historical candles only through the default cutoff',()=>{
 const data=JSON.parse(read('src/app/practice/free-analysis/continuous-history.data.ts').match(/continuousCandles:readonly ReplayCandle\[\]=(\[.*?\]);/s)[1]);
 const preview=read('public/assets/img/content/spy-history-preview-85.svg');
 assert.ok(Buffer.byteLength(preview)<15000);
 const wicks=[...preview.matchAll(/<path d="([^"]+)" fill="none" stroke="#[0-9a-f]+" stroke-width="\.75"/g)];
 assert.equal(wicks.reduce((n,x)=>n+(x[1].match(/M/g)?.length??0),0),85);
 assert.match(preview,/<rect width="600" height="300" fill="#fff"/);
 assert.equal(data[99][0],'2017-05-25');
 assert.equal(data[99][4],241.71);
 assert.match(preview,/>05-25<\/text>/);
 assert.doesNotMatch(preview,/>05-26<\/text>/);
});

 test('preview uses the same 85 candles with legible desktop labels',()=>{
 const original=read('public/assets/img/content/spy-history-preview-85.svg');
 const readable=read('public/assets/img/content/spy-history-preview-85-readable.svg');
 assert.equal(readable,original.replace('viewBox="0 0 600 300"','viewBox="0 0 600 300" preserveAspectRatio="none"').replace('font-size="11"','font-size="16"'));
 });

test('desktop and mobile previews render exactly the last 30 real candles before the cutoff',()=>{
 for(const size of ['mobile','desktop']){const preview=read('public/assets/img/content/spy-history-preview-30-'+size+'-readable-ma-rsi.svg');
 const wicks=[...preview.matchAll(/<path d="([^"]+)" fill="none" stroke="#[0-9a-f]+" stroke-width="\.75"/g)];
 assert.equal(wicks.reduce((n,x)=>n+(x[1].match(/M/g)?.length??0),0),30);
 assert.match(preview,/>05-25<\/text>/);assert.doesNotMatch(preview,/>05-26<\/text>/);
 assert.match(preview,/data-preview-indicator="ma"/);assert.match(preview,/data-preview-indicator="rsi"/);}

});

test('preview MA legend, divider, RSI heading and grid have separate vertical space',()=>{
 for(const size of ['mobile','desktop']){
  const preview=read('public/assets/img/content/spy-history-preview-30-'+size+'-readable-ma-rsi.svg');
  const legend=Number(preview.match(/<text x="[^"]+" y="([^"]+)" fill="#147ab8">MA 20/)[1]);
  const divider=Number(preview.match(/<path d="M12 ([^H]+)H[^"]+" stroke="#b7d5e5"/)[1]);
  const rsi=Number(preview.match(/<text x="[^"]+" y="([^"]+)" fill="#17364a" font-weight="bold">RSI/)[1]);
  const font=size==='mobile'?11:15;
  assert.ok(divider-legend>=7);assert.ok(rsi-divider>=font+5);
  const panel=preview.slice(preview.indexOf('>RSI</text>'));
  const grid=[...panel.matchAll(/<path d="M12 ([^H]+)H[^"]+" stroke="#d6e3eb"/g)].map(m=>Number(m[1]));
  assert.ok(Math.min(...grid)-rsi>=8);
 }
});

test('RSI preview legend clearly separates the period and the localized bold value',()=>{
 for(const size of ['mobile','desktop'])for(const suffix of ['', '-comma']){
  const svg=read('public/assets/img/content/spy-history-preview-30-'+size+'-readable-ma-rsi'+suffix+'.svg');
  assert.ok(svg.includes('RSI (14) <tspan font-weight="bold">'+(suffix?'63,90':'63.90')+'</tspan>'));
 }
});

test('preview controls dispatch their own intent instead of only activating the simulator',()=>{
 const html=read('src/app/home-trainer/home-trainer.component.html');
 for(const action of ['buy','sell','close','M5','M15','H1','D1','zoomIn','zoomOut','fullscreen','indicator','level','crosshair','clear','step1','step7']){
  assert.match(html,new RegExp('<button[^>]*data-preview-action="'+action+'"[^>]*\\(click\\)="previewAction\\(\''+action+'\'\\)"'),action);
 }
 const controller=read('src/app/home-trainer/home-trainer.component.ts');
 assert.match(controller,/if\(this\.previewIntentPending\|\|this\.disposed\)return/);
 assert.match(controller,/await this\.activate\(false\);const instance=this\.instance\(\);if\(instance\?\.ready\(\)&&!this\.disposed\)await action\(instance\)/);
 assert.match(controller,/case 'buy':return instance\.side\('long'\)/);
 assert.match(controller,/case 'sell':return instance\.side\('short'\)/);
 assert.match(controller,/case 'fullscreen':return instance\.toggleFullscreen\(\)/);
 assert.match(controller,/finally\{this\.previewIntentPending=false;\}/);
 const css=read('src/app/home-trainer/home-trainer.component.scss');
 assert.match(css,/button\[data-preview-action\]\{position:relative;z-index:2/);
});

test('fullscreen settings overlay leaves price and oscillator flex geometry intact',()=>{
 const css=read('src/app/practice/free-analysis/free-analysis.component.scss');
 assert.match(css,/\.analysis-shell\.fullscreen \.indicator-settings\{\s*position:absolute/);
 assert.match(css,/box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain/);
 assert.match(css,/\.analysis-shell\.fullscreen\.short-viewport \.account-position-list\{block-size:64px\}/);
 assert.match(css,/\.analysis-shell\.fullscreen\.short-viewport \.chart>svg\{flex-basis:200px;min-height:200px\}/);
});

test('compact desktop preserves readable price plot and both oscillator heights',()=>{
 const css=read('src/app/practice/free-analysis/free-analysis.component.scss');
 const compact=css.slice(css.lastIndexOf('@media(min-width:651px) and (max-height:800px)'));
 assert.match(compact,/\.account-position-list\{block-size:34px\}/);
 assert.match(compact,/\.chart-area\.with-tools:has\(\.indicator-panel~\.indicator-panel\)\{min-height:448px\}/);
 assert.match(compact,/\.chart>svg\{flex-basis:200px;min-height:200px\}/);
 assert.match(compact,/\.indicator-panel>svg\{min-height:45px\}/);
});

test('daily history import starts only on simulator activation, alongside component and labels',()=>{
 const controller=read('src/app/home-trainer/home-trainer.component.ts');
 const start=controller.indexOf('private async loadTrainer(){');
 const end=controller.indexOf('ngOnDestroy(){',start);
 const method=controller.slice(start,end);
 const daily="import('../practice/free-analysis/continuous-history.data')";
 assert.equal(controller.split(daily).length,2);
 assert.ok(method.indexOf(daily)>method.indexOf('if(this.ref)'));
 assert.ok(method.indexOf(daily)<method.indexOf('await Promise.all('));
 assert.ok(method.includes(daily+'.catch(()=>{})'));
 assert.ok(method.includes('await ref.instance.open()'));
 assert.doesNotMatch(controller.slice(0,start),/import\([^)]*continuous-history/);
});
