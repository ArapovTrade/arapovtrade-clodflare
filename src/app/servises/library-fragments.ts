// The English FAQ has its own question numbering. Only link reviewed pairs.
const questions: Record<string, string> = {
  'f002': 'f002',
  'f004': 'f004',
  'f018': 'f018',
  'f021': 'f021',
  'f033': 'f033',
  'f042': 'f042',
  'f047': 'f047',
  'f049': 'f049',
  'f070': 'f070',
  'f071': 'f071',
  'f074': 'f074',
  'f088': 'f088',
  'f095': 'f095',
  'n010': 'n010',
  'p001-s06': 'trading-for-beginners-06',
  'p001-s09': 'trading-for-beginners-09',
  'p002-s06': 'platforms-broker-06',
  'p004-s04': 'risk-management-04',
  'p004-s05': 'risk-management-05',
  'p006-s01': 'trading-system-01',
  'p006-s02': 'trading-system-02',
  'p009-s01': 'chart-reading-01',
  'p009-s06': 'chart-reading-06',
  'p012-s02': 'trading-indicators-02',
  'p013-s02': 'breakout-strategy-02',
  'p014-s01': 'candlestick-patterns-01',
  'p016-s01': 'atr-indicator-01',
  'p017-s03': 'macd-indicator-03',
  'p018-s04': 'rsi-indicator-04',
  'p024-s01': 'stochastic-oscillator-01',
  'p026-s01': 'crypto-basics-01',
  'p027-s01': 'crypto-perpetuals-margin-01',
  'p028-s01': 'crypto-risks-scams-01',
  'p030-s01': 'crypto-storage-01',
  'p031-s01': 'bitcoin-guide-01',
  'p034-s01': 'ethereum-guide-01',
  'p037-s01': 'bitcoin-dominance-01',
  'p042-s01': 'bitcoin-halving-01',
  'p043-s01': 'how-exchange-works-01',
  'p043-s06': 'how-exchange-works-06',
  'p047-s03': 'derivatives-futures-spot-03',
  'p049-s01': 'smart-money-guide-01',
  'p050-s02': 'imbalance-fvg-02',
  'p052-s02': 'liquidity-pools-02',
  'p056-s01': 'volume-analysis-01',
  'p057-s01': 'wyckoff-method-01',
  'p058-s01': 'trading-psychology-01',
  'p058-s08': 'trading-psychology-08',
};
const reverse = new Map(Object.entries(questions).map(([id, english]) => [english, id]));
const topics: Record<string, string> = {
  'p025-s05': 'topic-fibonacci-levels',
  'en-order-types-02': 'topic-order-types',
  'f046': 'topic-crypto-storage',
  'p012-s01': 'topic-trading-indicators',
  'p045-s02': 'topic-order-types',
};

// The catalogue owns page fragments. A second scroll to the first card
// would override the position restored on Back or Forward.
export function libraryPageIndex(fragment: string | null): number | undefined {
  const page = fragment?.match(/^page-([1-9]\d*)$/);
  return page ? Number(page[1]) - 1 : undefined;
}

// Trainer navigation is owned by its component, which expands after hydration.
export function isReplayFragment(fragment: string | null): boolean {
  return fragment === 'practice-deal-builder' || fragment === 'practice-free-analysis' || fragment === 'practice-replay-workshop' || fragment === 'historical-replay' || /^replay-route-(?:beginner|markets|price|indicators|volume|system|risk|psychology|crypto|expectations)$/.test(fragment ?? '');
}

// The archive, course, learning routes and workshop update the browser fragment
// directly (including restoration on reload). Angular's snapshot can be stale.
export function currentLibraryFragment(location: Pick<Location, 'pathname' | 'hash'> | null,
                                       snapshot: string | null): string | null {
  if (!location) return snapshot;
  const path = location.pathname;
  const ownsFragment = path.endsWith('/freestudying/arapov-tradingview-ideas-6-years') ||
    /^\/(?:ru|uk|en)\/freestudying\/(?:freeeducation|trading-practice|library-knowledge-map)\/?$/.test(path);
  if (!ownsFragment) return snapshot;
  const id = location.hash.slice(1).split('?', 1)[0];
  return /^[\w-]+$/.test(id) ? id : null;
}

export function translatedFragment(fragment: string | null, from: string, to: string, path = ''): string | undefined {
  if (!fragment || from === to) return fragment || undefined;
  if (fragment === 'topic-intro' && from === 'en') {
    // These articles also have an introduction in both translated editions.
    const slug = path.split(/[?#]/, 1)[0].split('/').pop();
    return slug === 'crypto-basics' || slug === 'forex-guide' || slug === 'memecoins' ? fragment : undefined;
  }
  if (!fragment.startsWith('question-')) return fragment;
  const key = fragment.slice('question-'.length);
  // RU covers partial closing here. UK and EN discuss hedging.
  if (key === 'p007-s08' || key === 'en-trade-management-08') {
    if (from === 'ru' || to === 'ru') return 'topic-trade-management';
    return to === 'en' ? 'question-en-trade-management-08' : 'question-p007-s08';
  }
  if (to !== 'en' && (key.startsWith('p') || key.startsWith('f') || key === 'n010')) return fragment;
  const translated = to === 'en' ? questions[key] : reverse.get(key.slice(3));
  if (translated) return (to === 'en' ? 'question-en-' : 'question-') + translated;
  // No direct equivalent. Keep the common topic when possible.
  return topics[key];
}
