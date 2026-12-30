import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getBootstrapScripts, optimizePrerenderedHtml } from '../tools/optimize-inline-bootstrap.mjs';
const source = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const bootstrap = getBootstrapScripts(source);
const invariant = html => html.replace(/<script>[\s\S]*?<\/script>/g, '');

test('only the no-op practice bootstrap is removed off practice routes', () => {
  for (const l of ['ru','uk','en']) {
    const practice = optimizePrerenderedHtml(source, `${l}/freestudying/trading-practice/index.html`, bootstrap);
    assert.equal([...practice.matchAll(/<script>([\s\S]*?)<\/script>/g)].length, 3);
    assert.match(practice, /arapov-practice-view-v1/);
    const other = optimizePrerenderedHtml(source, `${l}/freestudying/risk-management/index.html`, bootstrap);
    assert.equal([...other.matchAll(/<script>([\s\S]*?)<\/script>/g)].length, 2);
    assert.doesNotMatch(other, /arapov-practice-view-v1/);
    assert.equal(invariant(other), invariant(source));
    assert.equal(invariant(practice), invariant(source));
    assert.ok(Buffer.byteLength(other) < Buffer.byteLength(source));
  }
});
test('fail closed rather than rewrite an unexpected inline script', () => {
  assert.throws(() => optimizePrerenderedHtml(source.replace(bootstrap.scripts[1], '/* replaced */'), 'index.html', bootstrap));
});
