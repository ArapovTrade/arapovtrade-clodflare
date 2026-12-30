import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { join } from 'node:path';

const base = 'public/assets/fonts/google-webfonts';
const inventory = JSON.parse(readFileSync('tools/google-webfonts-provenance.json', 'utf8'));
const css = readFileSync(join(base, 'webfonts.css'), 'utf8');
const head = readFileSync('src/index.html', 'utf8').split('</head>')[0];
const hash = data => createHash('sha256').update(data).digest('hex');

test('all original Google font faces are local and the shared stylesheet is versioned', () => {
  assert.equal(hash(css), inventory.css_sha256);
  assert.equal((css.match(/@font-face\s*\{/g) || []).length, 30);
  const name='webfonts-' + hash(css).slice(0,12) + '.css';
  assert.equal((head.match(/\/assets\/fonts\/google-webfonts\/webfonts-[0-9a-f]{12}\.css/g) || []).length, 1);
  assert.ok(head.includes('/assets/fonts/google-webfonts/'+name));
  assert.equal(readFileSync(join(base,name),'utf8'),css);
  assert.doesNotMatch(head, /fonts\.(googleapis|gstatic)\.com/);
  assert.doesNotMatch(css, /https?:\/\//);
  assert.deepEqual(new Set([...css.matchAll(/url\(\/assets\/fonts\/google-webfonts\/([^\)]+)\)/g)].map(m => m[1])), new Set(inventory.files.map(f => f.path)));
});

test('the primary Advent face blocks substituted heading glyphs during the short font load',()=>{ assert.ok([...css.matchAll(/@font-face\{font-family:'Advent Pro'[^}]*\}/g)].every(x=>x[0].includes('font-display:block'))); });

test('vendored font files match the exact recorded WOFF2 bytes and retain SIL OFL licenses', () => {
  assert.equal(inventory.files.length, 25);
  for (const entry of inventory.files) {
    assert.match(entry.source, /^https:\/\/fonts\.gstatic\.com\/s\//);
    const font = readFileSync(join(base, entry.path));
    assert.equal(font.subarray(0, 4).toString(), 'wOF2');
    assert.equal(font.length, entry.bytes);
    assert.equal(hash(font), entry.sha256);
    assert.match(readFileSync(join(base, entry.path.split('/')[0], 'OFL.txt'), 'utf8'), /SIL OPEN FONT LICENSE/);
  }
});


test('prerendered TradingView archives preload each font exactly once', () => {
  const output = 'dist/project-arapov/browser';
  if (!existsSync(output)) return;
  for (const lang of ['ru', 'uk', 'en']) {
    const doc = parse(readFileSync(join(output, lang, 'freestudying/arapov-tradingview-ideas-6-years/index.html'), 'utf8'));
    const fonts = [];
    function walk(node) {
      const a = Object.fromEntries((node.attrs || []).map(x => [x.name, x.value]));
      if (node.tagName === 'link' && a.rel === 'preload' && a.as === 'font') fonts.push(a.href);
      for (const child of node.childNodes || []) walk(child);
    }
    walk(doc);
    assert.equal(fonts.length, lang === 'en' ? 3 : 4);
    assert.equal(new Set(fonts).size, fonts.length);
    for (const weight of ['Regular', 'SemiBold']) assert.ok(fonts.includes('/assets/fonts/Lato/ArapovUI-v2-' + weight + '.woff2'));
  }
});
