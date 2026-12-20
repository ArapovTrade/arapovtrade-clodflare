import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// The Worker runs as an ES module even though the Angular project uses CommonJS.
const source = readFileSync(new URL('../worker.js', import.meta.url));
const { default: worker } = await import('data:text/javascript;base64,' + source.toString('base64'));
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const paths = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname));
const site = 'https://arapovtrade.com';
const env = {
  ASSETS: {
    async fetch(input) {
      const request = new Request(input);
      const path = new URL(request.url).pathname;
      const exists = paths.has(path) || path === '/index.csr';
      const text = exists ? path : 'Not found';
      return new Response(request.method === 'HEAD' ? null : text, {
        status: exists ? 200 : 404,
        headers: { 'Content-Type': 'text/html; charset=UTF-8' },
      });
    },
  },
};

function visit(path, method = 'GET', accept = 'text/html') {
  return worker.fetch(new Request(site + path, { method, headers: { accept } }), env);
}

test('existing pages pass through unchanged', async () => {
  assert(paths.size > 0);
  for (const path of paths) {
    const res = await visit(path);
    assert.equal(res.status, 200, path);
    assert.equal(await res.text(), path);
  }
});

test('unprefixed Ukrainian routes redirect to real pages with the query intact', async () => {
  for (const path of paths) {
    if (!path.startsWith('/uk/')) continue;
    const query = '?utm_source=old&test=a%20b';
    for (const method of ['GET', 'HEAD']) {
      for (const slash of ['', '/']) {
        const res = await visit(path.slice(3) + slash + query, method);
        assert.equal(res.status, 301, path);
        assert.equal(res.headers.get('location'), site + path + query);
      }
    }
  }
});

test('unrecognised pages return 404 without inheriting homepage metadata', async () => {
  for (const path of ['/missing', '/freestudying/missing', '/ru/freestudying/missing', '/books/missing/']) {
    const res = await visit(path);
    assert.equal(res.status, 404, path);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex');
    assert.equal(await res.text(), '/index.csr');
    assert.equal((await visit(path, 'HEAD')).body, null);
  }
});

test('missing assets and POST requests do not receive redirects or the HTML shell', async () => {
  for (const res of [await visit('/missing.svg', 'GET', 'image/svg+xml'), await visit('/books', 'POST')]) {
    assert.equal(res.status, 404);
    assert.equal(await res.text(), 'Not found');
  }
});

test('old bookmarks keep tracking parameters and land on their exact replacements', async () => {
  for (const [path, target] of [
    ['/main', '/'],
    ['/ru/freestudying/platforms-', '/ru/freestudying/platforms-broker'],
  ]) {
    const res = await visit(path + '?ref=book');
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), site + target + '?ref=book');
  }
  assert.equal((await visit('/ru/freestudying/platforms-other')).status, 404);
});

test('old TradingView links redirect once to the same language and preserve the query', async () => {
  const slug = 'arapov-tradingview-ideas-6-years';
  const query = '?ref=author&label=a%20b';
  for (const prefix of ['/ru', '/en', '/uk', '']) {
    const old = prefix + '/freestudying/tradingview-record';
    const target = (prefix || '/uk') + '/freestudying/' + slug;
    assert(!paths.has(old));
    assert(paths.has(target));
    for (const method of ['GET', 'HEAD']) {
      for (const suffix of ['', '/']) {
        const res = await visit(old + suffix + query, method);
        assert.equal(res.status, 301);
        assert.equal(res.headers.get('location'), site + target + query);
        assert.equal((await visit(target + query, method)).status, 200);
      }
    }
    assert.equal((await visit(old + '-other')).status, 404);
    assert.equal((await visit(old, 'POST')).status, 404);
  }
});
