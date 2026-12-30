// Match only known aliases, including the former TradingView archive URLs.
const aliases = new Map([
  ['/main', '/'],
  ['/ru/freestudying/platforms-', '/ru/freestudying/platforms-broker'],
]);
for (const locale of ['ru', 'en', 'uk', '']) {
  const prefix = locale ? '/' + locale : '';
  aliases.set(prefix + '/freestudying/tradingview-record',
    (prefix || '/uk') + '/freestudying/arapov-tradingview-ideas-6-years');
}

// Retired bundles contained replaced historical datasets. Do not serve them,
// even if an older static asset version remains reachable.
const retiredDatasetPaths = new Set(['/chunk-SJ4HYAET.js', '/chunk-KAJCIF54.js']);

const retiredFaqTopics = new Set(["getting-started", "risk-psychology", "chart-analysis", "indicators", "financial-markets", "volume-wyckoff-smc", "crypto-mechanics", "bitcoin-altcoins"]);
const legacyPath = /^\/(?:freestudying(?:\/[a-z0-9-]+)?|books(?:\/[a-z0-9-]+)?|studying|disclaimer|privacy-policy)\/?$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (retiredDatasetPaths.has(url.pathname)) {
      return new Response(request.method === 'HEAD' ? null : 'Gone', {
        status: 410,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
    const faq = url.pathname.match(/^\/(?:([a-z]{2})\/)?freestudying\/trading-faq-([a-z-]+)\/?$/);
    if (faq && (!faq[1] || ['ru','uk','en'].includes(faq[1])) && retiredFaqTopics.has(faq[2]) && ['GET','HEAD'].includes(request.method)) {
      const target = new URL(url); target.pathname = '/'+(faq[1] || 'uk')+'/freestudying/trading-faq';
      target.searchParams.set('topic',faq[2]);
      return Response.redirect(target.href, 301);
    }
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 404 || !['GET', 'HEAD'].includes(request.method)) {
      return asset;
    }

    // The old prerender also emitted Ukrainian routes without their /uk prefix.
    // Redirect only when the localized page exists, keeping the query string.
    const path = url.pathname.replace(/\/$/, '');
    // Some AI clients include the closing Markdown link punctuation from llms.txt.
    // Accept only this observed suffix on English library URLs, and only for real pages.
    const malformedLlms = url.pathname.match(/^(\/en\/freestudying\/[a-z0-9-]+)(?:\)|%29)(?::|%3[aA])$/);
    const destination = aliases.get(path) ?? malformedLlms?.[1] ?? (legacyPath.test(path) ? '/uk' + path : null);
    if (destination) {
      const target = new URL(url);
      target.pathname = destination;
      const page = await env.ASSETS.fetch(new Request(target, { method: 'HEAD' }));
      if (page.status === 200 && page.headers.get('content-type')?.startsWith('text/html')) {
        return Response.redirect(target.href, 301);
      }
    }

    if (!request.headers.get('accept')?.includes('text/html')) {
      return asset;
    }
    // Load the application shell for the wildcard route, without the home page's metadata.
    const shell = await env.ASSETS.fetch(new URL('/index.csr', url).href);
    if (shell.status !== 200) return asset;
    return new Response(request.method === 'HEAD' ? null : shell.body, {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    });
  },
};
