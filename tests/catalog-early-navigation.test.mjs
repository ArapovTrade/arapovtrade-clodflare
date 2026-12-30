import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { getBootstrapScripts } from '../tools/optimize-inline-bootstrap.mjs';

test('the catalogue queues early pagination and releases it once on startup', () => {
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  const { scripts, compact } = getBootstrapScripts(html);
  const script = (process.env.ARAPOV_TEST_MINIFIED ? compact : scripts)[1];
  // Node's EventTarget has no DOM tree. Normalize the capture flag for removal.
  const document = new class extends EventTarget {
    removeEventListener(name, handler, capture) {
      super.removeEventListener(name, handler, { capture });
    }
  }();
  runInNewContext(script, { document });
  let clicks = 0;
  function press(isConnected, selector = '.custom-paginator button') {
    const button = { isConnected, closest: () => null, click: () => clicks++ };
    const click = new Event('click', { cancelable: true });
    Object.defineProperty(click, 'target', {
      value: { closest: (selectors) => selectors.split(',').includes(selector) ? button : null },
    });
    document.dispatchEvent(click);
    return click.defaultPrevented;
  }
  assert.ok(press(true));
  assert.ok(press(false));
  assert.ok(press(true, '.catalog-module-summary'));
  assert.equal(clicks, 0);
  document.dispatchEvent(new Event('arapov:ready'));
  assert.equal(clicks, 2);
  assert.equal(press(true), false);
  assert.equal(press(true, '.catalog-module-summary'), false);
});

test('early workshop reload preserves old trainer bookmarks and does not reserve phantom replay space',()=>{
 const html=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
 assert.ok(!html.includes('replay-direct-load'));
 const { scripts, compact } = getBootstrapScripts(html);
 const script=(process.env.ARAPOV_TEST_MINIFIED ? compact : scripts)[0];
 function check(pathname,hash,type,tile){
  const location={pathname,search:'',hash},window={},history={scrollRestoration:'auto',state:null,replaceState(_s,_t,url){location.hash=url.slice(pathname.length);}};
  const snapshot={hash,y:1200,tile,group:null,route:'risk',mode:'self',index:2};
  runInNewContext(script,{location,window,history,performance:{getEntriesByType:()=>[{type}]},sessionStorage:{getItem:()=>JSON.stringify(snapshot)},setTimeout:()=>{}});
  return {location,window,history};
 }
 for(const l of ['ru','uk','en'])for(const [hash,tile] of [['#historical-replay','practice-replay-workshop'],['#replay-route-risk','practice-replay-workshop'],['#practice-free-analysis','practice-free-analysis'],['#practice-deal-builder','practice-deal-builder']]){
  const path='/'+l+'/freestudying/trading-practice',reload=check(path,hash,'reload',tile);
  assert.equal(reload.location.hash,'');assert.equal(reload.history.scrollRestoration,'manual');
  reload.window.__arapovPracticeReload.restoreUrl();reload.window.__arapovPracticeReload.restoreNativeScroll();
  assert.equal(reload.location.hash,hash);assert.equal(reload.history.scrollRestoration,'auto');
  const cold=check(path,hash,'navigate',tile);assert.equal(cold.location.hash,hash);assert.equal(cold.window.__arapovPracticeReload,undefined);
  const other=check('/'+l+'/freestudying/risk-management',hash,'reload',tile);assert.equal(other.location.hash,hash);
 }
});

test('old laboratory fragment redirects to strategies which owns the lazy research module',()=>{
 const practice=readFileSync(new URL('../src/app/practice/practice-page.component.ts',import.meta.url),'utf8');
 const strategy=readFileSync(new URL('../src/app/strategy-catalog/strategy-catalog.component.ts',import.meta.url),'utf8');
 assert.ok(practice.includes("id:'practice-signal-lab'"));assert.ok(practice.includes("view.location.replace('/'+this.lang+'/freestudying/trading-strategies'"));
 assert.ok(!practice.includes('arapov-practice-lab-view-v1:'));assert.ok(strategy.includes('private mountSignalLab'));assert.ok(strategy.includes("'#practice-signal-lab'"));
});
