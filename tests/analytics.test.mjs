import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { getBootstrapScripts } from '../tools/optimize-inline-bootstrap.mjs';

const id = 'G-NSN8GDFD5F';
const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const { scripts, compact } = getBootstrapScripts(html);
const source = process.env.ARAPOV_TEST_MINIFIED ? compact[2] : scripts[2];

function setup({ hostname = 'arapovtrade.com', navigator = {}, idle = true } = {}) {
  const window = new EventTarget();
  const document = new EventTarget();
  const scripts = [];
  const tasks = [];
  document.createElement = tag => ({ tag });
  document.head = { appendChild: node => scripts.push(node) };
  window.setTimeout = fn => tasks.push(fn);
  if (idle) window.requestIdleCallback = fn => tasks.push(fn);
  runInNewContext(source, { window, document, navigator, location: { hostname } });
  const ready = () => document.dispatchEvent(new Event('arapov:ready'));
  function loaded() {
    document.readyState = 'complete';
    window.dispatchEvent(new Event('load'));
  }
  return { window, ready, loaded, scripts, tasks };
}

test('load only GA4, once, after the first route and window load in either order', () => {
  assert.doesNotMatch(html, /GTM-|AW-\d+|\/gtm\.js|doubleclick\.net/);
  for (const idle of [true, false]) {
    const { ready, loaded, window, scripts, tasks } = setup({ idle });
    const [first, last] = idle ? [ready, loaded] : [loaded, ready];
    first();
    assert.equal(tasks.length, 0);
    last();
    ready();
    loaded();
    assert.equal(scripts.length, 0);
    assert.equal(tasks.length, 1);
    tasks[0]();
    assert.deepEqual(scripts, [{
      tag: 'script', async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + id,
    }]);
    const [consent, init, config] = window.dataLayer;
    assert.equal(window.dataLayer.length, 3);
    assert.deepEqual([...consent].slice(0, 2), ['consent', 'default']);
    assert.deepEqual({ ...consent[2] }, {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    });
    assert.equal(init[0], 'js');
    assert.deepEqual([...config].slice(0, 2), ['config', id]);
    assert.deepEqual({ ...config[2] }, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
    });
  }
});

test('preview sites and opted-out browsers do not request the Google tag', () => {
  for (const options of [
    { hostname: 'localhost' }, { hostname: 'preview.arapovtrade.com' },
    { navigator: { globalPrivacyControl: true } }, { navigator: { doNotTrack: '1' } },
    { disabled: true },
  ]) {
    const { window, loaded, ready, tasks, scripts } = setup(options);
    window['ga-disable-' + id] = options.disabled;
    ready();
    loaded();
    tasks.forEach(fn => fn());
    assert.equal(scripts.length, 0);
    assert.equal(window.dataLayer, undefined);
  }
});
