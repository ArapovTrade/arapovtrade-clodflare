// Stable URL keys are shared by all languages. Keep accepting previously shared labels.
export const libraryGroups = [
  { slug: 'market-volume-analysis', uk: 'Об`ємний аналіз ринку', ru: 'Объемный анализ рынка', en: 'Market Volume Analysis' },
  { slug: 'smart-money-concept', uk: 'Концепція Смарт Мані', ru: 'Концепция Смарт Мани', en: 'Smart Money Concept' },
  { slug: 'trading-for-beginners', uk: 'Трейдинг для початківців', ru: 'Трейдинг для начинающих', en: 'Trading for Beginners' },
  { slug: 'trading-psychology', uk: 'Психологія трейдингу', ru: 'Психология трейдинга', en: 'Trading Psychology' },
  { slug: 'traders-dictionary', uk: 'Словник трейдера', ru: 'Словарь трейдера', en: 'Trader`s Dictionary' },
  { slug: 'technical-analysis', uk: 'Технічний аналіз', ru: 'Технический анализ', en: 'Technical Analysis' },
  { slug: 'fundamental-analysis', uk: 'Фундаментальний аналіз', ru: 'Фундаментальный анализ', en: 'Fundamental Analysis' },
  { slug: 'cryptocurrency', uk: 'Криптовалюта', ru: 'Криптовалюта', en: 'Cryptocurrency' },
  { slug: 'trade-examples', uk: 'Приклади угод', ru: 'Примеры сделок', en: 'Trade Examples' },
];

export function findLibraryGroup(value: string | null) {
  return libraryGroups.find(group =>
    value === group.slug || value === group.uk || value === group.ru || value === group.en
  );
}
