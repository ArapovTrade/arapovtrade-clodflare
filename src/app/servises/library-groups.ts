// Stable URL keys are shared by all languages. Keep accepting previously shared labels.
export const libraryGroups = [
  { slug: 'market-volume-analysis', uk: 'Об’ємний аналіз ринку', ru: 'Объемный анализ рынка', en: 'Market Volume Analysis' },
  { slug: 'smart-money-concept', uk: 'Концепція Смарт Мані', ru: 'Концепция Смарт Мани', en: 'Smart Money Concept' },
  { slug: 'trading-for-beginners', uk: 'Трейдинг для початківців', ru: 'Трейдинг для начинающих', en: 'Trading for Beginners' },
  { slug: 'trading-psychology', uk: 'Психологія трейдингу', ru: 'Психология трейдинга', en: 'Trading Psychology' },
  { slug: 'traders-dictionary', uk: 'Словник трейдера', ru: 'Словарь трейдера', en: 'Trader’s Dictionary' },
  { slug: 'technical-analysis', uk: 'Технічний аналіз', ru: 'Технический анализ', en: 'Technical Analysis' },
  { slug: 'fundamental-analysis', uk: 'Фундаментальний аналіз', ru: 'Фундаментальный анализ', en: 'Fundamental Analysis' },
  { slug: 'cryptocurrency', uk: 'Криптовалюта', ru: 'Криптовалюта', en: 'Cryptocurrency' },
  { slug: 'practice-and-strategies', uk: 'Практика та стратегії', ru: 'Практика и стратегии', en: 'Practice and Strategies' },
];

export function findLibraryGroup(value: string | null) {
  const label = value?.replace(/['`ʼ]/g, '’');
  // The previous category name and key remain valid for existing bookmarks.
  if (label && ['trade-examples', 'Примеры сделок', 'Приклади угод', 'Trade Examples', 'Trade examples'].includes(label)) {
    return libraryGroups.find(group => group.slug === 'practice-and-strategies');
  }
  return libraryGroups.find(group =>
    label === group.slug || label === group.uk || label === group.ru || label === group.en
  );
}

// Category filters are UI state, not separate indexable documents.
export function libraryGroupFragment(value: string | null): string | undefined {
  const group = findLibraryGroup(value);
  return group ? `group-${group.slug}` : undefined;
}

export function libraryGroupFromFragment(fragment: string | null) {
  if (fragment === 'group-trade-examples') return findLibraryGroup('trade-examples');
  return libraryGroups.find(group => fragment === `group-${group.slug}`);
}
