// The page, link previews and social cards share a single source for each edition.
export const bookMetadata: Readonly<Record<string, {
  title: string;
  description: string;
  cover: string;
}>> = {
  'en/books': {
    title: "Trading Books by Igor Arapov — Trading Fundamentals Series",
    description: "Download Igor Arapov’s three free trading books. Learn how to read price charts, analyze trading volume and manage your emotions when trading.",
    cover: "/assets/redesignArapovTrade/img/cover_en.jpg",
  },
  'en/books/osnovy-treydinga': {
    title: "Trading Fundamentals — Free Book by Igor Arapov",
    description: "In this free book for beginners, Igor Arapov explains how exchanges work, how to read price charts and how to identify support and resistance levels.",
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
    description: "Скачайте три бесплатные книги Игоря Арапова по трейдингу. Узнайте, как читать графики, анализировать объёмы торгов и управлять эмоциями.",
    cover: "/assets/redesignArapovTrade/img/IMG000.jpg",
  },
  'ru/books/osnovy-treydinga': {
    title: "Основы трейдинга — Бесплатная книга Игоря Арапова",
    description: "В бесплатной книге «Основы трейдинга» Игорь Арапов объясняет, как устроена биржа, как читать графики и находить уровни поддержки и сопротивления.",
    cover: "/assets/redesignArapovTrade/img/IMG000.jpg",
  },
  'ru/books/osnovy-treydinga-tom-two': {
    title: "Основы трейдинга. Том 2 — Бесплатная книга Игоря Арапова",
    description: "Во втором томе книги «Основы трейдинга» Игорь Арапов разбирает откаты, пробои и ложные пробои на примерах сделок с Bitcoin, Nasdaq и EUR/USD.",
    cover: "/assets/redesignArapovTrade/img/cover_tom2.jpg",
  },
  'ru/books/psihologiya-treydinga': {
    title: "Психология трейдинга — Бесплатная книга Игоря Арапова",
    description: "Как страх, жадность и FOMO влияют на решения трейдера? В бесплатной книге Игорь Арапов объясняет, как распознать тильт и справиться с эмоциями.",
    cover: "/assets/redesignArapovTrade/img/cover_psychology.jpg",
  },
  'uk/books': {
    title: "Книги з трейдингу Ігоря Арапова — серія «Основи трейдингу»",
    description: "Завантажте три безкоштовні книги Ігоря Арапова з трейдингу. Дізнайтеся, як читати графіки, аналізувати обсяги торгів і керувати емоціями.",
    cover: "/assets/redesignArapovTrade/img/cover_osnovy_treidynhu_ua.jpg",
  },
  'uk/books/osnovy-treydinga': {
    title: "Основи трейдингу — Безкоштовна книга Ігоря Арапова",
    description: "У безкоштовній книзі «Основи трейдингу» Ігор Арапов пояснює, як працює біржа, як читати графіки та знаходити рівні підтримки й опору.",
    cover: "/assets/redesignArapovTrade/img/cover_osnovy_treidynhu_ua.jpg",
  },
  'uk/books/osnovy-treydinga-tom-two': {
    title: "Основи трейдингу. Том 2 — Безкоштовна книга Ігоря Арапова",
    description: "У другому томі книги «Основи трейдингу» Ігор Арапов розбирає відкати, пробої та хибні пробої на прикладах угод із Bitcoin, Nasdaq та EUR/USD.",
    cover: "/assets/redesignArapovTrade/img/cover_ukr.png",
  },
  'uk/books/psihologiya-treydinga': {
    title: "Психологія трейдингу — Безкоштовна книга Ігоря Арапова",
    description: "Як страх, жадібність і FOMO впливають на рішення трейдера? У безкоштовній книзі Ігор Арапов пояснює, як розпізнати тільт і керувати емоціями.",
    cover: "/assets/redesignArapovTrade/img/Cover_Psihologiya_Ukrainian.jpg",
  },
};
