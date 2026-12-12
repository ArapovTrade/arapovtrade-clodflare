const legacyPath = /^\/(?:freestudying(?:\/[a-z0-9-]+)?|books(?:\/[a-z0-9-]+)?|studying|disclaimer|privacy-policy)\/?$/;

export default {
  async fetch(request, env) {
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 404 || !['GET', 'HEAD'].includes(request.method)) {
      return asset;
    }

    const url = new URL(request.url);
    // The old prerender also emitted Ukrainian routes without their /uk prefix.
    // Redirect only when the localized page exists, keeping the query string.
    if (legacyPath.test(url.pathname)) {
      const target = new URL(url);
      target.pathname = '/uk' + url.pathname.replace(/\/$/, '');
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
