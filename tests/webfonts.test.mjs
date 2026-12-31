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
  const name=head.match(/webfonts-[0-9a-f]{12}\.css/)[0];
  assert.equal((head.match(/\/assets\/fonts\/google-webfonts\/webfonts-[0-9a-f]{12}\.css/g) || []).length, 1);
  assert.ok(head.includes('/assets/fonts/google-webfonts/'+name));
  const combined=readFileSync(join(base,name),'utf8');
  assert.equal(hash(combined).slice(0,12),name.slice(9,-4));
  assert.ok(combined.startsWith(css+'\n'));
  const fallback=combined.slice(css.length);
  assert.equal((fallback.match(/@font-face\{/g)||[]).length,5);
  assert.equal((fallback.match(/unicode-range:/g)||[]).length,5);
  assert.equal((fallback.match(/Lato-.*?\.woff2/g)||[]).length,5);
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
    for (const weight of ['Regular', 'SemiBold']) assert.ok(fonts.includes('/assets/fonts/Lato/ArapovUI-v3-' + weight + '.woff2'));
  }
});

test('versioned UI fonts are immutable, pinned and cached for 30 days', () => {
  const expected = {
    Light: '8371a87785e7058d72acb0184a3be964889d5c5585ce499bf916de826b54c01f',
    LightItalic: 'c9e58d8e9a4159fbe824bbfd8177c3edec23f81ef1cded61b44a7ab26c13840c',
    Regular: '6369c53a1114d83ce15e9df34e12418363d5cf16162310d19548e68f7650ed48',
    SemiBold: '67c0f33c0d4e8dfbd64b76d6d9578e0f928f8d89b7dbf56075244b11cf299083',
    SemiBoldItalic: 'd81b5c0f4e14caad23e10ee7a4523e6132db68b15b7b4fcda6df557654a50c46',
  };
  for (const [face, sha] of Object.entries(expected)) {
    assert.equal(hash(readFileSync('public/assets/fonts/Lato/ArapovUI-v3-' + face + '.woff2')), sha);
  }
  const headers = readFileSync('public/_headers','utf8');
  assert.ok(headers.includes('/assets/fonts/Lato/ArapovUI-v3-*.woff2\n  Cache-Control: public, max-age=2592000, immutable'));
});


test('TradingView archive reuses the site fonts without extending its legacy glyph coverage', () => {
  const css=readFileSync('public/assets/tv/archive.css','utf8');
  const faces=[...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(m=>m[1]);
  assert.equal(faces.length,2);
  assert.doesNotMatch(css,/ArapovUI-v2-/);
  const ui=readFileSync('src/styles.scss','utf8').split('$lato-ui-range:',2)[1].split(';')[0].replace(/\s+/g,'').replace(/,U\+25CB,U\+25CF$/,'');
  for(const [i,weight] of ['Regular','SemiBold'].entries()){
    assert.match(faces[i],new RegExp('ArapovUI-v3-'+weight+'\\.woff2'));
    assert.equal(faces[i].match(/unicode-range:\s*([^;]+)/)[1].replace(/\s+/g,''),ui);
    assert.equal(faces[i].match(/font-weight:\s*(\d+)/)[1],i?'700':'400');
  }
});
