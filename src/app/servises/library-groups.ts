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
  { slug: 'trade-examples', uk: 'Приклади угод', ru: 'Примеры сделок', en: 'Trade Examples' },
];

export function findLibraryGroup(value: string | null) {
  const label = value?.replace(/['`ʼ]/g, '’');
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
  return libraryGroups.find(group => fragment === `group-${group.slug}`);
}
