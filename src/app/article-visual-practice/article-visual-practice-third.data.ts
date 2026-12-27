import type { ArticlePractice } from './article-visual-practice.data';
export const thirdPractices={
  "bitcoin-dominance": {
    "title": {
      "ru": "Доля BTC в капитализации рынка",
      "uk": "Частка BTC у капіталізації ринку",
      "en": "BTC share of market capitalization"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Капитализация, млрд $",
          "uk": "Капіталізація, млрд $",
          "en": "Market capitalization, $bn"
        },
        "labels": [
          "BTC",
          "ALT",
          "TOTAL"
        ],
        "series": [
          {
            "label": {
              "ru": "Капитализация",
              "uk": "Капіталізація",
              "en": "Market cap"
            },
            "values": [
              600,
              400,
              1000
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебный рынок: капитализация BTC — 600 млрд $, остальных монет — 400 млрд $. Данные на один момент из одного источника.",
          "uk": "Навчальний ринок: капіталізація BTC — 600 млрд $, решти монет — 400 млрд $. Дані на один момент з одного джерела.",
          "en": "Illustrative market: BTC market cap $600bn, other coins $400bn. Data are from one source at one time."
        },
        "question": {
          "ru": "Чему равна доминация BTC?",
          "uk": "Чому дорівнює домінація BTC?",
          "en": "What is BTC dominance?"
        },
        "options": [
          {
            "ru": "40%",
            "uk": "40%",
            "en": "40%"
          },
          {
            "ru": "60%",
            "uk": "60%",
            "en": "60%"
          },
          {
            "ru": "150%",
            "uk": "150%",
            "en": "150%"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "600 / (600+400) × 100% = 60%. В знаменатель входит капитализация самого Bitcoin.",
          "uk": "600 / (600+400) × 100% = 60%. У знаменник входить капіталізація самого Bitcoin.",
          "en": "600/(600+400)×100%=60%. Bitcoin itself is included in the denominator."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Изменение капитализации, млрд $",
          "uk": "Зміна капіталізації, млрд $",
          "en": "Market capitalization change, $bn"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "BTC",
              "uk": "BTC",
              "en": "BTC"
            },
            "values": [
              600,
              540
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "ALT",
              "uk": "ALT",
              "en": "ALT"
            },
            "values": [
              400,
              260
            ],
            "color": "#16865e",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В момент A капитализация Bitcoin — 600 млрд $, остальных — 400. В момент B — 540 и 260 млрд $ соответственно.",
          "uk": "У момент A капіталізація Bitcoin — 600 млрд $, решти — 400. У момент B — 540 і 260 млрд $ відповідно.",
          "en": "At time A Bitcoin market cap is $600bn and others $400bn. At time B they are $540bn and $260bn respectively."
        },
        "question": {
          "ru": "Что произошло с доминацией BTC?",
          "uk": "Що сталося з домінацією BTC?",
          "en": "What happened to BTC dominance?"
        },
        "options": [
          {
            "ru": "Уменьшилась, потому что капитализация BTC снизилась",
            "uk": "Зменшилася, бо капіталізація BTC знизилася",
            "en": "It fell because BTC market cap declined"
          },
          {
            "ru": "Осталась 60%",
            "uk": "Залишилася 60%",
            "en": "It stayed at 60%"
          },
          {
            "ru": "Выросла до 67,5%, несмотря на снижение капитализации BTC",
            "uk": "Зросла до 67,5%, попри зниження капіталізації BTC",
            "en": "It rose to 67.5% despite BTC market cap falling"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "540 / (540+260) = 67,5%. Остальной рынок сократился сильнее в относительных величинах, поэтому доля Bitcoin выросла.",
          "uk": "540 / (540+260) = 67,5%. Решта ринку скоротилася сильніше у відносних величинах, тому частка Bitcoin зросла.",
          "en": "540/(540+260)=67.5%. The rest of the market declined more in relative terms, so Bitcoin's share rose."
        }
      }
    ]
  },
  "crypto-arbitrage": {
    "title": {
      "ru": "Арбитраж после расходов",
      "uk": "Арбітраж після витрат",
      "en": "Arbitrage after costs"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Котировки двух площадок",
          "uk": "Котирування двох майданчиків",
          "en": "Quotes on two venues"
        },
        "labels": [
          "A",
          "B"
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
              101.5
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Деньги и монеты заранее размещены. Покупка 10 монет по 100 $ на A, одновременная продажа 10 по 101,50 $ на B. Общие комиссии 4 $, восстановление остатков 1 $. Предположим полное исполнение по этим ценам.",
          "uk": "Гроші й монети розміщено заздалегідь. Купівля 10 монет за 100 $ на A, одночасний продаж 10 за 101,50 $ на B. Загальні комісії 4 $, відновлення залишків 1 $. Припустимо повне виконання за цими цінами.",
          "en": "Funds and coins are pre-positioned. Buy 10 at $100 on A and sell 10 at $101.50 on B simultaneously. Total fees $4, rebalancing $1. Assume both orders fully execute at these prices."
        },
        "question": {
          "ru": "Каков результат после указанных расходов до налогов?",
          "uk": "Який результат після вказаних витрат до податків?",
          "en": "What is the result after the stated costs, before taxes?"
        },
        "options": [
          {
            "ru": "10 $",
            "uk": "10 $",
            "en": "$10"
          },
          {
            "ru": "15 $",
            "uk": "15 $",
            "en": "$15"
          },
          {
            "ru": "5 $",
            "uk": "5 $",
            "en": "$5"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "10×(101,50−100)=15 $. После 4 $ комиссий и 1 $ восстановления остатков остаётся 10 $.",
          "uk": "10×(101,50−100)=15 $. Після 4 $ комісій та 1 $ відновлення залишків залишається 10 $.",
          "en": "10×(101.50−100)=$15. After $4 in fees and $1 to rebalance, $10 remains."
        }
      },
      {
        "chartTitle": {
          "ru": "Исполнение и закрытие остатка",
          "uk": "Виконання та закриття залишку",
          "en": "Execution and closing the residual position"
        },
        "labels": [
          "A",
          "B",
          "C"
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
              101.5,
              99
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Купили 10 монет по 100 $ (A). На второй площадке удалось продать только 6 по 101,50 $ (B). Оставшиеся 4 проданы по 99 $ (C). Все расходы на исполнение и восстановление остатков — 5 $.",
          "uk": "Купили 10 монет за 100 $ (A). На другому майданчику вдалося продати лише 6 за 101,50 $ (B). Решту 4 продано за 99 $ (C). Усі витрати на виконання й відновлення залишків — 5 $.",
          "en": "Bought 10 at $100 (A). Only 6 sold at $101.50 on the second venue (B). Closed the remaining 4 at $99 (C). Total execution and rebalancing costs $5."
        },
        "question": {
          "ru": "Чему равен итог этой связки?",
          "uk": "Чому дорівнює підсумок цієї зв’язки?",
          "en": "What is the final result of this sequence?"
        },
        "options": [
          {
            "ru": "10 $",
            "uk": "10 $",
            "en": "$10"
          },
          {
            "ru": "0 $",
            "uk": "0 $",
            "en": "$0"
          },
          {
            "ru": "5 $",
            "uk": "5 $",
            "en": "$5"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "6×1,50=9 $, четыре оставшиеся монеты дали −4 $. До затрат +5 $, после затрат 0 $. Неполное исполнение изменило исходный расчёт.",
          "uk": "6×1,50=9 $, чотири решта монет дали −4 $. До витрат +5 $, після витрат 0 $. Неповне виконання змінило початковий розрахунок.",
          "en": "6×1.50=$9, the remaining four lose $4. Gross $5, net $0 after costs. Partial execution changed the original calculation."
        }
      }
    ]
  },
  "crypto-staking": {
    "title": {
      "ru": "Награда и денежный результат стейкинга",
      "uk": "Винагорода та грошовий результат стейкінгу",
      "en": "Staking rewards and cash result"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Стоимость позиции в долларах",
          "uk": "Вартість позиції в доларах",
          "en": "Position value in dollars"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              1000,
              840
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "100 монет куплены по 10 $. За период начислено 5 монет после комиссии оператора. К доступному выходу монета стоит 8 $.",
          "uk": "100 монет куплено за 10 $. За період нараховано 5 монет після комісії оператора. На момент доступного виходу монета коштує 8 $.",
          "en": "100 coins were bought at $10. Five coins were received over the period after operator fees. At the available exit, the coin is worth $8."
        },
        "question": {
          "ru": "Каков результат в долларах до прочих расходов?",
          "uk": "Який результат у доларах до інших витрат?",
          "en": "What is the dollar result before other costs?"
        },
        "options": [
          {
            "ru": "+50 $",
            "uk": "+50 $",
            "en": "+$50"
          },
          {
            "ru": "−200 $",
            "uk": "−200 $",
            "en": "−$200"
          },
          {
            "ru": "−160 $",
            "uk": "−160 $",
            "en": "−$160"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Итоговое количество 105 монет × 8 $ = 840 $. Первоначально вложено 1000 $. Денежный результат −160 $, хотя монет стало больше.",
          "uk": "Підсумкова кількість 105 монет × 8 $ = 840 $. Спочатку вкладено 1000 $. Грошовий результат −160 $, хоча монет стало більше.",
          "en": "105 coins × $8 = $840. Initial cost $1,000. The cash result is −$160 although the number of coins increased."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Количество монет при двух способах начисления",
          "uk": "Кількість монет за двох способів нарахування",
          "en": "Coin balance under two reward methods"
        },
        "labels": [
          "0",
          "3",
          "6",
          "9",
          "12"
        ],
        "series": [
          {
            "label": {
              "ru": "A: Без реинвестирования",
              "uk": "A: Без реінвестування",
              "en": "A: Without compounding"
            },
            "values": [
              100,
              103,
              106,
              109,
              112
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "B: С ежемесячным реинвестированием",
              "uk": "B: З щомісячним реінвестуванням",
              "en": "B: With monthly compounding"
            },
            "values": [
              100,
              103.03,
              106.15,
              109.37,
              112.68
            ],
            "color": "#16865e",
            "dashed": false,
            "revealLast": 1
          }
        ],
        "description": {
          "ru": "Условные 100 монет, постоянный номинальный APR 12% в год, начисление 1% в месяц, без комиссий. A — награды не реинвестируют; B — ежемесячно добавляют к базе. По горизонтали месяцы.",
          "uk": "Умовні 100 монет, постійний номінальний APR 12% на рік, нарахування 1% на місяць, без комісій. A — нагороди не реінвестують; B — щомісяця додають до бази. По горизонталі місяці.",
          "en": "Hypothetical 100 coins, constant nominal annual APR 12%, 1% per month, no fees. A does not compound rewards; B adds them to principal monthly. Horizontal axis is months."
        },
        "question": {
          "ru": "Каков приблизительный годовой прирост количества при B?",
          "uk": "Який приблизний річний приріст кількості за B?",
          "en": "What is the approximate annual coin growth under B?"
        },
        "options": [
          {
            "ru": "12,68%",
            "uk": "12,68%",
            "en": "12.68%"
          },
          {
            "ru": "1%",
            "uk": "1%",
            "en": "1%"
          },
          {
            "ru": "12%",
            "uk": "12%",
            "en": "12%"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "100×1,01¹²≈112,68 монеты. При этих допущениях APY ≈12,68%, а без реинвестирования прирост 12%. Это пример расчёта, а не обещанная ставка сети или сервиса.",
          "uk": "100×1,01¹²≈112,68 монети. За цих припущень APY ≈12,68%, а без реінвестування приріст 12%. Це приклад розрахунку, а не обіцяна ставка мережі чи сервісу.",
          "en": "100×1.01¹²≈112.68 coins. Under these assumptions APY is about 12.68%, versus 12% without compounding. This is a calculation example, not a promised network or service rate."
        }
      }
    ]
  },
  "tokenomics": {
    "title": {
      "ru": "Капитализация, FDV и разблокировка",
      "uk": "Капіталізація, FDV і розблокування",
      "en": "Market cap, FDV and unlocks"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Три вида предложения, млн токенов",
          "uk": "Три види пропозиції, млн токенів",
          "en": "Three supply measures, million tokens"
        },
        "labels": [
          "A",
          "B",
          "C"
        ],
        "series": [
          {
            "label": {
              "ru": "Количество",
              "uk": "Кількість",
              "en": "Quantity"
            },
            "values": [
              10,
              60,
              100
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Цена условного токена 2 $. A — в обращении 10 млн, B — всего выпущено 60 млн, C — максимальный выпуск 100 млн. Для FDV в упражнении используем максимум.",
          "uk": "Ціна умовного токена 2 $. A — в обігу 10 млн, B — всього випущено 60 млн, C — максимальний випуск 100 млн. Для FDV у вправі використовуємо максимум.",
          "en": "Hypothetical token price $2. A: circulating supply 10m, B: total issued 60m, C: max supply 100m. For FDV this exercise uses maximum supply."
        },
        "question": {
          "ru": "Каковы текущая капитализация и FDV?",
          "uk": "Які поточна капіталізація та FDV?",
          "en": "What are current market cap and FDV?"
        },
        "options": [
          {
            "ru": "120 млн и 200 млн $",
            "uk": "120 млн і 200 млн $",
            "en": "$120m and $200m"
          },
          {
            "ru": "20 млн и 200 млн $",
            "uk": "20 млн і 200 млн $",
            "en": "$20m and $200m"
          },
          {
            "ru": "200 млн и 20 млн $",
            "uk": "200 млн і 20 млн $",
            "en": "$200m and $20m"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "2×10 млн=20 млн $ обращающейся капитализации. FDV при максимальном выпуске: 2×100 млн=200 млн $. Выбор количества принципиально меняет оценку.",
          "uk": "2×10 млн=20 млн $ капіталізації в обігу. FDV за максимального випуску: 2×100 млн=200 млн $. Вибір кількості принципово змінює оцінку.",
          "en": "2×10m=$20m circulating market cap. Maximum-supply FDV: 2×100m=$200m. The chosen supply measure changes the valuation."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Обращение и ближайшая порция разблокировки",
          "uk": "Обіг і найближча порція розблокування",
          "en": "Circulating supply and upcoming unlock"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Токены, млн",
              "uk": "Токени, млн",
              "en": "Tokens, millions"
            },
            "values": [
              20,
              3
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В обращении 20 млн токенов (A). В очередной дате вестинга предусмотрено разблокировать 3 млн (B). Сопоставьте эту порцию с текущим обращением.",
          "uk": "В обігу 20 млн токенів (A). На чергову дату вестингу передбачено розблокувати 3 млн (B). Зіставте цю порцію з поточним обігом.",
          "en": "Circulating supply is 20m tokens (A). An upcoming vesting date schedules 3m to unlock (B). Compare that portion with current circulating supply."
        },
        "question": {
          "ru": "Каков размер порции относительно текущего обращения?",
          "uk": "Який розмір порції відносно поточного обігу?",
          "en": "How large is the unlock relative to current circulating supply?"
        },
        "options": [
          {
            "ru": "3%",
            "uk": "3%",
            "en": "3%"
          },
          {
            "ru": "23%",
            "uk": "23%",
            "en": "23%"
          },
          {
            "ru": "15%",
            "uk": "15%",
            "en": "15%"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "3 / 20 ×100%=15%. Это размер разблокируемой порции относительно обращения до события. При проверке учитывайте получателей и условия продажи, а не делайте вывод о цене только по дате.",
          "uk": "3 / 20 ×100%=15%. Це розмір порції, що розблоковується, відносно обігу до події. Під час перевірки враховуйте одержувачів і умови продажу, а не робіть висновок про ціну лише за датою.",
          "en": "3/20×100%=15%. This is the unlock size relative to pre-event circulation. Examine recipients and selling conditions rather than inferring price from the date alone."
        },
        "bar": true
      }
    ]
  },
  "stablecoins-tether": {
    "title": {
      "ru": "Цена стейблкоина и фактическое получение денег",
      "uk": "Ціна стейблкоїна та фактичне отримання грошей",
      "en": "Stablecoin price and cash received"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Изменение доступной цены продажи",
          "uk": "Зміна доступної ціни продажу",
          "en": "Change in available sell price"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              1,
              0.97
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебная покупка 1000 токенов по 1 $. Затем доступная цена продажи 0,97 $. Предположим полное исполнение по указанной цене, без расходов.",
          "uk": "Навчальна купівля 1000 токенів за 1 $. Потім доступна ціна продажу 0,97 $. Припустимо повне виконання за вказаною ціною, без витрат.",
          "en": "Illustrative purchase of 1,000 tokens at $1. Later the available sell price is $0.97. Assume full execution at that price, without costs."
        },
        "question": {
          "ru": "Сколько денег получится при продаже всех токенов?",
          "uk": "Скільки грошей вийде при продажу всіх токенів?",
          "en": "How much cash is received if all tokens are sold?"
        },
        "options": [
          {
            "ru": "1000 $",
            "uk": "1000 $",
            "en": "$1,000"
          },
          {
            "ru": "970 $",
            "uk": "970 $",
            "en": "$970"
          },
          {
            "ru": "1030 $",
            "uk": "1030 $",
            "en": "$1,030"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "1000×0,97=970 $. Денежный результат −30 $ относительно покупки. Рыночная цена продажи отличается от номинала.",
          "uk": "1000×0,97=970 $. Грошовий результат −30 $ відносно купівлі. Ринкова ціна продажу відрізняється від номіналу.",
          "en": "1,000×0.97=$970. The cash result is −$30 relative to purchase. The market sale price differs from par."
        }
      },
      {
        "chartTitle": {
          "ru": "Валовые суммы двух доступных способов выхода",
          "uk": "Валові суми двох доступних способів виходу",
          "en": "Gross amounts from two available exit methods"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              990,
              1000
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Условный пример: можно продать 1000 токенов по 0,99 $ (A), заплатив 2 $ расходов, или доступно погашение по 1 $ (B), с расходами 15 $. Оба варианта полностью исполнимы на этих допущениях.",
          "uk": "Умовний приклад: можна продати 1000 токенів за 0,99 $ (A), сплативши 2 $ витрат, або доступне погашення за 1 $ (B), із витратами 15 $. Обидва варіанти повністю виконувані за цих припущень.",
          "en": "Hypothetical example: sell 1,000 tokens at $0.99 (A), with $2 costs, or redeem at $1 (B), with $15 costs. Both paths are fully available under these assumptions."
        },
        "question": {
          "ru": "В каком варианте чистая полученная сумма больше?",
          "uk": "У якому варіанті чиста отримана сума більша?",
          "en": "Which option produces more net cash?"
        },
        "options": [
          {
            "ru": "A: 988 $ против 985 $",
            "uk": "A: 988 $ проти 985 $",
            "en": "A: $988 versus $985"
          },
          {
            "ru": "B: ровно 1000 $",
            "uk": "B: рівно 1000 $",
            "en": "B: exactly $1,000"
          },
          {
            "ru": "Обе суммы равны 990 $",
            "uk": "Обидві суми дорівнюють 990 $",
            "en": "Both equal $990"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "A: 990−2=988 $. B: 1000−15=985 $. В этом примере номинал не определяет чистый итог; при реальной проверке учитывают доступность погашения и все расходы.",
          "uk": "A: 990−2=988 $. B: 1000−15=985 $. У цьому прикладі номінал не визначає чистий підсумок; при реальній перевірці враховують доступність погашення й усі витрати.",
          "en": "A: $990−$2=$988. B: $1,000−$15=$985. In this example par does not determine net proceeds; verify actual redemption eligibility and costs."
        }
      }
    ]
  },
  "derivatives-futures-spot": {
    "title": {
      "ru": "Спот и фьючерс: результат и обеспечение",
      "uk": "Спот і ф’ючерс: результат та забезпечення",
      "en": "Spot and futures: P&L and margin"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Цена актива",
          "uk": "Ціна активу",
          "en": "Asset price"
        },
        "labels": [
          "A",
          "B"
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
              95
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Спот: 10 единиц по 100 $ без кредита, стоимость 1000 $. Линейный фьючерс: позиция на те же 10 единиц с обеспечением 200 $. Обе котировки снизились до 95 $. Без расходов и ликвидации.",
          "uk": "Спот: 10 одиниць за 100 $ без кредиту, вартість 1000 $. Лінійний ф’ючерс: позиція на ті самі 10 одиниць із забезпеченням 200 $. Обидва котирування знизилися до 95 $. Без витрат і ліквідації.",
          "en": "Spot: 10 units at $100 without borrowing, value $1,000. Linear futures: same 10-unit exposure with $200 margin. Both quotes fall to $95. Ignore costs and liquidation."
        },
        "question": {
          "ru": "Каков денежный убыток по каждой длинной позиции?",
          "uk": "Який грошовий збиток за кожною довгою позицією?",
          "en": "What is the cash loss on each long position?"
        },
        "options": [
          {
            "ru": "Спот −50 $, фьючерс −250 $",
            "uk": "Спот −50 $, ф’ючерс −250 $",
            "en": "Spot −$50, futures −$250"
          },
          {
            "ru": "В обеих −50 $",
            "uk": "В обох −50 $",
            "en": "Both −$50"
          },
          {
            "ru": "Спот −5 $, фьючерс −50 $",
            "uk": "Спот −5 $, ф’ючерс −50 $",
            "en": "Spot −$5, futures −$50"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "(95−100)×10=−50 $ в обеих позициях. Это 5% от полной стоимости 1000 $, но 25% от внесённого обеспечения 200 $ по фьючерсу.",
          "uk": "(95−100)×10=−50 $ в обох позиціях. Це 5% від повної вартості 1000 $, але 25% від внесеного забезпечення 200 $ за ф’ючерсом.",
          "en": "(95−100)×10=−$50 in both positions: 5% of the $1,000 notional, but 25% of $200 futures margin."
        }
      },
      {
        "chartTitle": {
          "ru": "Движение цены бессрочного контракта",
          "uk": "Рух ціни безстрокового контракту",
          "en": "Perpetual contract price move"
        },
        "labels": [
          "A",
          "B"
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
              102
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебная длинная позиция в линейном бессрочном контракте на 10 единиц: вход 100 $, выход 102 $. За время удержания условный платёж фандинга списал 3 $. Других расходов нет.",
          "uk": "Навчальна довга позиція в лінійному безстроковому контракті на 10 одиниць: вхід 100 $, вихід 102 $. За час утримання умовний платіж фандингу списав 3 $. Інших витрат немає.",
          "en": "Practice long in a linear perpetual contract for 10 units: entry $100, exit $102. A hypothetical funding payment charged $3 during holding. No other costs."
        },
        "question": {
          "ru": "Чему равен результат после платежа?",
          "uk": "Чому дорівнює результат після платежу?",
          "en": "What is the result after the payment?"
        },
        "options": [
          {
            "ru": "23 $",
            "uk": "23 $",
            "en": "$23"
          },
          {
            "ru": "20 $",
            "uk": "20 $",
            "en": "$20"
          },
          {
            "ru": "17 $",
            "uk": "17 $",
            "en": "$17"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "10×(102−100)=20 $. После списания фандинга остаётся 17 $. Фактические знак и величина фандинга зависят от ставки и правил контракта.",
          "uk": "10×(102−100)=20 $. Після списання фандингу залишається 17 $. Фактичний знак і величина фандингу залежать від ставки й правил контракту.",
          "en": "10×(102−100)=$20. After the $3 funding charge, $17 remains. Actual funding sign and amount depend on the rate and contract rules."
        }
      }
    ]
  },
  "holding-trades-overnight-and-over-the-weekend": {
    "title": {
      "ru": "Перенос позиции и гэп",
      "uk": "Перенесення позиції та геп",
      "en": "Holding a position across a gap"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Цена покупки, пятницы и понедельника",
          "uk": "Ціна купівлі, п’ятниці та понеділка",
          "en": "Entry, Friday and Monday prices"
        },
        "labels": [
          "A",
          "B",
          "C"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              48,
              50,
              46
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Купили 12 акций по 48 $ (A). В пятницу по 50 $ (B) продали 6, оставшиеся 6 в понедельник по 46 $ (C). Без комиссий.",
          "uk": "Купили 12 акцій за 48 $ (A). У п’ятницю за 50 $ (B) продали 6, решту 6 у понеділок за 46 $ (C). Без комісій.",
          "en": "Bought 12 shares at $48 (A). Sold 6 on Friday at $50 (B), the remaining 6 on Monday at $46 (C). Ignore fees."
        },
        "question": {
          "ru": "Каков общий результат сделки?",
          "uk": "Який загальний результат угоди?",
          "en": "What is the result of the whole trade?"
        },
        "options": [
          {
            "ru": "0 $",
            "uk": "0 $",
            "en": "$0"
          },
          {
            "ru": "−24 $",
            "uk": "−24 $",
            "en": "−$24"
          },
          {
            "ru": "+12 $",
            "uk": "+12 $",
            "en": "+$12"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Продажа в пятницу принесла 6×2=12 $, в понедельник потеряно 6×2=12 $. Итог 0 $ до расходов.",
          "uk": "Продаж у п’ятницю приніс 6×2=12 $, у понеділок втрачено 6×2=12 $. Підсумок 0 $ до витрат.",
          "en": "Friday realizes 6×$2=$12, Monday loses 6×$2=$12. Net $0 before costs."
        }
      },
      {
        "chartTitle": {
          "ru": "Гэп через уровень стопа",
          "uk": "Геп через рівень стопа",
          "en": "Gap through a stop level"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена",
              "uk": "Ціна",
              "en": "Price"
            },
            "values": [
              50,
              46
            ],
            "color": "#087fba",
            "dashed": false,
            "pointsOnly": true
          },
          {
            "label": {
              "ru": "Стоп-продажа",
              "uk": "Стоп-продаж",
              "en": "Sell stop"
            },
            "values": [
              49,
              49
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "В пятницу закрытие 50 $. В понедельник первая доступная цена — 46 $. Действующий обычный стоп-продажа на 49 $ срабатывает с открытия, и по условию примера все 12 акций исполняются по 46 $. Покупка была по 48 $.",
          "uk": "У п’ятницю закриття 50 $. У понеділок перша доступна ціна — 46 $. Чинний звичайний стоп-продаж на 49 $ спрацьовує з відкриття, і за умовою прикладу всі 12 акцій виконуються за 46 $. Купівля була за 48 $.",
          "en": "Friday close $50. First available Monday price $46. A valid ordinary sell stop at $49 triggers at the open, and all 12 shares execute at $46 under the exercise assumption. Entry was $48."
        },
        "question": {
          "ru": "Каков фактический результат при таком исполнении?",
          "uk": "Який фактичний результат за такого виконання?",
          "en": "What is the actual result at that fill?"
        },
        "options": [
          {
            "ru": "+12 $ по стоп-цене 49",
            "uk": "+12 $ за стоп-ціною 49",
            "en": "+$12 at the $49 stop price"
          },
          {
            "ru": "0 $",
            "uk": "0 $",
            "en": "$0"
          },
          {
            "ru": "−24 $ по цене исполнения 46",
            "uk": "−24 $ за ціною виконання 46",
            "en": "−$24 at the $46 execution price"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "12×(46−48)=−24 $. Стоп запускает рыночную заявку: при гэпе нужно различать цену срабатывания и цену исполнения.",
          "uk": "12×(46−48)=−24 $. Стоп запускає ринкову заявку: при гепі потрібно розрізняти ціну спрацьовування й ціну виконання.",
          "en": "12×(46−48)=−$24. The stop triggers a market order; a gap illustrates the difference between the trigger and actual fill."
        }
      }
    ]
  },
  "can-you-lose-more-than-you-invest-in-trading": {
    "title": {
      "ru": "Маржинальный счёт после резкого падения",
      "uk": "Маржинальний рахунок після різкого падіння",
      "en": "Margin account after a sharp fall"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Стоимость акций и сумма займа",
          "uk": "Вартість акцій та сума позики",
          "en": "Share value and loan amount"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Стоимость акций ($)",
              "uk": "Вартість акцій ($)",
              "en": "Share value ($)"
            },
            "values": [
              4000,
              1600
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Заём ($)",
              "uk": "Позика ($)",
              "en": "Loan ($)"
            },
            "values": [
              2000,
              2000
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "На счёт внесли 2000 $, ещё 2000 $ заняли. Купили 100 акций по 40 $. После гэпа все акции проданы по 16 $. Без процентов, комиссий и защиты от отрицательного баланса в этом условном примере.",
          "uk": "На рахунок внесли 2000 $, ще 2000 $ позичили. Купили 100 акцій за 40 $. Після гепу всі акції продано за 16 $. Без відсотків, комісій та захисту від від’ємного балансу в цьому умовному прикладі.",
          "en": "Deposited $2,000 and borrowed another $2,000. Bought 100 shares at $40. After a gap all execute at $16. Ignore interest and fees; assume no negative balance protection in this example."
        },
        "question": {
          "ru": "Выручка от продажи акций направлена на возврат займа. Каков итоговый баланс счёта?",
          "uk": "Виручку від продажу акцій спрямовано на повернення позики. Який підсумковий баланс рахунку?",
          "en": "Sale proceeds are applied to repaying the loan. What is the final account balance?"
        },
        "options": [
          {
            "ru": "400 $ собственных средств",
            "uk": "400 $ власних коштів",
            "en": "$400 of own funds"
          },
          {
            "ru": "−400 $: выручки не хватило для возврата займа",
            "uk": "−400 $: виручки не вистачило для повернення позики",
            "en": "−$400: sale proceeds did not cover the loan"
          },
          {
            "ru": "0 $, долг автоматически исчез",
            "uk": "0 $, борг автоматично зник",
            "en": "$0, the debt automatically disappeared"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "100×16=1600 $. Заём 2000 $, разница −400 $. В данном примере денежный убыток 2400 $ превысил исходные собственные средства 2000 $.",
          "uk": "100×16=1600 $. Позика 2000 $, різниця −400 $. У цьому прикладі грошовий збиток 2400 $ перевищив початкові власні кошти 2000 $.",
          "en": "100×16=$1,600. The loan is $2,000, leaving −$400. Here the $2,400 loss exceeds the initial $2,000 of own funds."
        }
      },
      {
        "chartTitle": {
          "ru": "Выручка от продажи 100 акций",
          "uk": "Виручка від продажу 100 акцій",
          "en": "Proceeds from selling 100 shares"
        },
        "labels": [
          "16",
          "20",
          "25"
        ],
        "series": [
          {
            "label": {
              "ru": "Выручка ($)",
              "uk": "Виручка ($)",
              "en": "Proceeds ($)"
            },
            "values": [
              1600,
              2000,
              2500
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Заём ($)",
              "uk": "Позика ($)",
              "en": "Loan ($)"
            },
            "values": [
              2000,
              2000,
              2000
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "В том же учебном счёте 100 акций и непогашенный заём 2000 $. По горизонтали — цена продажи акций; расходы не учитываем.",
          "uk": "На тому самому навчальному рахунку 100 акцій і непогашена позика 2000 $. По горизонталі — ціна продажу акцій; витрати не враховуємо.",
          "en": "The same practice account holds 100 shares and owes a $2,000 loan. Horizontal axis is the selling price; ignore costs."
        },
        "question": {
          "ru": "При какой цене выручка ровно покрывает сумму займа?",
          "uk": "За якої ціни виручка рівно покриває суму позики?",
          "en": "At which price do proceeds exactly cover the loan?"
        },
        "options": [
          {
            "ru": "20 $",
            "uk": "20 $",
            "en": "$20"
          },
          {
            "ru": "16 $",
            "uk": "16 $",
            "en": "$16"
          },
          {
            "ru": "25 $",
            "uk": "25 $",
            "en": "$25"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "2000 / 100=20 $ за акцию. При такой цене собственные средства исчерпаны, но выручки ровно хватает на заём при заданных допущениях.",
          "uk": "2000 / 100=20 $ за акцію. За такої ціни власні кошти вичерпано, але виручки рівно вистачає на позику за заданих припущень.",
          "en": "$2,000/100=$20 per share. At that price own equity is exhausted, but proceeds exactly repay the loan under the stated assumptions."
        }
      }
    ]
  },
  "is-there-a-trading-strategy-that-never-loses": {
    "title": {
      "ru": "Винрейт и итог всех сделок",
      "uk": "Вінрейт і підсумок усіх угод",
      "en": "Win rate and the full trade result"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Десять результатов после расходов",
          "uk": "Десять результатів після витрат",
          "en": "Ten net trade results"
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
          "9",
          "10"
        ],
        "series": [
          {
            "label": {
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              9,
              9,
              9,
              9,
              9,
              9,
              9,
              9,
              9,
              -91
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Первый учебный отчёт: девять сделок по +9 $, десятая −91 $, все после комиссий.",
          "uk": "Перший навчальний звіт: дев’ять угод по +9 $, десята −91 $, усі після комісій.",
          "en": "First practice report: nine trades at +$9 and a tenth at −$91, all after commissions."
        },
        "question": {
          "ru": "Каков полный результат при винрейте 90%?",
          "uk": "Який повний результат за вінрейту 90%?",
          "en": "What is the full result with a 90% win rate?"
        },
        "options": [
          {
            "ru": "+81 $",
            "uk": "+81 $",
            "en": "+$81"
          },
          {
            "ru": "+9 $",
            "uk": "+9 $",
            "en": "+$9"
          },
          {
            "ru": "−10 $",
            "uk": "−10 $",
            "en": "−$10"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "9×9−91 = −10 $. Высокая доля прибыльных сделок не компенсировала размер последнего убытка в этом примере.",
          "uk": "9×9−91 = −10 $. Висока частка прибуткових угод не компенсувала розмір останнього збитку в цьому прикладі.",
          "en": "9×9−91=−$10. In this example the high winning percentage does not offset the size of the final loss."
        }
      },
      {
        "chartTitle": {
          "ru": "Десять результатов второго отчёта",
          "uk": "Десять результатів другого звіту",
          "en": "Ten results from a second report"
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
          "9",
          "10"
        ],
        "series": [
          {
            "label": {
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              15,
              -5,
              -5,
              15,
              -5,
              -5,
              15,
              -5,
              15,
              -5
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Второй учебный отчёт: четыре сделки по +15 $, шесть по −5 $. Все суммы после расходов. Сравните с первым отчётом.",
          "uk": "Другий навчальний звіт: чотири угоди по +15 $, шість по −5 $. Усі суми після витрат. Порівняйте з першим звітом.",
          "en": "Second practice report: four trades at +$15 and six at −$5. All amounts after costs. Compare with the first report."
        },
        "question": {
          "ru": "Каков итог второго отчёта при винрейте 40%?",
          "uk": "Який підсумок другого звіту за вінрейту 40%?",
          "en": "What is the second report's result at a 40% win rate?"
        },
        "options": [
          {
            "ru": "+30 $",
            "uk": "+30 $",
            "en": "+$30"
          },
          {
            "ru": "−20 $",
            "uk": "−20 $",
            "en": "−$20"
          },
          {
            "ru": "+60 $",
            "uk": "+60 $",
            "en": "+$60"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "4×15−6×5=30 $. Для сравнения систем смотрят на размер прибыли и убытков, расходы и полный набор сделок, а не только долю выигравших.",
          "uk": "4×15−6×5=30 $. Для порівняння систем дивляться на розмір прибутків і збитків, витрати й повний набір угод, а не лише частку виграшних.",
          "en": "4×15−6×5=$30. Compare systems using win and loss sizes, costs and the full trade record rather than winning percentage alone."
        }
      }
    ]
  },
  "why-traders-sell-winners-and-hold-losers": {
    "title": {
      "ru": "Одинаковый план при прибыли и убытке",
      "uk": "Однаковий план при прибутку та збитку",
      "en": "Same plan with a gain and a loss"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Две открытые позиции",
          "uk": "Дві відкриті позиції",
          "en": "Two open positions"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Сделка 1",
              "uk": "Угода 1",
              "en": "Trade 1"
            },
            "values": [
              49,
              50
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Сделка 2",
              "uk": "Угода 2",
              "en": "Trade 2"
            },
            "values": [
              51,
              50
            ],
            "color": "#8063a7",
            "dashed": false
          },
          {
            "label": {
              "ru": "Стоп",
              "uk": "Стоп",
              "en": "Stop"
            },
            "values": [
              48,
              48
            ],
            "color": "#ba6443",
            "dashed": true
          },
          {
            "label": {
              "ru": "Цель",
              "uk": "Ціль",
              "en": "Target"
            },
            "values": [
              54,
              54
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Купили по 12 акций в двух отдельных учебных сделках: первая по 49 $, вторая по 51 $. В обоих случаях цена сейчас 50 $. По одному плану продаём только при 48 $ или 54 $; иных условий выхода в примере нет.",
          "uk": "Купили по 12 акцій у двох окремих навчальних угодах: перша за 49 $, друга за 51 $. В обох випадках ціна зараз 50 $. За одним планом продаємо лише при 48 $ або 54 $; інших умов виходу в прикладі немає.",
          "en": "Bought 12 shares in each of two separate practice trades, first at $49 and second at $51. Both are now at $50. The same plan exits only at $48 or $54; no other exit rules apply in this example."
        },
        "question": {
          "ru": "Какой выход предусмотрен планом сейчас?",
          "uk": "Який вихід передбачено планом зараз?",
          "en": "Which exit is required under the plan now?"
        },
        "options": [
          {
            "ru": "Закрыть только прибыльную сделку",
            "uk": "Закрити лише прибуткову угоду",
            "en": "Close only the profitable trade"
          },
          {
            "ru": "Пока ни одну, обе цены находятся между заданными границами",
            "uk": "Поки жодну, обидві ціни знаходяться між заданими межами",
            "en": "Neither yet; both prices are between the stated boundaries"
          },
          {
            "ru": "Закрыть только убыточную сделку",
            "uk": "Закрити лише збиткову угоду",
            "en": "Close only the losing trade"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Первая позиция сейчас +12 $, вторая −12 $. Но 50 $ находится между 48 и 54 $. По условию упражнения знак текущего результата не является сигналом выхода.",
          "uk": "Перша позиція зараз +12 $, друга −12 $. Але 50 $ знаходиться між 48 і 54 $. За умовою вправи знак поточного результату не є сигналом виходу.",
          "en": "The first position is currently +$12, the second −$12. But $50 lies between $48 and $54. Under the exercise plan the sign of open P&L is not an exit signal."
        }
      },
      {
        "chartTitle": {
          "ru": "Два отдельных завершения по плану",
          "uk": "Два окремі завершення за планом",
          "en": "Two separate planned exits"
        },
        "labels": [
          "1",
          "2",
          "3"
        ],
        "series": [
          {
            "label": {
              "ru": "Сделка 1",
              "uk": "Угода 1",
              "en": "Trade 1"
            },
            "values": [
              49,
              50,
              54
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Сделка 2",
              "uk": "Угода 2",
              "en": "Trade 2"
            },
            "values": [
              51,
              50,
              48
            ],
            "color": "#ba6443",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Теперь раскроем два условных продолжения из первой ситуации: первая позиция дошла до цели 54 $, вторая до стопа 48 $. Исполнение по этим ценам, по 12 акций в каждой, без расходов.",
          "uk": "Тепер розкриємо два умовні продовження з першої ситуації: перша позиція досягла цілі 54 $, друга стопа 48 $. Виконання за цими цінами, по 12 акцій у кожній, без витрат.",
          "en": "Now reveal two hypothetical continuations from the first scenario: first trade reaches $54 target, second reaches $48 stop. Execution at those prices, 12 shares each, no costs."
        },
        "question": {
          "ru": "Каковы результаты двух сделок по этому плану?",
          "uk": "Які результати двох угод за цим планом?",
          "en": "What are the two results under this plan?"
        },
        "options": [
          {
            "ru": "+12 $ и −12 $",
            "uk": "+12 $ і −12 $",
            "en": "+$12 and −$12"
          },
          {
            "ru": "+36 $ и −60 $",
            "uk": "+36 $ і −60 $",
            "en": "+$36 and −$60"
          },
          {
            "ru": "+60 $ и −36 $",
            "uk": "+60 $ і −36 $",
            "en": "+$60 and −$36"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Первая: (54−49)×12=+60 $. Вторая: (48−51)×12=−36 $. Обе сделки выполнены по одним правилам, хотя денежные результаты различаются.",
          "uk": "Перша: (54−49)×12=+60 $. Друга: (48−51)×12=−36 $. Обидві угоди виконано за одними правилами, хоча грошові результати різняться.",
          "en": "First: (54−49)×12=+$60. Second: (48−51)×12=−$36. Both followed the same rules despite different cash outcomes."
        }
      }
    ]
  },
  "prop-trading": {
    "title": {
      "ru": "Запас до двух границ убытка",
      "uk": "Запас до двох меж збитку",
      "en": "Remaining room to two loss thresholds"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Текущая equity и две границы",
          "uk": "Поточна equity та дві межі",
          "en": "Current equity and two thresholds"
        },
        "labels": [
          "A",
          "B",
          "C"
        ],
        "series": [
          {
            "label": {
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              10000,
              9700,
              9600
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Условные правила проп-челленджа: текущая equity 10000 $ (A), дневная нижняя граница 9700 $ (B), общая 9600 $ (C). Границы фиксированы до пересчёта; это не условия конкретной фирмы.",
          "uk": "Умовні правила проп-челенджу: поточна equity 10000 $ (A), денна нижня межа 9700 $ (B), загальна 9600 $ (C). Межі фіксовані до перерахунку; це не умови конкретної фірми.",
          "en": "Hypothetical prop challenge rules: current equity $10,000 (A), daily floor $9,700 (B), overall floor $9,600 (C). Floors stay fixed until recalculation; not rules of a particular firm."
        },
        "question": {
          "ru": "Какой запас до ближайшей нижней границы?",
          "uk": "Який запас до найближчої нижньої межі?",
          "en": "What is the remaining room to the nearest lower threshold?"
        },
        "options": [
          {
            "ru": "400 $",
            "uk": "400 $",
            "en": "$400"
          },
          {
            "ru": "300 $",
            "uk": "300 $",
            "en": "$300"
          },
          {
            "ru": "700 $",
            "uk": "700 $",
            "en": "$700"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "До дневной границы 300 $, до общей 400 $. Ближайшая граница определяет запас 300 $. При планировании нужны также расходы и риск проскальзывания.",
          "uk": "До денної межі 300 $, до загальної 400 $. Найближча межа визначає запас 300 $. При плануванні потрібні також витрати та ризик прослизання.",
          "en": "Daily threshold is $300 away, overall $400 away. The nearer threshold leaves $300 of room. Costs and slippage also matter in planning."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Equity после убытка",
          "uk": "Equity після збитку",
          "en": "Equity after a loss"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Equity",
              "uk": "Equity",
              "en": "Equity"
            },
            "values": [
              10000,
              9820
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Дневная граница",
              "uk": "Денна межа",
              "en": "Daily floor"
            },
            "values": [
              9700,
              9700
            ],
            "color": "#ba6443",
            "dashed": true
          },
          {
            "label": {
              "ru": "Общая граница",
              "uk": "Загальна межа",
              "en": "Overall floor"
            },
            "values": [
              9600,
              9600
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "После учебного убытка 180 $ equity равна 9820 $. Обе границы остались неизменными. Следующая идея предполагает потерю 150 $ при стопе до расходов.",
          "uk": "Після навчального збитку 180 $ equity дорівнює 9820 $. Обидві межі залишилися незмінними. Наступна ідея передбачає втрату 150 $ при стопі до витрат.",
          "en": "After a simulated $180 loss, equity is $9,820. Both thresholds are unchanged. A new setup has planned stop loss of $150 before costs."
        },
        "question": {
          "ru": "Проходит ли этот размер риска ограничение ближайшей границы?",
          "uk": "Чи проходить цей розмір ризику обмеження найближчої межі?",
          "en": "Does this planned risk fit the nearest threshold?"
        },
        "options": [
          {
            "ru": "Нет, запас 120 $, а риск 150 $",
            "uk": "Ні, запас 120 $, а ризик 150 $",
            "en": "No, remaining room is $120 versus $150 risk"
          },
          {
            "ru": "Да, потому что общая граница ниже 9700",
            "uk": "Так, бо загальна межа нижче 9700",
            "en": "Yes, because the overall floor is below 9700"
          },
          {
            "ru": "Да, equity больше 150 $",
            "uk": "Так, equity більше 150 $",
            "en": "Yes, equity exceeds $150"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "9820−9700=120 $. При потере 150 $ equity стала бы 9670 $, ниже дневной границы. По условию упражнения такой размер не подходит.",
          "uk": "9820−9700=120 $. При втраті 150 $ equity стала б 9670 $, нижче денної межі. За умовою вправи такий розмір не підходить.",
          "en": "9820−9700=$120. A $150 loss would leave $9,670, below the daily floor. Under the exercise rules, that position size does not fit."
        }
      }
    ]
  },
  "how-to-choose-a-cryptocurrency-for-trading": {
    "title": {
      "ru": "Спред, объём и фактические расходы",
      "uk": "Спред, обсяг і фактичні витрати",
      "en": "Spread, depth and actual costs"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Две пары: Bid и Ask",
          "uk": "Дві пари: Bid та Ask",
          "en": "Two pairs: Bid and Ask"
        },
        "labels": [
          "B",
          "C"
        ],
        "series": [
          {
            "label": {
              "ru": "Bid",
              "uk": "Bid",
              "en": "Bid"
            },
            "values": [
              10,
              10
            ],
            "color": "#16865e",
            "dashed": false
          },
          {
            "label": {
              "ru": "Ask",
              "uk": "Ask",
              "en": "Ask"
            },
            "values": [
              10.08,
              10.01
            ],
            "color": "#ba4b43",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Две условные пары Б и В. Bid обеих 10 USDT, Ask 10,08 и 10,01 соответственно. Для 10 монет предполагаем достаточный объём на лучших ценах, одинаковые комиссии не учитываем.",
          "uk": "Дві умовні пари Б і В. Bid обох 10 USDT, Ask 10,08 і 10,01 відповідно. Для 10 монет припускаємо достатній обсяг за найкращими цінами, однакові комісії не враховуємо.",
          "en": "Two hypothetical pairs B and C. Both bid 10 USDT; asks 10.08 and 10.01. Assume enough quantity at best quotes for 10 coins, ignoring equal commissions."
        },
        "question": {
          "ru": "Где немедленная покупка и продажа 10 монет на спреде обойдётся дешевле?",
          "uk": "Де негайна купівля та продаж 10 монет на спреді коштуватиме менше?",
          "en": "Where is an immediate buy and sell of 10 coins cheaper in spread cost?"
        },
        "options": [
          {
            "ru": "Монета В: 0,10 USDT против 0,80",
            "uk": "Монета В: 0,10 USDT проти 0,80",
            "en": "C: 0.10 USDT versus 0.80"
          },
          {
            "ru": "Монета Б: 0,10 USDT против 0,80",
            "uk": "Монета Б: 0,10 USDT проти 0,80",
            "en": "B: 0.10 USDT versus 0.80"
          },
          {
            "ru": "Расходы одинаковые",
            "uk": "Витрати однакові",
            "en": "Costs are equal"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Б: 10×(10,08−10)=0,80. В: 10×(10,01−10)=0,10 USDT. При достаточном объёме на лучших ценах В дешевле по этому критерию.",
          "uk": "Б: 10×(10,08−10)=0,80. В: 10×(10,01−10)=0,10 USDT. За достатнього обсягу на найкращих цінах В дешевша за цим критерієм.",
          "en": "B: 10×(10.08−10)=0.80. C: 10×(10.01−10)=0.10 USDT. With enough quantity at best quotes, C is cheaper on this measure."
        },
        "localizedLabels": {
          "ru": [
            "Б",
            "В"
          ],
          "uk": [
            "Б",
            "В"
          ],
          "en": [
            "B",
            "C"
          ]
        }
      },
      {
        "chartTitle": {
          "ru": "Полная стоимость покупки 10 монет",
          "uk": "Повна вартість купівлі 10 монет",
          "en": "Full purchase cost for 10 coins"
        },
        "labels": [
          "B",
          "C"
        ],
        "series": [
          {
            "label": {
              "ru": "Покупка (USDT)",
              "uk": "Купівля (USDT)",
              "en": "Purchase (USDT)"
            },
            "values": [
              100.8,
              100.98
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Немедленная продажа (USDT)",
              "uk": "Негайний продаж (USDT)",
              "en": "Immediate sale (USDT)"
            },
            "values": [
              100,
              100
            ],
            "color": "#16865e",
            "dashed": false
          }
        ],
        "description": {
          "ru": "У монеты Б на Ask 10,08 хватает 10 монет. У В на 10,01 есть лишь 2 монеты, следующие 8 — по 10,12. В обоих случаях все 10 монет сразу продаём по 10 USDT за монету. Без комиссий.",
          "uk": "У монети Б на Ask 10,08 вистачає 10 монет. У В на 10,01 є лише 2 монети, наступні 8 — за 10,12. В обох випадках усі 10 монет одразу продаємо за 10 USDT за монету. Без комісій.",
          "en": "Coin B has all 10 units at ask 10.08. C has only 2 at 10.01, the next 8 at 10.12. In both cases sell all 10 immediately at 10 USDT per coin. No commissions."
        },
        "question": {
          "ru": "Какая пара теперь дешевле для заданного объёма?",
          "uk": "Яка пара тепер дешевша для заданого обсягу?",
          "en": "Which pair is now cheaper for the specified quantity?"
        },
        "options": [
          {
            "ru": "В, потому что её лучший Ask ниже",
            "uk": "В, бо її найкращий Ask нижче",
            "en": "C, because its best ask is lower"
          },
          {
            "ru": "Одинаково, обе продаются по 10",
            "uk": "Однаково, обидві продаються за 10",
            "en": "Equal, both sell at 10"
          },
          {
            "ru": "Б: 0,80 USDT против 0,98",
            "uk": "Б: 0,80 USDT проти 0,98",
            "en": "B: 0.80 USDT versus 0.98"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "В В покупка стоит 2×10,01+8×10,12=100,98 USDT. В Б 100,80. После продажи за 100 расходы соответственно 0,98 и 0,80. Глубина стакана изменила выбор.",
          "uk": "У В купівля коштує 2×10,01+8×10,12=100,98 USDT. У Б 100,80. Після продажу за 100 витрати відповідно 0,98 і 0,80. Глибина стакана змінила вибір.",
          "en": "C costs 2×10.01+8×10.12=100.98 USDT; B costs 100.80. After selling for 100, costs are 0.98 and 0.80 respectively. Order book depth changes the comparison."
        },
        "localizedLabels": {
          "ru": [
            "Б",
            "В"
          ],
          "uk": [
            "Б",
            "В"
          ],
          "en": [
            "B",
            "C"
          ]
        }
      }
    ]
  }
} satisfies Record<string,ArticlePractice>;
