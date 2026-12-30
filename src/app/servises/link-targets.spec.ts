import { installLinkTargets, linkDestination, normalizeLinkTargets } from './link-targets';

describe('link target policy', () => {
  it('distinguishes this domain, paths and fragments from external http links and special protocols', () => {
    for (const href of ['/ru/freestudying', '#topic-01', '?page=2', 'https://arapovtrade.com/uk', '//www.arapovtrade.com/en']) expect(linkDestination(href)).toBe('internal');
    for (const href of ['https://arapov.education/ru/course', '//ru.tradingview.com/chart/x', 'https://arapovtrade.com.example.org/']) expect(linkDestination(href)).toBe('external');
    for (const href of ['mailto:a@example.org', 'tel:+123', 'javascript:void(0)', 'data:text/plain,x']) expect(linkDestination(href)).toBeNull();
  });
  it('keeps ambiguous slash and control-character URLs on the standard URL path', () => {
    for (const href of ['', '/', '/ru', '/?q=x', '#p', '?q=1', '//example.org', '/\\example.org', '/\t/example.org', '/\r/example.org', '/\n/example.org', '///example.org', ' https://example.org', 'javascript:alert(1)']) {
      const url = new URL(href, 'https://arapovtrade.com/');
      const expected = !['http:', 'https:'].includes(url.protocol) ? null :
        ['arapovtrade.com', 'www.arapovtrade.com'].includes(url.hostname) ? 'internal' : 'external';
      expect(linkDestination(href)).toBe(expected);
    }
  });
  it('preserves exact href and rel semantics while normalizing target', () => {
    const root = document.createElement('div');
    root.innerHTML = '<a href="/ru#topic-01" target="_blank" rel="nofollow">Inner</a><a href="https://example.org/a?x=1&amp;y=2" rel="me nofollow opener">Outer</a><a href="mailto:a@example.org">Email</a>';
    normalizeLinkTargets(root);
    const [inner,outer,email] = Array.from(root.querySelectorAll('a'));
    expect(inner.hasAttribute('target')).toBeFalse();
    expect(inner.getAttribute('rel')).toBe('nofollow');
    expect(outer.getAttribute('target')).toBe('_blank');
    expect(outer.getAttribute('href')).toBe('https://example.org/a?x=1&y=2');
    expect(outer.getAttribute('rel')).toBe('me nofollow noopener');
    expect(email.hasAttribute('target')).toBeFalse();
    const markup = root.innerHTML;
    normalizeLinkTargets(root);
    expect(root.innerHTML).toBe(markup);
  });
  it('normalizes links inserted later and links whose destinations change', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    const stop = installLinkTargets(document);
    try {
      root.innerHTML = '<a href="https://example.org">External</a>';
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      const a = root.querySelector('a')!;
      expect(a.target).toBe('_blank');
      a.href = '/ru';
      await new Promise<void>(resolve => setTimeout(resolve, 0));
      expect(a.hasAttribute('target')).toBeFalse();
    } finally { stop(); root.remove(); }
  });
});
