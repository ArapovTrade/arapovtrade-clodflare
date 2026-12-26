// Stable language-independent keys keep one progress record across languages.
export type LearningLanguage = 'ru' | 'uk' | 'en';
export type LocalizedText = Record<LearningLanguage, string>;
export interface LearningModule { title: LocalizedText; tokens: readonly string[]; optional?: boolean; }
export interface LearningRoute { id: string; title: LocalizedText; summary: LocalizedText; faq: string; modules: readonly LearningModule[]; }
export const learningRoutes: readonly LearningRoute[] = [
  {
    "id": "beginner",
    "title": {
      "ru": "С нуля до демосчёта",
      "uk": "З нуля до деморахунку",
      "en": "From zero to a demo account"
    },
    "summary": {
      "ru": "Первые шаги и безопасная практика",
      "uk": "Перші кроки та безпечна практика",
      "en": "First steps and safe practice"
    },
    "faq": "trading-faq-getting-started",
    "modules": [
      {
        "title": {
          "ru": "С чего начать",
          "uk": "З чого почати",
          "en": "Where to start"
        },
        "tokens": [
          "#start",
          "trading-for-beginners",
          "trading-vs-investing"
        ]
      },
      {
        "title": {
          "ru": "Биржа и выбор брокера",
          "uk": "Біржа та вибір брокера",
          "en": "Exchange and broker"
        },
        "tokens": [
          "how-exchange-works",
          "#chooseTheBroker",
          "platforms-broker",
          "#exchange-trade"
        ]
      },
      {
        "title": {
          "ru": "Терминал и демосчёт",
          "uk": "Термінал і деморахунок",
          "en": "Trading platform and demo account"
        },
        "tokens": [
          "#terminal",
          "chart-reading",
          "#demoschet"
        ]
      },
      {
        "title": {
          "ru": "Подача и исполнение заявок",
          "uk": "Подання та виконання заявок",
          "en": "Placing orders and checking fills"
        },
        "tokens": [
          "#spredLotLongShort",
          "#ordertypes",
          "order-types",
          "can-you-make-money-trading-on-your-phone@topic-03"
        ]
      },
      {
        "title": {
          "ru": "Первая учебная сделка",
          "uk": "Перша навчальна угода",
          "en": "First practice trade"
        },
        "tokens": [
          "trading-styles",
          "#size",
          "how-long-does-it-take-to-learn-trading@topic-03",
          "#demo"
        ]
      }
    ]
  },
  {
    "id": "markets",
    "title": {
      "ru": "Как устроены рынки и сделки",
      "uk": "Як влаштовані ринки та угоди",
      "en": "How markets and trades work"
    },
    "summary": {
      "ru": "Биржа, заявки, инструменты",
      "uk": "Біржа, заявки, інструменти",
      "en": "Exchanges, orders, instruments"
    },
    "faq": "trading-faq-financial-markets",
    "modules": [
      {
        "title": {
          "ru": "Откуда берётся цена и прибыль",
          "uk": "Звідки береться ціна та прибуток",
          "en": "Price and profit"
        },
        "tokens": [
          "how-exchange-works",
          "where-does-trading-profit-come-from"
        ]
      },
      {
        "title": {
          "ru": "Исполнение и расходы",
          "uk": "Виконання та витрати",
          "en": "Execution and costs"
        },
        "tokens": [
          "#spredLotLongShort",
          "#ordertypes",
          "order-types",
          "market-microstructure",
          "stop-loss-bid-ask"
        ]
      },
      {
        "title": {
          "ru": "Контракты и плечо",
          "uk": "Контракти та плече",
          "en": "Contracts and leverage"
        },
        "tokens": [
          "derivatives-futures-spot",
          "#levarage",
          "holding-trades-overnight-and-over-the-weekend"
        ]
      },
      {
        "title": {
          "ru": "Выбор рынка и фундаментальный анализ",
          "uk": "Вибір ринку та фундаментальний аналіз",
          "en": "Markets and fundamental analysis"
        },
        "tokens": [
          "#exchange-trade",
          "forex-guide",
          "assets-trading",
          "bonds-guide",
          "#fundamentalAnalysis",
          "fundamental-analysis"
        ]
      }
    ]
  },
  {
    "id": "price",
    "title": {
      "ru": "Чтение цены и технический анализ",
      "uk": "Читання ціни й технічний аналіз",
      "en": "Price reading and technical analysis"
    },
    "summary": {
      "ru": "График, уровни, модели",
      "uk": "Графік, рівні, моделі",
      "en": "Charts, levels, patterns"
    },
    "faq": "trading-faq-chart-analysis",
    "modules": [
      {
        "title": {
          "ru": "Устройство графика и тренд",
          "uk": "Будова графіка і тренд",
          "en": "Chart basics and trends"
        },
        "tokens": [
          "#ta",
          "chart-reading@topic-04",
          "#phases",
          "#strength"
        ]
      },
      {
        "title": {
          "ru": "Уровни и свечи",
          "uk": "Рівні та свічки",
          "en": "Levels and candles"
        },
        "tokens": [
          "support-and-resistance-levels@topic-01",
          "#pcl",
          "candlestick-patterns"
        ]
      },
      {
        "title": {
          "ru": "Модели и реакция цены",
          "uk": "Моделі й реакція ціни",
          "en": "Patterns and price reactions"
        },
        "tokens": [
          "#reversals",
          "chart-patterns",
          "price-action",
          "breakout-strategy"
        ]
      },
      {
        "title": {
          "ru": "Дополнительные методы",
          "uk": "Додаткові методи",
          "en": "Additional methods"
        },
        "tokens": [
          "fibonacci-levels",
          "elliott-waves"
        ]
      }
    ]
  },
  {
    "id": "indicators",
    "title": {
      "ru": "Индикаторы от простых до сложных",
      "uk": "Індикатори від простих до складних",
      "en": "Indicators from basics to advanced"
    },
    "summary": {
      "ru": "Тренд, волатильность, импульс",
      "uk": "Тренд, волатильність, імпульс",
      "en": "Trend, volatility, momentum"
    },
    "faq": "trading-faq-indicators",
    "modules": [
      {
        "title": {
          "ru": "Задачи индикаторов",
          "uk": "Завдання індикаторів",
          "en": "What indicators do"
        },
        "tokens": [
          "#indicatorsInTrading",
          "trading-indicators",
          "best-trading-indicators-for-beginners"
        ]
      },
      {
        "title": {
          "ru": "Тренд и его сила",
          "uk": "Тренд та його сила",
          "en": "Trend and strength"
        },
        "tokens": [
          "moving-averages",
          "adx-indicator",
          "ichimoku-cloud"
        ]
      },
      {
        "title": {
          "ru": "Волатильность",
          "uk": "Волатильність",
          "en": "Volatility"
        },
        "tokens": [
          "atr-indicator",
          "bollinger-bands"
        ]
      },
      {
        "title": {
          "ru": "Импульс и средняя цена",
          "uk": "Імпульс і середня ціна",
          "en": "Momentum and average price"
        },
        "tokens": [
          "rsi-indicator",
          "stochastic-oscillator",
          "macd-indicator",
          "vwap-indicator"
        ]
      }
    ]
  },
  {
    "id": "volume",
    "title": {
      "ru": "Объём, Вайкофф и Smart Money",
      "uk": "Обсяг, Вайкофф та Smart Money",
      "en": "Volume, Wyckoff and Smart Money"
    },
    "summary": {
      "ru": "Спрос, предложение, ликвидность",
      "uk": "Попит, пропозиція, ліквідність",
      "en": "Supply, demand, liquidity"
    },
    "faq": "trading-faq-volume-wyckoff-smc",
    "modules": [
      {
        "title": {
          "ru": "Заявки и объём",
          "uk": "Заявки й обсяг",
          "en": "Orders and volume"
        },
        "tokens": [
          "market-microstructure",
          "#volume",
          "volume-analysis"
        ]
      },
      {
        "title": {
          "ru": "Законы и фазы Вайкоффа",
          "uk": "Закони та фази Вайкоффа",
          "en": "Wyckoff laws and phases"
        },
        "tokens": [
          "#wyckoff",
          "#effort",
          "#wyckoff-large-capital",
          "wyckoff-method"
        ]
      },
      {
        "title": {
          "ru": "Ликвидность и крупный капитал",
          "uk": "Ліквідність та великий капітал",
          "en": "Liquidity and large participants"
        },
        "tokens": [
          "#working-with-levels",
          "liquidity-pools",
          "smart-money-guide",
          "order-block",
          "imbalance-fvg"
        ]
      },
      {
        "title": {
          "ru": "Практика сценария",
          "uk": "Практика сценарію",
          "en": "Scenario practice"
        },
        "tokens": [
          "#entry",
          "practic"
        ]
      }
    ]
  },
  {
    "id": "system",
    "title": {
      "ru": "Торговая система: от идеи к проверке",
      "uk": "Торгова система: від ідеї до перевірки",
      "en": "Trading system: from idea to testing"
    },
    "summary": {
      "ru": "План, проверка и журнал",
      "uk": "План, перевірка та журнал",
      "en": "Plan, testing and journal"
    },
    "faq": "trading-faq-getting-started",
    "modules": [
      {
        "title": {
          "ru": "Правила и сценарий входа",
          "uk": "Правила та сценарій входу",
          "en": "Rules and entry scenario"
        },
        "tokens": [
          "#system",
          "trading-system@topic-03",
          "simple-trading-strategies-for-beginners",
          "#entry",
          "practic"
        ]
      },
      {
        "title": {
          "ru": "Управление позицией",
          "uk": "Управління позицією",
          "en": "Position management"
        },
        "tokens": [
          "#howToLeave",
          "trade-management"
        ]
      },
      {
        "title": {
          "ru": "Проверка риска и ожидания",
          "uk": "Перевірка ризику й очікування",
          "en": "Risk and expectancy"
        },
        "tokens": [
          "#math",
          "risk-management@topic-05",
          "is-there-a-trading-strategy-that-never-loses"
        ]
      },
      {
        "title": {
          "ru": "Журнал и демопрактика",
          "uk": "Журнал і демопрактика",
          "en": "Journal and demo practice"
        },
        "tokens": [
          "#tradingJournal",
          "#demo"
        ]
      }
    ]
  },
  {
    "id": "risk",
    "title": {
      "ru": "Как защитить депозит и рассчитать риск",
      "uk": "Як захистити депозит і розрахувати ризик",
      "en": "Protecting capital and calculating risk"
    },
    "summary": {
      "ru": "Размер позиции, стоп, потери",
      "uk": "Розмір позиції, стоп, втрати",
      "en": "Position size, stops, losses"
    },
    "faq": "trading-faq-risk-psychology",
    "modules": [
      {
        "title": {
          "ru": "Риск и размер сделки",
          "uk": "Ризик і розмір угоди",
          "en": "Risk and position size"
        },
        "tokens": [
          "#size",
          "risk-management@topic-02",
          "#levarage",
          "can-you-lose-more-than-you-invest-in-trading"
        ]
      },
      {
        "title": {
          "ru": "Стоп-лосс и исполнение",
          "uk": "Стоп-лос і виконання",
          "en": "Stop losses and execution"
        },
        "tokens": [
          "stop-loss-bid-ask",
          "trading-without-a-stop-loss",
          "holding-trades-overnight-and-over-the-weekend"
        ]
      },
      {
        "title": {
          "ru": "Ведение сделки и ошибки",
          "uk": "Ведення угоди та помилки",
          "en": "Managing trades and mistakes"
        },
        "tokens": [
          "#howToLeave",
          "trade-management",
          "averaging-martingale",
          "re-entering-a-trade-after-a-stop-loss"
        ]
      },
      {
        "title": {
          "ru": "После потери депозита",
          "uk": "Після втрати депозиту",
          "en": "After losing capital"
        },
        "tokens": [
          "what-to-do-if-you-blow-your-trading-account"
        ]
      }
    ]
  },
  {
    "id": "psychology",
    "title": {
      "ru": "Психология: как перестать повторять ошибки",
      "uk": "Психологія: як перестати повторювати помилки",
      "en": "Psychology: breaking repeated mistakes"
    },
    "summary": {
      "ru": "Эмоции, дисциплина, восстановление",
      "uk": "Емоції, дисципліна, відновлення",
      "en": "Emotions, discipline, recovery"
    },
    "faq": "trading-faq-risk-psychology",
    "modules": [
      {
        "title": {
          "ru": "Эмоции и решения",
          "uk": "Емоції та рішення",
          "en": "Emotions and decisions"
        },
        "tokens": [
          "#psychology",
          "trading-psychology",
          "#fear",
          "#cognitivebiases",
          "why-traders-sell-winners-and-hold-losers"
        ]
      },
      {
        "title": {
          "ru": "Ошибки входа и чрезмерная торговля",
          "uk": "Помилки входу й надмірна торгівля",
          "en": "Entry mistakes and overtrading"
        },
        "tokens": [
          "#mistakes",
          "why-traders-buy-high-and-sell-low",
          "how-to-stop-overtrading",
          "re-entering-a-trade-after-a-stop-loss"
        ]
      },
      {
        "title": {
          "ru": "Самоконтроль и восстановление",
          "uk": "Самоконтроль і відновлення",
          "en": "Self-control and recovery"
        },
        "tokens": [
          "#reducingbias",
          "#tradingJournal",
          "what-to-do-if-you-blow-your-trading-account",
          "should-i-keep-trading-after-six-months-of-losses"
        ]
      },
      {
        "optional": true,
        "title": {
          "ru": "Дополнительно об ошибках новичков",
          "uk": "Додатково про помилки початківців",
          "en": "Further reading on beginner mistakes"
        },
        "tokens": [
          "why-beginner-traders-lose-money"
        ]
      }
    ]
  },
  {
    "id": "crypto",
    "title": {
      "ru": "Криптовалюты от нуля до инструментов",
      "uk": "Криптовалюти від нуля до інструментів",
      "en": "Crypto from basics to instruments"
    },
    "summary": {
      "ru": "Безопасность, активы, механика",
      "uk": "Безпека, активи, механіка",
      "en": "Safety, assets, market mechanics"
    },
    "faq": "trading-faq-crypto-mechanics",
    "modules": [
      {
        "title": {
          "ru": "Основы и безопасность",
          "uk": "Основи та безпека",
          "en": "Basics and safety"
        },
        "tokens": [
          "crypto-basics",
          "crypto-storage",
          "crypto-risks-scams",
          "stablecoins-tether"
        ]
      },
      {
        "title": {
          "ru": "Как оценить актив",
          "uk": "Як оцінити актив",
          "en": "Assessing an asset"
        },
        "tokens": [
          "tokenomics",
          "how-to-choose-a-cryptocurrency-for-trading",
          "bitcoin-guide",
          "ethereum-guide"
        ]
      },
      {
        "title": {
          "ru": "Bitcoin и рыночные циклы",
          "uk": "Bitcoin та ринкові цикли",
          "en": "Bitcoin and market cycles"
        },
        "tokens": [
          "bitcoin-dominance",
          "bitcoin-halving",
          "bitcoin-etf"
        ]
      },
      {
        "title": {
          "ru": "Инструменты и риск",
          "uk": "Інструменти та ризик",
          "en": "Instruments and risk"
        },
        "tokens": [
          "#exchange-trade",
          "#levarage",
          "#size",
          "crypto-perpetuals-margin"
        ]
      },
      {
        "title": {
          "ru": "Доходность и дополнительные механики",
          "uk": "Дохідність та додаткові механіки",
          "en": "Yield and additional mechanisms"
        },
        "tokens": [
          "crypto-staking",
          "defi",
          "crypto-arbitrage",
          "how-to-make-money-with-crypto"
        ]
      },
      {
        "optional": true,
        "title": {
          "ru": "Дополнительно о Solana, XRP и мемкоинах",
          "uk": "Додатково про Solana, XRP і мемкоїни",
          "en": "Further reading on Solana, XRP and memecoins"
        },
        "tokens": [
          "solana-guide",
          "xrp-ripple",
          "memecoins"
        ]
      }
    ]
  },
  {
    "id": "expectations",
    "title": {
      "ru": "Заработок и проверка обещаний",
      "uk": "Заробіток і перевірка обіцянок",
      "en": "Earnings and evaluating claims"
    },
    "summary": {
      "ru": "Реалистичные ожидания и проверки",
      "uk": "Реалістичні очікування та перевірки",
      "en": "Realistic expectations and checks"
    },
    "faq": "trading-faq-getting-started",
    "modules": [
      {
        "title": {
          "ru": "Возможности и ограничения",
          "uk": "Можливості й обмеження",
          "en": "Possibilities and limitations"
        },
        "tokens": [
          "how-to-make-money-trading",
          "can-you-make-a-living-from-trading",
          "how-to-grow-a-trading-account-from-100-to-1000",
          "can-you-make-money-trading-on-your-phone"
        ]
      },
      {
        "title": {
          "ru": "Проверка внешних предложений",
          "uk": "Перевірка зовнішніх пропозицій",
          "en": "Evaluating external offers"
        },
        "tokens": [
          "#math",
          "is-there-a-trading-strategy-that-never-loses",
          "prop-trading",
          "copy-trading",
          "telegram-trading-signals"
        ]
      },
      {
        "title": {
          "ru": "Автоматизация и проверка результата",
          "uk": "Автоматизація й перевірка результату",
          "en": "Automation and testing results"
        },
        "tokens": [
          "can-you-make-money-with-a-trading-bot",
          "ai-in-trading",
          "#tradingJournal"
        ]
      }
    ]
  }
];
export const courseChapterTitles: Readonly<Record<string, LocalizedText>> = {
  "start": {
    "ru": "С чего начать обучение трейдингу",
    "uk": "З чого почати навчання трейдингу",
    "en": "How to start learning to trade"
  },
  "terminal": {
    "ru": "Знакомство с графиком и торговым терминалом",
    "uk": "Знайомство з графіком і торговим терміналом",
    "en": "Introduction to charts and the trading platform"
  },
  "demoschet": {
    "ru": "Что такое демосчёт и как его открыть",
    "uk": "Що таке деморахунок і як його відкрити",
    "en": "What is a demo account and how do you open one?"
  },
  "spredLotLongShort": {
    "ru": "Базовые понятия трейдинга: спред, лот, лонг и шорт",
    "uk": "Базові поняття трейдингу: спред, лот, лонг і шорт",
    "en": "Trading basics: spread, lot, long and short"
  },
  "ordertypes": {
    "ru": "Виды и типы ордеров на бирже",
    "uk": "Види й типи ордерів на біржі",
    "en": "Types of exchange orders"
  },
  "levarage": {
    "ru": "Что такое кредитное плечо в трейдинге",
    "uk": "Що таке кредитне плече в трейдингу",
    "en": "What is leverage in trading?"
  },
  "ta": {
    "ru": "Технический анализ рынка",
    "uk": "Технічний аналіз ринку",
    "en": "Technical analysis of the market"
  },
  "phases": {
    "ru": "Фазы рынка: тренд и флет",
    "uk": "Фази ринку: тренд і флет",
    "en": "Market phases: trends and trading ranges"
  },
  "pcl": {
    "ru": "Уровни смены приоритета",
    "uk": "Рівні зміни пріоритету",
    "en": "Priority change levels"
  },
  "reversals": {
    "ru": "Разворотные модели в техническом анализе",
    "uk": "Розворотні моделі в технічному аналізі",
    "en": "Reversal patterns in technical analysis"
  },
  "strength": {
    "ru": "Как определить силу тренда",
    "uk": "Як визначити силу тренду",
    "en": "How to assess trend strength"
  },
  "volume": {
    "ru": "Объёмный анализ рынка",
    "uk": "Об’ємний аналіз ринку",
    "en": "Market volume analysis"
  },
  "working-with-levels": {
    "ru": "Работа с уровнями: пример дефицита ликвидности",
    "uk": "Робота з рівнями: приклад дефіциту ліквідності",
    "en": "Working with levels: a liquidity shortage example"
  },
  "wyckoff": {
    "ru": "Метод Вайкоффа",
    "uk": "Метод Вайкоффа",
    "en": "The Wyckoff method"
  },
  "effort": {
    "ru": "Принцип усилия и результата в методе Вайкоффа",
    "uk": "Принцип зусилля й результату в методі Вайкоффа",
    "en": "Effort versus result in the Wyckoff method"
  },
  "wyckoff-large-capital": {
    "ru": "Как читать действия крупного капитала в методе Вайкоффа",
    "uk": "Як читати дії великого капіталу за методом Вайкоффа",
    "en": "Reading large players’ activity with the Wyckoff method"
  },
  "entry": {
    "ru": "Как определить точку входа в сделку",
    "uk": "Як визначити точку входу в угоду",
    "en": "How to identify a trade entry"
  },
  "psychology": {
    "ru": "Психология трейдинга",
    "uk": "Психологія трейдингу",
    "en": "Trading psychology"
  },
  "size": {
    "ru": "Как рассчитать объём позиции с учётом риска",
    "uk": "Як розрахувати обсяг позиції з урахуванням ризику",
    "en": "How to size a position for your risk"
  },
  "fear": {
    "ru": "Страх и жадность в трейдинге",
    "uk": "Страх і жадібність у трейдингу",
    "en": "Fear and greed in trading"
  },
  "cognitivebiases": {
    "ru": "Когнитивные искажения в трейдинге",
    "uk": "Когнітивні упередження в трейдингу",
    "en": "Cognitive biases in trading"
  },
  "reducingbias": {
    "ru": "Как снижать влияние когнитивных искажений",
    "uk": "Як зменшувати вплив когнітивних упереджень",
    "en": "How to reduce the influence of cognitive biases"
  },
  "indicatorsInTrading": {
    "ru": "Об индикаторах в трейдинге",
    "uk": "Про індикатори в трейдингу",
    "en": "Indicators in trading"
  },
  "fundamentalAnalysis": {
    "ru": "Фундаментальный анализ в трейдинге",
    "uk": "Фундаментальний аналіз у трейдингу",
    "en": "Fundamental analysis in trading"
  },
  "system": {
    "ru": "Торговая система трейдера",
    "uk": "Торгова система трейдера",
    "en": "Building a trading system"
  },
  "howToLeave": {
    "ru": "Управление позицией. Как выходить из сделки?",
    "uk": "Управління позицією. Як виходити з угоди?",
    "en": "Position management: how do you exit a trade?"
  },
  "math": {
    "ru": "Математическое ожидание в трейдинге: модель прибыльной системы",
    "uk": "Математичне сподівання в трейдингу: модель прибуткової системи",
    "en": "Trading expectancy: a profitable-system model"
  },
  "mistakes": {
    "ru": "Типичные ошибки начинающих трейдеров",
    "uk": "Типові помилки трейдерів-початківців",
    "en": "Common mistakes beginners make"
  },
  "chooseTheBroker": {
    "ru": "Как выбрать брокера для трейдинга",
    "uk": "Як вибрати брокера для трейдингу",
    "en": "How to choose a broker"
  },
  "exchange-trade": {
    "ru": "Чем торговать новичку на бирже?",
    "uk": "Як початківцю вибрати інструмент для торгівлі?",
    "en": "What can a beginner trade?"
  },
  "demo": {
    "ru": "Как начать торговать на демосчёте",
    "uk": "Як почати торгувати на деморахунку",
    "en": "How to begin demo trading"
  },
  "tradingJournal": {
    "ru": "Торговый журнал трейдера",
    "uk": "Торговий журнал трейдера",
    "en": "The trading journal"
  }
};
export function unitKey(token: string): string {
  return token.startsWith('#') ? 'course:' + token.slice(1) : 'article:' + token.split('@')[0];
}
export function unitTarget(token: string): { slug: string; fragment?: string } {
  if (token.startsWith('#')) return {slug: 'freeeducation', fragment: token.slice(1)};
  const [slug, fragment] = token.split('@');
  return {slug, fragment};
}
export function routeTokens(route: LearningRoute): string[] {
  return route.modules.flatMap(module => module.optional ? [] : module.tokens);
}
// Optional reading still belongs to the route and counts towards the library total.
export function allRouteTokens(route: LearningRoute): string[] {
  return route.modules.flatMap(module => module.tokens);
}
export const learningUnitIds = new Set(learningRoutes.flatMap(allRouteTokens).map(unitKey));
export const articleUnitSlugs = new Set([...learningUnitIds].filter(x => x.startsWith('article:')).map(x => x.slice(8)));
export const courseChapterIds = new Set(Object.keys(courseChapterTitles));

// Old in-article and bookmarked knowledge-map fragments remain working links.
export const legacyLearningDomains: Readonly<Record<string, string>> = {
  'domain-getting-started': 'beginner',
  'domain-risk-psychology': 'risk',
  'domain-chart-analysis': 'price',
  'domain-indicators': 'indicators',
  'domain-financial-markets': 'markets',
  'domain-volume-wyckoff-smc': 'volume',
  'domain-crypto-mechanics': 'crypto',
  'domain-bitcoin-altcoins': 'crypto',
};
