import { fourthPractices } from './article-visual-practice-fourth.data';
import { thirdPractices } from './article-visual-practice-third.data';
import { secondPractices } from './article-visual-practice-second.data';
export type PracticeLang='ru'|'uk'|'en';
type Localized=Record<PracticeLang,string>;
export interface PracticeSeries {label:Localized;values:number[];color:string;dashed:boolean;pointsOnly?:boolean;revealAfterAnswer?:boolean;revealLast?:number;}
interface Scenario {chartTitle:Localized;labels:string[];localizedLabels?:Record<PracticeLang,string[]>;series:PracticeSeries[];description:Localized;question:Localized;options:Localized[];correct:number;explanation:Localized;candles?:boolean;hideChart?:boolean;bar?:boolean;volume?:number[];zones?:{lo:number;hi:number;color:string}[];revealZones?:{lo:number;hi:number;color:string}[];revealChart?:boolean;waveLabels?:boolean;}
export interface ArticlePractice {title:Localized;cases:Scenario[];}
export const practiceLabels={
  "ru": {
    "practice": "Практика",
    "intro": "Рассмотрите учебные ситуации, выберите ответ и сравните рассуждение с разбором.",
    "case": "Ситуация",
    "illustrative": "Условные значения",
    "values": "Показания",
    "correct": "Верно",
    "explain": "Разберём решение",
    "reset": "Начать заново",
    "next": "Следующая ситуация →",
    "note": "Учебная схема, не исторические котировки."
  },
  "uk": {
    "practice": "Практика",
    "intro": "Розгляньте навчальні ситуації, оберіть відповідь і зіставте міркування з розбором.",
    "case": "Ситуація",
    "illustrative": "Умовні значення",
    "values": "Показання",
    "correct": "Правильно",
    "explain": "Розберімо рішення",
    "reset": "Почати знову",
    "next": "Наступна ситуація →",
    "note": "Навчальна схема, не історичні котирування."
  },
  "en": {
    "practice": "Practice",
    "intro": "Examine the practice scenarios, choose an answer and compare your reasoning with the explanation.",
    "case": "Scenario",
    "illustrative": "Illustrative values",
    "values": "Readings",
    "correct": "Correct",
    "explain": "Review the solution",
    "reset": "Start again",
    "next": "Next scenario →",
    "note": "Illustrative diagram, not historical quotes."
  }
} as const;
const practiceData={
  "adx-indicator": {
    "title": {
      "ru": "Сила и направление по ADX",
      "uk": "Сила й напрямок за ADX",
      "en": "Strength and direction with ADX"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Линии DMI",
          "uk": "Лінії DMI",
          "en": "DMI lines"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "+DI",
              "uk": "+DI",
              "en": "+DI"
            },
            "values": [
              15,
              8,
              5,
              3
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "−DI",
              "uk": "−DI",
              "en": "−DI"
            },
            "values": [
              28,
              35,
              40,
              45
            ],
            "color": "#ba4b43",
            "dashed": false
          },
          {
            "label": {
              "ru": "ADX",
              "uk": "ADX",
              "en": "ADX"
            },
            "values": [
              22,
              24.91,
              28.69,
              32.89
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "На четырёх закрытых барах ADX вырос примерно с 22 до 32,89; сравните обе линии DI.",
          "uk": "На чотирьох закритих барах ADX зріс приблизно з 22 до 32,89; зіставте обидві лінії DI.",
          "en": "Across four closed bars, ADX rises from 22 to about 32.89; compare both DI lines."
        },
        "question": {
          "ru": "Какое движение преобладает по DMI?",
          "uk": "Який рух переважає за DMI?",
          "en": "Which direction dominates according to DMI?"
        },
        "options": [
          {
            "ru": "Вниз, направленность усиливается",
            "uk": "Вниз, спрямованість посилюється",
            "en": "Downward, with increasing directional strength"
          },
          {
            "ru": "Вверх, потому что ADX растёт",
            "uk": "Вгору, бо ADX зростає",
            "en": "Upward because ADX is rising"
          },
          {
            "ru": "Боковое движение, потому что ADX выше 25",
            "uk": "Бічний рух, бо ADX вище 25",
            "en": "Sideways because ADX is above 25"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "−DI выше +DI, а ADX увеличивается: в расчёте преобладает нисходящее движение, выраженность направления растёт. ADX отдельно не задаёт сторону сделки.",
          "uk": "−DI вище +DI, а ADX збільшується: у розрахунку переважає рух вниз, спрямованість посилюється. ADX окремо не задає сторону угоди.",
          "en": "−DI exceeds +DI while ADX rises: downward directional movement dominates the calculation and directional strength is increasing. ADX alone does not specify trade direction."
        }
      },
      {
        "chartTitle": {
          "ru": "Линии DMI",
          "uk": "Лінії DMI",
          "en": "DMI lines"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "+DI",
              "uk": "+DI",
              "en": "+DI"
            },
            "values": [
              10,
              18,
              20,
              22
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "−DI",
              "uk": "−DI",
              "en": "−DI"
            },
            "values": [
              38,
              30,
              28,
              24
            ],
            "color": "#ba4b43",
            "dashed": false
          },
          {
            "label": {
              "ru": "ADX",
              "uk": "ADX",
              "en": "ADX"
            },
            "values": [
              36,
              35.21,
              33.89,
              31.78
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "ADX снижался с 36 примерно до 31,78; −DI остаётся выше +DI.",
          "uk": "ADX знижувався з 36 приблизно до 31,78; −DI залишається вище +DI.",
          "en": "ADX fell from 36 to about 31.78; −DI remains above +DI."
        },
        "question": {
          "ru": "Что изменилось по показаниям индикатора?",
          "uk": "Що змінилося за показаннями індикатора?",
          "en": "What has changed in the indicator readings?"
        },
        "options": [
          {
            "ru": "Начался восходящий тренд",
            "uk": "Почався висхідний тренд",
            "en": "An uptrend has begun"
          },
          {
            "ru": "Разрыв DI уменьшается, направленность ослабевает",
            "uk": "Розрив DI зменшується, спрямованість слабшає",
            "en": "The DI gap narrows and directional strength weakens"
          },
          {
            "ru": "ADX измеряет падение цены на 6%",
            "uk": "ADX вимірює падіння ціни на 6%",
            "en": "ADX measures a 6% price fall"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Разрыв между линиями DI сократился, ADX снизился, но −DI всё ещё выше +DI. Проверьте гипотезу разворота по структуре цены. Одного сближения линий недостаточно.",
          "uk": "Розрив між лініями DI скоротився, ADX знизився, але −DI досі вище +DI. Перевірте гіпотезу розвороту за структурою ціни. Самого зближення ліній замало.",
          "en": "The DI gap narrowed and ADX fell, but −DI remains above +DI. Test the reversal hypothesis against price structure. The narrowing gap alone is insufficient."
        }
      }
    ]
  },
  "atr-indicator": {
    "title": {
      "ru": "Размах свечи и истинный диапазон",
      "uk": "Розмах свічки та істинний діапазон",
      "en": "Candle range and true range"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Три расстояния TR",
          "uk": "Три відстані TR",
          "en": "Three TR distances"
        },
        "labels": [
          "H−L",
          "|H−C|",
          "|L−C|"
        ],
        "series": [
          {
            "label": {
              "ru": "Расстояние",
              "uk": "Відстань",
              "en": "Distance"
            },
            "values": [
              4,
              10,
              6
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Предыдущее закрытие C = 100, максимум H = 110, минимум L = 106. После гэпа диапазон новой свечи равен 4.",
          "uk": "Попереднє закриття C = 100, максимум H = 110, мінімум L = 106. Після гепу діапазон нової свічки дорівнює 4.",
          "en": "Previous close C = 100, high H = 110, low L = 106. After a gap, the new candle range is 4."
        },
        "question": {
          "ru": "Какой истинный диапазон войдёт в расчёт ATR?",
          "uk": "Який істинний діапазон увійде в розрахунок ATR?",
          "en": "Which true range enters the ATR calculation?"
        },
        "options": [
          {
            "ru": "4 пункта",
            "uk": "4 пункти",
            "en": "4 points"
          },
          {
            "ru": "6 пунктов",
            "uk": "6 пунктів",
            "en": "6 points"
          },
          {
            "ru": "10 пунктов",
            "uk": "10 пунктів",
            "en": "10 points"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "TR = max(4, 10, 6) = 10. Разрыв от предыдущего закрытия входит в расчёт, а не только расстояние между H и L.",
          "uk": "TR = max(4, 10, 6) = 10. Розрив від попереднього закриття входить у розрахунок, а не тільки відстань між H і L.",
          "en": "TR = max(4, 10, 6) = 10. The gap from the previous close is included, not just H−L."
        },
        "bar": true,
        "revealChart": true
      },
      {
        "chartTitle": {
          "ru": "ATR 14 и новый TR",
          "uk": "ATR 14 та новий TR",
          "en": "ATR 14 and new TR"
        },
        "labels": [
          "1",
          "2",
          "3"
        ],
        "series": [
          {
            "label": {
              "ru": "TR",
              "uk": "TR",
              "en": "TR"
            },
            "values": [
              2,
              3,
              9
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "ATR 14",
              "uk": "ATR 14",
              "en": "ATR 14"
            },
            "values": [
              3,
              3,
              3.43
            ],
            "color": "#087fba",
            "dashed": false,
            "revealLast": 1
          }
        ],
        "description": {
          "ru": "До последней свечи ATR(14) равен 3. Новый истинный диапазон — 9. Используем сглаживание Уайлдера.",
          "uk": "До останньої свічки ATR(14) дорівнює 3. Новий істинний діапазон — 9. Використовуємо згладжування Уайлдера.",
          "en": "Before the last candle ATR(14) is 3; the new true range is 9. Use Wilder's smoothing."
        },
        "question": {
          "ru": "Чему примерно равен новый ATR?",
          "uk": "Чому приблизно дорівнює новий ATR?",
          "en": "Approximately what is the new ATR?"
        },
        "options": [
          {
            "ru": "9",
            "uk": "9",
            "en": "9"
          },
          {
            "ru": "3,43",
            "uk": "3,43",
            "en": "3.43"
          },
          {
            "ru": "6",
            "uk": "6",
            "en": "6"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "(3 × 13 + 9) / 14 ≈ 3,43. Одна волатильная свеча увеличила ATR, но сглаживание сохранило влияние предыдущих баров.",
          "uk": "(3 × 13 + 9) / 14 ≈ 3,43. Одна волатильна свічка збільшила ATR, але згладжування зберегло вплив попередніх барів.",
          "en": "(3 × 13 + 9) / 14 ≈ 3.43. One volatile candle increased ATR, while smoothing retained the influence of earlier bars."
        }
      }
    ]
  },
  "macd-indicator": {
    "title": {
      "ru": "Пересечения MACD",
      "uk": "Перетини MACD",
      "en": "MACD crossovers"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "MACD и сигнальная линия",
          "uk": "MACD та сигнальна лінія",
          "en": "MACD and signal line"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "MACD",
              "uk": "MACD",
              "en": "MACD"
            },
            "values": [
              -4,
              -3,
              -1,
              1
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Сигнальная",
              "uk": "Сигнальна",
              "en": "Signal"
            },
            "values": [
              -2,
              -2.2,
              -1.96,
              -1.37
            ],
            "color": "#ba6443",
            "dashed": false
          },
          {
            "label": {
              "ru": "0",
              "uk": "0",
              "en": "0"
            },
            "values": [
              0,
              0,
              0,
              0
            ],
            "color": "#5f7785",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Показаны закрытые бары и сигнальная EMA(9), округлённая до сотых.",
          "uk": "Показано закриті бари та сигнальну EMA(9), округлену до сотих.",
          "en": "Closed bars and the signal EMA(9), rounded to two decimals, are shown."
        },
        "question": {
          "ru": "На каком баре MACD впервые пересекает сигнальную линию снизу вверх?",
          "uk": "На якому барі MACD вперше перетинає сигнальну лінію знизу вгору?",
          "en": "On which bar does MACD first cross above its signal line?"
        },
        "options": [
          {
            "ru": "Бар 2",
            "uk": "Бар 2",
            "en": "Bar 2"
          },
          {
            "ru": "Бар 3",
            "uk": "Бар 3",
            "en": "Bar 3"
          },
          {
            "ru": "Бар 4",
            "uk": "Бар 4",
            "en": "Bar 4"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "На баре 2 MACD −3 ниже −2,2; на баре 3 −1 уже выше −1,96. Пересечение сигнальной линии произошло до перехода MACD через ноль на баре 4.",
          "uk": "На барі 2 MACD −3 нижче −2,2; на барі 3 −1 вже вище −1,96. Перетин сигнальної лінії відбувся до переходу MACD через нуль на барі 4.",
          "en": "At bar 2 MACD −3 is below −2.2; at bar 3 −1 is above −1.96. The signal-line crossover preceded the zero crossover at bar 4."
        }
      },
      {
        "chartTitle": {
          "ru": "MACD и сигнальная линия",
          "uk": "MACD та сигнальна лінія",
          "en": "MACD and signal line"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "MACD",
              "uk": "MACD",
              "en": "MACD"
            },
            "values": [
              5,
              4,
              3,
              2
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Сигнальная",
              "uk": "Сигнальна",
              "en": "Signal"
            },
            "values": [
              2,
              2.4,
              2.52,
              2.42
            ],
            "color": "#ba6443",
            "dashed": false
          },
          {
            "label": {
              "ru": "0",
              "uk": "0",
              "en": "0"
            },
            "values": [
              0,
              0,
              0,
              0
            ],
            "color": "#5f7785",
            "dashed": true
          }
        ],
        "description": {
          "ru": "MACD положителен на всех четырёх закрытых барах; проведите сравнение с сигнальной линией.",
          "uk": "MACD додатний на всіх чотирьох закритих барах; зіставте його із сигнальною лінією.",
          "en": "MACD is positive on all four closed bars; compare it with the signal line."
        },
        "question": {
          "ru": "Что произошло к четвёртому бару?",
          "uk": "Що відбулося до четвертого бара?",
          "en": "What occurs by bar four?"
        },
        "options": [
          {
            "ru": "MACD перешёл ниже нуля",
            "uk": "MACD перейшов нижче нуля",
            "en": "MACD moved below zero"
          },
          {
            "ru": "EMA 12 обязательно ниже EMA 26",
            "uk": "EMA 12 обов’язково нижче EMA 26",
            "en": "EMA 12 must be below EMA 26"
          },
          {
            "ru": "MACD пересёк сигнальную сверху вниз, оставаясь выше нуля",
            "uk": "MACD перетнув сигнальну згори вниз, залишаючись вище нуля",
            "en": "MACD crossed below its signal while remaining positive"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "MACD = 2, сигнальная ≈ 2,42. Гистограмма стала отрицательной, но быстрая EMA всё ещё выше медленной. Это две разные характеристики.",
          "uk": "MACD = 2, сигнальна ≈ 2,42. Гістограма стала від’ємною, але швидка EMA все ще вище повільної. Це дві різні характеристики.",
          "en": "MACD = 2 and the signal is about 2.42. The histogram has turned negative, but the fast EMA remains above the slow EMA. These are distinct observations."
        }
      }
    ]
  },
  "rsi-indicator": {
    "title": {
      "ru": "Чтение зон RSI",
      "uk": "Читання зон RSI",
      "en": "Reading RSI zones"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "RSI и границы 30/70",
          "uk": "RSI та межі 30/70",
          "en": "RSI and 30/70 levels"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "RSI",
              "uk": "RSI",
              "en": "RSI"
            },
            "values": [
              64,
              71,
              76,
              73,
              67
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "70",
              "uk": "70",
              "en": "70"
            },
            "values": [
              70,
              70,
              70,
              70,
              70
            ],
            "color": "#ba6443",
            "dashed": true
          },
          {
            "label": {
              "ru": "30",
              "uk": "30",
              "en": "30"
            },
            "values": [
              30,
              30,
              30,
              30,
              30
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Пять закрытых баров RSI(14). Верхняя граница для упражнения — 70.",
          "uk": "П’ять закритих барів RSI(14). Верхня межа для вправи — 70.",
          "en": "Five closed RSI(14) readings. The upper threshold for this exercise is 70."
        },
        "question": {
          "ru": "Когда RSI вышел из зоны выше 70?",
          "uk": "Коли RSI вийшов із зони вище 70?",
          "en": "When did RSI exit the zone above 70?"
        },
        "options": [
          {
            "ru": "Бар 3",
            "uk": "Бар 3",
            "en": "Bar 3"
          },
          {
            "ru": "Бар 5",
            "uk": "Бар 5",
            "en": "Bar 5"
          },
          {
            "ru": "Бар 2",
            "uk": "Бар 2",
            "en": "Bar 2"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "После значений 71, 76 и 73 RSI снизился до 67. Это наблюдение об импульсе; для торгового сценария сопоставьте его с ценой и уровнем.",
          "uk": "Після значень 71, 76 і 73 RSI знизився до 67. Це спостереження про імпульс; для торгового сценарію зіставте його з ціною і рівнем.",
          "en": "After 71, 76 and 73, RSI declines to 67. This describes momentum; compare it with price and levels when forming a trade scenario."
        }
      },
      {
        "chartTitle": {
          "ru": "RSI: реакция от нижней зоны",
          "uk": "RSI: реакція від нижньої зони",
          "en": "RSI: reaction from the lower zone"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "RSI",
              "uk": "RSI",
              "en": "RSI"
            },
            "values": [
              35,
              27,
              22,
              29,
              34
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "30",
              "uk": "30",
              "en": "30"
            },
            "values": [
              30,
              30,
              30,
              30,
              30
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Пять закрытых баров RSI(14); граница нижней зоны — 30.",
          "uk": "П’ять закритих барів RSI(14); межа нижньої зони — 30.",
          "en": "Five closed RSI(14) readings; the lower threshold is 30."
        },
        "question": {
          "ru": "На каком баре RSI вернулся выше 30?",
          "uk": "На якому барі RSI повернувся вище 30?",
          "en": "On which bar did RSI recover above 30?"
        },
        "options": [
          {
            "ru": "Бар 4",
            "uk": "Бар 4",
            "en": "Bar 4"
          },
          {
            "ru": "Бар 2",
            "uk": "Бар 2",
            "en": "Bar 2"
          },
          {
            "ru": "Бар 5",
            "uk": "Бар 5",
            "en": "Bar 5"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "После минимума 22 индикатор вырос до 29, затем до 34 на баре 5. Это повод проверить, как восстанавливается сама цена.",
          "uk": "Після мінімуму 22 індикатор зріс до 29, потім до 34 на барі 5. Це привід перевірити, як відновлюється сама ціна.",
          "en": "After its low of 22, the indicator rises to 29 and then 34 at bar 5. This is a reason to examine how price itself is recovering."
        }
      }
    ]
  },
  "vwap-indicator": {
    "title": {
      "ru": "Цена, объём и VWAP",
      "uk": "Ціна, обсяг і VWAP",
      "en": "Price, volume and VWAP"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Три сделки и накопленный VWAP",
          "uk": "Три угоди та накопичений VWAP",
          "en": "Three trades and cumulative VWAP"
        },
        "labels": [
          "1",
          "2",
          "3"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              100,
              104,
              108
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "VWAP",
              "uk": "VWAP",
              "en": "VWAP"
            },
            "values": [
              100,
              103,
              104
            ],
            "color": "#16865e",
            "dashed": false,
            "revealAfterAnswer": true
          }
        ],
        "description": {
          "ru": "В одной сессии совершены сделки: 100 × 10, 104 × 30, 108 × 10 единиц.",
          "uk": "В одній сесії виконано угоди: 100 × 10, 104 × 30, 108 × 10 одиниць.",
          "en": "One session contains trades: 100 × 10, 104 × 30 and 108 × 10 units."
        },
        "question": {
          "ru": "Где находится VWAP после третьей сделки?",
          "uk": "Де знаходиться VWAP після третьої угоди?",
          "en": "Where is VWAP after trade three?"
        },
        "options": [
          {
            "ru": "108",
            "uk": "108",
            "en": "108"
          },
          {
            "ru": "100",
            "uk": "100",
            "en": "100"
          },
          {
            "ru": "104",
            "uk": "104",
            "en": "104"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "(100×10 + 104×30 + 108×10) / 50 = 104. Сделка по 104 получила наибольший вес.",
          "uk": "(100×10 + 104×30 + 108×10) / 50 = 104. Угода за 104 отримала найбільшу вагу.",
          "en": "(100×10 + 104×30 + 108×10) / 50 = 104. The trade at 104 has the greatest weight."
        }
      },
      {
        "chartTitle": {
          "ru": "Те же цены, другой объём",
          "uk": "Ті самі ціни, інший обсяг",
          "en": "Same prices, different volume"
        },
        "labels": [
          "1",
          "2",
          "3"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              100,
              104,
              108
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "VWAP",
              "uk": "VWAP",
              "en": "VWAP"
            },
            "values": [
              100,
              102,
              106.29
            ],
            "color": "#16865e",
            "dashed": false,
            "revealAfterAnswer": true
          }
        ],
        "description": {
          "ru": "Новая сессия: те же три цены, но 10, 10 и 50 единиц соответственно.",
          "uk": "Нова сесія: ті самі три ціни, але 10, 10 і 50 одиниць відповідно.",
          "en": "New session: the same prices, but 10, 10 and 50 units respectively."
        },
        "question": {
          "ru": "Почему VWAP оказался выше простого среднего 104?",
          "uk": "Чому VWAP виявився вище простого середнього 104?",
          "en": "Why is VWAP above the simple average of 104?"
        },
        "options": [
          {
            "ru": "У цены 108 наибольший объём",
            "uk": "У ціни 108 найбільший обсяг",
            "en": "The price of 108 has the highest volume"
          },
          {
            "ru": "VWAP всегда выше средней",
            "uk": "VWAP завжди вище середньої",
            "en": "VWAP is always above the mean"
          },
          {
            "ru": "Он принимает только последнюю цену",
            "uk": "Він приймає лише останню ціну",
            "en": "It uses only the last price"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "(1000 + 1040 + 5400) / 70 ≈ 106,29. Большой объём по 108 сместил средневзвешенную цену вверх.",
          "uk": "(1000 + 1040 + 5400) / 70 ≈ 106,29. Великий обсяг за 108 змістив середньозважену ціну вгору.",
          "en": "(1000 + 1040 + 5400) / 70 ≈ 106.29. The large volume at 108 shifts the weighted average upward."
        }
      }
    ]
  },
  "ichimoku-cloud": {
    "title": {
      "ru": "Цена относительно облака Кумо",
      "uk": "Ціна відносно хмари Кумо",
      "en": "Price relative to the Kumo cloud"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Границы облака и закрытия",
          "uk": "Межі хмари та закриття",
          "en": "Cloud boundaries and closes"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              101,
              103,
              106,
              108
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Senkou A",
              "uk": "Senkou A",
              "en": "Senkou A"
            },
            "values": [
              103,
              103,
              104,
              105
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "Senkou B",
              "uk": "Senkou B",
              "en": "Senkou B"
            },
            "values": [
              100,
              100,
              101,
              102
            ],
            "color": "#ba6443",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Границы облака показаны в их текущем положении на графике, с учётом сдвига Ишимоку.",
          "uk": "Межі хмари показано в їх поточному положенні на графіку, з урахуванням зсуву Ішимоку.",
          "en": "Cloud boundaries are shown at their current chart positions, accounting for the Ichimoku displacement."
        },
        "question": {
          "ru": "На каком баре цена впервые закрылась выше обеих границ?",
          "uk": "На якому барі ціна вперше закрилася вище обох меж?",
          "en": "On which bar did price first close above both boundaries?"
        },
        "options": [
          {
            "ru": "Бар 2",
            "uk": "Бар 2",
            "en": "Bar 2"
          },
          {
            "ru": "Бар 3",
            "uk": "Бар 3",
            "en": "Bar 3"
          },
          {
            "ru": "Бар 1",
            "uk": "Бар 1",
            "en": "Bar 1"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "На баре 2 закрытие равно 103 — верхней границе. На баре 3 цена 106 превышает обе границы 104 и 101. Так можно описать положение цены относительно облака.",
          "uk": "На барі 2 закриття дорівнює 103 — верхній межі. На барі 3 ціна 106 перевищує обидві межі 104 і 101. Так можна описати положення ціни відносно хмари.",
          "en": "At bar 2 close equals the upper boundary, 103. At bar 3 close 106 exceeds both 104 and 101. This describes price's relationship to the cloud."
        }
      },
      {
        "chartTitle": {
          "ru": "Границы облака и закрытия",
          "uk": "Межі хмари та закриття",
          "en": "Cloud boundaries and closes"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              108,
              106,
              103,
              99
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Senkou A",
              "uk": "Senkou A",
              "en": "Senkou A"
            },
            "values": [
              105,
              105,
              105,
              104
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "Senkou B",
              "uk": "Senkou B",
              "en": "Senkou B"
            },
            "values": [
              101,
              101,
              101,
              100
            ],
            "color": "#ba6443",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Сопоставьте закрытие цены с обеими линиями облака.",
          "uk": "Зіставте закриття ціни з обома лініями хмари.",
          "en": "Compare the close with both cloud boundaries."
        },
        "question": {
          "ru": "Где находится закрытие 103 на третьем баре?",
          "uk": "Де знаходиться закриття 103 на третьому барі?",
          "en": "Where is close 103 on bar three?"
        },
        "options": [
          {
            "ru": "Над облаком",
            "uk": "Над хмарою",
            "en": "Above the cloud"
          },
          {
            "ru": "Под облаком",
            "uk": "Під хмарою",
            "en": "Below the cloud"
          },
          {
            "ru": "Внутри облака",
            "uk": "Усередині хмари",
            "en": "Inside the cloud"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "103 лежит между 101 и 105. Следующее закрытие 99 уже ниже обеих границ. Это различие полезно при оценке текущего состояния рынка.",
          "uk": "103 лежить між 101 і 105. Наступне закриття 99 вже нижче обох меж. Ця різниця корисна для оцінки поточного стану ринку.",
          "en": "103 lies between 101 and 105. The following close of 99 is below both boundaries. This distinction helps assess the current market state."
        }
      }
    ]
  },
  "bollinger-bands": {
    "title": {
      "ru": "Ширина полос Боллинджера",
      "uk": "Ширина смуг Боллінджера",
      "en": "Width of Bollinger Bands"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Средняя и две полосы",
          "uk": "Середня та дві смуги",
          "en": "Middle and two bands"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "SMA",
              "uk": "SMA",
              "en": "SMA"
            },
            "values": [
              100,
              100.45,
              99.75,
              100
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Верхняя",
              "uk": "Верхня",
              "en": "Upper"
            },
            "values": [
              108,
              106.47,
              102.71,
              102
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "Нижняя",
              "uk": "Нижня",
              "en": "Lower"
            },
            "values": [
              92,
              94.43,
              96.79,
              98
            ],
            "color": "#ba6443",
            "dashed": false
          }
        ],
        "description": {
          "ru": "На четырёх закрытых барах SMA(20) меняется незначительно, а расстояние между полосами (±2 стандартных отклонения) сокращается.",
          "uk": "На чотирьох закритих барах SMA(20) змінюється незначно, а відстань між смугами (±2 стандартні відхилення) скорочується.",
          "en": "Across four closed bars, SMA(20) changes only slightly and the width between the bands (±2 standard deviations) contracts."
        },
        "question": {
          "ru": "Где волатильность по ширине полос минимальна?",
          "uk": "Де волатильність за шириною смуг мінімальна?",
          "en": "Where is volatility lowest based on band width?"
        },
        "options": [
          {
            "ru": "Бар 1",
            "uk": "Бар 1",
            "en": "Bar 1"
          },
          {
            "ru": "Бар 4",
            "uk": "Бар 4",
            "en": "Bar 4"
          },
          {
            "ru": "Ширина везде одинакова",
            "uk": "Ширина скрізь однакова",
            "en": "Width is the same throughout"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "На баре 4 ширина 102−98 = 4, на первом — 16. Полосы сжались; направление возможного выхода следует оценивать по самой цене.",
          "uk": "На барі 4 ширина 102−98 = 4, на першому — 16. Смуги стиснулися; напрямок можливого виходу варто оцінювати за самою ціною.",
          "en": "At bar 4 width is 102−98 = 4, versus 16 at the first bar. The bands have contracted; assess the direction of any possible move using price."
        }
      },
      {
        "chartTitle": {
          "ru": "Цена и полосы",
          "uk": "Ціна та смуги",
          "en": "Price and bands"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              101,
              103,
              107,
              109
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Верхняя",
              "uk": "Верхня",
              "en": "Upper"
            },
            "values": [
              105.56,
              105.73,
              106.68,
              108
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "Нижняя",
              "uk": "Нижня",
              "en": "Lower"
            },
            "values": [
              96.84,
              96.87,
              96.52,
              96
            ],
            "color": "#ba6443",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Полосы рассчитаны по SMA(20) ±2 стандартных отклонения. Последнее закрытие — 109, верхняя полоса — 108, нижняя — 96.",
          "uk": "Смуги розраховано за SMA(20) ±2 стандартні відхилення. Останнє закриття — 109, верхня смуга — 108, нижня — 96.",
          "en": "Bands are calculated using SMA(20) ±2 standard deviations. The last close is 109, the upper band 108, the lower band 96."
        },
        "question": {
          "ru": "Какое значение %B соответствует последнему закрытию?",
          "uk": "Яке значення %B відповідає останньому закриттю?",
          "en": "Which %B value corresponds to the last close?"
        },
        "options": [
          {
            "ru": "Около 0,08",
            "uk": "Близько 0,08",
            "en": "About 0.08"
          },
          {
            "ru": "Ровно 1",
            "uk": "Рівно 1",
            "en": "Exactly 1"
          },
          {
            "ru": "Около 1,08",
            "uk": "Близько 1,08",
            "en": "About 1.08"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "%B = (109−96)/(108−96) = 13/12 ≈ 1,08. Закрытие находится над верхней полосой. Для торгового сценария важно посмотреть, как цена ведёт себя дальше.",
          "uk": "%B = (109−96)/(108−96) = 13/12 ≈ 1,08. Закриття знаходиться над верхньою смугою. Для торгового сценарію важливо подивитися, як ціна поводиться далі.",
          "en": "%B = (109−96)/(108−96) = 13/12 ≈ 1.08. Close is above the upper band. For a trade scenario, examine subsequent price behavior."
        }
      }
    ]
  },
  "stochastic-oscillator": {
    "title": {
      "ru": "Положение закрытия и линии %K/%D",
      "uk": "Положення закриття й лінії %K/%D",
      "en": "Close location and %K/%D lines"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Границы расчётного окна",
          "uk": "Межі розрахункового вікна",
          "en": "Calculation window boundaries"
        },
        "labels": [
          "L",
          "C",
          "H"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              90,
              108,
              110
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В расчётном окне минимум L = 90, максимум H = 110, последнее закрытие C = 108. Для этого примера используем несглаженный %K.",
          "uk": "У розрахунковому вікні мінімум L = 90, максимум H = 110, останнє закриття C = 108. Для прикладу використовуємо незгладжений %K.",
          "en": "In the calculation window, low L = 90, high H = 110 and latest close C = 108. Use unsmoothed %K."
        },
        "question": {
          "ru": "Чему равен %K?",
          "uk": "Чому дорівнює %K?",
          "en": "What is %K?"
        },
        "options": [
          {
            "ru": "90",
            "uk": "90",
            "en": "90"
          },
          {
            "ru": "18",
            "uk": "18",
            "en": "18"
          },
          {
            "ru": "10",
            "uk": "10",
            "en": "10"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "100 × (108−90)/(110−90) = 90. Закрытие расположено близко к верхней границе окна.",
          "uk": "100 × (108−90)/(110−90) = 90. Закриття розташоване близько до верхньої межі вікна.",
          "en": "100 × (108−90)/(110−90) = 90. The close lies near the upper boundary of the window."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Линии стохастика",
          "uk": "Лінії стохастика",
          "en": "Stochastic lines"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "%K",
              "uk": "%K",
              "en": "%K"
            },
            "values": [
              9,
              12,
              25,
              38
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "%D",
              "uk": "%D",
              "en": "%D"
            },
            "values": [
              15,
              13,
              15.33,
              25
            ],
            "color": "#ba6443",
            "dashed": false
          },
          {
            "label": {
              "ru": "20",
              "uk": "20",
              "en": "20"
            },
            "values": [
              20,
              20,
              20,
              20
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "%D — среднее последних трёх значений отображаемой %K. Смотрите только закрытые бары.",
          "uk": "%D — середнє останніх трьох значень показаної %K. Дивіться лише закриті бари.",
          "en": "%D is the mean of the last three displayed %K values. Read closed bars only."
        },
        "question": {
          "ru": "Когда %K пересекла %D снизу вверх?",
          "uk": "Коли %K перетнула %D знизу вгору?",
          "en": "When did %K cross above %D?"
        },
        "options": [
          {
            "ru": "Бар 4",
            "uk": "Бар 4",
            "en": "Bar 4"
          },
          {
            "ru": "Бар 3",
            "uk": "Бар 3",
            "en": "Bar 3"
          },
          {
            "ru": "Бар 1",
            "uk": "Бар 1",
            "en": "Bar 1"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "На баре 2 %K = 12 ниже %D = 13; на баре 3 %K = 25 выше %D ≈ 15,33. Далее можно сопоставить реакцию осциллятора со структурой цены.",
          "uk": "На барі 2 %K = 12 нижче %D = 13; на барі 3 %K = 25 вище %D ≈ 15,33. Далі можна зіставити реакцію осцилятора зі структурою ціни.",
          "en": "At bar 2 %K = 12 is below %D = 13; at bar 3 %K = 25 exceeds %D ≈ 15.33. Next, compare the oscillator's reaction with price structure."
        }
      }
    ]
  },
  "fibonacci-levels": {
    "title": {
      "ru": "Построение сетки коррекции",
      "uk": "Побудова сітки корекції",
      "en": "Drawing retracement levels"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Восходящий импульс",
          "uk": "Висхідний імпульс",
          "en": "Upward impulse"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              100,
              110,
              108,
              120,
              112.36
            ],
            "color": "#087fba",
            "dashed": false,
            "revealLast": 1
          },
          {
            "label": {
              "ru": "38.2%",
              "uk": "38.2%",
              "en": "38.2%"
            },
            "values": [
              112.36,
              112.36,
              112.36,
              112.36,
              112.36
            ],
            "color": "#16865e",
            "dashed": true,
            "revealAfterAnswer": true
          },
          {
            "label": {
              "ru": "61.8%",
              "uk": "61.8%",
              "en": "61.8%"
            },
            "values": [
              107.64,
              107.64,
              107.64,
              107.64,
              107.64
            ],
            "color": "#ba6443",
            "dashed": true,
            "revealAfterAnswer": true
          }
        ],
        "description": {
          "ru": "Импульс вырос со 100 до 120 и затем началась коррекция. Глубину коррекции отсчитываем вниз от максимума 120.",
          "uk": "Імпульс зріс зі 100 до 120, після чого почалася корекція. Глибину корекції відраховуємо вниз від максимуму 120.",
          "en": "An impulse rises from 100 to 120 and then retraces. Measure the retracement depth downward from its high of 120."
        },
        "question": {
          "ru": "Какой цене соответствует коррекция 38,2%?",
          "uk": "Якій ціні відповідає корекція 38,2%?",
          "en": "What price corresponds to a 38.2% retracement?"
        },
        "options": [
          {
            "ru": "107,64",
            "uk": "107,64",
            "en": "107.64"
          },
          {
            "ru": "110",
            "uk": "110",
            "en": "110"
          },
          {
            "ru": "112,36",
            "uk": "112,36",
            "en": "112.36"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "120 − (120−100) × 0,382 = 112,36. Уровень — ориентир глубины отката для анализа реакции цены.",
          "uk": "120 − (120−100) × 0,382 = 112,36. Рівень — орієнтир глибини відкату для аналізу реакції ціни.",
          "en": "120 − (120−100) × 0.382 = 112.36. The level describes retracement depth and helps locate a price reaction."
        }
      },
      {
        "chartTitle": {
          "ru": "Нисходящий импульс",
          "uk": "Низхідний імпульс",
          "en": "Downward impulse"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              150,
              140,
              145,
              130,
              142.36
            ],
            "color": "#087fba",
            "dashed": false,
            "revealLast": 1
          },
          {
            "label": {
              "ru": "50%",
              "uk": "50%",
              "en": "50%"
            },
            "values": [
              140,
              140,
              140,
              140,
              140
            ],
            "color": "#16865e",
            "dashed": true,
            "revealAfterAnswer": true
          },
          {
            "label": {
              "ru": "61.8%",
              "uk": "61.8%",
              "en": "61.8%"
            },
            "values": [
              142.36,
              142.36,
              142.36,
              142.36,
              142.36
            ],
            "color": "#ba6443",
            "dashed": true,
            "revealAfterAnswer": true
          }
        ],
        "description": {
          "ru": "Цена снизилась со 150 до 130, затем отскочила вверх. Сетка измеряет возврат от минимума.",
          "uk": "Ціна знизилася зі 150 до 130, потім відскочила вгору. Сітка вимірює повернення від мінімуму.",
          "en": "Price drops from 150 to 130, then rebounds. The grid measures the retracement upward from the low."
        },
        "question": {
          "ru": "Какой цене соответствует коррекция 61,8%?",
          "uk": "Якій ціні відповідає корекція 61,8%?",
          "en": "Which price is the 61.8% retracement?"
        },
        "options": [
          {
            "ru": "142,36",
            "uk": "142,36",
            "en": "142.36"
          },
          {
            "ru": "137,64",
            "uk": "137,64",
            "en": "137.64"
          },
          {
            "ru": "140",
            "uk": "140",
            "en": "140"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "130 + (150−130) × 0,618 = 142,36. Для нисходящего импульса коррекция измеряется вверх от минимума.",
          "uk": "130 + (150−130) × 0,618 = 142,36. Для низхідного імпульсу корекцію вимірюють вгору від мінімуму.",
          "en": "130 + (150−130) × 0.618 = 142.36. For a downward impulse, measure the retracement upward from the low."
        }
      }
    ]
  },
  "chart-patterns": {
    "title": {
      "ru": "Граница графической фигуры",
      "uk": "Межа графічної фігури",
      "en": "Chart pattern boundary"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8",
          "9"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              92,
              98,
              108,
              102,
              100,
              107,
              103,
              101,
              98
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Линия шеи",
              "uk": "Лінія шиї",
              "en": "Neckline"
            },
            "values": [
              100,
              100,
              100,
              100,
              100,
              100,
              100,
              100,
              100
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Учебная схема: два близких максимума после роста; минимум между ними — 100.",
          "uk": "Навчальна схема: два близькі максимуми після зростання; мінімум між ними — 100.",
          "en": "Illustrative chart: two similar highs after an advance; the low between them is 100."
        },
        "question": {
          "ru": "На каком закрытии цена впервые ниже линии шеи после второй вершины?",
          "uk": "На якому закритті ціна вперше нижче лінії шиї після другої вершини?",
          "en": "Which close first falls below the neckline after the second peak?"
        },
        "options": [
          {
            "ru": "107",
            "uk": "107",
            "en": "107"
          },
          {
            "ru": "98",
            "uk": "98",
            "en": "98"
          },
          {
            "ru": "101",
            "uk": "101",
            "en": "101"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "После второй вершины 107 цена закрылась на 98, ниже промежуточного минимума 100. Это выполнение условия пробоя линии шеи в данной модели двойной вершины.",
          "uk": "Після другої вершини 107 ціна закрилася на 98, нижче проміжного мінімуму 100. Це виконання умови пробою лінії шиї в цій моделі подвійної вершини.",
          "en": "After the second peak at 107, price closes at 98, below the intervening low of 100. That fulfills the neckline-break condition of this double-top model."
        }
      },
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8",
          "9"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              117,
              109,
              100,
              105,
              108,
              101,
              106,
              107,
              109
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Линия шеи",
              "uk": "Лінія шиї",
              "en": "Neckline"
            },
            "values": [
              108,
              108,
              108,
              108,
              108,
              108,
              108,
              108,
              108
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Два близких минимума после снижения; промежуточный максимум — 108.",
          "uk": "Два близькі мінімуми після зниження; проміжний максимум — 108.",
          "en": "Two similar lows after a decline; the intervening high is 108."
        },
        "question": {
          "ru": "Какое закрытие после второго минимума удовлетворяет условию пробоя линии шеи?",
          "uk": "Яке закриття після другого мінімуму виконує умову пробою лінії шиї?",
          "en": "Which close after the second low fulfills the neckline-break condition?"
        },
        "options": [
          {
            "ru": "109",
            "uk": "109",
            "en": "109"
          },
          {
            "ru": "107",
            "uk": "107",
            "en": "107"
          },
          {
            "ru": "101",
            "uk": "101",
            "en": "101"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "109 выше промежуточного максимума 108. В рамках модели двойного дна можно рассматривать сценарий смены структуры и оценивать реакцию на этот уровень.",
          "uk": "109 вище проміжного максимуму 108. У межах моделі подвійного дна можна розглядати сценарій зміни структури та оцінювати реакцію на цей рівень.",
          "en": "109 is above the intervening high of 108. In the double-bottom model, consider a possible structure change and examine the reaction around this level."
        }
      }
    ]
  },
  "wyckoff-method": {
    "title": {
      "ru": "Прокол и возврат в диапазон",
      "uk": "Прокол і повернення в діапазон",
      "en": "Pierce and return to the range"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              112,
              105,
              110,
              106,
              111,
              104,
              106,
              110
            ],
            "color": "#087fba",
            "dashed": false,
            "revealLast": 1
          },
          {
            "label": {
              "ru": "Поддержка",
              "uk": "Підтримка",
              "en": "Support"
            },
            "values": [
              105,
              105,
              105,
              105,
              105,
              105,
              105,
              105
            ],
            "color": "#16865e",
            "dashed": true
          },
          {
            "label": {
              "ru": "Сопротивление",
              "uk": "Опір",
              "en": "Resistance"
            },
            "values": [
              112,
              112,
              112,
              112,
              112,
              112,
              112,
              112
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "После снижения цена некоторое время колебалась между поддержкой 105 и сопротивлением 112. На шестом баре закрылась ниже поддержки; на седьмом вернулась внутрь.",
          "uk": "Після зниження ціна деякий час коливалася між підтримкою 105 та опором 112. На шостому барі закрилася нижче підтримки; на сьомому повернулася всередину.",
          "en": "After a decline, price oscillated for a time between support at 105 and resistance at 112. Bar 6 closes below support; bar 7 returns inside."
        },
        "question": {
          "ru": "Что ослабило бы гипотезу спринга после возврата в диапазон?",
          "uk": "Що послабило б гіпотезу спрингу після повернення в діапазон?",
          "en": "What would weaken the spring hypothesis after the return to the range?"
        },
        "options": [
          {
            "ru": "Повторное снижение с закрытиями ниже 105",
            "uk": "Повторне зниження із закриттями нижче 105",
            "en": "Another decline with closes below 105"
          },
          {
            "ru": "Рост к верхней границе диапазона 112",
            "uk": "Зростання до верхньої межі діапазону 112",
            "en": "A rise toward the range high at 112"
          },
          {
            "ru": "Повторный тест 105 с закрытием выше",
            "uk": "Повторний тест 105 із закриттям вище",
            "en": "A retest of 105 with a close above it"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "После возврата с 104 на 106 новые закрытия под поддержкой ослабили бы версию спринга. Здесь следующее закрытие на 110. Оно согласуется с отскоком, но для оценки накопления нужны также тест и объём.",
          "uk": "Після повернення зі 104 до 106 нові закриття під підтримкою послабили б версію спрингу. Тут наступне закриття на 110. Воно узгоджується з відскоком, але для оцінки накопичення потрібні також тест і обсяг.",
          "en": "After the recovery from 104 to 106, renewed closes below support would weaken the spring hypothesis. The next close here is 110, consistent with a bounce. Assessing accumulation also requires a retest and volume."
        }
      },
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              105,
              111,
              106,
              112,
              107,
              114,
              111,
              107
            ],
            "color": "#087fba",
            "dashed": false,
            "revealLast": 1
          },
          {
            "label": {
              "ru": "Поддержка",
              "uk": "Підтримка",
              "en": "Support"
            },
            "values": [
              105,
              105,
              105,
              105,
              105,
              105,
              105,
              105
            ],
            "color": "#16865e",
            "dashed": true
          },
          {
            "label": {
              "ru": "Сопротивление",
              "uk": "Опір",
              "en": "Resistance"
            },
            "values": [
              112,
              112,
              112,
              112,
              112,
              112,
              112,
              112
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "После роста цена колебалась в области 105–112; на шестом баре закрылась выше 112, на седьмом вернулась ниже.",
          "uk": "Після зростання ціна коливалася в області 105–112; на шостому барі закрилася вище 112, на сьомому повернулася нижче.",
          "en": "After a rally, price oscillates in the 105–112 area; bar 6 closes above 112 and bar 7 returns below."
        },
        "question": {
          "ru": "Что ещё стоит проверить для гипотезы UTAD?",
          "uk": "Що ще варто перевірити для гіпотези UTAD?",
          "en": "What else should you check for a possible UTAD?"
        },
        "options": [
          {
            "ru": "Были ли признаки накопления перед пробоем поддержки",
            "uk": "Чи були ознаки накопичення перед пробоєм підтримки",
            "en": "Whether accumulation preceded a break below support"
          },
          {
            "ru": "Есть ли признаки распределения по структуре и объёму",
            "uk": "Чи є ознаки розподілу за структурою та обсягом",
            "en": "Whether structure and volume suggest distribution"
          },
          {
            "ru": "Подтвердился ли пробой вверх закрытиями над 112",
            "uk": "Чи підтвердився пробій угору закриттями над 112",
            "en": "Whether closes above 112 confirmed an upside breakout"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "После выхода на 114 цена вернулась под 112 и закрылась на 111, затем на 107. Это согласуется с неудачным пробоем. Для версии UTAD нужны признаки предшествующего распределения. Объём здесь не показан.",
          "uk": "Після виходу на 114 ціна повернулася під 112 і закрилася на 111, потім на 107. Це узгоджується з невдалим пробоєм. Для версії UTAD потрібні ознаки попереднього розподілу. Обсяг тут не показано.",
          "en": "After reaching 114, price fell back below 112 and closed at 111, then 107. This fits a failed breakout. UTAD also requires evidence of prior distribution. Volume is not shown here."
        }
      }
    ]
  },
  "candlestick-patterns": {
    "title": {
      "ru": "Тени и поглощение",
      "uk": "Тіні та поглинання",
      "en": "Wicks and engulfing"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "Открытие",
              "uk": "Відкриття",
              "en": "Open"
            },
            "values": [
              110,
              106,
              103,
              100,
              101
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Максимум",
              "uk": "Максимум",
              "en": "High"
            },
            "values": [
              111,
              107,
              104,
              102,
              104
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Минимум",
              "uk": "Мінімум",
              "en": "Low"
            },
            "values": [
              104,
              101,
              99,
              94,
              100
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              106,
              103,
              100,
              101,
              103
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Первые три свечи показывают снижение. Сравните форму следующих двух свечей.",
          "uk": "Перші три свічки показують зниження. Порівняйте форму наступних двох свічок.",
          "en": "The first three candles show a decline. Compare the shapes of the next two candles."
        },
        "question": {
          "ru": "Какая свеча по форме напоминает молот после снижения?",
          "uk": "Яка свічка за формою нагадує молот після зниження?",
          "en": "Which candle resembles a hammer after a decline?"
        },
        "options": [
          {
            "ru": "Свеча 2",
            "uk": "Свічка 2",
            "en": "Candle 2"
          },
          {
            "ru": "Свеча 4",
            "uk": "Свічка 4",
            "en": "Candle 4"
          },
          {
            "ru": "Свеча 5",
            "uk": "Свічка 5",
            "en": "Candle 5"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "У свечи 4 тело 1 пункт, нижняя тень 6, верхняя 1. Цена вернулась от минимума, а следующая свеча закрылась выше. Такая реакция позволяет рассмотреть сценарий восстановления.",
          "uk": "У свічки 4 тіло 1 пункт, нижня тінь 6, верхня 1. Ціна повернулася від мінімуму, а наступна свічка закрилася вище. Така реакція дозволяє розглянути сценарій відновлення.",
          "en": "Candle 4 has a 1-point body, lower wick of 6 and upper wick of 1. Price returned from the low and the next candle closed higher. This reaction suggests considering a recovery scenario."
        },
        "candles": true
      },
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "Открытие",
              "uk": "Відкриття",
              "en": "Open"
            },
            "values": [
              101,
              104,
              107,
              108
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Максимум",
              "uk": "Максимум",
              "en": "High"
            },
            "values": [
              105,
              108,
              109,
              110
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Минимум",
              "uk": "Мінімум",
              "en": "Low"
            },
            "values": [
              100,
              103,
              104,
              102
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              104,
              107,
              105,
              103
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "После роста третья свеча снижается с 107 до 105. Следующая открывается на 108 и закрывается на 103.",
          "uk": "Після зростання третя свічка знижується зі 107 до 105. Наступна відкривається на 108 і закривається на 103.",
          "en": "After a rise, candle three falls from 107 to 105. The next opens at 108 and closes at 103."
        },
        "question": {
          "ru": "Есть ли медвежье поглощение между третьей и четвёртой свечами?",
          "uk": "Чи є ведмеже поглинання між третьою та четвертою свічками?",
          "en": "Is there a bearish engulfing pattern between candles three and four?"
        },
        "options": [
          {
            "ru": "Да, любое большее тело — медвежье поглощение",
            "uk": "Так, будь-яке більше тіло — ведмеже поглинання",
            "en": "Yes, every larger body is bearish engulfing"
          },
          {
            "ru": "Да, потому что максимум четвёртой выше",
            "uk": "Так, бо максимум четвертої вище",
            "en": "Yes, because candle four has a higher high"
          },
          {
            "ru": "Нет: обе свечи нисходящие; не выполнено условие противоположных тел",
            "uk": "Ні: обидві свічки низхідні; умову протилежних тіл не виконано",
            "en": "No: both candles are bearish; opposite body directions are absent"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Тело четвёртой свечи охватывает третье, но третья тоже нисходящая. Классическое медвежье поглощение сравнивает восходящее тело с последующим нисходящим. Здесь можно изучать усиление снижения, а не называть его этим паттерном.",
          "uk": "Тіло четвертої свічки охоплює третє, але третя теж низхідна. Класичне ведмеже поглинання порівнює висхідне тіло з подальшим низхідним. Тут можна вивчати посилення зниження, а не називати його цим патерном.",
          "en": "The fourth body covers the third, but the third is also bearish. Classical bearish engulfing compares a bullish body with a subsequent bearish one. Here we can study strengthening downside movement rather than label it that pattern."
        },
        "candles": true
      }
    ]
  },
  "why-traders-buy-high-and-sell-low": {
    "title": {
      "ru": "Объём и результат движения у вершины",
      "uk": "Обсяг і результат руху біля вершини",
      "en": "Volume and price progress near highs"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              100,
              104,
              108,
              109,
              108
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Закрытия пяти равных по длительности баров и биржевой объём по условному инструменту: 100, 200, 300, 900, 850 контрактов.",
          "uk": "Закриття п’яти однакових за тривалістю барів і біржовий обсяг за умовним інструментом: 100, 200, 300, 900, 850 контрактів.",
          "en": "Five equal-duration closes and exchange volume for a hypothetical instrument: 100, 200, 300, 900, 850 contracts."
        },
        "question": {
          "ru": "На каком участке рост усилия сопровождался заметным замедлением движения вверх?",
          "uk": "На якій ділянці зростання зусилля супроводжувалося помітним сповільненням руху вгору?",
          "en": "Where did increasing effort coincide with a marked slowdown in upward price progress?"
        },
        "options": [
          {
            "ru": "Бар 2: 100 → 104",
            "uk": "Бар 2: 100 → 104",
            "en": "Bar 2: 100 → 104"
          },
          {
            "ru": "Бар 4: 108 → 109",
            "uk": "Бар 4: 108 → 109",
            "en": "Bar 4: 108 → 109"
          },
          {
            "ru": "Бар 3: 104 → 108",
            "uk": "Бар 3: 104 → 108",
            "en": "Bar 3: 104 → 108"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "На баре 4 проторговано 900 контрактов против 300 на предыдущем, но закрытие выросло всего на 1 вместо 4. Это позволяет предположить встречное предложение и наблюдать реакцию на вершине.",
          "uk": "На барі 4 проторговано 900 контрактів проти 300 на попередньому, але закриття зросло лише на 1 замість 4. Це дозволяє припустити зустрічну пропозицію та спостерігати реакцію біля вершини.",
          "en": "Bar 4 trades 900 contracts versus 300 previously, yet the close rises by just 1 instead of 4. This suggests possible opposing supply and invites observation near the high."
        },
        "volume": [
          100,
          200,
          300,
          900,
          850
        ]
      },
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              110,
              106,
              102,
              101,
              103
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Закрытия пяти равных баров; объём: 100, 200, 300, 900, 700 контрактов.",
          "uk": "Закриття п’яти рівних барів; обсяг: 100, 200, 300, 900, 700 контрактів.",
          "en": "Five equal-duration closes; volume: 100, 200, 300, 900, 700 contracts."
        },
        "question": {
          "ru": "На каком баре снижение замедлилось несмотря на рост объёма?",
          "uk": "На якому барі зниження сповільнилося попри зростання обсягу?",
          "en": "On which bar did the decline slow despite rising volume?"
        },
        "options": [
          {
            "ru": "Бар 4",
            "uk": "Бар 4",
            "en": "Bar 4"
          },
          {
            "ru": "Бар 2",
            "uk": "Бар 2",
            "en": "Bar 2"
          },
          {
            "ru": "Бар 3",
            "uk": "Бар 3",
            "en": "Bar 3"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "На баре 4 объём вырос втрое, а снижение закрытия замедлилось с 4 до 1. Покупатели могли встречать продажи; последующий рост закрытия позволяет проверить эту гипотезу.",
          "uk": "На барі 4 обсяг зріс утричі, а зниження закриття сповільнилося з 4 до 1. Покупці могли зустрічати продажі; подальше зростання закриття дозволяє перевірити цю гіпотезу.",
          "en": "On bar 4 volume triples, while the decline in closing price slows from 4 to 1. Buyers may be absorbing sales; the next higher close provides an observation to check the hypothesis."
        },
        "volume": [
          100,
          200,
          300,
          900,
          700
        ]
      }
    ]
  },
  "trading-indicators": {
    "title": {
      "ru": "Выбор индикатора по задаче",
      "uk": "Вибір індикатора за завданням",
      "en": "Selecting an indicator for a task"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              101,
              105,
              102,
              107,
              110
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Цена движется вверх, но внутри импульса есть откаты. Нужно сгладить последовательность закрытий, чтобы сравнивать направление средней.",
          "uk": "Ціна рухається вгору, але всередині імпульсу є відкати. Потрібно згладити послідовність закриттів, щоб зіставляти напрямок середньої.",
          "en": "Price is moving upward with pullbacks. You want to smooth closes and compare the average's direction."
        },
        "question": {
          "ru": "Какой инструмент подходит для этой задачи?",
          "uk": "Який інструмент підходить для цього завдання?",
          "en": "Which tool suits this task?"
        },
        "options": [
          {
            "ru": "ATR",
            "uk": "ATR",
            "en": "ATR"
          },
          {
            "ru": "RSI",
            "uk": "RSI",
            "en": "RSI"
          },
          {
            "ru": "SMA",
            "uk": "SMA",
            "en": "SMA"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "SMA усредняет закрытия за выбранное число баров. ATR оценивает размах колебаний, RSI — относительную силу недавних движений.",
          "uk": "SMA усереднює закриття за вибрану кількість барів. ATR оцінює розмах коливань, RSI — відносну силу нещодавніх рухів.",
          "en": "SMA averages closes across a chosen window. ATR measures trading range and RSI describes the relative strength of recent moves."
        }
      },
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "1",
          "2",
          "3",
          "4"
        ],
        "series": [
          {
            "label": {
              "ru": "Открытие",
              "uk": "Відкриття",
              "en": "Open"
            },
            "values": [
              100,
              102,
              105,
              103
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Максимум",
              "uk": "Максимум",
              "en": "High"
            },
            "values": [
              103,
              106,
              111,
              109
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Минимум",
              "uk": "Мінімум",
              "en": "Low"
            },
            "values": [
              99,
              101,
              101,
              96
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Закрытие",
              "uk": "Закриття",
              "en": "Close"
            },
            "values": [
              102,
              105,
              103,
              100
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "На последних свечах увеличился размах колебаний. Нужно оценивать его с учётом возможных гэпов.",
          "uk": "На останніх свічках збільшився розмах коливань. Потрібно оцінювати його з урахуванням можливих гепів.",
          "en": "The latest candles have wider ranges. You want to assess range while accounting for possible gaps."
        },
        "question": {
          "ru": "Какой показатель выбран под эту задачу?",
          "uk": "Який показник вибрано для цього завдання?",
          "en": "Which indicator fits this task?"
        },
        "options": [
          {
            "ru": "ATR",
            "uk": "ATR",
            "en": "ATR"
          },
          {
            "ru": "MACD",
            "uk": "MACD",
            "en": "MACD"
          },
          {
            "ru": "VWAP",
            "uk": "VWAP",
            "en": "VWAP"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "ATR усредняет истинные диапазоны, в которых учитываются разрывы относительно предыдущего закрытия. MACD сравнивает EMA, VWAP взвешивает цену по объёму.",
          "uk": "ATR усереднює істинні діапазони, у яких враховуються розриви від попереднього закриття. MACD порівнює EMA, VWAP зважує ціну за обсягом.",
          "en": "ATR averages true ranges, which account for gaps from the previous close. MACD compares EMAs, and VWAP weights price by volume."
        },
        "candles": true
      }
    ]
  }
} satisfies Record<string,ArticlePractice>;
const allPractices={...practiceData,...secondPractices,...thirdPractices,...fourthPractices};
export type ArticlePracticeKey=keyof typeof allPractices;
export const articlePractices:Record<ArticlePracticeKey,ArticlePractice>=allPractices;
