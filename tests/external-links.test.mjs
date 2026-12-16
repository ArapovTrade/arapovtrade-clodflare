import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { HtmlParser } from '@angular/compiler';

const app = fileURLToPath(new URL('../src/app/', import.meta.url));

function* anchors(nodes) {
  for (const node of nodes) {
    if (node.name === 'a' && node.attrs) yield node;
    if (node.children) yield* anchors(node.children);
  }
}

test('external web links keep the original tab open', () => {
  const parser = new HtmlParser();
  const issues = [];
  for (const file of readdirSync(app, { recursive: true })) {
    if (!file.endsWith('.html')) continue;
    const template = readFileSync(join(app, file), 'utf8');
    const { rootNodes } = parser.parse(template, file);
    for (const node of anchors(rootNodes)) {
      const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
      if (!attrs.href) continue;
      const url = new URL(attrs.href, 'https://arapovtrade.com/');
      if (!['https:', 'http:'].includes(url.protocol)) continue;
      if (['arapovtrade.com', 'www.arapovtrade.com'].includes(url.hostname)) continue;
      const rel = (attrs.rel ?? '').toLowerCase().split(/\s+/);
      if (attrs.target !== '_blank' || (!rel.includes('noopener') && !rel.includes('noreferrer'))) {
        issues.push(file + ':' + (node.sourceSpan.start.line + 1) + ' ' + attrs.href);
      }
    }
  }
  assert.deepEqual(issues, []);
});
