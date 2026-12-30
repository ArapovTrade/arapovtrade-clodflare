// Prerender-only optimization. Keep the readable source in src/index.html,
// preserve execution order, and never touch Angular's hydration state or schema.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, relative, sep, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transformSync } from 'esbuild';

export function getBootstrapScripts(source) {
  const scripts = [...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  if (scripts.length !== 3 || !scripts[0].includes('arapov-practice-view-v1') ||
      !scripts[0].includes('trading-practice') || !scripts[1].includes('arapov:ready') ||
      !scripts[1].includes('const pending = []') || !scripts[2].includes('function startAnalytics()')) {
    throw new Error('Inline bootstrap inventory changed; review the prerender optimization.');
  }
  const compact = scripts.map(code => transformSync(code, {
    loader: 'js', minifyWhitespace: true, minifyIdentifiers: false,
    minifySyntax: false, legalComments: 'none',
  }).code.trim());
  if (compact.some(code => /<\/script/i.test(code))) throw new Error('Unexpected inline script terminator.');
  return { scripts, compact };
}

export function optimizePrerenderedHtml(html, routeFile, bootstrap) {
  // Retain this bootstrap on any practice SSR route. The CSR and error shell
  // are not rewritten. On every other route its existing first guard returns.
  const practice = /(?:^|\/)trading-practice\/index\.html$/.test(routeFile);
  let next = html;
  for (let i = 0; i < bootstrap.scripts.length; i++) {
    const tag = '<script>' + bootstrap.scripts[i] + '</script>';
    if (next.split(tag).length !== 2) throw new Error(`Unexpected inline bootstrap in ${routeFile}`);
    next = next.replace(tag, (i === 0 && !practice) ? '' : '<script>' + bootstrap.compact[i] + '</script>');
  }
  return next;
}

export function optimizePrerenderedHtmlFiles(dir, template) {
  const bootstrap = getBootstrapScripts(template);
  let count = 0, saved = 0;
  function walk(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = join(folder, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name === 'index.html') {
        const old = readFileSync(file, 'utf8');
        const data = optimizePrerenderedHtml(old, relative(dir, file).split(sep).join('/'), bootstrap);
        if (data !== old) writeFileSync(file, data);
        count++;
        saved += Buffer.byteLength(old) - Buffer.byteLength(data);
      }
    }
  }
  walk(dir);
  if (!count) throw new Error('No prerendered index pages found.');
  return { count, saved };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = optimizePrerenderedHtmlFiles('dist/project-arapov/browser', readFileSync('src/index.html', 'utf8'));
  console.log(`Inline bootstrap optimization: ${result.count} pages, ${result.saved} bytes saved`);
}
