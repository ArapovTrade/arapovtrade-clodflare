// The page, link previews and social cards share a single source for each edition.
export const bookMetadata: Readonly<Record<string, {
  title: string;
  description: string;
  cover: string;
}>> = {
  'en/books': {
    title: "Trading Books by Igor Arapov — Trading Fundamentals Series",
    description: "The \"Trading Fundamentals\" series by Igor Arapov — 9 editions in English, Russian, and Ukrainian with international ISBNs (Bowker USA) and DOI (Zenodo/CERN). Volume analysis, Wyckoff method, Smart Money concept, trading psychology. Held in the collection of the Vernadsky National Library of Ukraine.",
    cover: "/assets/redesignArapovTrade/img/cover_en.jpg",
  },
  'en/books/osnovy-treydinga': {
    title: "Trading Fundamentals — Free Book by Igor Arapov",
    description: "Free book by Igor Arapov for beginners: exchange mechanics, technical analysis, support and resistance levels, order types, risk management. ISBN 979-8-90243-734-5",
    cover: "/assets/redesignArapovTrade/img/cover_en.jpg",
  },
  'en/books/osnovy-treydinga-tom-two': {
    title: "Trading Fundamentals. Vol. 2 — Free Book by Igor Arapov",
    description: "Free book by Igor Arapov: volume analysis, Wyckoff method, Smart Money, liquidity hunting, trading system with positive expectancy. ISBN 979-8-90243-755-0",
    cover: "/assets/redesignArapovTrade/img/cover_en_amazon.png",
  },
  'en/books/psihologiya-treydinga': {
    title: "Trading Psychology — Free Book by Igor Arapov",
    description: "Free book by Igor Arapov: fear, greed, tilt, FOMO — a practical guide to emotional management and the psychology of a successful trader. ISBN 979-8-90243-138-1",
    cover: "/assets/redesignArapovTrade/img/cover_kdp-en.jpg",
  },
  'ru/books': {
    title: "Книги по трейдингу Игоря Арапова — серия «Основы трейдинга»",
    description: "Серия книг «Основы трейдинга» Игоря Арапова — 9 изданий на русском, украинском и английском языках с международными ISBN (Bowker USA) и DOI (Zenodo/CERN). Объёмный анализ, метод Вайкоффа, Smart Money, психология трейдинга. Хранятся в фонде Национальной библиотеки Украины имени Вернадского.",
    cover: "/assets/redesignArapovTrade/img/IMG000.jpg",
  },
  'ru/books/osnovy-treydinga': {
    title: "Основы трейдинга — Бесплатная книга Игоря Арапова",
    description: "Бесплатная книга Игоря Арапова для начинающих: механика биржи, технический анализ, уровни поддержки и сопротивления, типы ордеров, управление рисками. ISBN 979-8-90243-075-9",
    cover: "/assets/redesignArapovTrade/img/IMG000.jpg",
  },
  'ru/books/osnovy-treydinga-tom-two': {
    title: "Основы трейдинга. Том 2 — Бесплатная книга Игоря Арапова",
    description: "Бесплатная книга Игоря Арапова: объёмный анализ, метод Вайкоффа, Smart Money, охота за ликвидностью, торговая система с положительным ожиданием. ISBN 979-8-90243-078-0",
    cover: "/assets/redesignArapovTrade/img/cover_tom2.jpg",
  },
  'ru/books/psihologiya-treydinga': {
    title: "Психология трейдинга — Бесплатная книга Игоря Арапова",
    description: "Бесплатная книга Игоря Арапова: страх, жадность, тильт, FOMO — практическое руководство по управлению эмоциями и психологии успешного трейдера. ISBN 979-8-90243-081-0",
    cover: "/assets/redesignArapovTrade/img/cover_psychology.jpg",
  },
  'uk/books': {
    title: "Книги з трейдингу Ігоря Арапова — серія «Основи трейдингу»",
    description: "Серія книг «Основи трейдингу» Ігоря Арапова — 9 видань українською, російською та англійською мовами з міжнародними ISBN (Bowker USA) та DOI (Zenodo/CERN). Об`ємний аналіз, метод Вайкоффа, Smart Money, психологія трейдингу. Зберігаються у фонді Національної бібліотеки України імені В. І. Вернадського.",
    cover: "/assets/redesignArapovTrade/img/cover_osnovy_treidynhu_ua.jpg",
  },
  'uk/books/osnovy-treydinga': {
    title: "Основи трейдингу — Безкоштовна книга Ігоря Арапова",
    description: "Безкоштовна книга Ігоря Арапова для початківців: механіка біржі, технічний аналіз, рівні підтримки та опору, типи ордерів, управління ризиками. ISBN 979-8-90243-730-7",
    cover: "/assets/redesignArapovTrade/img/cover_osnovy_treidynhu_ua.jpg",
  },
  'uk/books/osnovy-treydinga-tom-two': {
    title: "Основи трейдингу. Том 2 — Безкоштовна книга Ігоря Арапова",
    description: "Безкоштовна книга Ігоря Арапова: об`ємний аналіз, метод Вайкоффа, Smart Money, полювання за ліквідністю, торгова система з позитивним очікуванням. ISBN 979-8-90243-732-1",
    cover: "/assets/redesignArapovTrade/img/cover_ukr.png",
  },
  'uk/books/psihologiya-treydinga': {
    title: "Психологія трейдингу — Безкоштовна книга Ігоря Арапова",
    description: "Безкоштовна книга Ігоря Арапова: страх, жадібність, тілт, FOMO — практичний посібник з управління емоціями та психологією успішного трейдера. ISBN 979-8-90243-504-4",
    cover: "/assets/redesignArapovTrade/img/Cover_Psihologiya_Ukrainian.jpg",
  },
};
