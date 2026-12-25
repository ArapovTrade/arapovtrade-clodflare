import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

test('the catalogue queues early pagination and releases it once on startup', () => {
  const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find(([, source]) => source.includes('arapov:ready'))[1];
  // Node's EventTarget has no DOM tree. Normalize the capture flag for removal.
  const document = new class extends EventTarget {
    removeEventListener(name, handler, capture) {
      super.removeEventListener(name, handler, { capture });
    }
  }();
  runInNewContext(script, { document });
  let clicks = 0;
  function press(isConnected) {
    const button = { isConnected, closest: () => null, click: () => clicks++ };
    const click = new Event('click', { cancelable: true });
    Object.defineProperty(click, 'target', {
      value: { closest: (selectors) => selectors.split(',').includes('.custom-paginator button') ? button : null },
    });
    document.dispatchEvent(click);
    return click.defaultPrevented;
  }
  assert.ok(press(true));
  assert.ok(press(false));
  assert.equal(clicks, 0);
  document.dispatchEvent(new Event('arapov:ready'));
  assert.equal(clicks, 1);
  assert.equal(press(true), false);
});

test('only cold trainer fragments reserve a viewport before Angular starts',()=>{
 const html=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
 const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([,source])=>source.includes("classList.add('replay-direct-load')"))[1];
 const check=(pathname,hash)=>{const classes=new Set();runInNewContext(script,{location:{pathname,hash},document:{documentElement:{classList:{add:x=>classes.add(x)}}}});return classes.has('replay-direct-load');};
 for(const l of ['ru','uk','en']){assert.equal(check('/'+l+'/freestudying/trading-practice','#historical-replay'),true);assert.equal(check('/'+l+'/freestudying/trading-practice','#replay-route-risk'),true);assert.equal(check('/'+l+'/freestudying/trading-practice',''),false);assert.equal(check('/'+l+'/freestudying/risk-management','#historical-replay'),false);}
});
