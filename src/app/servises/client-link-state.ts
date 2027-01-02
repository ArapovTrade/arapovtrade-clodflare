// Browser-only navigation context belongs in the fragment, not in a crawlable
// duplicate URL. Continue to accept historical query-string links.
export function readClientLinkState(search = '', hash = ''): { anchor: string; params: URLSearchParams } {
  const raw = hash.replace(/^#/, '');
  const split = raw.indexOf('?');
  const anchor = split < 0 ? raw : raw.slice(0, split);
  const params = new URLSearchParams(search);
  if (split >= 0) {
    const fragmentParams = new URLSearchParams(raw.slice(split + 1));
    // An explicit legacy query wins; preserve duplicates for existing validation.
    const queryKeys = new Set<string>(); params.forEach((_, key) => queryKeys.add(key));
    fragmentParams.forEach((value, key) => { if (!queryKeys.has(key)) params.append(key, value); });
  }
  return { anchor, params };
}
export function clientLinkFragment(anchor: string, values: Record<string, string>): string {
  const encoded = new URLSearchParams(values).toString();
  return '#' + anchor + (encoded ? '?' + encoded : '');
}
