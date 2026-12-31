import type { ArticlePractice } from './article-visual-practice.data';
export const fourthPractices={
  "ai-in-trading": {
    "title": {
      "ru": "Проверка расчётов ИИ",
      "uk": "Перевірка розрахунків ШІ",
      "en": "Checking AI calculations"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Результаты десяти сделок до комиссии",
          "uk": "Результати десяти угод до комісії",
          "en": "Ten trades before fees"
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
              10,
              10,
              -20,
              10,
              -20,
              10,
              10,
              -20,
              -20,
              10
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "ИИ сообщил, что стратегия выиграла в шести сделках из десяти. Шесть дали по +10 $, четыре по −20 $, комиссия 1 $ за каждую завершённую сделку.",
          "uk": "ШІ повідомив, що стратегія виграла у шести угодах із десяти. Шість дали по +10 $, чотири по −20 $, комісія 1 $ за кожну завершену угоду.",
          "en": "AI reports six wins out of ten. Six trades made $10, four lost $20, and each completed trade cost $1 in fees."
        },
        "question": {
          "ru": "Какой результат нужно получить при независимой проверке?",
          "uk": "Який результат потрібно отримати під час незалежної перевірки?",
          "en": "What result should an independent check produce?"
        },
        "options": [
          {
            "ru": "−30 $",
            "uk": "−30 $",
            "en": "−$30"
          },
          {
            "ru": "+60 $",
            "uk": "+60 $",
            "en": "+$60"
          },
          {
            "ru": "−20 $ после всех расходов",
            "uk": "−20 $ після всіх витрат",
            "en": "−$20 after all costs"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "6×10−4×20−10×1=−30 $. Доля правильных сделок не заменяет проверку полного результата и расходов.",
          "uk": "6×10−4×20−10×1=−30 $. Частка правильних угод не замінює перевірку повного результату та витрат.",
          "en": "6×10−4×20−10×1=−$30. A winning percentage does not replace checking the full result and costs."
        }
      },
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Вы дали ИИ журнал закрытых сделок. В нескольких строках отсутствует комиссия, а модель вывела точный итог после расходов, подставив свои значения.",
          "uk": "Ви дали ШІ журнал закритих угод. У кількох рядках відсутня комісія, а модель вивела точний підсумок після витрат, підставивши власні значення.",
          "en": "You give AI a closed-trade journal. Several rows lack fees, but the model reports an exact net result using values it inserted."
        },
        "question": {
          "ru": "Как проверить такой отчёт?",
          "uk": "Як перевірити такий звіт?",
          "en": "How should you check this report?"
        },
        "options": [
          {
            "ru": "Принять число, если формулировка уверенная",
            "uk": "Прийняти число, якщо формулювання впевнене",
            "en": "Accept the result if confidently phrased"
          },
          {
            "ru": "Отметить пропуски, сверить исходные данные и пересчитать",
            "uk": "Позначити пропуски, звірити вихідні дані та перерахувати",
            "en": "Flag missing entries, check source data and recalculate"
          },
          {
            "ru": "Считать неизвестные комиссии нулевыми без объяснения",
            "uk": "Вважати невідомі комісії нульовими без пояснення",
            "en": "Treat unknown fees as zero without explanation"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Не подменяйте отсутствующие сведения догадками. Попросите модель перечислить строки с пропусками и сверить расчёт с исходным отчётом; до уточнения точный чистый результат неизвестен.",
          "uk": "Не підміняйте відсутні відомості здогадками. Попросіть модель перелічити рядки з пропусками та звірити розрахунок із вихідним звітом; до уточнення точний чистий підсумок невідомий.",
          "en": "Do not replace missing information with guesses. Have the model list missing rows and check the calculation against the original report; exact net P&L remains unknown until those fees are confirmed."
        },
        "hideChart": true
      }
    ]
  },
  "bitcoin-etf": {
    "title": {
      "ru": "NAV, рыночная цена и премия",
      "uk": "NAV, ринкова ціна та премія",
      "en": "NAV, market price and premium"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Оценка одной доли и биржевая цена",
          "uk": "Оцінка однієї частки та біржова ціна",
          "en": "Per-share value and market price"
        },
        "labels": [
          "NAV",
          "A"
        ],
        "series": [
          {
            "label": {
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              50,
              51
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Чистые активы условного спотового продукта — 10 млн $, выпущено 200 000 долей. Рыночная цена в тот же момент 51 $.",
          "uk": "Чисті активи умовного спотового продукту — 10 млн $, випущено 200 000 часток. Ринкова ціна в той самий момент 51 $.",
          "en": "A hypothetical spot product has net assets of $10m and 200,000 shares. Market price at the same instant is $51."
        },
        "question": {
          "ru": "Какую премию к NAV показывает эта цена?",
          "uk": "Яку премію до NAV показує ця ціна?",
          "en": "What premium to NAV does this price imply?"
        },
        "options": [
          {
            "ru": "1%",
            "uk": "1%",
            "en": "1%"
          },
          {
            "ru": "2%",
            "uk": "2%",
            "en": "2%"
          },
          {
            "ru": "20%",
            "uk": "20%",
            "en": "20%"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "NAV = 10 000 000 / 200 000 = 50 $. Премия = (51−50)/50×100%=2%. Сопоставлены оценки на один момент.",
          "uk": "NAV = 10 000 000 / 200 000 = 50 $. Премія = (51−50)/50×100%=2%. Зіставлено оцінки на один момент.",
          "en": "NAV=$10,000,000/200,000=$50. Premium=(51−50)/50×100%=2%. Both measurements refer to the same instant."
        }
      },
      {
        "chartTitle": {
          "ru": "NAV и биржевая цена доли",
          "uk": "NAV та біржова ціна частки",
          "en": "NAV and market price per share"
        },
        "labels": [
          "NAV",
          "A"
        ],
        "series": [
          {
            "label": {
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              50,
              49
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В другой учебной ситуации текущий NAV доли 50 $, а одновременная биржевая цена 49 $.",
          "uk": "В іншій навчальній ситуації поточний NAV частки 50 $, а одночасна біржова ціна 49 $.",
          "en": "In another practice scenario, current NAV per share is $50 while the simultaneous market price is $49."
        },
        "question": {
          "ru": "Как соотносится цена с NAV?",
          "uk": "Як співвідноситься ціна з NAV?",
          "en": "How does the price compare with NAV?"
        },
        "options": [
          {
            "ru": "Премия 2%",
            "uk": "Премія 2%",
            "en": "2% premium"
          },
          {
            "ru": "Цена равна NAV",
            "uk": "Ціна дорівнює NAV",
            "en": "Price equals NAV"
          },
          {
            "ru": "Дисконт 2%",
            "uk": "Дисконт 2%",
            "en": "2% discount"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "(49−50)/50×100%=−2%. Биржевая цена ниже расчётной оценки доли на 2%; это наблюдение на данном моменте, не фиксированная скидка.",
          "uk": "(49−50)/50×100%=−2%. Біржова ціна нижча за розрахункову оцінку частки на 2%; це спостереження в цей момент, а не фіксована знижка.",
          "en": "(49−50)/50×100%=−2%. Market price is 2% below NAV at that instant, not a fixed discount."
        }
      }
    ]
  },
  "bitcoin-halving": {
    "title": {
      "ru": "Субсидия и полная награда за блок",
      "uk": "Субсидія та повна винагорода за блок",
      "en": "Block subsidy and total reward"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Награда до и после сокращения",
          "uk": "Винагорода до та після скорочення",
          "en": "Reward before and after reduction"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Субсидия (BTC)",
              "uk": "Субсидія (BTC)",
              "en": "Subsidy (BTC)"
            },
            "values": [
              6.25,
              3.125
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Комиссии (BTC)",
              "uk": "Комісії (BTC)",
              "en": "Fees (BTC)"
            },
            "values": [
              0.5,
              0.5
            ],
            "color": "#16865e",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Условный пример халвинга: субсидия 6,25 BTC в A и 3,125 BTC в B. В каждом блоке остальные комиссии одинаковы и составляют 0,5 BTC.",
          "uk": "Умовний приклад халвінгу: субсидія 6,25 BTC в A і 3,125 BTC в B. У кожному блоці решта комісій однакові й становлять 0,5 BTC.",
          "en": "Illustrative halving: subsidy 6.25 BTC in A and 3.125 BTC in B. Transaction fees per block are assumed to remain at 0.5 BTC."
        },
        "question": {
          "ru": "Чему равна полная награда в B?",
          "uk": "Чому дорівнює повна винагорода у B?",
          "en": "What is the total reward in B?"
        },
        "options": [
          {
            "ru": "3,375 BTC",
            "uk": "3,375 BTC",
            "en": "3.375 BTC"
          },
          {
            "ru": "3,125 BTC",
            "uk": "3,125 BTC",
            "en": "3.125 BTC"
          },
          {
            "ru": "3,625 BTC",
            "uk": "3,625 BTC",
            "en": "3.625 BTC"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "3,125+0,5=3,625 BTC. Субсидия уменьшилась вдвое, но комиссии по условию остались прежними, поэтому полная награда уменьшилась не ровно вдвое.",
          "uk": "3,125+0,5=3,625 BTC. Субсидія зменшилася вдвічі, але комісії за умовою залишилися попередніми, тому повна винагорода зменшилася не рівно вдвічі.",
          "en": "3.125+0.5=3.625 BTC. Subsidy halves, but fees remain unchanged in this exercise, so total reward does not exactly halve."
        }
      },
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Халвинги происходят через каждые 210 000 блоков. Один из них пришёлся на высоту 840 000. Скорость появления блоков не всегда одинакова.",
          "uk": "Халвінги відбуваються через кожні 210 000 блоків. Один із них припав на висоту 840 000. Швидкість появи блоків не завжди однакова.",
          "en": "Halvings occur every 210,000 blocks. One occurred at height 840,000. The rate of block production varies."
        },
        "question": {
          "ru": "Что задаёт следующую границу сокращения субсидии?",
          "uk": "Що задає наступну межу скорочення субсидії?",
          "en": "What determines the next subsidy reduction?"
        },
        "options": [
          {
            "ru": "Высота 1 050 000, календарная дата лишь оценка",
            "uk": "Висота 1 050 000, календарна дата лише оцінка",
            "en": "Block height 1,050,000, with calendar date only an estimate"
          },
          {
            "ru": "Ровно тот же календарный день через четыре года",
            "uk": "Рівно той самий календарний день через чотири роки",
            "en": "Exactly the same calendar day four years later"
          },
          {
            "ru": "Рост цены Bitcoin до определённой отметки",
            "uk": "Зростання ціни Bitcoin до певної позначки",
            "en": "Bitcoin reaching a specific price"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "840 000+210 000=1 050 000 блоков. Протокол использует высоту, а не дату или цену рынка.",
          "uk": "840 000+210 000=1 050 000 блоків. Протокол використовує висоту, а не дату чи ринкову ціну.",
          "en": "840,000+210,000=1,050,000 blocks. The protocol uses block height, not a date or market price."
        },
        "hideChart": true
      }
    ]
  },
  "bonds-guide": {
    "title": {
      "ru": "Купон, чистая цена и доходность",
      "uk": "Купон, чиста ціна та дохідність",
      "en": "Coupon, clean price and yield"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Номинал, чистая и полная цена (руб.)",
          "uk": "Номінал, чиста й повна ціна (руб.)",
          "en": "Face value, clean price and full price (RUB)"
        },
        "labels": [
          "A",
          "B",
          "C"
        ],
        "series": [
          {
            "label": {
              "ru": "Стоимость",
              "uk": "Вартість",
              "en": "Value"
            },
            "values": [
              1000,
              950,
              970
            ],
            "color": "#087fba",
            "dashed": false,
            "revealLast": 1
          }
        ],
        "description": {
          "ru": "Учебная облигация: номинал 1000 руб. (A), чистая цена 950 (B), НКД 20, ставка фиксированного купона 8% годовых. Без комиссии.",
          "uk": "Навчальна облігація: номінал 1000 руб. (A), чиста ціна 950 (B), НКД 20, ставка фіксованого купона 8% річних. Без комісії.",
          "en": "Practice bond: face value RUB 1,000 (A), clean price 950 (B), accrued interest 20, fixed coupon 8% annually. Ignore fees."
        },
        "question": {
          "ru": "Каков годовой купон и какая сумма нужна для покупки?",
          "uk": "Який річний купон і яка сума потрібна для купівлі?",
          "en": "What is the annual coupon and cash required to buy?"
        },
        "options": [
          {
            "ru": "76 руб. и 950 руб.",
            "uk": "76 руб. і 950 руб.",
            "en": "RUB 76 and RUB 950"
          },
          {
            "ru": "80 руб. и 970 руб.",
            "uk": "80 руб. і 970 руб.",
            "en": "RUB 80 and RUB 970"
          },
          {
            "ru": "80 руб. и 1000 руб.",
            "uk": "80 руб. і 1000 руб.",
            "en": "RUB 80 and RUB 1,000"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Годовой купон 1000×8%=80 руб. Полная цена (C) равна 950+20=970 руб. Сумма купона определяется номиналом, а не текущей чистой ценой.",
          "uk": "Річний купон 1000×8%=80 руб. Повна ціна (C) дорівнює 950+20=970 руб. Суму купона визначає номінал, а не поточна чиста ціна.",
          "en": "Annual coupon is 1000×8%=80 RUB. Full price (C) is 950+20=970 RUB. Coupon amount is based on face value, not current clean price."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Две чистые цены одной облигации",
          "uk": "Дві чисті ціни однієї облігації",
          "en": "Two clean prices for the same bond"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Чистая цена (руб.)",
              "uk": "Чиста ціна (руб.)",
              "en": "Clean price (RUB)"
            },
            "values": [
              950,
              1050
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Годовой купон той же облигации 80 руб. Чистая цена может быть 950 (A) или 1050 (B). Считаем текущую доходность, не доходность к погашению.",
          "uk": "Річний купон тієї самої облігації 80 руб. Чиста ціна може бути 950 (A) або 1050 (B). Рахуємо поточну дохідність, не дохідність до погашення.",
          "en": "Annual coupon of the same bond is 80 RUB. Clean price may be 950 (A) or 1050 (B). Calculate current yield, not yield to maturity."
        },
        "question": {
          "ru": "В каком случае текущая доходность выше?",
          "uk": "У якому випадку поточна дохідність вища?",
          "en": "In which case is current yield higher?"
        },
        "options": [
          {
            "ru": "A: около 8,42% против 7,62%",
            "uk": "A: близько 8,42% проти 7,62%",
            "en": "A: about 8.42% versus 7.62%"
          },
          {
            "ru": "B: 8,42% против 7,62%",
            "uk": "B: 8,42% проти 7,62%",
            "en": "B: 8.42% versus 7.62%"
          },
          {
            "ru": "Обе ровно 8%",
            "uk": "Обидві рівно 8%",
            "en": "Both exactly 8%"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "80/950≈8,42%, 80/1050≈7,62%. Текущая доходность меняется вместе с ценой; для доходности к погашению нужны ещё срок и денежные потоки.",
          "uk": "80/950≈8,42%, 80/1050≈7,62%. Поточна дохідність змінюється разом із ціною; для дохідності до погашення потрібні ще строк і грошові потоки.",
          "en": "80/950≈8.42%, 80/1050≈7.62%. Current yield changes with price; yield to maturity also needs the term and future cash flows."
        }
      }
    ]
  },
  "can-you-make-money-trading-on-your-phone": {
    "title": {
      "ru": "Частичное исполнение и проверка заявки",
      "uk": "Часткове виконання та перевірка заявки",
      "en": "Partial fills and checking order status"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Купленные акции, остаток и план",
          "uk": "Куплені акції, залишок і план",
          "en": "Filled shares, active remainder and plan"
        },
        "labels": [
          "A",
          "B",
          "C"
        ],
         "localizedLabels": {"ru":["A","B","C: План"],"uk":["A","B","C: План"],"en":["A","B","C: Plan"]},
        "series": [
          {
            "label": {
              "ru": "Количество акций",
              "uk": "Кількість акцій",
              "en": "Shares"
            },
            "values": [
              4,
              6,
              6
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "После отправки лимитной заявки на 10 акций по 20 $ пропал интернет. В истории видно 4 исполненные акции (A), первоначальный остаток 6 всё ещё активен (B). Вы хотите отправить ещё 6 (C).",
          "uk": "Після відправлення лімітної заявки на 10 акцій за 20 $ зник інтернет. В історії видно 4 виконані акції (A), початковий залишок 6 досі активний (B). Ви хочете відправити ще 6 (C).",
          "en": "After placing a limit order for 10 shares at $20, the internet drops. History shows 4 filled shares (A), original remainder 6 still active (B). You consider sending another 6 (C)."
        },
        "question": {
          "ru": "Если отправить ещё одну заявку на 6 акций и обе исполнятся, сколько акций будет с учётом четырёх уже купленных?",
          "uk": "Якщо відправити ще одну заявку на 6 акцій і обидві виконаються, скільки акцій буде з урахуванням чотирьох уже куплених?",
          "en": "If you submit another order for 6 shares and both orders fill, how many shares will you hold including the four already bought?"
        },
        "options": [
          {
            "ru": "10",
            "uk": "10",
            "en": "10"
          },
          {
            "ru": "12",
            "uk": "12",
            "en": "12"
          },
          {
            "ru": "16",
            "uk": "16",
            "en": "16"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "4+6+6=16. После сбоя сначала проверяют состояние уже отправленной заявки, её остаток и позиции, а не отправляют повторно вслепую.",
          "uk": "4+6+6=16. Після збою спочатку перевіряють стан уже відправленої заявки, її залишок та позиції, а не відправляють повторно наосліп.",
          "en": "4+6+6=16. After a connection failure, check the existing order status, remainder and holdings before resubmitting."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Цена покупки и продажи 4 акций",
          "uk": "Ціна купівлі та продажу 4 акцій",
          "en": "Buy and sell prices for 4 shares"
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
              20,
              21.5
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "После подтверждённой отмены остатка в портфеле четыре акции по 20 $. Все проданы по 21,50 $. Комиссия за покупку 0,50 $, за продажу ещё 0,50 $.",
          "uk": "Після підтвердженого скасування залишку в портфелі чотири акції за 20 $. Усі продано за 21,50 $. Комісія за купівлю 0,50 $, за продаж ще 0,50 $.",
          "en": "After confirmed cancellation of the remainder, four shares remain at $20. All sell at $21.50. Buy fee $0.50, sell fee another $0.50."
        },
        "question": {
          "ru": "Каков чистый результат сделки после указанных комиссий?",
          "uk": "Який чистий результат угоди після вказаних комісій?",
          "en": "What is the net result after the stated commissions?"
        },
        "options": [
          {
            "ru": "5 $",
            "uk": "5 $",
            "en": "$5"
          },
          {
            "ru": "6 $",
            "uk": "6 $",
            "en": "$6"
          },
          {
            "ru": "1,50 $",
            "uk": "1,50 $",
            "en": "$1.50"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "4×(21,50−20)−1=5 $. Считать нужно по фактически купленному и проданному количеству, а не по первоначальной заявке на 10.",
          "uk": "4×(21,50−20)−1=5 $. Рахувати потрібно за фактично купленою й проданою кількістю, а не за початковою заявкою на 10.",
          "en": "4×(21.50−20)−1=$5. Use the actually purchased and sold quantity, not the original 10-share order."
        }
      }
    ]
  },
  "can-you-make-money-with-a-trading-bot": {
    "title": {
      "ru": "Прибыль бота и стоимость всего счёта",
      "uk": "Прибуток бота та вартість усього рахунку",
      "en": "Bot profit and total account value"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Наличные и стоимость оставшихся монет",
          "uk": "Готівка та вартість решти монет",
          "en": "Cash and value of remaining coins"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Деньги ($)",
              "uk": "Гроші ($)",
              "en": "Cash ($)"
            },
            "values": [
              500,
              515
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Монеты ($)",
              "uk": "Монети ($)",
              "en": "Coins ($)"
            },
            "values": [
              500,
              450
            ],
            "color": "#16865e",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В начале 500 $ и пять монет по 100 $. Бот завершил 10 сделок, каждая принесла 2 $ до расходов. Общие расходы составили 5 $. К вечеру пять исходных монет стоят по 90 $.",
          "uk": "На початку 500 $ і п’ять монет за 100 $. Бот завершив 10 угод, кожна принесла 2 $ до витрат. Загальні витрати становили 5 $. До вечора п’ять вихідних монет коштують по 90 $.",
          "en": "Start with $500 cash and five coins worth $100 each. The bot completed 10 trades, each making $2 before costs. Total costs were $5. By evening the original five coins are worth $90 each."
        },
        "question": {
          "ru": "Сколько стоит весь счёт к вечеру?",
          "uk": "Скільки коштує весь рахунок до вечора?",
          "en": "What is the whole account worth in the evening?"
        },
        "options": [
          {
            "ru": "1015 $",
            "uk": "1015 $",
            "en": "$1,015"
          },
          {
            "ru": "965 $",
            "uk": "965 $",
            "en": "$965"
          },
          {
            "ru": "950 $",
            "uk": "950 $",
            "en": "$950"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Деньги 500+20−5=515 $. Монеты 5×90=450 $. Всего 965 $, денежный результат −35 $ относительно 1000 $, несмотря на прибыль завершённых операций бота.",
          "uk": "Гроші 500+20−5=515 $. Монети 5×90=450 $. Усього 965 $, грошовий результат −35 $ відносно 1000 $, попри прибуток завершених операцій бота.",
          "en": "Cash 500+20−5=$515. Coins 5×90=$450. Total $965, or −$35 versus $1,000, despite profit from the bot's completed trades."
        }
      },
      {
        "chartTitle": {
          "ru": "Итог счёта с ботом и без него",
          "uk": "Підсумок рахунку з ботом і без нього",
          "en": "Account value with and without the bot"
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
              950,
              965
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В начале 500 $ и пять монет по 100 $, всего 1 000 $. A — просто держать их до цены 90 $. B — бот завершил сделки с чистой прибылью 15 $, исходные монеты остались. Других операций нет.",
          "uk": "На початку 500 $ і п’ять монет по 100 $, усього 1 000 $. A — просто тримати їх до ціни 90 $. B — бот завершив угоди з чистим прибутком 15 $, вихідні монети залишилися. Інших операцій немає.",
          "en": "Start with $500 and five coins worth $100 each, $1,000 in total. A simply holds until price reaches $90. B earns $15 net from completed bot trades while retaining the original coins. No other activity."
        },
        "question": {
          "ru": "Что показало сравнение?",
          "uk": "Що показало порівняння?",
          "en": "What does the comparison show?"
        },
        "options": [
          {
            "ru": "Бот улучшил итог на 15 $, но весь счёт всё равно в минусе",
            "uk": "Бот покращив підсумок на 15 $, але весь рахунок все одно в мінусі",
            "en": "The bot improved the result by $15, but the whole account still lost money"
          },
          {
            "ru": "Бот гарантировал прибыль на всём счёте",
            "uk": "Бот гарантував прибуток на всьому рахунку",
            "en": "The bot guaranteed profit on the whole account"
          },
          {
            "ru": "Варианты одинаковы",
            "uk": "Варіанти однакові",
            "en": "Both results are identical"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Без бота 950−1000=−50 $, с ботом 965−1000=−35 $. Разница +15 $. Это полезное сравнение с альтернативой в одном и том же ценовом сценарии.",
          "uk": "Без бота 950−1000=−50 $, з ботом 965−1000=−35 $. Різниця +15 $. Це корисне порівняння з альтернативою в одному й тому самому ціновому сценарії.",
          "en": "Without the bot: $950−$1,000=−$50; with the bot: $965−$1,000=−$35. The difference is +$15. This compares an alternative under the same price scenario."
        }
      }
    ]
  },
  "copy-trading": {
    "title": {
      "ru": "Почему результат подписчика отличается",
      "uk": "Чому результат підписника відрізняється",
      "en": "Why a follower's result differs"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Две цены входа и общая цена выхода",
          "uk": "Дві ціни входу та спільна ціна виходу",
          "en": "Two entry prices and the same exit"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Трейдер",
              "uk": "Трейдер",
              "en": "Trader"
            },
            "values": [
              100,
              105
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Подписчик",
              "uk": "Підписник",
              "en": "Follower"
            },
            "values": [
              101,
              105
            ],
            "color": "#16865e",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Трейдер и подписчик купили по 10 единиц. Трейдер заплатил 100 $ за единицу, подписчик — 101 $. Оба продали по 105 $. Без расходов.",
          "uk": "Трейдер та підписник купили по 10 одиниць. Трейдер заплатив 100 $ за одиницю, підписник — 101 $. Обидва продали за 105 $. Без витрат.",
          "en": "The trader and the follower each bought 10 units. The trader paid $100 per unit, the follower $101. Both sold at $105. Ignore costs."
        },
        "question": {
          "ru": "Каков результат подписчика и разница с трейдером?",
          "uk": "Який результат підписника та різниця з трейдером?",
          "en": "What is the follower's result and difference from the trader?"
        },
        "options": [
          {
            "ru": "50 $, разницы нет",
            "uk": "50 $, різниці немає",
            "en": "$50, no difference"
          },
          {
            "ru": "40 $, на 10 $ меньше",
            "uk": "40 $, на 10 $ менше",
            "en": "$40, $10 less"
          },
          {
            "ru": "60 $, на 10 $ больше",
            "uk": "60 $, на 10 $ більше",
            "en": "$60, $10 more"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Подписчик: (105−101)×10=40 $. Трейдер: (105−100)×10=50 $. Разница исполнения при входе уже изменила результат.",
          "uk": "Підписник: (105−101)×10=40 $. Трейдер: (105−100)×10=50 $. Різниця виконання при вході вже змінила результат.",
          "en": "Follower: (105−101)×10=$40. Trader: (105−100)×10=$50. The entry fill difference has already changed the outcome."
        }
      },
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Копирование не выполнило заявку из-за минимального размера сделки. Трейдер затем продал позицию с прибылью; на счёте подписчика этой позиции нет.",
          "uk": "Копіювання не виконало заявку через мінімальний розмір угоди. Трейдер потім продав позицію з прибутком; на рахунку підписника цієї позиції немає.",
          "en": "A copied order did not execute because of the minimum trade size. The trader later closed at a profit; the follower never held the position."
        },
        "question": {
          "ru": "Что нужно учитывать в результате подписчика?",
          "uk": "Що потрібно врахувати у результаті підписника?",
          "en": "What should be counted in the follower's result?"
        },
        "options": [
          {
            "ru": "Прибыль трейдера целиком",
            "uk": "Прибуток трейдера повністю",
            "en": "The trader's full profit"
          },
          {
            "ru": "Результат половины позиции, как при исполнении 50% заявки",
            "uk": "Результат половини позиції, як за виконання 50% заявки",
            "en": "Half the position’s result, as if 50% of the order had filled"
          },
          {
            "ru": "По этой неисполненной позиции торгового результата нет",
            "uk": "За цією невиконаною позицією торгового результату немає",
            "en": "No trading P&L from the unfilled position"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "При частичном исполнении учитывают только купленный объём и фактические цены. Здесь заявка вовсе не исполнилась. У подписчика нет сделки, по которой можно считать прибыль.",
          "uk": "За часткового виконання враховують лише куплений обсяг і фактичні ціни. Тут заявку взагалі не виконано. У підписника немає угоди, за якою можна рахувати прибуток.",
          "en": "With a partial fill, use only the filled quantity and actual prices. Here nothing filled, so the subscriber has no trade on which to calculate a profit."
        },
        "hideChart": true
      }
    ]
  },
  "crypto-basics": {
    "title": {
      "ru": "Первая условная криптосделка",
      "uk": "Перша умовна криптоугода",
      "en": "First hypothetical crypto trade"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Цена пары токен/USDT",
          "uk": "Ціна пари токен/USDT",
          "en": "Token/USDT price"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена (USDT)",
              "uk": "Ціна (USDT)",
              "en": "Price (USDT)"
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
          "ru": "Спотовая покупка без плеча: два условных токена по 100 USDT. Продали по 95 USDT. Комиссии не учитываем.",
          "uk": "Спотова купівля без плеча: два умовних токени за 100 USDT. Продали за 95 USDT. Комісії не враховуємо.",
          "en": "Unleveraged spot purchase: two hypothetical tokens at 100 USDT, sell at 95 USDT. Ignore commissions."
        },
        "question": {
          "ru": "Чему равен результат в валюте пары?",
          "uk": "Чому дорівнює результат у валюті пари?",
          "en": "What is the result in the quotation currency?"
        },
        "options": [
          {
            "ru": "−5 USDT",
            "uk": "−5 USDT",
            "en": "−5 USDT"
          },
          {
            "ru": "+10 USDT",
            "uk": "+10 USDT",
            "en": "+10 USDT"
          },
          {
            "ru": "−10 USDT",
            "uk": "−10 USDT",
            "en": "−10 USDT"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "2×(95−100)=−10 USDT. Это результат именно в USDT, а не автоматически в долларах; фактическая цена и комиссии влияют на итог.",
          "uk": "2×(95−100)=−10 USDT. Це результат саме в USDT, а не автоматично в доларах; фактична ціна й комісії впливають на підсумок.",
          "en": "2×(95−100)=−10 USDT. The result is in USDT, not automatically USD; actual fills and costs affect the total."
        }
      },
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Вы хотите перевести токен между двумя площадками. В одной доступен вывод через сеть X, на второй выбран депозит в сети Y. Название токена совпадает, сети разные.",
          "uk": "Ви хочете переказати токен між двома майданчиками. На одному доступне виведення через мережу X, на другому вибрано депозит у мережі Y. Назва токена збігається, мережі різні.",
          "en": "You want to transfer a token between two platforms. Withdrawal is available on network X and the destination deposit uses network Y. The token name matches, but networks differ."
        },
        "question": {
          "ru": "Что проверить до перевода?",
          "uk": "Що перевірити до переказу?",
          "en": "What should be checked before transfer?"
        },
        "options": [
          {
            "ru": "Совпадение поддерживаемой сети, актива и адреса получателя",
            "uk": "Збіг підтримуваної мережі, активу та адреси отримувача",
            "en": "Matching supported network, asset and destination address"
          },
          {
            "ru": "Только название токена",
            "uk": "Лише назву токена",
            "en": "Only the token name"
          },
          {
            "ru": "Только текущую рыночную цену",
            "uk": "Лише поточну ринкову ціну",
            "en": "Only the current market price"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Одинаковое название не гарантирует поддержку перевода по любой сети. Сначала сверяют поддерживаемую сеть, точный актив и адрес назначения в подлинных интерфейсах.",
          "uk": "Однакова назва не гарантує підтримку переказу будь-якою мережею. Спочатку звіряють підтримувану мережу, точний актив та адресу призначення в справжніх інтерфейсах.",
          "en": "The same token name does not guarantee transfer compatibility through every network. Check the supported network, exact asset and deposit address in the genuine interfaces first."
        },
        "hideChart": true
      }
    ]
  },
  "crypto-risks-scams": {
    "title": {
      "ru": "Проверка обещаний и подозрительных условий",
      "uk": "Перевірка обіцянок та підозрілих умов",
      "en": "Checking claims and suspicious conditions"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "В мессенджере обещают гарантированную прибыль, а для разблокировки якобы заработанных денег требуют ещё один перевод. Источник и условия вывода независимо не подтверждены.",
          "uk": "У месенджері обіцяють гарантований прибуток, а для розблокування нібито зароблених грошей вимагають ще один переказ. Джерело та умови виведення незалежно не підтверджено.",
          "en": "A messenger contact promises guaranteed profits and demands another transfer to unlock supposed earnings. The source and withdrawal terms have not been independently verified."
        },
        "question": {
          "ru": "Какое действие снижает риск в этой ситуации?",
          "uk": "Яка дія знижує ризик у цій ситуації?",
          "en": "Which action reduces risk in this situation?"
        },
        "options": [
          {
            "ru": "Сделать новый перевод по обещанию",
            "uk": "Зробити новий переказ за обіцянкою",
            "en": "Make another payment based on the promise"
          },
          {
            "ru": "Остановить переводы и проверить условия через независимые официальные источники",
            "uk": "Зупинити перекази й перевірити умови через незалежні офіційні джерела",
            "en": "Stop transfers and verify terms through independent official sources"
          },
          {
            "ru": "Попросить посредника дать более высокую гарантию",
            "uk": "Попросити посередника дати вищу гарантію",
            "en": "Ask the intermediary for a larger guarantee"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Новые платежи для разблокировки и гарантии требуют остановки. Сохраните сведения об операции и проверяйте через официальную поддержку или независимый источник, не через присланное сообщение.",
          "uk": "Нові платежі для розблокування та гарантії вимагають зупинки. Збережіть відомості про операцію і перевіряйте через офіційну підтримку або незалежне джерело, не через надіслане повідомлення.",
          "en": "Extra payments to unlock funds and guarantees are warning signs. Preserve transaction records and verify through official support or an independent source, not the message."
        },
        "hideChart": true
      },
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Цена криптовалюты упала на 40%, а торговые сделки продолжаются. Других фактов об обмане или ограничении вывода пока нет.",
          "uk": "Ціна криптовалюти впала на 40%, а торгові угоди тривають. Інших фактів про обман чи обмеження виведення поки немає.",
          "en": "A cryptocurrency falls by 40%, and trading continues. No other evidence of deception or withdrawal restrictions is known yet."
        },
        "question": {
          "ru": "Как правильно сформулировать вывод по имеющимся данным?",
          "uk": "Як правильно сформулювати висновок за наявними даними?",
          "en": "What conclusion is supported by the available information?"
        },
        "options": [
          {
            "ru": "Наблюдается рыночное падение; отдельные признаки мошенничества надо проверить",
            "uk": "Спостерігається ринкове падіння; окремі ознаки шахрайства потрібно перевірити",
            "en": "Price declined; separate evidence of fraud needs checking"
          },
          {
            "ru": "Любое падение доказывает мошенничество",
            "uk": "Будь-яке падіння доводить шахрайство",
            "en": "Any price decline proves fraud"
          },
          {
            "ru": "Раз сделки продолжаются, риска больше нет",
            "uk": "Якщо угоди тривають, ризику більше немає",
            "en": "If trading continues, no risk remains"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Цена и факт торгов описывают рыночную ситуацию. Для оценки риска мошенничества ищут проверяемые действия, правила вывода и сведения о проекте.",
          "uk": "Ціна та факт торгів описують ринкову ситуацію. Для оцінки ризику шахрайства шукають перевірювані дії, правила виведення й відомості про проєкт.",
          "en": "Price and ongoing trading describe a market situation. Assess fraud risk through verifiable actions, withdrawal terms and project information separately."
        },
        "hideChart": true
      }
    ]
  },
  "crypto-storage": {
    "title": {
      "ru": "Сид-фраза и разрешения кошелька",
      "uk": "Сід-фраза й дозволи гаманця",
      "en": "Wallet recovery phrase and permissions"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Вы получили сообщение от якобы поддержки кошелька: для восстановления доступа предлагают ввести сид-фразу на отдельном сайте.",
          "uk": "Ви отримали повідомлення від нібито підтримки гаманця: для відновлення доступу пропонують ввести сід-фразу на окремому сайті.",
          "en": "A message claiming to be wallet support asks you to enter your recovery phrase on a separate website."
        },
        "question": {
          "ru": "Как поступить с секретной фразой?",
          "uk": "Як вчинити із секретною фразою?",
          "en": "What should you do with the secret phrase?"
        },
        "options": [
          {
            "ru": "Отправить её в ответ на сообщение",
            "uk": "Надіслати її у відповідь на повідомлення",
            "en": "Send it back in a message"
          },
          {
            "ru": "Ввести половину фразы для проверки",
            "uk": "Ввести половину фрази для перевірки",
            "en": "Enter half the phrase for verification"
          },
          {
            "ru": "Не вводить и не передавать её; проверить восстановление через подлинный интерфейс и инструкцию",
            "uk": "Не вводити й не передавати її; перевірити відновлення через справжній інтерфейс та інструкцію",
            "en": "Do not enter or share it; verify recovery using the genuine interface and instructions"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Сид-фраза даёт возможность восстановить контроль над ключами. Используйте только проверенную процедуру восстановления в доверенной среде, не сайт из сообщения незнакомца.",
          "uk": "Сід-фраза дає змогу відновити контроль над ключами. Використовуйте лише перевірену процедуру відновлення в довіреному середовищі, не сайт із повідомлення незнайомця.",
          "en": "The recovery phrase can restore control over keys. Use a verified recovery process in a trusted environment, not a site from an unsolicited message."
        },
        "hideChart": true
      },
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Вы отключили сайт от кошелька. Ранее он получил разрешение расходовать определённый токен в блокчейне. Нужно проверить, сохранилось ли это разрешение.",
          "uk": "Ви відключили сайт від гаманця. Раніше він отримав дозвіл витрачати певний токен у блокчейні. Потрібно перевірити, чи зберігся цей дозвіл.",
          "en": "You disconnect a website from the wallet. It previously received on-chain permission to spend a token. You need to check whether that permission remains."
        },
        "question": {
          "ru": "Что поможет убедиться в состоянии разрешения?",
          "uk": "Що допоможе переконатися у стані дозволу?",
          "en": "What helps verify the permission status?"
        },
        "options": [
          {
            "ru": "Проверить допуск в подлинном интерфейсе кошелька или обозревателе для нужных адреса и сети",
            "uk": "Перевірити дозвіл у справжньому інтерфейсі гаманця або оглядачі для потрібних адреси та мережі",
            "en": "Check allowance in the genuine wallet or explorer for the relevant address and network"
          },
          {
            "ru": "Закрыть вкладку, этого всегда достаточно",
            "uk": "Закрити вкладку, цього завжди достатньо",
            "en": "Close the tab; that is always enough"
          },
          {
            "ru": "Передать сид-фразу сервису проверки",
            "uk": "Передати сід-фразу сервісу перевірки",
            "en": "Give the recovery phrase to a checking service"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Отключение сайта не удаляет выданный on-chain допуск. Проверка нужна отдельно; отзыв допуска при необходимости выполняют через проверенный интерфейс и ждут подтверждения операции.",
          "uk": "Відключення сайту не видаляє виданий on-chain дозвіл. Перевірка потрібна окремо; відкликання дозволу за потреби виконують через перевірений інтерфейс і чекають підтвердження операції.",
          "en": "Disconnecting a site does not remove an existing on-chain allowance. Verify it separately; if needed revoke via a verified interface and wait for confirmation."
        },
        "hideChart": true
      }
    ]
  },
  "defi": {
    "title": {
      "ru": "Обеспечение займа и риск ликвидации",
      "uk": "Забезпечення позики та ризик ліквідації",
      "en": "Collateral and liquidation risk"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Залог и долг ($)",
          "uk": "Застава та борг ($)",
          "en": "Collateral and debt ($)"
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
              2000,
              1000
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебный расчёт health factor по модели Aave: залог 2000 $ (A), один долг 1000 $ (B), условный порог ликвидации для залога 80%.",
          "uk": "Навчальний розрахунок health factor за моделлю Aave: застава 2000 $ (A), один борг 1000 $ (B), умовний поріг ліквідації для застави 80%.",
          "en": "Practice health factor using the Aave model: collateral $2,000 (A), one debt $1,000 (B), hypothetical collateral liquidation threshold 80%."
        },
        "question": {
          "ru": "Каков health factor?",
          "uk": "Який health factor?",
          "en": "What is the health factor?"
        },
        "options": [
          {
            "ru": "0,8",
            "uk": "0,8",
            "en": "0.8"
          },
          {
            "ru": "1,6",
            "uk": "1,6",
            "en": "1.6"
          },
          {
            "ru": "2",
            "uk": "2",
            "en": "2"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "2000×0,8/1000=1,6. Расчёт учитывает порог ликвидации, а не только отношение стоимости залога к долгу.",
          "uk": "2000×0,8/1000=1,6. Розрахунок враховує поріг ліквідації, а не лише співвідношення вартості застави та боргу.",
          "en": "2000×0.8/1000=1.6. The calculation incorporates the liquidation threshold, not just collateral divided by debt."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Изменение стоимости залога",
          "uk": "Зміна вартості застави",
          "en": "Change in collateral value"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Залог ($)",
              "uk": "Застава ($)",
              "en": "Collateral ($)"
            },
            "values": [
              2000,
              1200
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Долг ($)",
              "uk": "Борг ($)",
              "en": "Debt ($)"
            },
            "values": [
              1000,
              1000
            ],
            "color": "#ba6443",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В том же учебном примере залог подешевел до 1200 $, долг остаётся 1000 $, порог 80%.",
          "uk": "У тому самому навчальному прикладі застава подешевшала до 1200 $, борг залишається 1000 $, поріг 80%.",
          "en": "In the same practice example, collateral falls to $1,200, debt remains $1,000 and threshold is 80%."
        },
        "question": {
          "ru": "Что означает новое значение health factor?",
          "uk": "Що означає нове значення health factor?",
          "en": "What does the new health factor indicate?"
        },
        "options": [
          {
            "ru": "0,96: по этой модели позиция допускает ликвидацию",
            "uk": "0,96: за цією моделлю позиція допускає ліквідацію",
            "en": "0.96: the position is eligible for liquidation under this model"
          },
          {
            "ru": "1,2: риск не изменился",
            "uk": "1,2: ризик не змінився",
            "en": "1.2: risk is unchanged"
          },
          {
            "ru": "1,6: долг меньше залога, поэтому показатель тот же",
            "uk": "1,6: борг менший за заставу, тому показник той самий",
            "en": "1.6: debt is below collateral, so the ratio stays unchanged"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "1200×0,8/1000=0,96. Значение ниже единицы по данной модели допускает ликвидацию; это не общие условия всех DeFi-протоколов и не цена исполнения.",
          "uk": "1200×0,8/1000=0,96. Значення нижче одиниці за цією моделлю допускає ліквідацію; це не загальні умови всіх DeFi-протоколів і не ціна виконання.",
          "en": "1200×0.8/1000=0.96. Below one is eligible for liquidation under this model; not all DeFi protocols use these rules, and this is not an execution price."
        }
      }
    ]
  },
  "ethereum-guide": {
    "title": {
      "ru": "Расчёт комиссии Ethereum",
      "uk": "Розрахунок комісії Ethereum",
      "en": "Calculating Ethereum gas fees"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Базовая цена и доплата, gwei",
          "uk": "Базова ціна та доплата, gwei",
          "en": "Base and priority fee, gwei"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Цена единицы gas",
              "uk": "Ціна одиниці gas",
              "en": "Price per gas unit"
            },
            "values": [
              10,
              2
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебный перевод использовал 21 000 единиц gas. Базовая цена 10 gwei (A), фактическая доплата 2 gwei (B). 1 ETH = 1 миллиард gwei.",
          "uk": "Навчальний переказ використав 21 000 одиниць gas. Базова ціна 10 gwei (A), фактична доплата 2 gwei (B). 1 ETH = 1 мільярд gwei.",
          "en": "Practice transfer used 21,000 gas units. Base fee 10 gwei (A), actual priority fee 2 gwei (B). 1 ETH = 1 billion gwei."
        },
        "question": {
          "ru": "Какова комиссия за эту операцию в ETH?",
          "uk": "Яка комісія за цю операцію в ETH?",
          "en": "What is the fee for this operation in ETH?"
        },
        "options": [
          {
            "ru": "0,00021 ETH",
            "uk": "0,00021 ETH",
            "en": "0.00021 ETH"
          },
          {
            "ru": "0,00252 ETH",
            "uk": "0,00252 ETH",
            "en": "0.00252 ETH"
          },
          {
            "ru": "0,000252 ETH",
            "uk": "0,000252 ETH",
            "en": "0.000252 ETH"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "21 000×(10+2)=252 000 gwei = 0,000252 ETH. Это условный расчёт за использованный gas, а не постоянная комиссия сети.",
          "uk": "21 000×(10+2)=252 000 gwei = 0,000252 ETH. Це умовний розрахунок за використаний gas, а не постійна комісія мережі.",
          "en": "21,000×(10+2)=252,000 gwei = 0.000252 ETH. This is a hypothetical calculation for gas used, not a fixed network fee."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Газ двух операций, единиц",
          "uk": "Gas двох операцій, одиниць",
          "en": "Gas used by two operations"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "gas",
              "uk": "gas",
              "en": "gas"
            },
            "values": [
              21000,
              50000
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Условные операции A и B использовали 21 000 и 50 000 единиц gas. Цена gas одинаковая — 12 gwei. Других расходов нет.",
          "uk": "Умовні операції A і B використали 21 000 та 50 000 одиниць gas. Ціна gas однакова — 12 gwei. Інших витрат немає.",
          "en": "Hypothetical operations A and B used 21,000 and 50,000 gas units; effective gas price is the same, 12 gwei. No other costs."
        },
        "question": {
          "ru": "Какова комиссия операции B?",
          "uk": "Яка комісія операції B?",
          "en": "What is the fee for operation B?"
        },
        "options": [
          {
            "ru": "0,0006 ETH",
            "uk": "0,0006 ETH",
            "en": "0.0006 ETH"
          },
          {
            "ru": "0,000252 ETH",
            "uk": "0,000252 ETH",
            "en": "0.000252 ETH"
          },
          {
            "ru": "0,006 ETH",
            "uk": "0,006 ETH",
            "en": "0.006 ETH"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "50 000×12=600 000 gwei = 0,0006 ETH. При той же цене gas операция с большим использованным количеством газа обошлась дороже.",
          "uk": "50 000×12=600 000 gwei = 0,0006 ETH. За тієї самої ціни gas операція з більшим використаним обсягом газу коштувала більше.",
          "en": "50,000×12=600,000 gwei=0.0006 ETH. At the same gas price, the operation using more gas costs more."
        },
        "bar": true
      }
    ]
  },
  "fundamental-analysis": {
    "title": {
      "ru": "Финансовые показатели и ожидания",
      "uk": "Фінансові показники та очікування",
      "en": "Financial metrics and expectations"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Цена акции и годовая прибыль на акцию",
          "uk": "Ціна акції та річний прибуток на акцію",
          "en": "Share price and annual EPS"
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
              100,
              5
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебная акция стоит 100 $ (A), годовая прибыль на акцию (EPS) — 5 $ (B). Оба показателя относятся к одной компании.",
          "uk": "Навчальна акція коштує 100 $ (A), річний прибуток на акцію (EPS) — 5 $ (B). Обидва показники належать одній компанії.",
          "en": "A hypothetical share costs $100 (A), and annual earnings per share (EPS) are $5 (B)."
        },
        "question": {
          "ru": "Каков коэффициент P/E?",
          "uk": "Який коефіцієнт P/E?",
          "en": "What is the P/E ratio?"
        },
        "options": [
          {
            "ru": "5",
            "uk": "5",
            "en": "5"
          },
          {
            "ru": "20",
            "uk": "20",
            "en": "20"
          },
          {
            "ru": "100",
            "uk": "100",
            "en": "100"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "P/E=100/5=20. Это отношение текущей цены к годовой прибыли на акцию, а не число лет гарантированной окупаемости.",
          "uk": "P/E=100/5=20. Це співвідношення поточної ціни до річного прибутку на акцію, а не кількість років гарантованої окупності.",
          "en": "P/E=100/5=20. It is the ratio of current share price to annual EPS, not a guaranteed number of payback years."
        },
        "bar": true
      },
      {
        "chartTitle": {
          "ru": "Предыдущая прибыль, прогноз и факт",
          "uk": "Попередній прибуток, прогноз і факт",
          "en": "Prior earnings, forecast and actual"
        },
        "labels": [
          "A",
          "B",
          "C"
        ],
        "series": [
          {
            "label": {
              "ru": "EPS ($)",
              "uk": "EPS ($)",
              "en": "EPS ($)"
            },
            "values": [
              4,
              6,
              5
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебный отчёт: прибыль на акцию в прошлом сопоставимом периоде 4 $ (A), прогноз рынка 6 $ (B), опубликованный факт 5 $ (C).",
          "uk": "Навчальний звіт: прибуток на акцію в минулому зіставному періоді 4 $ (A), прогноз ринку 6 $ (B), опублікований факт 5 $ (C).",
          "en": "Practice report: prior comparable EPS $4 (A), market forecast $6 (B), published actual $5 (C)."
        },
        "question": {
          "ru": "Что показывает это сравнение?",
          "uk": "Що показує це порівняння?",
          "en": "What does the comparison show?"
        },
        "options": [
          {
            "ru": "Прибыль снизилась относительно прошлого периода",
            "uk": "Прибуток знизився відносно минулого періоду",
            "en": "Earnings fell relative to the prior period"
          },
          {
            "ru": "Результат ровно совпал с прогнозом",
            "uk": "Результат рівно збігся з прогнозом",
            "en": "The actual exactly matched the forecast"
          },
          {
            "ru": "Прибыль выросла, но оказалась ниже ожиданий",
            "uk": "Прибуток зріс, але виявився нижче очікувань",
            "en": "Earnings rose but fell short of expectations"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Факт 5 выше предыдущих 4, но ниже прогноза 6. Поэтому хороший на первый взгляд отчёт способен оказаться слабее того, что уже ожидал рынок; направление реакции проверяют по цене.",
          "uk": "Факт 5 вище попередніх 4, але нижче прогнозу 6. Тому хороший на перший погляд звіт може виявитися слабшим за очікування ринку; напрямок реакції перевіряють за ціною.",
          "en": "Actual 5 exceeds prior 4 but falls below forecast 6. An apparently positive report may miss expectations; evaluate actual price reaction separately."
        },
        "bar": true
      }
    ]
  },
  "memecoins": {
    "title": {
      "ru": "Оценка позиции и доступная цена выхода",
      "uk": "Оцінка позиції та доступна ціна виходу",
      "en": "Displayed position value and executable exit"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Вход, отображаемая цена и среднее исполнение",
          "uk": "Вхід, показана ціна та середнє виконання",
          "en": "Entry, displayed quote and average fill"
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
              0.1,
              0.2,
              0.12
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Купили 1000 учебных токенов по 0,10 $ (A). Экран показывает цену 0,20 $ (B), но весь объём продаётся в среднем по 0,12 $ (C), без расходов.",
          "uk": "Купили 1000 навчальних токенів за 0,10 $ (A). Екран показує ціну 0,20 $ (B), але весь обсяг продається в середньому за 0,12 $ (C), без витрат.",
          "en": "Bought 1,000 hypothetical tokens at $0.10 (A). Screen shows $0.20 (B), but the entire lot sells at average $0.12 (C), ignoring costs."
        },
        "question": {
          "ru": "Какой реальный денежный результат после указанной продажи?",
          "uk": "Який фактичний грошовий результат після вказаного продажу?",
          "en": "What is the realized cash result of the stated sale?"
        },
        "options": [
          {
            "ru": "+100 $",
            "uk": "+100 $",
            "en": "+$100"
          },
          {
            "ru": "+20 $",
            "uk": "+20 $",
            "en": "+$20"
          },
          {
            "ru": "−80 $",
            "uk": "−80 $",
            "en": "−$80"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Покупка 100 $, выручка 1000×0,12=120 $. Прибыль 20 $ до затрат. Оценка по экранной цене 200 $ не равна выручке от продажи всего объёма.",
          "uk": "Купівля 100 $, виручка 1000×0,12=120 $. Прибуток 20 $ до витрат. Оцінка за екранною ціною 200 $ не дорівнює виручці від продажу всього обсягу.",
          "en": "Initial cost $100, proceeds 1,000×0.12=$120. Profit $20 before costs. The $200 displayed valuation is not the full-size executable sale proceeds."
        }
      },
      {
        "chartTitle": {
          "ru": "Два доступных уровня покупки в стакане",
          "uk": "Два доступні рівні купівлі у стакані",
          "en": "Two available bid levels in the order book"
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
              0.2,
              0.09
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Планируете продать 1000 условных токенов одной рыночной заявкой. На лучшей цене покупки 0,20 $ есть спрос на 100 токенов (A), на следующей 0,09 $ — на остальные 900 (B). Предполагаем исполнение всех указанных объёмов.",
          "uk": "Плануєте продати 1000 умовних токенів однією ринковою заявкою. На найкращій ціні купівлі 0,20 $ є попит на 100 токенів (A), на наступній 0,09 $ — на решту 900 (B). Припускаємо виконання всіх вказаних обсягів.",
          "en": "Plan to sell 1,000 hypothetical tokens by market order. Best bid $0.20 has demand for 100 tokens (A); next bid $0.09 for the other 900 (B). Assume all shown quantities execute."
        },
        "question": {
          "ru": "Сколько денег принесёт продажа до комиссии?",
          "uk": "Скільки грошей принесе продаж до комісії?",
          "en": "What proceeds does the sale produce before fees?"
        },
        "options": [
          {
            "ru": "101 $",
            "uk": "101 $",
            "en": "$101"
          },
          {
            "ru": "200 $",
            "uk": "200 $",
            "en": "$200"
          },
          {
            "ru": "90 $",
            "uk": "90 $",
            "en": "$90"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "100×0,20+900×0,09=20+81=101 $. Глубина рынка определяет, по каким ценам исполняется заданное количество.",
          "uk": "100×0,20+900×0,09=20+81=101 $. Глибина ринку визначає, за якими цінами виконується задана кількість.",
          "en": "100×0.20+900×0.09=$20+$81=$101. Market depth determines the execution prices for the full quantity."
        }
      }
    ]
  },
  "practic": {
    "title": {
      "ru": "Условие продажи после ложного пробоя",
      "uk": "Умова продажу після хибного пробою",
      "en": "Sell scenario after a false breakout"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Реакция на сопротивление 100",
          "uk": "Реакція на опір 100",
          "en": "Reaction at resistance 100"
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
              95,
              97,
              99,
              99,
              98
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
              98,
              100,
              103,
              100,
              99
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
              94,
              96,
              98,
              98.5,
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
              97,
              99,
              99,
              98.8,
              97
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебная схема сопротивления 100. Свеча 3 поднялась до 103, затем закрылась ниже сопротивления на отметке 99, её минимум 98. Для этой задачи продажу рассматриваем после возврата ниже 100 и прохода минимума свечи пробоя.",
          "uk": "Навчальна схема опору 100. Свічка 3 вийшла вище до 103, закрилася назад за 99, її мінімум 98. Для цієї задачі продаж розглядаємо після повернення нижче 100 та проходу мінімуму свічки пробою.",
          "en": "Illustrative resistance at 100. Candle 3 trades up to 103, closes back at 99; its low is 98. For this question consider selling after a return below 100 and a move below the breakout candle low."
        },
        "question": {
          "ru": "На какой последующей свече выполнены оба условия?",
          "uk": "На якій наступній свічці виконано обидві умови?",
          "en": "Which subsequent candle meets both conditions?"
        },
        "options": [
          {
            "ru": "Свеча 4",
            "uk": "Свічка 4",
            "en": "Candle 4"
          },
          {
            "ru": "Свеча 5",
            "uk": "Свічка 5",
            "en": "Candle 5"
          },
          {
            "ru": "Ни одна",
            "uk": "Жодна",
            "en": "Neither"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Свеча 4 опустилась лишь до 98,5, выше 98. Свеча 5 прошла минимум 98, дошла до 96 и закрылась ниже сопротивления. Перед входом ещё проверяем стоп выше максимума, ближайшую цель и плановое соотношение риска к прибыли не хуже 1:3 до расходов.",
          "uk": "Свічка 4 опустилася лише до 98,5, вище 98. Свічка 5 пройшла мінімум 98, дійшла до 96 та закрилася нижче опору. Перед входом ще перевіряємо стоп вище максимуму, найближчу ціль і планове співвідношення ризику до прибутку не гірше 1:3 до витрат.",
          "en": "Candle 4 only reaches 98.5, above 98. Candle 5 moves below 98 to 96 and closes below resistance. Before entering, also check a stop above the high, the nearest target and a planned risk-to-reward ratio of at least 1:3 before costs."
        },
        "candles": true,
        "zones": [
          {
            "lo": 100,
            "hi": 100,
            "color": "#087fba"
          }
        ]
      },
      {
        "chartTitle": {
          "ru": "Проверка реакции у 100",
          "uk": "Перевірка реакції біля 100",
          "en": "Checking the reaction near 100"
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
              95,
              97,
              99,
              101,
              99.5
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
              98,
              100,
              103,
              102,
              100.5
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
              94,
              96,
              98,
              99,
              98.5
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
              97,
              99,
              101,
              99.5,
              99
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Тот же условный уровень 100. Свеча 3 достигла 103 и минимума 98, закрылась по 101. Свечи 4 и 5 вернули цену ниже сопротивления. Правило продажи требует также прохода минимума свечи 3.",
          "uk": "Той самий умовний рівень 100. Свічка 3 досягла 103 і мінімуму 98, закрилася за 101. Свічки 4 і 5 повернули ціну нижче опору. Правило продажу вимагає також проходу мінімуму свічки 3.",
          "en": "Same hypothetical level 100. Candle 3 reaches 103 and low 98, closing at 101. Candles 4 and 5 return below resistance. The sell rule also requires breaking candle 3's low."
        },
        "question": {
          "ru": "По заданному плану условие продажи уже выполнено?",
          "uk": "За заданим планом умову продажу вже виконано?",
          "en": "Has the sell condition been met under the stated plan?"
        },
        "options": [
          {
            "ru": "Да, достаточно появления верхней тени",
            "uk": "Так, достатньо появи верхньої тіні",
            "en": "Yes, an upper wick alone is enough"
          },
          {
            "ru": "Да, достаточно цены ниже 100",
            "uk": "Так, достатньо ціни нижче 100",
            "en": "Yes, a price below 100 is enough"
          },
          {
            "ru": "Пока нет: минимум 98 не пройден",
            "uk": "Поки ні: мінімум 98 не пройдено",
            "en": "Not yet: low 98 has not been broken"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Минимумы последних свечей 99 и 98,5, оба выше 98. Возврат под 100 произошёл, но второе условие сделки пока отсутствует. По этому сценарию ждём дальнейшей реакции.",
          "uk": "Мінімуми останніх свічок 99 і 98,5, обидва вище 98. Повернення під 100 відбулося, але другої умови угоди поки немає. За цим сценарієм чекаємо подальшої реакції.",
          "en": "Recent lows are 99 and 98.5, both above 98. Price returned below 100, but the second entry condition is not yet met. Under this scenario, wait for further reaction."
        },
        "candles": true,
        "zones": [
          {
            "lo": 100,
            "hi": 100,
            "color": "#087fba"
          }
        ]
      }
    ]
  },
  "telegram-trading-signals": {
    "title": {
      "ru": "Цена сигнала и доступная цена сделки",
      "uk": "Ціна сигналу та доступна ціна угоди",
      "en": "Signal price and executable price"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Цена сигнала, поздний вход, цель",
          "uk": "Ціна сигналу, пізній вхід, ціль",
          "en": "Signal, late entry and target"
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
              30,
              30.9,
              31
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В сообщении покупка по 30 $. Вы прочитали позднее, доступная цена 30,90 $, цель 31 $. Если купить 10 акций сейчас и продать по цели, общая комиссия за обе операции 1 $.",
          "uk": "У повідомленні купівля за 30 $. Ви прочитали пізніше, доступна ціна 30,90 $, ціль 31 $. Якщо купити 10 акцій зараз і продати за ціллю, загальна комісія за обидві операції 1 $.",
          "en": "Signal entry $30. You read later; available price $30.90 and target $31. If 10 shares are bought now and sold at target, total commission is $1."
        },
        "question": {
          "ru": "Каков результат при достижении цели в таком варианте?",
          "uk": "Який результат при досягненні цілі в такому варіанті?",
          "en": "What is the result at target in this case?"
        },
        "options": [
          {
            "ru": "9 $",
            "uk": "9 $",
            "en": "$9"
          },
          {
            "ru": "0 $",
            "uk": "0 $",
            "en": "$0"
          },
          {
            "ru": "1 $ после комиссии",
            "uk": "1 $ після комісії",
            "en": "$1 after commission"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "10×(31−30,90)−1=0 $. Поздняя цена входа изменила весь потенциальный результат по сравнению с исходным сигналом.",
          "uk": "10×(31−30,90)−1=0 $. Пізня ціна входу змінила весь потенційний результат порівняно з початковим сигналом.",
          "en": "10×(31−30.90)−1=$0. A later entry price changed the entire potential result compared with the original signal."
        }
      },
      {
        "chartTitle": {
          "ru": "Пять учебных сигналов: исполнение подписчика",
          "uk": "П’ять навчальних сигналів: виконання підписника",
          "en": "Five practice signals: follower execution"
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
              "ru": "Сумма ($)",
              "uk": "Сума ($)",
              "en": "Amount ($)"
            },
            "values": [
              9,
              0,
              -21,
              9,
              0
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "После комиссий каждый из четырёх прибыльных сигналов дал +9 $, убыточный −21 $. Подписчик исполнил только две прибыльные сделки и одну убыточную. Два сигнала остались без исполнения.",
          "uk": "Після комісій кожен із чотирьох прибуткових сигналів дав +9 $, збитковий −21 $. Підписник виконав лише дві прибуткові угоди й одну збиткову. Два сигнали залишились без виконання.",
          "en": "After commissions, each of four winning signals yielded +$9, and the losing signal −$21. The follower executed only two winners and one loser. Two signals remained unfilled."
        },
        "question": {
          "ru": "Каков итог подписчика после указанных комиссий, до оплаты подписки?",
          "uk": "Який підсумок підписника після вказаних комісій, до оплати підписки?",
          "en": "What is the follower's result after stated commissions, before subscription fees?"
        },
        "options": [
          {
            "ru": "15 $",
            "uk": "15 $",
            "en": "$15"
          },
          {
            "ru": "18 $",
            "uk": "18 $",
            "en": "$18"
          },
          {
            "ru": "−3 $",
            "uk": "−3 $",
            "en": "−$3"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "9+9−21=−3 $. Полный исходный набор дал бы 4×9−21=15 $, но два прибыльных входа оказались недоступны. Сравнивайте собственные исполнения, а не только отчёт автора.",
          "uk": "9+9−21=−3 $. Повний вихідний набір дав би 4×9−21=15 $, але два прибуткових входи виявилися недоступними. Порівнюйте власні виконання, а не лише звіт автора.",
          "en": "9+9−21=−$3. The original full set would yield 4×9−21=$15, but two winning entries did not execute. Compare your actual fills, not only the author's report."
        }
      }
    ]
  },
  "trading-styles": {
    "title": {
      "ru": "Издержки коротких сделок",
      "uk": "Витрати коротких угод",
      "en": "Costs of short-term trades"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Цена входа и выхода 100 акций",
          "uk": "Ціна входу та виходу 100 акцій",
          "en": "Entry and exit prices for 100 shares"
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
              100.2
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Учебная покупка 100 акций исполнена по 100 $, продажа по 100,20 $. Отдельная комиссия 1 $ за покупку и 1 $ за продажу. Считаем по фактическим ценам.",
          "uk": "Навчальна купівля 100 акцій виконана за 100 $, продаж за 100,20 $. Окрема комісія 1 $ за купівлю і 1 $ за продаж. Рахуємо за фактичними цінами.",
          "en": "Practice buy of 100 shares filled at $100, sell at $100.20. Separate commission $1 on each side. Use actual execution prices."
        },
        "question": {
          "ru": "Каков результат после комиссии?",
          "uk": "Який результат після комісії?",
          "en": "What is the result after commissions?"
        },
        "options": [
          {
            "ru": "18 $",
            "uk": "18 $",
            "en": "$18"
          },
          {
            "ru": "20 $",
            "uk": "20 $",
            "en": "$20"
          },
          {
            "ru": "2 $",
            "uk": "2 $",
            "en": "$2"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "100×(100,20−100)−2=18 $. Комиссия забрала 10% результата до расходов. Спред уже отразился в фактических ценах.",
          "uk": "100×(100,20−100)−2=18 $. Комісія забрала 10% результату до витрат. Спред вже відобразився у фактичних цінах.",
          "en": "100×(100.20−100)−2=$18. Commission consumed 10% of the gross result. Spread is already reflected in the actual fills."
        }
      },
      {
        "chartTitle": {
          "ru": "Меньшее изменение цены при той же комиссии",
          "uk": "Менша зміна ціни за тієї самої комісії",
          "en": "Smaller price move with the same commission"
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
              100.02
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Тот же объём 100 акций и общая комиссия 2 $. Покупка по 100 $, продажа по 100,02 $. Других расходов нет.",
          "uk": "Той самий обсяг 100 акцій і загальна комісія 2 $. Купівля за 100 $, продаж за 100,02 $. Інших витрат немає.",
          "en": "Same position of 100 shares and total commission $2. Buy $100, sell $100.02. No other costs."
        },
        "question": {
          "ru": "Что осталось от ценового результата после комиссии?",
          "uk": "Що залишилося від цінового результату після комісії?",
          "en": "What remains of the price gain after commissions?"
        },
        "options": [
          {
            "ru": "18 $",
            "uk": "18 $",
            "en": "$18"
          },
          {
            "ru": "0 $",
            "uk": "0 $",
            "en": "$0"
          },
          {
            "ru": "2 $",
            "uk": "2 $",
            "en": "$2"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "100×0,02=2 $, комиссия 2 $. Чистый итог 0 $. При малом движении одинаковые расходы занимают большую долю результата — важный момент при коротких сделках.",
          "uk": "100×0,02=2 $, комісія 2 $. Чистий підсумок 0 $. За малого руху однакові витрати займають більшу частку результату — важливий момент у коротких угодах.",
          "en": "100×0.02=$2, commission $2. Net result $0. The same costs take a larger share of a smaller price move, an important consideration in short-term trades."
        }
      }
    ]
  },
  "trading-vs-investing": {
    "title": {
      "ru": "Задача покупки и причина выхода",
      "uk": "Мета купівлі та причина виходу",
      "en": "Purpose of buying and reason to exit"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Два человека покупают одну акцию. Первый планирует сделку по структуре цены с уровнем отмены сценария. Второй изучает развитие бизнеса и рассматривает владение долей несколько лет.",
          "uk": "Дві людини купують одну акцію. Перша планує угоду за структурою ціни з рівнем скасування сценарію. Друга вивчає розвиток бізнесу й розглядає володіння часткою кілька років.",
          "en": "Two people buy the same share. The first plans a price-structure trade with an invalidation level. The second studies business growth and considers holding a stake for years."
        },
        "question": {
          "ru": "Как различить их подходы?",
          "uk": "Як розрізнити їхні підходи?",
          "en": "How do their approaches differ?"
        },
        "options": [
          {
            "ru": "Первый планирует торговую сделку, второй рассматривает долгосрочное вложение",
            "uk": "Перший планує торгову угоду, другий розглядає довгострокове вкладення",
            "en": "First plans a trade, second considers a long-term investment"
          },
          {
            "ru": "Оба автоматически инвесторы, потому что купили акцию",
            "uk": "Обидва автоматично інвестори, бо купили акцію",
            "en": "Both automatically investors because they bought a share"
          },
          {
            "ru": "Оба обязательно скальперы",
            "uk": "Обидва обов’язково скальпери",
            "en": "Both necessarily scalpers"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Один актив можно покупать с разными задачами. Здесь первый ориентируется на торговый сценарий, второй — на основания владения бизнесом. Срок сам по себе не полностью определяет подход.",
          "uk": "Один актив можна купувати з різними цілями. Тут перший орієнтується на торговий сценарій, другий — на підстави володіння бізнесом. Сам строк не повністю визначає підхід.",
          "en": "The same asset can serve different purposes. The first follows a trade scenario, the second a thesis for owning the business. Holding time alone does not fully define the approach."
        },
        "hideChart": true
      },
      {
        "chartTitle": {
          "ru": "Учебная ситуация",
          "uk": "Навчальна ситуація",
          "en": "Practice scenario"
        },
        "labels": [],
        "series": [],
        "description": {
          "ru": "Трейдер заранее записал условие отмены сделки. Цена его достигла, и теперь возникает желание назвать покупку инвестиционной, лишь бы не фиксировать убыток.",
          "uk": "Трейдер заздалегідь записав умову скасування угоди. Ціна її досягла, і тепер виникає бажання назвати купівлю інвестиційною, аби не фіксувати збиток.",
          "en": "A trader documented an invalidation condition. Price reaches it, and the trader is tempted to relabel the purchase an investment just to avoid realizing a loss."
        },
        "question": {
          "ru": "Что нужно проверить, прежде чем считать такое удержание инвестицией?",
          "uk": "Що потрібно перевірити, перш ніж вважати таке утримання інвестицією?",
          "en": "What should you check before treating this holding as an investment?"
        },
        "options": [
          {
            "ru": "Можно ли продлить срок, сохранив прежний лимит риска",
            "uk": "Чи можна продовжити строк, зберігши попередній ліміт ризику",
            "en": "Whether the holding period can be extended within the old risk limit"
          },
          {
            "ru": "Есть ли отдельное основание владеть активом долгосрочно",
            "uk": "Чи є окрема підстава володіти активом довгостроково",
            "en": "Whether there is an independent reason to own the asset long term"
          },
          {
            "ru": "Сколько нужно роста для возврата к цене покупки",
            "uk": "Скільки потрібно зростання для повернення до ціни купівлі",
            "en": "How far price needs to rise to reach the purchase price"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Смена названия не создаёт оснований для долгосрочного владения и не устраняет возможный убыток. Оценку исходной сделки ведут по первоначально записанным условиям; инвестиционная идея требует своего анализа.",
          "uk": "Зміна назви не створює підстав для довгострокового володіння та не усуває можливий збиток. Оцінку вихідної угоди ведуть за початково записаними умовами; інвестиційна ідея потребує власного аналізу.",
          "en": "Changing the label does not create a long-term ownership thesis or remove potential loss. Judge the original trade using its documented rules; an investment idea requires its own analysis."
        },
        "hideChart": true
      }
    ]
  },
  "where-does-trading-profit-come-from": {
    "title": {
      "ru": "Прибыль от цены и расчёт по фьючерсу",
      "uk": "Прибуток від ціни та розрахунок за ф’ючерсом",
      "en": "Price profit and futures settlement"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Три последовательные сделки с акцией",
          "uk": "Три послідовні угоди з акцією",
          "en": "Three successive share prices"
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
              30,
              35,
              38
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Первый участник приобрёл акцию за 30 $ (A), продал Анне за 35 $ (B). Позже Анна продала её за 38 $ (C). По одной акции, комиссии не учитываем.",
          "uk": "Перший учасник придбав акцію за 30 $ (A), продав Анні за 35 $ (B). Пізніше Анна продала її за 38 $ (C). По одній акції, комісії не враховуємо.",
          "en": "First participant buys a share at $30 (A), sells to Anna at $35 (B). Anna later sells it at $38 (C). One share each, ignoring fees."
        },
        "question": {
          "ru": "Каков денежный результат каждой завершённой покупки и продажи?",
          "uk": "Який грошовий результат кожної завершеної купівлі та продажу?",
          "en": "What is each completed buy-and-sell result?"
        },
        "options": [
          {
            "ru": "Первый +5 $, Анна +3 $",
            "uk": "Перший +5 $, Анна +3 $",
            "en": "First +$5, Anna +$3"
          },
          {
            "ru": "Первый +5 $, Анна −5 $",
            "uk": "Перший +5 $, Анна −5 $",
            "en": "First +$5, Anna −$5"
          },
          {
            "ru": "Первый +35 $, Анна +38 $",
            "uk": "Перший +35 $, Анна +38 $",
            "en": "First +$35, Anna +$38"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Первый: 35−30=5 $. Анна: 38−35=3 $. Она получила акцию за свою покупку и заработала на следующем движении цены. Это не расчёт нулевой суммы между этими покупателями.",
          "uk": "Перший: 35−30=5 $. Анна: 38−35=3 $. Вона отримала акцію за свою купівлю й заробила на наступному русі ціни. Це не розрахунок нульової суми між цими покупцями.",
          "en": "First: 35−30=$5. Anna: 38−35=$3. She received the share and profited from the next price move. This is not a zero-sum settlement between these buyers."
        }
      },
      {
        "chartTitle": {
          "ru": "Расчётная цена условного фьючерса",
          "uk": "Розрахункова ціна умовного ф’ючерса",
          "en": "Hypothetical futures settlement price"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Пункты",
              "uk": "Пункти",
              "en": "Points"
            },
            "values": [
              100,
              103
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Две стороны держат по одному линейному фьючерсному контракту: один купил, другой продал. Стоимость пункта 5 $, расчётная цена выросла на 3 пункта. До комиссий.",
          "uk": "Дві сторони тримають по одному лінійному ф’ючерсному контракту: один купив, інший продав. Вартість пункту 5 $, розрахункова ціна зросла на 3 пункти. До комісій.",
          "en": "Two sides hold one linear futures contract each: one bought and the other sold. Point value $5; settlement price rose by 3 points. Before commissions."
        },
        "question": {
          "ru": "Как различаются результаты сторон за это движение?",
          "uk": "Як різняться результати сторін за цей рух?",
          "en": "How do the two sides' results differ for this move?"
        },
        "options": [
          {
            "ru": "Оба +15 $",
            "uk": "Обидва +15 $",
            "en": "Both +$15"
          },
          {
            "ru": "Длинная +15 $, короткая −15 $",
            "uk": "Довга +15 $, коротка −15 $",
            "en": "Long +$15, short −$15"
          },
          {
            "ru": "Длинная +3 $, короткая −3 $",
            "uk": "Довга +3 $, коротка −3 $",
            "en": "Long +$3, short −$3"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "3×5=15 $. По расчётам фьючерса выигрыш длинной стороны соответствует убытку короткой до расходов. Это другая механика, чем последовательная продажа акции.",
          "uk": "3×5=15 $. За розрахунками ф’ючерса виграш довгої сторони відповідає збитку короткої до витрат. Це інша механіка, ніж послідовний продаж акції.",
          "en": "3×5=$15. In futures settlement, the long's gain matches the short's loss before costs. This differs from successive sales of a share."
        }
      }
    ]
  }
} satisfies Record<string,ArticlePractice>;
