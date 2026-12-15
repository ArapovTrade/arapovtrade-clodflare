import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const app = fileURLToPath(new URL('../src/app/', import.meta.url));
const assets = fileURLToPath(new URL('../public/assets/img/', import.meta.url));

// The optional tools/responsive-images.cjs --verify-full also decodes each pixel.
test('desktop article sources preserve the fallback, mobile selection and intrinsic size', () => {
  const languages = new Set();
  const referenced = new Set();
  for (const file of readdirSync(app, { recursive: true })) {
    if (!/\.(html|scss)$/.test(file)) continue;
    const template = readFileSync(join(app, file), 'utf8');
    for (const [, url] of template.matchAll(/\/assets\/img\/((?:reading|covers)\/full\/[\w.-]+\.webp)/g)) {
      referenced.add(url);
    }
    for (const [picture] of template.matchAll(/<picture\b[^>]*>[\s\S]*?<\/picture>/g)) {
      if (!picture.includes('/reading/full/')) continue;
      const original = picture.match(/<img\b[^>]*\bsrc="[^"]*assets\/img\/content\/([\w.-]+)"/)?.[1];
      assert.ok(original, file);
      const sources = [...picture.matchAll(/<source\b[^>]*>/g)].map(m => m[0]);
      assert.match(sources[0], /media="\(max-width: 766px\)"/, file);
      const src = 'reading/full/' + original + '.webp';
      assert.ok(sources.at(-1).includes('srcset="/assets/img/' + src + '"'), file);
      const expected = readFileSync(join(assets, src));
      // VP8L stores width and height minus one as two 14-bit fields.
      const header = expected.indexOf('VP8L');
      assert.ok(header >= 12 && expected[header + 8] === 0x2f, src);
      const dimensions = expected.readUInt32LE(header + 9);
      assert.ok(picture.includes('width="' + ((dimensions & 0x3fff) + 1) + '"'), src);
      assert.ok(picture.includes('height="' + (((dimensions >>> 14) & 0x3fff) + 1) + '"'), src);
      languages.add(file.split('-')[0]);
    }
  }
  for (const language of ['ru', 'uk', 'en']) assert.ok(languages.has(language), language);
  for (const folder of ['reading/full', 'covers/full']) {
    const files = readdirSync(join(assets, folder));
    for (const file of files) {
      const target = folder + '/' + file;
      assert.ok(referenced.delete(target), 'unused image ' + target);
      const original = join(assets, 'content', file.replace(/\.webp$/, ''));
      const size = statSync(join(assets, target)).size;
      assert.ok(size > 0 && size < statSync(original).size, target);
    }
  }
  assert.deepEqual([...referenced], [], 'missing files');
});
