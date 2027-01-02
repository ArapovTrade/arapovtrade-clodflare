export const library = {
  uk: {
    title: 'Безкоштовна бібліотека з трейдингу й торговий тренажер | ArapovTrade',
    description: 'Безкоштовні статті й дослідження з трейдингу. Аналізуйте реальні історичні графіки, відкривайте навчальні угоди та перевіряйте результати в торговому журналі.',
    field: 'titleUkr',
    locale: 'uk_UA',
  },
  ru: {
    title: 'Бесплатная библиотека по трейдингу и торговый тренажёр | ArapovTrade',
    description: 'Бесплатные статьи и исследования по трейдингу. Анализируйте реальные исторические графики, открывайте учебные сделки и проверяйте результаты в торговом журнале.',
    field: 'titleRus',
    locale: 'ru_RU',
  },
  en: {
    title: 'Free Trading Library and Trading Simulator | ArapovTrade',
    description: 'Free trading articles and research. Analyse real historical charts, open practice trades and review results in your trading journal.',
    field: 'titleEn',
    locale: 'en_US',
  },
} as const;

// The FAQ and knowledge map share one revision date per locale across meta and JSON-LD.
export const libraryPageModified: Readonly<Record<string, Record<keyof typeof library, string>>> = {
  'trading-practice': { ru: '2026-12-27', uk: '2026-12-27', en: '2026-12-27' },
  'library-knowledge-map': { ru: '2026-12-27', uk: '2026-12-27', en: '2026-12-27' },
  'trading-faq': { ru: '2026-12-12', uk: '2026-12-12', en: '2026-12-12' },








};
