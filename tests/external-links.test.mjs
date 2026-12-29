import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { HtmlParser } from '@angular/compiler';

const app = fileURLToPath(new URL('../src/app/', import.meta.url));
const navigation = new Set(['nav', 'aside', 'header', 'footer']);
const researchSlugs = new Set(Object.values(JSON.parse(readFileSync(new URL('./indicator-research-inventory.json', import.meta.url), 'utf8'))).map(item=>item.slug));
for (const item of Object.values(JSON.parse(readFileSync(new URL('./applied-research-inventory.json', import.meta.url), 'utf8')))) researchSlugs.add(item.slug);

function* anchors(nodes, inArticle = false, inNavigation = false) {
  for (const node of nodes) {
    if (node.name === 'a' && node.attrs) {
      yield { node, inText: inArticle && !inNavigation };
    }
    if (node.children) {
      yield* anchors(node.children, inArticle || node.name === 'article',
        inNavigation || navigation.has(node.name));
    }
  }
}

function isReadingLink(href) {
  if (!href) return false;
  const url = new URL(href, 'https://arapovtrade.com/');
  if (!['http:', 'https:'].includes(url.protocol)) return false;
  return !['arapovtrade.com', 'www.arapovtrade.com'].includes(url.hostname)
    || /^\/(ru|uk|en)\/freestudying\//.test(url.pathname);
}

test('only library and external links in article text open a new tab', () => {
  const parser = new HtmlParser();
  const issues = [];
  let articleLinks = 0;
  for (const file of readdirSync(app, { recursive: true })) {
    if (!file.endsWith('.html')) continue;
    const template = readFileSync(join(app, file), 'utf8');
    const { rootNodes, errors } = parser.parse(template, file);
    assert.equal(errors.length, 0, file);
    for (const { node, inText } of anchors(rootNodes)) {
      const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
      const location = file + ':' + (node.sourceSpan.start.line + 1);
      if ('[target]' in attrs || '[attr.target]' in attrs) issues.push(location);
      // The chart exercise is embedded in article text; its bound source is
      // validated against the TradingView source data in course-chart-exercises.test.mjs.
      if (file === 'course/chart-exercise.component.html' && attrs['[href]'] === 'exercise.url') {
        if (attrs.target !== '_blank' || !attrs.rel?.split(/\s+/).includes('noopener')) issues.push(location);
        continue;
      }
      // The session reference table is embedded in the Forex article.
      if (file === 'article-trainers/forex-sessions/forex-sessions.component.html' && attrs.href === 'https://www.babypips.com/tools/forex-market-hours') {
        if (attrs.target !== '_blank' || !attrs.rel?.split(/\s+/).includes('noopener')) issues.push(location);
        continue;
      }
      // The simulator's required data attribution is an external source link.
      if (file === 'practice/free-analysis/free-analysis.component.html' && attrs.href === 'https://www.coinlore.com') {
        if (attrs.target !== '_blank' || !attrs.rel?.split(/\s+/).includes('noopener')) issues.push(location);
        continue;
      }
      // The practice simulator is a course action rather than a reading link.
      const coursePractice = /home-(ru|uk|en)-fourty-five\.component\.html$/.test(file) && /^\/(ru|uk|en)\/freestudying\/trading-practice#practice-free-analysis$/.test(attrs.href ?? '');
      // Contextual strategy exercises are deliberate same-tab navigation to
      // a specific accordion section; ordinary reading/external links retain
      // their existing new-tab policy.
      const strategyEntry = attrs.class === 'linkrefinto' && /^\/(ru|uk|en)\/freestudying\/trading-strategies#strategy-section-[3-8]$/.test(attrs.href ?? '') && /(?:fifty-four|fifty-five|fourty-nine|seventy-two|two|twenty-four)-(?:ru|uk|en|eu)-blog\//.test(file);
      // New research articles and their contextual links use the current
      // site-wide linkDestination contract: same-tab internal links at source.
      const internal = /^\/(ru|uk|en)\/freestudying(?:\/|#|$)/.test(attrs.href ?? '');
      const researchLink = internal && (file.startsWith('indicator-studies/') || file.startsWith('applied-studies/') || researchSlugs.has((attrs.href ?? '').split('/').at(-1)));
      if (!inText || coursePractice || strategyEntry || researchLink || !isReadingLink(attrs.href)) {
        if (attrs.target && attrs.target !== '_self') issues.push(location);
        continue;
      }
      articleLinks++;
      const rel = (attrs.rel ?? '').toLowerCase().split(/\s+/);
      if (attrs.target !== '_blank' || (!rel.includes('noopener') && !rel.includes('noreferrer'))
        || /\b(navigateTo|scrollToFragment)\(/.test(attrs['(click)'] ?? '')) {
        issues.push(location + ' ' + attrs.href);
      }
    }
  }
  assert.ok(articleLinks > 0, 'Expected links in article text');
  assert.deepEqual(issues, []);
});
