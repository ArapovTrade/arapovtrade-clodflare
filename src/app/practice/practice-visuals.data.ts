// Generated only from existing article images and approved TradingView stills.
import { LearningLanguage } from "../learning/learning-routes.data";
export interface PracticeImage { src: string; alt: string; width?: number; height?: number; }
export interface PracticeVisual { historical?: {src:string; width:number; height:number; id:string; second?:number; day:string; ticker:string; url:string}; illustration?: Partial<Record<LearningLanguage, PracticeImage>>; }
export const practiceVisuals: Readonly<Partial<Record<string, PracticeVisual>>> = {
  "begin-demo": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/beginner-intro-ru.webp",
        "alt": "Порядок начала обучения без реального депозита: понять сделку, записать правила и проверить их на демосчёте.",
        "width": 2304,
        "height": 921
      },
      "uk": {
        "src": "/assets/img/content/beginners-intro-uk.webp",
        "alt": "Інструмент, умова виходу й запланована втрата до першої угоди; операції можна вивчати без реальних грошей",
        "width": 1200,
        "height": 751
      },
      "en": {
        "src": "/assets/img/content/course-intro-en.webp",
        "alt": "Learning route: read price and volume, define entry, stop and target, then practise with a demo and journal.",
        "width": 4000,
        "height": 2250
      }
    }
  },
  "begin-fill": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/guide-phone-order-status-ru.svg",
        "alt": "Два экрана учебного счёта. Куплены 4 акции по 20 долларов на сумму 80 долларов. В действующей заявке остались ещё 6 акций из 10.",
        "width": 1240,
        "height": 698
      },
      "uk": {
        "src": "/assets/img/content/guide-phone-order-status-uk.svg",
        "alt": "На навчальному рахунку куплено 4 акції по 20 доларів на суму 80 доларів. Заявка на решту 6 акцій із 10 досі активна.",
        "width": 1240,
        "height": 698
      },
      "en": {
        "src": "/assets/img/content/guide-phone-order-status-en.svg",
        "alt": "The practice account holds 4 shares bought at $20 each, for a total of $80. The order for the other 6 shares is still open.",
        "width": 1240,
        "height": 698
      }
    }
  },
  "begin-candle": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/chart-reading-ohlc-ru.webp",
        "alt": "Учебная акция: открытие 100, максимум 105, минимум 98 и закрытие 103 доллара; линия сохраняет закрытие, бар и свеча — все четыре цены, рост 3 и размах 7 долларов.",
        "width": 1536,
        "height": 961
      },
      "uk": {
        "src": "/assets/img/content/chart-ohlc-example-uk.webp",
        "alt": "Навчальна акція: відкриття 100 USD, максимум 105, мінімум 98, закриття 103; зміна від відкриття до закриття 3 USD, загальний розмах 7 USD",
        "width": 2400,
        "height": 1150
      },
      "en": {
        "src": "/assets/img/content/chart-share-example-en.webp",
        "alt": "A hypothetical share quoted in USD: open 100, high 105, low 98, close 103; rise 3 USD and range 7 USD",
        "width": 1923,
        "height": 1082
      }
    }
  },
  "begin-limit": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/order-limit-ru.webp",
        "alt": "Лимит покупки 50 акций по 100 долларам исполняется на 30 акций, оставшиеся 20 ждут продавцов при допустимых сроке и условиях; позиция составляет только 30 акций",
        "width": 1774,
        "height": 887
      },
      "uk": {
        "src": "/assets/img/content/orders-limit-partial-uk.webp",
        "alt": "За ліміту купівлі 100 USD виконано 30 акцій, залишок 20 очікує лише за відповідних строку й правил",
        "width": 2432,
        "height": 1165
      },
      "en": {
        "src": "/assets/img/content/orders-limit-quantity-en.webp",
        "alt": "A buy limit of $100 fills 30 of the requested 50 shares at $100. The remaining 20 shares wait only if the order instructions allow it.",
        "width": 1774,
        "height": 887
      }
    }
  },
  "market-spread": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/spread1-ru.jpg",
        "alt": "Bid является лучшим предложением купить, Ask лучшим предложением продать, Last — ценой последней исполненной сделки; спред равен разнице Ask и Bid, Last не обещает следующее исполнение",
        "width": 1774,
        "height": 887
      },
      "uk": {
        "src": "/assets/img/content/microstructure-prices-uk.webp",
        "alt": "Bid та Ask є найкращими видимими цінами купівлі й продажу в обраній книзі, Last є ціною останньої угоди; за незмінних пропозицій зворотна операція на Ask і Bid дає втрату спреду до комісії",
        "width": 1280,
        "height": 640
      },
      "en": {
        "src": "/assets/img/content/spread1.jpg",
        "alt": "The unchanged-quote round trip",
        "width": 1774,
        "height": 887
      }
    }
  },
  "market-depth": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/order-fills-ru.svg",
        "alt": "При покупке 50 контрактов средняя цена равна 100,60. При покупке 35 контрактов средняя цена равна 100,43, в стакане остаются 15 контрактов по 101.",
        "width": 600,
        "height": 380
      },
      "uk": {
        "src": "/assets/img/content/stockorderbook1-uk.png",
        "alt": "Навчальна книга заявок: Bid за 100 і 99, Ask за 101 і 102; спред 1 пункт, один блок означає 10 контрактів. Видима глибина не є проторгованим обсягом.",
        "width": 961,
        "height": 541
      },
      "en": {
        "src": "/assets/img/content/micro-worked-fills-en.webp",
        "alt": "One book, different price controls",
        "width": 2378,
        "height": 1488
      }
    }
  },
  "market-contract": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/derivatives-contracts-ru.webp",
        "alt": "Для фьючерса биржа задаёт стандартные условия, для форварда их согласуют стороны. Покупатель опциона платит премию за право выбора. По свопу стороны обмениваются платежами по графику.",
        "width": 1254,
        "height": 1254
      },
      "uk": {
        "src": "/assets/img/content/derivatives-contracts-uk.webp",
        "alt": "Біржа визначає стандартні умови ф’ючерса, а сторони узгоджують умови форварда. Покупець опціону сплачує премію за право вибору. За свопом сторони обмінюються платежами за графіком.",
        "width": 1254,
        "height": 1254
      },
      "en": {
        "src": "/assets/img/content/derivatives-types-en.webp",
        "alt": "Futures use standard exchange terms, forwards have negotiated terms, option buyers have a right while sellers take an obligation if exercised, and swaps exchange payments under agreed rules.",
        "width": 1254,
        "height": 1254
      }
    }
  },
  "market-gap": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/guide-debt-price-gap-ru.svg",
        "alt": "На закрытии акция стоила 40 долларов. До открытия биржи сделки не проходили. Цена открытия и продажи 16 долларов. Заявка со стопом на 38 долларов не могла исполниться по этой цене.",
        "width": 1240,
        "height": 698
      },
      "uk": {
        "src": "/assets/img/content/guide-debt-price-gap-uk.svg",
        "alt": "На закритті акція коштувала 40 доларів. До відкриття біржі угод не було. Ціна відкриття й продажу становила 16 доларів. Продати акції за ціною стопа у 38 доларів не вдалося.",
        "width": 1240,
        "height": 698
      },
      "en": {
        "src": "/assets/img/content/guide-debt-price-gap-en.svg",
        "alt": "The stock closed at $40 and no trades took place overnight. It reopened at $16, where the shares sold. There were no buyers at the $38 stop price.",
        "width": 1240,
        "height": 698
      }
    }
  },
  "market-bond": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/bonds-obligations-ru.webp",
        "alt": "Покупатель облигации становится кредитором эмитента: нужно проверить суммы и даты выплат, цену покупки и риски неполучения денег",
        "width": 2600,
        "height": 1300
      },
      "uk": {
        "src": "/assets/img/content/bonds-rights-uk.webp",
        "alt": "Акція дає участь у власності, облігація — вимогу кредитора; пріоритет кредитора не гарантує повного повернення",
        "width": 2048,
        "height": 1260
      },
      "en": {
        "src": "/assets/img/content/bonds-rights-en.webp",
        "alt": "Creditor and owner",
        "width": 1254,
        "height": 1254
      }
    }
  },
  "price-qqV32C32": {
    "historical": {
      "src": "/assets/tv/moments/qqV32C32-18.webp",
      "width": 1366,
      "height": 768,
      "id": "qqV32C32",
      "second": 18,
      "day": "2022-01-06",
      "ticker": "BTCUSDT",
      "url": "https://ru.tradingview.com/chart/BTCUSDT/qqV32C32-bitkoin-na-klyuchevom-urovne/"
    }
  },
  "price-GqHEu841": {
    "historical": {
      "src": "/assets/tv/moments/GqHEu841-56.webp",
      "width": 1366,
      "height": 768,
      "id": "GqHEu841",
      "second": 56,
      "day": "2022-01-11",
      "ticker": "GBPUSD",
      "url": "https://ru.tradingview.com/chart/GBPUSD/GqHEu841-britanskij-funt-dollar-zhdem-ukreplenie-dollara/"
    }
  },
  "price-7UeEITQ4": {
    "historical": {
      "src": "/assets/tv/moments/7UeEITQ4-16.webp",
      "width": 1536,
      "height": 864,
      "id": "7UeEITQ4",
      "second": 16,
      "day": "2023-05-27",
      "ticker": "GC1!",
      "url": "https://ru.tradingview.com/chart/GC1!/7UeEITQ4-obzor-rynka-zolota-i-perspektivy-dollara/"
    }
  },
  "price-channel-reaction": {
    "historical": {
      "src": "/assets/tv/moments/rgJCLrVU-95.webp",
      "width": 1536,
      "height": 864,
      "id": "rgJCLrVU",
      "second": 95,
      "day": "2023-07-02",
      "ticker": "BTCUSDT",
      "url": "https://ru.tradingview.com/chart/BTCUSDT/rgJCLrVU-uchimsya-stroitb-naklonnye-trendovye-kanaly/"
    }
  },
  "price-retake": {
    "historical": {
      "src": "/assets/tv/images/cJ6Sbp6o.webp",
      "width": 2814,
      "height": 1438,
      "id": "cJ6Sbp6o",
      "day": "2026-05-03",
      "ticker": "BTCUSDT",
      "url": "https://ru.tradingview.com/chart/BTCUSDT/cJ6Sbp6o-bitkoin-sformiroval-chashku-s-ruchkoj/"
    }
  },
  "ind-sma": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/ma-calculation-ru.webp",
        "alt": "Смена трёхбарного окна: исходная SMA 102 доллара, после закрытия 108 новая SMA 104,67; при исходной EMA 102 и коэффициенте 0,5 новая EMA равна 105.",
        "width": 1644,
        "height": 957
      },
      "uk": {
        "src": "/assets/img/content/ma-next-example-uk.webp",
        "alt": "Наступне закриття 108 доларів дає SMA приблизно 104,67 та EMA 105 за альфа 0,5",
        "width": 1672,
        "height": 941
      },
      "en": {
        "src": "/assets/img/content/ma-example-initial-en.webp",
        "alt": "Three hypothetical USD closes of 100, 102 and 104 give an initial length-three SMA of 102, used here as the starting EMA.",
        "width": 2400,
        "height": 1600
      }
    }
  },
  "ind-adx": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/adx-indicator-strength-ru.webp",
        "alt": "Высокий ADX возможен при росте и падении цены; направление проверяется отдельно.",
        "width": 2600,
        "height": 1300
      },
      "uk": {
        "src": "/assets/img/content/adx-intro-uk.webp",
        "alt": "ADX описує силу спрямованості під час зростання й падіння, але не вибирає сторону та не показує ймовірності прибутку",
        "width": 1350,
        "height": 647
      },
      "en": {
        "src": "/assets/img/content/adx-intro-en.webp",
        "alt": "ADX describes directional movement strength and can be high in rising or falling prices; it does not choose direction or give profit probability.",
        "width": 2600,
        "height": 1246
      }
    }
  },
  "ind-atr": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/atr-wilder-example-ru.webp",
        "alt": "Учебный расчёт: при прежнем закрытии 100, максимуме 105 и минимуме 102 расстояния равны 3, 5 и 2 долларам; TR равен 5, обновлённый ATR(14) примерно 3,14 доллара.",
        "width": 2400,
        "height": 1200
      },
      "uk": {
        "src": "/assets/img/content/atr-example-tr-uk.webp",
        "alt": "Навчальні ціни: USD; Cprev 100; H 105; L 102; закриття 104; 105 − 102 = 3; |105 − 100| = 5; |102 − 100| = 2; TR = max(3, 5, 2) = 5 USD",
        "width": 1600,
        "height": 684
      },
      "en": {
        "src": "/assets/img/content/atr-wilder-example-en.webp",
        "alt": "The daily example gives a true range of $5 and updates Wilder’s 14-bar ATR from $3 to approximately $3.14.",
        "width": 1240,
        "height": 698
      }
    }
  },
  "ind-rsi": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/rsiindex4-ru.png",
        "alt": "На учебном графике цена продолжает расти, пока RSI за 14 периодов держится выше 70.",
        "width": 900,
        "height": 675
      },
      "uk": {
        "src": "/assets/img/content/rsiindex4-uk.png",
        "alt": "Умовний графік ціни та RSI(14): осцилятор лишається вище 70, поки ціна продовжує зростати",
        "width": 1300,
        "height": 1300
      },
      "en": {
        "src": "/assets/img/content/rsiindex4.png",
        "alt": "Schematic rising price chart with RSI(14) staying above 70, showing that an overbought reading alone does not time a reversal.",
        "width": 1050,
        "height": 525
      }
    }
  },
  "ind-vwap": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/vwap-indicator-weighted-ru.webp",
        "alt": "100 акций по 100 и 300 по 102 доллара дают VWAP 101,50 против простой средней 101; больший объём имеет больший вес.",
        "width": 1402,
        "height": 1122
      },
      "uk": {
        "src": "/assets/img/content/vwap-example-uk.webp",
        "alt": "Навчальні 100 акцій по 100 USD і 300 по 102 дають VWAP 101,50 USD, ближчий до ціни більшого обсягу",
        "width": 2200,
        "height": 1056
      },
      "en": {
        "src": "/assets/img/content/vwap-share-example-en.webp",
        "alt": "Two hypothetical share trades total USD 40,600 for 400 shares: VWAP is USD 101.50 per share, versus a simple average of the two trade prices of USD 101.",
        "width": 1774,
        "height": 887
      }
    }
  },
  "vol-btc-weak": {
    "historical": {
      "src": "/assets/tv/moments/4Y8tlM9m-89.webp",
      "width": 1366,
      "height": 768,
      "id": "4Y8tlM9m",
      "second": 89,
      "day": "2021-10-24",
      "ticker": "BTCUSDT",
      "url": "https://ru.tradingview.com/chart/BTCUSDT/4Y8tlM9m-medvezhij-rynok-po-bitkoinu-priblizhaetsya/"
    }
  },
  "vol-dow-absorb": {
    "historical": {
      "src": "/assets/tv/moments/oLVcYKK5-205.webp",
      "width": 1366,
      "height": 768,
      "id": "oLVcYKK5",
      "second": 205,
      "day": "2021-12-02",
      "ticker": "US30",
      "url": "https://ru.tradingview.com/chart/US30/oLVcYKK5-kogda-bitkoin-spit-perehodim-na-dou/"
    }
  },
  "vol-gold-response": {
    "historical": {
      "src": "/assets/tv/moments/X4wdiThI-172.webp",
      "width": 1366,
      "height": 768,
      "id": "X4wdiThI",
      "second": 172,
      "day": "2021-12-29",
      "ticker": "GCG2022",
      "url": "https://ru.tradingview.com/chart/GCG2022/X4wdiThI-analiz-rynka-zolota/"
    }
  },
  "vol-btc-test-supply": {
    "historical": {
      "src": "/assets/tv/moments/s5BrjRtB-445.webp",
      "width": 1366,
      "height": 768,
      "id": "s5BrjRtB",
      "second": 445,
      "day": "2021-12-27",
      "ticker": "BTCUSDT",
      "url": "https://ru.tradingview.com/chart/BTCUSDT/s5BrjRtB-obzor-rynka-bitkoin-interaktiv-dlya-podpischikov/"
    }
  },
  "vol-liquidity": {
    "historical": {
      "src": "/assets/tv/moments/ThHSgz86-192.webp",
      "width": 1536,
      "height": 864,
      "id": "ThHSgz86",
      "second": 192,
      "day": "2023-06-12",
      "ticker": "ETHUSDT",
      "url": "https://ru.tradingview.com/chart/ETHUSDT/ThHSgz86-chto-takoe-urovni-zachem-nuzhny-i-kak-ispolbzovatb/"
    }
  },
  "sys-revise": {
    "historical": {
      "src": "/assets/tv/images/nBMOEkCz.webp",
      "width": 1260,
      "height": 565,
      "id": "nBMOEkCz",
      "day": "2022-01-02",
      "ticker": "BTCUSDT",
      "url": "https://ru.tradingview.com/chart/BTCUSDT/nBMOEkCz-slabaya-podderzhka-na-rynke-bitkoin/"
    }
  },
  "sys-oil-retest": {
    "historical": {
      "src": "/assets/tv/moments/ZwXBarTg-250.webp",
      "width": 1366,
      "height": 768,
      "id": "ZwXBarTg",
      "second": 250,
      "day": "2022-01-14",
      "ticker": "BRNH2022",
      "url": "https://ru.tradingview.com/chart/BRNH2022/ZwXBarTg-obzor-rynka-nefti/"
    }
  },
  "sys-exit": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/trade-management-opening-ru.webp",
        "alt": "Управление открытой позицией: сверить ситуацию с планом и выбрать предусмотренное правилами действие.",
        "width": 1600,
        "height": 900
      },
      "uk": {
        "src": "/assets/img/content/trade-management-intro-uk.webp",
        "alt": "Управління угодою охоплює захисний вихід, зміну за визначеною умовою та повне чи часткове закриття відповідно до плану",
        "width": 1672,
        "height": 941
      },
      "en": {
        "src": "/assets/img/content/trade-management-intro-en.webp",
        "alt": "An open position follows its exit plan: hold, partially close or fully close when conditions apply, then check actual execution and remaining protection.",
        "width": 1600,
        "height": 900
      }
    }
  },
  "risk-size": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/risk-position-example-ru.webp",
        "alt": "Лимит 100 долларов минус поправка 10, делённый на разницу входа 50 и стопа 48, даёт 45 акций; 45 на 2 плюс 10 равно 100, стоимость покупки 2250 долларов",
        "width": 2110,
        "height": 902
      },
      "uk": {
        "src": "/assets/img/content/risk-position-example-uk.webp",
        "alt": "Умовний розрахунок: 45 акцій дають плановий ризик 100 доларів з поправкою 10 доларів, а вартість акцій становить 2250 доларів",
        "width": 2800,
        "height": 1347
      },
      "en": {
        "src": "/assets/img/content/risk-management-share-sizing-en.webp",
        "alt": "Under assumed $50 entry and $48 stop execution, subtracting a $10 illustrative allowance from a $100 budget permits 45 shares; purchase cost is $2,250 and planned loss is $100.",
        "width": 2560,
        "height": 1441
      }
    }
  },
  "risk-remaining": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/profitandlossratio1-ru.webp",
        "alt": "Три открытые сделки с оставшимся риском по 100 дают 300 долларов от текущих цен до стопов без дополнительных расходов; открытый убыток в капитале не учитывают повторно, обеспечение не равно потере",
        "width": 1585,
        "height": 992
      },
      "uk": {
        "src": "/assets/img/content/risk-open-positions-uk.webp",
        "alt": "Сумують додаткову втрату від поточних цін, витрати та ризик нової позиції; уже врахований збиток не додають вдруге",
        "width": 2400,
        "height": 1149
      },
      "en": {
        "src": "/assets/img/content/risk-management-combined-exposure-en.webp",
        "alt": "Add further losses from current prices to stops, estimated exit costs and execution differences, and proposed trade risk; compare with the account limit without counting existing open losses twice.",
        "width": 1672,
        "height": 941
      }
    }
  },
  "risk-averaging": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/martingale1-ru.jpg",
        "alt": "Семь удвоенных потерь от 100 до 6400 долларов составляют 12700; на счёте 20000 остаётся 7300, недостаточно для риска 12800; успешная восьмая дала бы 100 в условной модели без расходов",
        "width": 1600,
        "height": 800
      },
      "uk": {
        "src": "/assets/img/content/averaging-model-uk.webp",
        "alt": "Навчальна модель рівних виплат без витрат: сім втрат 12700 USD, восьма ставка 12800 USD, її можливий успіх дає лише 100 USD результату серії; реальна торгівля не забезпечує такі виплати",
        "width": 1774,
        "height": 887
      },
      "en": {
        "src": "/assets/img/content/martingale1.jpg",
        "alt": "Account funds are insufficient for the next martingale risk",
        "width": 1254,
        "height": 1254
      }
    }
  },
  "psy-trend-hold": {
    "historical": {
      "src": "/assets/tv/moments/eeTpRZ0D-110.webp",
      "width": 1536,
      "height": 864,
      "id": "eeTpRZ0D",
      "second": 110,
      "day": "2023-07-25",
      "ticker": "NQ1!",
      "url": "https://ru.tradingview.com/chart/NQ1!/eeTpRZ0D-pro-prosadki-v-trejdinge-chto-nuzhno-izbegatb/"
    }
  },
  "crypto-seed": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/crypto-risks-response-ru.webp",
        "alt": "При подозрении на обман прекращают новые переводы, сохраняют доказательства и обращаются официально; раскрытая seed-фраза не защищается сменой пароля, отзыв разрешения и смена кошелька различаются",
        "width": 1254,
        "height": 1254
      },
      "uk": {
        "src": "/assets/img/content/crypto-risks-response-uk.webp",
        "alt": "При підозрі припиняють платежі, зберігають докази й звертаються офіційними каналами; викрадена фраза та дозвіл списання потребують різних заходів",
        "width": 1300,
        "height": 650
      },
      "en": {
        "src": "/assets/img/content/crypto-scam-response-en.webp",
        "alt": "Stop further transfers and preserve records; disclosed wallet recovery access differs from an unwanted spending permission and is not fixed by an app password change.",
        "width": 1774,
        "height": 1331
      }
    }
  },
  "crypto-unlock": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/tokenomics-events-ru.webp",
        "alt": "Эмиссия создаёт новые единицы, разблокировка делает доступными уже созданные, сжигание уничтожает единицы; перевод в резерв не равен сжиганию",
        "width": 2400,
        "height": 1200
      },
      "uk": {
        "src": "/assets/img/content/tokenomics-supply-uk.webp",
        "alt": "Обіг, загальна й максимальна кількості та відмінність емісії від розблокування вже створених токенів",
        "width": 2400,
        "height": 1144
      },
      "en": {
        "src": "/assets/img/content/tokenomics-supply-changes-en.webp",
        "alt": "Issuance creates units, unlocks make existing units available and verified burns destroy or make units inaccessible; compare creation and destruction and check powers to change rules.",
        "width": 1200,
        "height": 693
      }
    }
  },
  "crypto-dominance": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/bitcoin-dominance-calc-ru.webp",
        "alt": "Учебный расчёт доминации: 600 миллиардов долларов капитализации BTC делятся на 1000 миллиардов всего учитываемого рынка и умножаются на 100%, получается 60%; рынок включает BTC",
        "width": 2027,
        "height": 1520
      },
      "uk": {
        "src": "/assets/img/content/bitcoin-dominance-calculation-uk.webp",
        "alt": "Умовний приклад: за капіталізації Bitcoin 600 мільярдів доларів зростання загальної оцінки з 1 000 до 1 200 зменшує частку із 60% до 50%",
        "width": 1200,
        "height": 600
      },
      "en": {
        "src": "/assets/img/content/bitcoin-dominance-calculation-en.webp",
        "alt": "Hypothetical example: Bitcoin’s $600 billion market value divided by a $1 trillion total that includes Bitcoin gives 60%. Use the same provider, time and currency for both values. The result is a share of market value, not cash deposited.",
        "width": 1774,
        "height": 887
      }
    }
  },
  "crypto-funding": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/perpetuals-funding-ru.webp",
        "alt": "Обычное направление фандинга: при положительной ставке лонги платят шортам, при отрицательной наоборот; расчёт по стоимости всей позиции и расписанию контракта",
        "width": 1240,
        "height": 620
      },
      "uk": {
        "src": "/assets/img/content/perpetuals-funding-uk.webp",
        "alt": "За додатної ставки зазвичай лонги платять шортам, за від’ємної навпаки; сума залежить від вартості позиції та ставки",
        "width": 2400,
        "height": 1200
      },
      "en": {
        "src": "/assets/img/content/perpetual-funding-direction-en.webp",
        "alt": "Positive and negative funding payment directions between long and short position holders.",
        "width": 1200,
        "height": 600
      }
    }
  },
  "crypto-arb": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/cryptoarbitrage1-ru.webp",
        "alt": "Учебный расчёт после расходов: 15 долларов разницы минус 4 комиссии и 1 восстановление остатков дают 10 до налогов",
        "width": 1254,
        "height": 1254
      },
      "uk": {
        "src": "/assets/img/content/crypto-arbitrage-costs-uk.webp",
        "alt": "Умовний розрахунок: 15 доларів різниці мінус 4 долари комісій і 1 долар відновлення залишків дають 10 доларів до податків",
        "width": 3344,
        "height": 1882
      },
      "en": {
        "src": "/assets/img/content/cryptoarbitrage-costs-en.webp",
        "alt": "Hypothetical trades of ten coins produce USD 15 gross, less USD 4 trading fees and USD 1 balance restoration, giving USD 10 before taxes if both orders fill completely.",
        "width": 1672,
        "height": 941
      }
    }
  },
  "expect-prop": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/prop-challenge-ru.webp",
        "alt": "Цель результата, лимиты убытка и правила действий действуют одновременно; достижение цели не отменяет нарушения условий отбора",
        "width": 2400,
        "height": 1200
      },
      "uk": {
        "src": "/assets/img/content/prop-challenge-uk.webp",
        "alt": "Ціль результату, межі втрат і торгові умови діють разом; наслідок перевищення визначають правила конкретного продукту",
        "width": 1400,
        "height": 700
      },
      "en": {
        "src": "/assets/img/content/prop-nearest-boundary-en.webp",
        "alt": "The nearer boundary limits the room",
        "width": 1774,
        "height": 887
      }
    }
  },
  "expect-copy": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/copytrading-execution-ru.webp",
        "alt": "При продаже 10 единиц по 105 долларов прибыль до расходов составляет 50 долларов при входе по 100 и 40 долларов при входе по 101.",
        "width": 1100,
        "height": 688
      },
      "uk": {
        "src": "/assets/img/content/copy-price-example-uk.webp",
        "alt": "Навчальний приклад без плеча до витрат: купівля десяти одиниць по 101 USD і продаж по 105 дає 40 USD; за купівлі по 100 результат тієї самої кількості становив би 50 USD, різниця 10 USD спричинена ціною входу",
        "width": 2048,
        "height": 1024
      },
      "en": {
        "src": "/assets/img/content/copy-fill-price-en.webp",
        "alt": "Different entry, different cash result",
        "width": 1672,
        "height": 941
      }
    }
  },
  "expect-ai-test": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/ai-test-ru.webp",
        "alt": "Переобучение — подгонка под прошлые данные; утечка — будущая информация доступна модели при проверке. Настройка проводится раньше, независимая проверка позже, изменение правил требует следующей проверки",
        "width": 2304,
        "height": 987
      },
      "uk": {
        "src": "/assets/img/content/ai-trading-data-check-uk.webp",
        "alt": "Модель налаштовують на ранньому періоді та перевіряють на пізнішому без витоку майбутніх даних; зміна правил потребує нової перевірки",
        "width": 2304,
        "height": 1106
      },
      "en": {
        "src": "/assets/img/content/ai-independent-test-en.webp",
        "alt": "Fit on earlier data and test on later data; changing rules after reviewing the test requires a new independent check, and overlapping periods can cross the boundary.",
        "width": 1100,
        "height": 871
      }
    }
  },
  "expect-withdrawal": {
    "illustration": {
      "ru": {
        "src": "/assets/img/content/living-from-trading-example-ru.svg",
        "alt": "При ежемесячном снятии 500 долларов первый счёт к июню вырос до 30 061 доллара, второй уменьшился до 29 823 долларов. Начальная сумма на обоих счетах 30 000 долларов.",
        "width": 1240,
        "height": 698
      },
      "uk": {
        "src": "/assets/img/content/living-from-trading-example-uk.svg",
        "alt": "За щомісячного зняття 500 доларів на першому рахунку залишився 30 061 долар, на другому 29 823. На початку на обох рахунках було по 30 000 доларів.",
        "width": 1240,
        "height": 698
      },
      "en": {
        "src": "/assets/img/content/living-from-trading-example-en.svg",
        "alt": "Both accounts started at $30,000. After six monthly withdrawals of $500, the first held $30,061 and the second held $29,823.",
        "width": 1240,
        "height": 698
      }
    }
  }
};
