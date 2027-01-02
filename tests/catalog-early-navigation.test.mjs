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

test('early terminal actions preserve the first click, screenshot position and instrument selection',()=>{
  const {scripts,compact}=getBootstrapScripts(readFileSync(new URL('../src/index.html',import.meta.url),'utf8'));
  for(const script of [scripts[1],compact[1]]){
    const document=new class extends EventTarget{removeEventListener(name,handler,capture){super.removeEventListener(name,handler,{capture})}}();
    class Mouse extends Event { constructor(name,options){super(name,options);Object.assign(this,{clientX:options.clientX,clientY:options.clientY,detail:options.detail})} }
    runInNewContext(script,{document,Event,MouseEvent:Mouse});
    function fixture(mode){
      const host={},attrs=new Map(),events=[];
      let rect={left:100,top:200,width:400,height:800};
      const control={isConnected:true,value:'SPY',closest:s=>s.startsWith('app-home-trainer,')?host:null,
        matches:s=>mode==='course'&&s==='.course-preview',
        querySelector:s=>s==='img'?{getBoundingClientRect:()=>rect}:null,
        setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),
        click:()=>events.push('click'),dispatchEvent:e=>events.push(e)};
      const target={closest:s=>s.includes('app-home-trainer')?control:null};
      function fire(type,x=200,y=400){
        const e=new Mouse(type,{cancelable:true,clientX:x,clientY:y,detail:1});
        Object.defineProperty(e,'target',{value:target});
        document.dispatchEvent(e);return e;
      }
      return {control,attrs,events,fire,setRect:r=>rect=r};
    }
    const home=fixture('home'),course=fixture('course'),select=fixture('select');
    assert(home.fire('click').defaultPrevented);home.fire('click');
    course.fire('click');course.setRect({left:20,top:50,width:200,height:400});
    select.control.value='TSLA';select.fire('change');select.control.value='SPY';
    assert.equal(home.attrs.get('aria-busy'),'true');assert.equal(home.events.length,0);
    document.dispatchEvent(new Event('arapov:ready'));
    assert.deepEqual(home.events,['click']);assert.equal(home.attrs.has('aria-busy'),false);
    assert.equal(course.events.length,1);assert.equal(course.events[0].clientX,70);assert.equal(course.events[0].clientY,150);
    assert.equal(select.control.value,'TSLA');assert.equal(select.events[0].type,'change');
  }
});
