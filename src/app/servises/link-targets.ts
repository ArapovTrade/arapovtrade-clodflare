const site = 'https://arapovtrade.com/';
const internalHosts = new Set(['arapovtrade.com', 'www.arapovtrade.com']);

/** All HTTP links stay in the same tab on this site, other sites get a new tab. */
export function linkDestination(href: string): 'internal' | 'external' | null {
  // Ordinary site-relative links cannot change origin. Leave ambiguous forms
  // (protocol-relative, backslashes and stripped control characters) to URL.
  if (href === '' || href[0] === '#' || href[0] === '?' || /^\/(?![\/\\])[^\\\t\r\n]*$/.test(href)) return 'internal';
  try {
    const url = new URL(href, site);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return internalHosts.has(url.hostname) ? 'internal' : 'external';
  } catch { return null; }
}

export function normalizeAnchorTarget(anchor: Element): void {
  const href = anchor.getAttribute('href');
  if (href === null) return;
  const destination = linkDestination(href);
  if (destination === 'internal') {
    // Keep href, semantic rel tokens and existing download behavior intact.
    if (anchor.hasAttribute('target')) anchor.removeAttribute('target');
  } else if (destination === 'external') {
    if (anchor.getAttribute('target') !== '_blank') anchor.setAttribute('target', '_blank');
    const rel = (anchor.getAttribute('rel') ?? '').split(/\s+/).filter(Boolean);
    const safe = rel.filter(token => token.toLowerCase() !== 'opener');
    if (!safe.some(token => token.toLowerCase() === 'noopener')) safe.push('noopener');
    if (safe.join(' ') !== rel.join(' ')) anchor.setAttribute('rel', safe.join(' '));
  }
}

export function normalizeLinkTargets(root: ParentNode): void {
  for (const anchor of Array.from(root.querySelectorAll('a[href]'))) normalizeAnchorTarget(anchor);
}

/** Only process newly inserted or changed anchors; no extra requests or click interception. */
export function installLinkTargets(doc: Document): () => void {
  normalizeLinkTargets(doc);
  const view = doc.defaultView;
  if (!view?.MutationObserver) return () => {};
  const observer = new view.MutationObserver(records => {
    const anchors = new Set<Element>();
    for (const record of records) {
      if (record.type === 'attributes') {
        const node = record.target as Element;
        if (node.localName === 'a' && node.hasAttribute('href')) anchors.add(node);
      } else for (const node of Array.from(record.addedNodes)) {
        if (node.nodeType !== 1) continue;
        const element = node as Element;
        if (element.localName === 'a' && element.hasAttribute('href')) anchors.add(element);
        // Candle/SVG redraws add many leaf nodes. A leaf cannot contain a link.
        if (element.childElementCount) {
          for (const anchor of Array.from(element.querySelectorAll('a[href]'))) anchors.add(anchor);
        }
      }
    }
    for (const anchor of anchors) normalizeAnchorTarget(anchor);
  });
  observer.observe(doc.body, {subtree: true, childList: true, attributes: true, attributeFilter: ['href','target','rel']});
  return () => observer.disconnect();
}
