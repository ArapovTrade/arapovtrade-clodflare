import type { LocalizedText } from './learning-routes.data';

/** Optional applied research: a single slug and one saved mark across all routes/languages.
 * First route is the default return route when opened directly.
 * Add future practical research here; do not change the course or exercise inventories.
 */
export interface ResearchLearningTopic {
  readonly slug: string;
  readonly title: LocalizedText;
  readonly routes: readonly string[];
  readonly chapters: readonly string[];
}
export const researchLearningTopics: readonly ResearchLearningTopic[] = [
  {
    "slug": "sma-trading-strategy",
    "title": {
      "ru": "Как использовать скользящие средние SMA в трейдинге",
      "uk": "Як використовувати ковзні середні SMA у трейдингу",
      "en": "How to Use SMA Moving Averages in Trading"
    },
    "routes": [
      "indicators",
      "system"
    ],
    "chapters": [
      "indicatorsInTrading",
      "system"
    ]
  },
  {
    "slug": "ema-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор EMA в трейдинге",
      "uk": "Як використовувати індикатор EMA у трейдингу",
      "en": "How to Use EMA in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "rsi-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор RSI в трейдинге",
      "uk": "Як використовувати індикатор RSI у трейдингу",
      "en": "How to Use RSI in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "macd-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор MACD в трейдинге",
      "uk": "Як використовувати індикатор MACD у трейдингу",
      "en": "How to Use MACD in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "bollinger-bands-trading-strategy",
    "title": {
      "ru": "Как использовать полосы Боллинджера в трейдинге",
      "uk": "Як використовувати смуги Боллінджера у трейдингу",
      "en": "How to Use Bollinger Bands in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "donchian-channel-trading-strategy",
    "title": {
      "ru": "Как использовать канал Дончиана в трейдинге",
      "uk": "Як використовувати канал Дончіана у трейдингу",
      "en": "How to Use Donchian Channel in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "stochastic-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор Stochastic в трейдинге",
      "uk": "Як використовувати індикатор Stochastic у трейдингу",
      "en": "How to Use Stochastic in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "cci-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор CCI в трейдинге",
      "uk": "Як використовувати індикатор CCI у трейдингу",
      "en": "How to Use CCI in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "dmi-adx-trading-strategy",
    "title": {
      "ru": "Как использовать DMI и ADX в трейдинге",
      "uk": "Як використовувати DMI та ADX у трейдингу",
      "en": "How to Use DMI and ADX in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading",
      "strength"
    ]
  },
  {
    "slug": "supertrend-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор Supertrend в трейдинге",
      "uk": "Як використовувати індикатор Supertrend у трейдингу",
      "en": "How to Use Supertrend in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "parabolic-sar-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор Parabolic SAR в трейдинге",
      "uk": "Як використовувати індикатор Parabolic SAR у трейдингу",
      "en": "How to Use Parabolic SAR in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "ichimoku-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор Ишимоку в трейдинге",
      "uk": "Як використовувати індикатор Ішимоку у трейдингу",
      "en": "How to Use Ichimoku in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "stochastic-rsi-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор Stochastic RSI в трейдинге",
      "uk": "Як використовувати індикатор Stochastic RSI у трейдингу",
      "en": "How to Use Stochastic RSI in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "williams-r-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор Williams %R в трейдинге",
      "uk": "Як використовувати індикатор Williams %R у трейдингу",
      "en": "How to Use Williams %R in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "awesome-oscillator-trading-strategy",
    "title": {
      "ru": "Как использовать индикатор Awesome Oscillator в трейдинге",
      "uk": "Як використовувати індикатор Awesome Oscillator у трейдингу",
      "en": "How to Use Awesome Oscillator in Trading"
    },
    "routes": [
      "indicators"
    ],
    "chapters": [
      "indicatorsInTrading"
    ]
  },
  {
    "slug": "how-to-use-support-resistance-levels",
    "title": {
      "ru": "Как использовать уровни поддержки и сопротивления",
      "uk": "Як використовувати рівні підтримки й опору",
      "en": "How to Use Support and Resistance Levels"
    },
    "routes": [
      "price",
      "beginner"
    ],
    "chapters": [
      "pcl",
      "working-with-levels"
    ]
  },
  {
    "slug": "how-to-trade-with-trend",
    "title": {
      "ru": "Как торговать по тренду",
      "uk": "Як торгувати за трендом",
      "en": "How to Trade with the Trend"
    },
    "routes": [
      "price",
      "beginner",
      "system"
    ],
    "chapters": [
      "phases",
      "strength"
    ]
  },
  {
    "slug": "how-to-trade-breakout",
    "title": {
      "ru": "Как торговать пробой уровня",
      "uk": "Як торгувати пробій рівня",
      "en": "How to Trade Level Breakouts"
    },
    "routes": [
      "price",
      "system"
    ],
    "chapters": [
      "working-with-levels",
      "entry"
    ]
  },
  {
    "slug": "how-to-trade-false-breakout",
    "title": {
      "ru": "Как торговать ложный пробой",
      "uk": "Як торгувати хибні пробої",
      "en": "How to Trade False Breakouts"
    },
    "routes": [
      "price",
      "system"
    ],
    "chapters": [
      "reversals",
      "entry"
    ]
  },
  {
    "slug": "how-to-use-level-retest",
    "title": {
      "ru": "Как использовать ретест уровня",
      "uk": "Як використовувати ретест рівня",
      "en": "How to Use Level Retests"
    },
    "routes": [
      "price",
      "system"
    ],
    "chapters": [
      "pcl",
      "entry"
    ]
  },
  {
    "slug": "how-to-use-candlestick-patterns",
    "title": {
      "ru": "Как использовать свечные паттерны",
      "en": "How to use candlestick patterns",
      "uk": "Як використовувати свічкові патерни"
    },
    "routes": [
      "price",
      "beginner"
    ],
    "chapters": [
      "reversals"
    ]
  },
  {
    "slug": "how-to-use-price-action",
    "title": {
      "ru": "Как использовать Price Action",
      "en": "How to use Price Action",
      "uk": "Як використовувати Price Action"
    },
    "routes": [
      "price",
      "system"
    ],
    "chapters": [
      "ta",
      "entry"
    ]
  },
  {
    "slug": "how-to-use-chart-patterns",
    "title": {
      "ru": "Как использовать графические фигуры в трейдинге",
      "uk": "Як використовувати графічні фігури в трейдингу",
      "en": "How to Use Chart Patterns in Trading"
    },
    "routes": [
      "price"
    ],
    "chapters": [
      "reversals"
    ]
  },
  {
    "slug": "how-to-use-fibonacci-levels",
    "title": {
      "ru": "Как использовать уровни Фибоначчи в трейдинге",
      "uk": "Як використовувати рівні Фібоначчі в трейдингу",
      "en": "How to Use Fibonacci Levels in Trading"
    },
    "routes": [
      "price"
    ],
    "chapters": [
      "ta"
    ]
  },
  {
    "slug": "how-to-use-elliott-waves",
    "title": {
      "ru": "Как применять волны Эллиотта в трейдинге",
      "uk": "Як застосовувати хвилі Елліотта в трейдингу",
      "en": "How to Apply Elliott Waves in Trading"
    },
    "routes": [
      "price"
    ],
    "chapters": [
      "ta"
    ]
  },
  {
    "slug": "how-to-use-liquidity-in-trading",
    "title": {
      "ru": "Как определить и использовать ликвидность в трейдинге",
      "uk": "Як визначати й використовувати ліквідність у трейдингу",
      "en": "How to Identify and Use Liquidity in Trading"
    },
    "routes": [
      "volume",
      "markets"
    ],
    "chapters": [
      "working-with-levels"
    ]
  },
  {
    "slug": "how-to-trade-liquidity-sweep",
    "title": {
      "ru": "Как торговать снятие ликвидности (Liquidity Sweep)",
      "uk": "Як торгувати зняття ліквідності (Liquidity Sweep)",
      "en": "How to Trade Liquidity Sweeps"
    },
    "routes": [
      "volume"
    ],
    "chapters": [
      "working-with-levels"
    ]
  },
  {
    "slug": "how-to-use-order-block",
    "title": {
      "ru": "Как использовать Order Block",
      "uk": "Як використовувати Order Block",
      "en": "How to use Order Block"
    },
    "routes": [
      "volume"
    ],
    "chapters": [
      "working-with-levels"
    ]
  },
  {
    "slug": "how-to-trade-fair-value-gap",
    "title": {
      "ru": "Как торговать Fair Value Gap (FVG)",
      "uk": "Як торгувати Fair Value Gap (FVG)",
      "en": "How to trade Fair Value Gap (FVG)"
    },
    "routes": [
      "volume"
    ],
    "chapters": [
      "working-with-levels"
    ]
  },
  {
    "slug": "how-to-use-bos-choch",
    "title": {
      "ru": "Как использовать BOS и CHoCH в трейдинге",
      "uk": "Як використовувати BOS і CHoCH у трейдингу",
      "en": "How to Use BOS and CHoCH in Trading"
    },
    "routes": [
      "volume",
      "price"
    ],
    "chapters": [
      "phases",
      "working-with-levels"
    ]
  },
  {
    "slug": "how-to-use-trading-volume",
    "title": {
      "ru": "Как использовать торговый объём в трейдинге",
      "uk": "Як використовувати торговий обсяг у трейдингу",
      "en": "How to Use Trading Volume in Trading"
    },
    "routes": [
      "volume"
    ],
    "chapters": [
      "volume"
    ]
  },
  {
    "slug": "how-to-use-effort-and-result",
    "title": {
      "ru": "Как применять принцип Вайкоффа «усилие и результат»",
      "uk": "Як застосовувати принцип Вайкоффа «зусилля та результат»",
      "en": "How to Apply Wyckoff’s Effort Versus Result Principle"
    },
    "routes": [
      "volume"
    ],
    "chapters": [
      "effort"
    ]
  },
  {
    "slug": "how-to-trade-spring-upthrust",
    "title": {
      "ru": "Как торговать Spring и Upthrust по методу Вайкоффа",
      "uk": "Як торгувати Spring і Upthrust за методом Вайкоффа",
      "en": "How to trade Spring and Upthrust with the Wyckoff method"
    },
    "routes": [
      "volume"
    ],
    "chapters": [
      "wyckoff"
    ]
  },
  {
    "slug": "how-to-place-stop-loss",
    "title": {
      "ru": "Как устанавливать стоп-лосс в трейдинге",
      "uk": "Як установлювати стоп-лос у трейдингу",
      "en": "How to Place a Stop-Loss in Trading"
    },
    "routes": [
      "risk",
      "system"
    ],
    "chapters": [
      "howToLeave",
      "entry",
      "system"
    ]
  },
  {
    "slug": "how-to-choose-take-profit",
    "title": {
      "ru": "Как выбирать тейк-профит в трейдинге",
      "uk": "Як обирати тейк-профіт у трейдингу",
      "en": "How to Choose a Take-Profit in Trading"
    },
    "routes": [
      "risk",
      "system"
    ],
    "chapters": [
      "howToLeave",
      "entry",
      "system"
    ]
  },
  {
    "slug": "how-to-manage-a-trade",
    "title": {
      "ru": "Как сопровождать сделку в трейдинге",
      "uk": "Як супроводжувати угоду в трейдингу",
      "en": "How to Manage a Trade"
    },
    "routes": [
      "risk",
      "system"
    ],
    "chapters": [
      "howToLeave",
      "system"
    ]
  },
  {
    "slug": "how-to-calculate-position-size-and-risk",
    "title": {
      "ru": "Как рассчитывать размер позиции и риск в трейдинге",
      "uk": "Як розраховувати розмір позиції та ризик у трейдингу",
      "en": "How to Calculate Position Size and Risk in Trading"
    },
    "routes": [
      "risk",
      "system"
    ],
    "chapters": [
      "size",
      "system"
    ]
  },
  {
    "slug": "how-to-filter-false-trading-signals",
    "title": {
      "ru": "Как фильтровать ложные сигналы по направлению тренда",
      "uk": "Як фільтрувати хибні сигнали за напрямком тренду",
      "en": "How to Filter False Trading Signals by Trend Direction"
    },
    "routes": [
      "system",
      "price",
      "indicators"
    ],
    "chapters": []
  },
  {
    "slug": "how-to-trade-trend-pullbacks",
    "title": {
      "ru": "Как торговать откаты по тренду",
      "uk": "Як торгувати відкати за трендом",
      "en": "How to Trade Trend Pullbacks"
    },
    "routes": [
      "price",
      "system"
    ],
    "chapters": []
  },
  {
    "slug": "how-to-trade-sideways-market",
    "title": {
      "ru": "Как торговать в боковом диапазоне",
      "uk": "Як торгувати в боковому діапазоні",
      "en": "How to Trade a Sideways Market"
    },
    "routes": [
      "price",
      "system"
    ],
    "chapters": []
  },
  {
    "slug": "how-to-combine-indicators-in-trading-system",
    "title": {
      "ru": "Как объединять индикаторы в торговую систему",
      "uk": "Як поєднувати індикатори в торгову систему",
      "en": "How to Combine Indicators into a Trading System"
    },
    "routes": [
      "indicators",
      "system"
    ],
    "chapters": []
  },
  {
    "slug": "how-leverage-affects-trading-results",
    "title": {
      "ru": "Как кредитное плечо влияет на доходность и просадку",
      "uk": "Як кредитне плече впливає на дохідність і просідання",
      "en": "How leverage affects returns and drawdown"
    },
    "routes": [
      "risk",
      "crypto"
    ],
    "chapters": []
  },
  {
    "slug": "how-averaging-affects-trading-results",
    "title": {
      "ru": "Как усреднение влияет на торговый результат",
      "uk": "Як усереднення впливає на результат торгівлі",
      "en": "How averaging affects trading results"
    },
    "routes": [
      "risk",
      "system"
    ],
    "chapters": []
  },
  {
    "slug": "how-to-reenter-after-stop-loss",
    "title": {
      "ru": "Как повторный вход после стоп-лосса влияет на результат",
      "uk": "Як повторний вхід після стоп-лоса впливає на результат",
      "en": "How Re-entry After a Stop-Loss Affects Trading Results"
    },
    "routes": [
      "risk",
      "psychology",
      "system"
    ],
    "chapters": []
  },
  {
    "slug": "how-losing-streak-affects-trading-capital",
    "title": {
      "ru": "Как серия убыточных сделок влияет на депозит",
      "uk": "Як серія збиткових угод впливає на торговий капітал",
      "en": "How a Losing Streak Affects Trading Capital"
    },
    "routes": [
      "risk",
      "psychology"
    ],
    "chapters": []
  },
  {
    "slug": "how-to-use-ai-in-trading",
    "title": {
      "ru": "Как использовать ИИ в трейдинге",
      "uk": "Як використовувати ШІ в трейдингу",
      "en": "How to Use AI in Trading"
    },
    "routes": [
      "system",
      "risk"
    ],
    "chapters": []
  }
] as const;
export const researchTopicSlugs: ReadonlySet<string> = new Set(researchLearningTopics.map(topic => topic.slug));
// A pedagogical order for these routes only; course links and shared progress IDs stay unchanged.
const researchRouteOrder: Readonly<Record<string, readonly string[]>> = {
  volume: [
    'how-to-use-trading-volume', 'how-to-use-effort-and-result', 'how-to-trade-spring-upthrust',
    'how-to-use-liquidity-in-trading', 'how-to-trade-liquidity-sweep', 'how-to-use-bos-choch',
    'how-to-use-order-block', 'how-to-trade-fair-value-gap'
  ],
  risk: [
    'how-to-place-stop-loss', 'how-to-calculate-position-size-and-risk', 'how-to-choose-take-profit',
    'how-to-manage-a-trade', 'how-leverage-affects-trading-results',
    'how-averaging-affects-trading-results', 'how-to-reenter-after-stop-loss', 'how-losing-streak-affects-trading-capital'
  ]
};
// These topics are static. Build the reverse indexes once rather than
// filtering and sorting all research records for each rendered course chapter.
const researchByRoute=new Map<string,ResearchLearningTopic[]>();
const researchByChapter=new Map<string,ResearchLearningTopic[]>();
function addToIndex(index:Map<string,ResearchLearningTopic[]>,key:string,topic:ResearchLearningTopic){
  let list=index.get(key);if(!list){list=[];index.set(key,list);}list.push(topic);
}
for(const topic of researchLearningTopics){
  for(const id of new Set(topic.routes))addToIndex(researchByRoute,id,topic);
  for(const fragment of new Set(topic.chapters))addToIndex(researchByChapter,fragment,topic);
}
for(const [id,topics] of researchByRoute){
  const order=researchRouteOrder[id];if(!order)continue;
  const ranks=new Map<string,number>();
  order.forEach((slug,index)=>{if(!ranks.has(slug))ranks.set(slug,index);});
  topics.sort((a,b)=>(ranks.get(a.slug)??order.length)-(ranks.get(b.slug)??order.length));
}
const noResearchTopics:readonly ResearchLearningTopic[]=[];
export function researchForRoute(id:string):readonly ResearchLearningTopic[]{
  return researchByRoute.get(id)??noResearchTopics;
}
export function researchForChapter(fragment:string):readonly ResearchLearningTopic[]{
  return researchByChapter.get(fragment)??noResearchTopics;
}
