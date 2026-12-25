export const library = {
  uk: {
    title: 'Безкоштовна бібліотека з трейдингу | ArapovTrade',
    description: 'Виберіть тему або почніть із безкоштовного курсу. У бібліотеці є статті про роботу біржі, аналіз графіків та обсягів, ризики й криптовалюти.',
    field: 'titleUkr',
    locale: 'uk_UA',
  },
  ru: {
    title: 'Бесплатная библиотека по трейдингу | ArapovTrade',
    description: 'Выберите тему или начните с бесплатного курса. В библиотеке есть статьи о работе биржи, анализе графиков и объёмов, рисках и криптовалютах.',
    field: 'titleRus',
    locale: 'ru_RU',
  },
  en: {
    title: 'Free Trading Education Library | ArapovTrade',
    description: 'Browse articles on how exchanges work, chart and volume analysis, risk management and cryptocurrencies, or start the free trading course for beginners.',
    field: 'titleEn',
    locale: 'en_US',
  },
} as const;

// The FAQ and knowledge map share one revision date per locale across meta and JSON-LD.
export const libraryPageModified: Readonly<Record<string, Record<keyof typeof library, string>>> = {
  'trading-practice': { ru: '2026-12-25', uk: '2026-12-25', en: '2026-12-25' },
  'library-knowledge-map': { ru: '2026-12-25', uk: '2026-12-25', en: '2026-12-25' },
  'trading-faq': { ru: '2026-12-12', uk: '2026-12-12', en: '2026-12-12' },
  'trading-faq-bitcoin-altcoins': { ru: '2026-12-13', uk: '2026-12-13', en: '2026-12-12' },
  'trading-faq-chart-analysis': { ru: '2026-12-20', uk: '2026-12-20', en: '2026-12-20' },
  'trading-faq-crypto-mechanics': { ru: '2026-12-13', uk: '2026-12-12', en: '2026-12-12' },
  'trading-faq-financial-markets': { ru: '2026-12-12', uk: '2026-12-13', en: '2026-12-12' },
  'trading-faq-getting-started': { ru: '2026-12-12', uk: '2026-12-13', en: '2026-12-12' },
  'trading-faq-indicators': { ru: '2026-12-13', uk: '2026-12-13', en: '2026-12-13' },
  'trading-faq-risk-psychology': { ru: '2026-12-13', uk: '2026-12-12', en: '2026-12-13' },
  'trading-faq-volume-wyckoff-smc': { ru: '2026-12-12', uk: '2026-12-12', en: '2026-12-12' },
};
