import type { ArticlePractice } from './article-visual-practice.data';
export const secondPractices={
  "elliott-waves": {
    "title": {
      "ru": "Проверка волновой разметки",
      "uk": "Перевірка хвильової розмітки",
      "en": "Checking wave counts"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "0",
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
              104,
              125,
              117,
              132
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Предполагаемый обычный восходящий импульс. Цифры — окончания волн; 0 — начало. Проверяем только ценовые правила этой модели.",
          "uk": "Імовірний звичайний висхідний імпульс. Цифри — завершення хвиль; 0 — початок. Перевіряємо лише цінові правила цієї моделі.",
          "en": "Proposed ordinary upward impulse. Numbers mark wave endpoints; 0 marks the beginning. Check only this model's price rules."
        },
        "question": {
          "ru": "Соответствует ли разметка трём ценовым правилам импульса?",
          "uk": "Чи відповідає розмітка трьом ціновим правилам імпульсу?",
          "en": "Does the count meet the three impulse price rules?"
        },
        "options": [
          {
            "ru": "Да: все три ценовых правила соблюдены",
            "uk": "Так: усі три цінові правила дотримано",
            "en": "Yes: all three price rules are met"
          },
          {
            "ru": "Нет: волна 4 зашла в область волны 1",
            "uk": "Ні: хвиля 4 зайшла в область хвилі 1",
            "en": "No: wave 4 overlaps wave 1"
          },
          {
            "ru": "Нет: волна 2 опустилась ниже начала",
            "uk": "Ні: хвиля 2 опустилася нижче початку",
            "en": "No: wave 2 falls below the start"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Волны 1, 3 и 5 имеют длины 10, 21 и 15. Минимумы 104 и 117 соблюдают границы 100 и 110. Ценовые условия выполнены; для полноценной разметки отдельно проверяют подволны.",
          "uk": "Хвилі 1, 3 та 5 мають довжини 10, 21 і 15. Мінімуми 104 та 117 дотримуються меж 100 і 110. Цінові умови виконано; для повноцінної розмітки окремо перевіряють підхвилі.",
          "en": "Waves 1, 3 and 5 measure 10, 21 and 15. Lows at 104 and 117 respect 100 and 110. The price rules are met; a complete wave count also checks subdivisions."
        },
        "waveLabels": true
      },
      {
        "chartTitle": {
          "ru": "Учебный график",
          "uk": "Навчальний графік",
          "en": "Practice chart"
        },
        "labels": [
          "0",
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
              114,
              111,
              123
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Проверяем другой вариант обычного восходящего импульса. Цифры на графике — окончания волн; 0 — начало. Сравните длины волн 1, 3 и 5.",
          "uk": "Перевіряємо інший варіант звичайного висхідного імпульсу. Цифри на графіку — завершення хвиль; 0 — початок. Порівняйте довжини хвиль 1, 3 та 5.",
          "en": "Check another proposed ordinary upward impulse. Numbers mark wave endpoints; 0 marks the beginning. Compare the lengths of waves 1, 3 and 5."
        },
        "question": {
          "ru": "Какое правило нарушено?",
          "uk": "Яке правило порушено?",
          "en": "Which rule is broken?"
        },
        "options": [
          {
            "ru": "Волна 4 зашла ниже 110",
            "uk": "Хвиля 4 зайшла нижче 110",
            "en": "Wave 4 falls below 110"
          },
          {
            "ru": "Третья волна оказалась самой короткой",
            "uk": "Третя хвиля виявилася найкоротшою",
            "en": "Wave 3 is the shortest"
          },
          {
            "ru": "Волна 2 вернулась к началу первой",
            "uk": "Хвиля 2 повернулася до початку першої",
            "en": "Wave 2 returns to the beginning of wave 1"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Длины волн 1, 3 и 5 — 10, 6 и 12. Самая короткая здесь третья, поэтому именно этот счёт обычного импульса не подходит. Требуется альтернативная разметка.",
          "uk": "Довжини хвиль 1, 3 і 5 — 10, 6 та 12. Найкоротша тут третя, тому саме цей рахунок звичайного імпульсу не підходить. Потрібна альтернативна розмітка.",
          "en": "Waves 1, 3 and 5 measure 10, 6 and 12. Wave 3 is shortest, so this particular ordinary impulse count is invalid. Consider an alternative count."
        },
        "waveLabels": true
      }
    ]
  },
  "smart-money-guide": {
    "title": {
      "ru": "BOS и CHoCH по структуре",
      "uk": "BOS та CHoCH за структурою",
      "en": "BOS and CHoCH in market structure"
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
          "7"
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
              102,
              110,
              106,
              108,
              112
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Прежний максимум",
              "uk": "Попередній максимум",
              "en": "Previous high"
            },
            "values": [
              110,
              110,
              110,
              110,
              110,
              110,
              110
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Для упражнения выбираем заметные поворотные точки по закрытиям. После роста максимум 110, следующий минимум 106. Пробой считаем по закрытию.",
          "uk": "Для вправи вибираємо помітні поворотні точки за закриттями. Після зростання максимум 110, наступний мінімум 106. Пробій рахуємо за закриттям.",
          "en": "For this exercise, use visible turning points based on closes. After an advance, the high is 110 and the next low 106. Require a close through the level."
        },
        "question": {
          "ru": "Что обозначает последнее закрытие 112 по выбранному правилу SMC?",
          "uk": "Що позначає останнє закриття 112 за вибраним правилом SMC?",
          "en": "What does the final close at 112 signify under the chosen SMC rule?"
        },
        "options": [
          {
            "ru": "CHoCH вниз",
            "uk": "CHoCH вниз",
            "en": "Downward CHoCH"
          },
          {
            "ru": "BOS вверх: пробит максимум в направлении роста",
            "uk": "BOS вгору: пробито максимум у напрямку зростання",
            "en": "Upward BOS: a break of the high in the upward direction"
          },
          {
            "ru": "Цена осталась ниже 110",
            "uk": "Ціна залишилася нижче 110",
            "en": "Price remained below 110"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "112 выше 110, и преодолён максимум по направлению предыдущего движения. В данной разметке это BOS вверх; для сделки затем оценивают реакцию и риск.",
          "uk": "112 вище 110, і подолано максимум за напрямком попереднього руху. У цій розмітці це BOS вгору; для угоди далі оцінюють реакцію й ризик.",
          "en": "112 is above 110, breaking a high in the direction of the preceding move. In this count that is an upward BOS; then assess reaction and risk for any trade."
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
          "7"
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
              102,
              110,
              106,
              112,
              103
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Предыдущий повышенный минимум",
              "uk": "Попередній підвищений мінімум",
              "en": "Previous higher low"
            },
            "values": [
              106,
              106,
              106,
              106,
              106,
              106,
              106
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Рост сопровождался повышением максимумов и минимумов. Выбранный повышенный минимум — 106; проверяем закрытие 103.",
          "uk": "Зростання супроводжувалося підвищенням максимумів та мінімумів. Вибраний підвищений мінімум — 106; перевіряємо закриття 103.",
          "en": "The rise produced higher highs and lows. The selected higher low is 106; examine the close at 103."
        },
        "question": {
          "ru": "Что позволяет предположить пробой 106 в рамках этой разметки?",
          "uk": "Що дозволяє припустити пробій 106 у межах цієї розмітки?",
          "en": "What does a break of 106 suggest under this count?"
        },
        "options": [
          {
            "ru": "Сохранение последовательности повышенных минимумов",
            "uk": "Збереження послідовності підвищених мінімумів",
            "en": "The sequence of higher lows remains intact"
          },
          {
            "ru": "BOS вверх",
            "uk": "BOS вгору",
            "en": "Upward BOS"
          },
          {
            "ru": "CHoCH вниз: нарушена последовательность роста",
            "uk": "CHoCH вниз: порушено послідовність зростання",
            "en": "Downward CHoCH: the rising sequence has been broken"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "103 ниже выбранного минимума 106. Это нарушение восходящей последовательности, которое позволяет рассмотреть гипотезу смены структуры и ждать дальнейшей реакции.",
          "uk": "103 нижче вибраного мінімуму 106. Це порушення висхідної послідовності, що дозволяє розглянути гіпотезу зміни структури і чекати подальшої реакції.",
          "en": "103 is below the selected low at 106. This breaks the rising sequence, suggesting a possible structure change to examine through subsequent price reaction."
        }
      }
    ]
  },
  "imbalance-fvg": {
    "title": {
      "ru": "Границы Fair Value Gap",
      "uk": "Межі Fair Value Gap",
      "en": "Fair Value Gap boundaries"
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
          "3"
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
              101,
              107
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
              102,
              108,
              111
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
              100,
              106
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
              101,
              107,
              110
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Бычья последовательность трёх закрытых свечей. Отметьте промежуток между максимумом первой и минимумом третьей.",
          "uk": "Бичача послідовність трьох закритих свічок. Відмітьте проміжок між максимумом першої та мінімумом третьої.",
          "en": "Three closed candles in a bullish sequence. Locate the interval between the high of the first and the low of the third."
        },
        "question": {
          "ru": "Какие границы у бычьего FVG?",
          "uk": "Які межі бичачого FVG?",
          "en": "What are the boundaries of the bullish FVG?"
        },
        "options": [
          {
            "ru": "100–107",
            "uk": "100–107",
            "en": "100–107"
          },
          {
            "ru": "106–111",
            "uk": "106–111",
            "en": "106–111"
          },
          {
            "ru": "102–106",
            "uk": "102–106",
            "en": "102–106"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Максимум первой свечи 102, минимум третьей 106. Между ними остаётся ценовой промежуток 102–106 по правилу трёх свечей.",
          "uk": "Максимум першої свічки 102, мінімум третьої 106. Між ними залишається ціновий проміжок 102–106 за правилом трьох свічок.",
          "en": "The first candle high is 102 and the third candle low 106. The three-candle rule defines an interval from 102 to 106."
        },
        "candles": true,
        "revealZones": [
          {
            "lo": 102,
            "hi": 106,
            "color": "#16865e"
          }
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
              111,
              109,
              102,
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
              112,
              110,
              103,
              105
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
              108,
              101,
              99,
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
              109,
              102,
              101,
              104
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Первые три свечи сформировали медвежий FVG между максимумом третьей 103 и минимумом первой 108. Затем цена начала возвращаться.",
          "uk": "Перші три свічки сформували ведмежий FVG між максимумом третьої 103 та мінімумом першої 108. Потім ціна почала повертатися.",
          "en": "The first three candles formed a bearish FVG between the third high of 103 and first low of 108. Price then began to return."
        },
        "question": {
          "ru": "Полностью ли четвёртая свеча закрыла эту область по её максимуму?",
          "uk": "Чи повністю четверта свічка закрила цю область за її максимумом?",
          "en": "Has candle four fully covered the area based on its high?"
        },
        "options": [
          {
            "ru": "Нет, максимум 105 вошёл в зону, но не достиг 108",
            "uk": "Ні, максимум 105 увійшов у зону, але не досяг 108",
            "en": "No: high 105 entered the zone but did not reach 108"
          },
          {
            "ru": "Да, любое касание полностью закрывает FVG",
            "uk": "Так, будь-яке торкання повністю закриває FVG",
            "en": "Yes: any touch fully covers an FVG"
          },
          {
            "ru": "Цена не коснулась зоны",
            "uk": "Ціна не торкнулася зони",
            "en": "Price did not touch the zone"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "104 — закрытие внутри области, 105 — максимум. Цена вошла в FVG 103–108, но верхней границы 108 пока не достигла. Это частичный возврат; дальше наблюдаем реакцию.",
          "uk": "104 — закриття всередині області, 105 — максимум. Ціна увійшла в FVG 103–108, але верхньої межі 108 поки не досягла. Це часткове повернення; далі спостерігаємо реакцію.",
          "en": "Close 104 is inside the area and the high is 105. Price has entered FVG 103–108 but not reached its upper edge at 108. It is a partial return; observe the subsequent reaction."
        },
        "candles": true,
        "zones": [
          {
            "lo": 103,
            "hi": 108,
            "color": "#ba4b43"
          }
        ],
        "revealZones": [
          {
            "lo": 103,
            "hi": 105,
            "color": "#16865e"
          }
        ]
      }
    ]
  },
  "order-block": {
    "title": {
      "ru": "Поиск и проверка ордер-блока",
      "uk": "Пошук і перевірка ордер-блоку",
      "en": "Finding and testing an order block"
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
              100,
              103,
              102,
              101,
              106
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
              104,
              103,
              107,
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
              99,
              101,
              100,
              100,
              105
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
              103,
              102,
              101,
              106,
              109
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Прежний максимум 105. После него две нисходящие свечи, затем импульс выше 105. Применяем правило статьи: последняя противоположная свеча, границы по всему диапазону с тенями.",
          "uk": "Попередній максимум 105. Після нього дві низхідні свічки, потім імпульс вище 105. Застосовуємо правило статті: остання протилежна свічка, межі за всім діапазоном з тінями.",
          "en": "Previous high 105. Two bearish candles follow, then an impulse above 105. Apply the article's rule: the final opposite candle, with full wick-to-wick boundaries."
        },
        "question": {
          "ru": "Какую область отмечаем кандидатом на бычий ордер-блок?",
          "uk": "Яку область відмічаємо кандидатом на бичачий ордер-блок?",
          "en": "Which area do we mark as a candidate bullish order block?"
        },
        "options": [
          {
            "ru": "101–104 (свеча 2)",
            "uk": "101–104 (свічка 2)",
            "en": "101–104 (candle 2)"
          },
          {
            "ru": "100–103 (свеча 3)",
            "uk": "100–103 (свічка 3)",
            "en": "100–103 (candle 3)"
          },
          {
            "ru": "105–110 (свеча 5)",
            "uk": "105–110 (свічка 5)",
            "en": "105–110 (candle 5)"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Последняя нисходящая свеча перед импульсом — третья, с минимумом 100 и максимумом 103. После выхода выше 105 область можно использовать для наблюдения за реакцией при возврате.",
          "uk": "Остання низхідна свічка перед імпульсом — третя, з мінімумом 100 і максимумом 103. Після виходу вище 105 область можна використовувати для спостереження за реакцією при поверненні.",
          "en": "The final bearish candle before the impulse is candle 3, with low 100 and high 103. After price moves above 105, use the area to observe a possible reaction on a return."
        },
        "candles": true,
        "revealZones": [
          {
            "lo": 100,
            "hi": 103,
            "color": "#16865e"
          }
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
              "ru": "Открытие",
              "uk": "Відкриття",
              "en": "Open"
            },
            "values": [
              109,
              108,
              103,
              101,
              104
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
              110,
              109,
              104,
              106,
              105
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
              108,
              102,
              100,
              101,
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
              108,
              103,
              101,
              104,
              100
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Медвежья область 105–107 отмечена заранее. По учебному плану ждём возврата в неё снизу, затем закрытия следующей свечи ниже 105.",
          "uk": "Ведмежу область 105–107 відмічено заздалегідь. За навчальним планом чекаємо повернення до неї знизу, потім закриття наступної свічки нижче 105.",
          "en": "A bearish area at 105–107 is marked in advance. The practice plan waits for a retest from below and then a close of the following candle below 105."
        },
        "question": {
          "ru": "На какой свече после касания выполнено условие сценария?",
          "uk": "На якій свічці після торкання виконано умову сценарію?",
          "en": "On which candle after the touch is the scenario condition met?"
        },
        "options": [
          {
            "ru": "Свеча 3",
            "uk": "Свічка 3",
            "en": "Candle 3"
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
        "correct": 2,
        "explanation": {
          "ru": "На свече 4 максимум 106 достиг зоны. Следующая свеча закрылась на 100, ниже её границы 105. Такое движение соответствует заранее заданному условию реакции.",
          "uk": "На свічці 4 максимум 106 досяг зони. Наступна свічка закрилася на 100, нижче її межі 105. Такий рух відповідає заздалегідь заданій умові реакції.",
          "en": "Candle 4 high at 106 touches the zone. The next candle closes at 100, below its boundary of 105. That meets the preselected price reaction condition."
        },
        "candles": true,
        "zones": [
          {
            "lo": 105,
            "hi": 107,
            "color": "#ba4b43"
          }
        ]
      }
    ]
  },
  "liquidity-pools": {
    "title": {
      "ru": "Прокол уровня или продолжение",
      "uk": "Прокол рівня чи продовження",
      "en": "Level sweep or continuation"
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
              104,
              107,
              105,
              108,
              109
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
              110,
              108,
              110,
              112,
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
              103,
              104,
              104,
              107,
              105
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
              107,
              105,
              108,
              109,
              106
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Два прежних максимума около 110 — область возможных стопов продавцов. Для упражнения свип — выход за максимум с закрытием обратно ниже него на той же свече.",
          "uk": "Два попередні максимуми близько 110 — область можливих стопів продавців. Для вправи свип — вихід за максимум із закриттям назад нижче нього на тій самій свічці.",
          "en": "Two prior highs near 110 are an area of possible seller stops. For this exercise, a sweep means moving above the high and closing back below it on the same candle."
        },
        "question": {
          "ru": "На какой свече выполнено это условие?",
          "uk": "На якій свічці виконано цю умову?",
          "en": "Which candle meets this condition?"
        },
        "options": [
          {
            "ru": "Свеча 1",
            "uk": "Свічка 1",
            "en": "Candle 1"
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
          "ru": "У свечи 4 максимум 112 выше 110, закрытие 109 ниже. Такой возврат позволяет предположить снятие ликвидности по выбранному правилу; свеча 5 показывает дальнейшее снижение.",
          "uk": "У свічки 4 максимум 112 вище 110, закриття 109 нижче. Таке повернення дозволяє припустити зняття ліквідності за вибраним правилом; свічка 5 показує подальше зниження.",
          "en": "Candle 4 high at 112 exceeds 110 and its close at 109 is below. Under the chosen rule, this suggests a potential liquidity sweep; candle 5 shows further downside."
        },
        "candles": true,
        "zones": [
          {
            "lo": 110,
            "hi": 110,
            "color": "#087fba"
          }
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
              106,
              103,
              105,
              102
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
              107,
              106,
              106,
              103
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
              102,
              100,
              97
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
              103,
              105,
              102,
              98
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Два минимума на 100. На четвёртой свече цена прошла ниже уровня; по правилу упражнения свип вниз требует закрытия обратно выше 100 на той же свече.",
          "uk": "Два мінімуми на 100. На четвертій свічці ціна пройшла нижче рівня; за правилом вправи свип вниз вимагає закриття назад вище 100 на тій самій свічці.",
          "en": "Two lows at 100. Candle 4 moves below the level; the exercise defines a downward sweep as a close back above 100 on the same candle."
        },
        "question": {
          "ru": "Как трактовать четвёртую свечу по этому правилу?",
          "uk": "Як трактувати четверту свічку за цим правилом?",
          "en": "How is candle 4 interpreted under this rule?"
        },
        "options": [
          {
            "ru": "Пробой с закрытием ниже; можно проверить продолжение",
            "uk": "Пробій із закриттям нижче; можна перевірити продовження",
            "en": "A break with a close below; examine possible continuation"
          },
          {
            "ru": "Свип с возвратом выше 100",
            "uk": "Свип із поверненням вище 100",
            "en": "Sweep with a return above 100"
          },
          {
            "ru": "Уровень вообще не был пройден",
            "uk": "Рівень узагалі не було пройдено",
            "en": "The level was never crossed"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Минимум 97 и закрытие 98 ниже 100. Возврата по правилу упражнения пока нет. Можно рассматривать сценарий продолжения и смотреть реакцию следующих свечей.",
          "uk": "Мінімум 97 і закриття 98 нижче 100. Повернення за правилом вправи поки немає. Можна розглядати сценарій продовження та дивитися реакцію наступних свічок.",
          "en": "Low 97 and close 98 are below 100. There is no return under the exercise rule yet. Consider a continuation scenario and examine the reaction of subsequent candles."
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
  "re-entering-a-trade-after-a-stop-loss": {
    "title": {
      "ru": "Риск повторного входа",
      "uk": "Ризик повторного входу",
      "en": "Risk on re-entry"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Размер новой позиции",
          "uk": "Розмір нової позиції",
          "en": "New position size"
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
              "ru": "Суммарный риск дня ($)",
              "uk": "Сумарний ризик дня ($)",
              "en": "Total daily risk ($)"
            },
            "values": [
              13,
              18,
              23,
              28
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Лимит дня",
              "uk": "Ліміт дня",
              "en": "Daily limit"
            },
            "values": [
              20,
              20,
              20,
              20
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Первая сделка закончилась потерей 8 $. Дневной лимит 20 $. Новый сигнал: вход 32 $, стоп 27 $, риск 5 $ на акцию. Без комиссий и при исполнении по стоп-цене.",
          "uk": "Перша угода закінчилась втратою 8 $. Денний ліміт 20 $. Новий сигнал: вхід 32 $, стоп 27 $, ризик 5 $ на акцію. Без комісій і за виконання за стоп-ціною.",
          "en": "First trade lost $8. Daily limit $20. New setup: entry $32, stop $27, planned risk $5 per share. Ignore fees and assume execution at the stop price."
        },
        "question": {
          "ru": "Сколько целых акций максимум допускает оставшийся лимит?",
          "uk": "Скільки цілих акцій максимум допускає залишок ліміту?",
          "en": "What is the maximum whole-share position within the remaining limit?"
        },
        "options": [
          {
            "ru": "4 акции",
            "uk": "4 акції",
            "en": "4 shares"
          },
          {
            "ru": "3 акции",
            "uk": "3 акції",
            "en": "3 shares"
          },
          {
            "ru": "2 акции",
            "uk": "2 акції",
            "en": "2 shares"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Осталось 20−8 = 12 $. Две акции рискуют 10 $, сумма с первым убытком 18 $. Три акции уже дали бы 23 $, выше лимита.",
          "uk": "Залишилося 20−8 = 12 $. Дві акції ризикують 10 $, сума з першою втратою 18 $. Три акції вже дали б 23 $, вище ліміту.",
          "en": "$12 remains. Two shares risk $10, bringing total daily planned loss to $18. Three shares would bring it to $23, beyond the limit."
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
          "7"
        ],
        "series": [
          {
            "label": {
              "ru": "Ключевые цены",
              "uk": "Ключові ціни",
              "en": "Key prices"
            },
            "values": [
              35.5,
              31,
              29,
              28,
              31,
              30,
              32
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Ближайший прошлый максимум",
              "uk": "Найближчий попередній максимум",
              "en": "Nearest past high"
            },
            "values": [
              35.5,
              35.5,
              35.5,
              35.5,
              35.5,
              35.5,
              35.5
            ],
            "color": "#ba6443",
            "dashed": true
          },
          {
            "label": {
              "ru": "Плановый стоп",
              "uk": "Плановий стоп",
              "en": "Planned stop"
            },
            "values": [
              27,
              27,
              27,
              27,
              27,
              27,
              27
            ],
            "color": "#ba4b43",
            "dashed": true
          }
        ],
        "description": {
          "ru": "После первого стопа цена вернулась к 31 $, откатилась к 30 $ и закрылась на 32 $. На графике ключевые цены, включая минимум 28 $, а не ряд закрытий. Новый вход 32 $, стоп 27 $, ближайший прошлый максимум 35,50 $. По плану нужна потенциальная прибыль не меньше двойного риска.",
          "uk": "Після першого стопа ціна повернулася до 31 $, відкотилася до 30 $ і закрилася на 32 $. На графіку ключові ціни, зокрема мінімум 28 $, а не ряд закриттів. Новий вхід 32 $, стоп 27 $, найближчий попередній максимум 35,50 $. За планом потрібен потенційний прибуток не менший за подвійний ризик.",
          "en": "After the first stop, price returned to $31, pulled back to $30 and closed at $32. The chart shows key prices, including the $28 low, rather than a series of closes. New entry $32, stop $27, nearest past high $35.50. The plan requires potential reward of at least twice the risk."
        },
        "question": {
          "ru": "Как поступить по заданному плану при такой ближайшей цели?",
          "uk": "Як вчинити за заданим планом з такою найближчою ціллю?",
          "en": "How should this setup be treated under the stated plan?"
        },
        "options": [
          {
            "ru": "Пропустить: 3,50 $ прибыли меньше нужных 10 $",
            "uk": "Пропустити: 3,50 $ прибутку менше потрібних 10 $",
            "en": "Skip: $3.50 potential reward is below the required $10"
          },
          {
            "ru": "Войти, потому что цена вернулась к прежней покупке",
            "uk": "Увійти, бо ціна повернулася до попередньої покупки",
            "en": "Enter because price returned to the prior entry"
          },
          {
            "ru": "Увеличить количество для восстановления убытка",
            "uk": "Збільшити кількість для відновлення втрати",
            "en": "Increase quantity to recover the loss"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Риск на акцию 5 $, при 1:2 нужна цель 42 $. До 35,50 $ только 3,50 $. По заданной системе повторный вход пропускаем и ищем другой сценарий.",
          "uk": "Ризик на акцію 5 $, при 1:2 потрібна ціль 42 $. До 35,50 $ лише 3,50 $. За заданою системою повторний вхід пропускаємо й шукаємо інший сценарій.",
          "en": "Risk is $5 per share; a 1:2 risk-to-reward ratio requires a $42 target. The nearest past high offers just $3.50. Under the specified system, skip this re-entry and consider another setup."
        }
      }
    ]
  },
  "averaging-martingale": {
    "title": {
      "ru": "Средняя цена и размер убытка",
      "uk": "Середня ціна та розмір збитку",
      "en": "Average entry and loss size"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Результат при падении цены",
          "uk": "Результат при падінні ціни",
          "en": "Result as price falls"
        },
        "labels": [
          "80",
          "75",
          "70"
        ],
        "series": [
          {
            "label": {
              "ru": "Без докупки ($)",
              "uk": "Без докупівлі ($)",
              "en": "Without adding ($)"
            },
            "values": [
              -20,
              -25,
              -30
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "С докупкой ($)",
              "uk": "З докупівлею ($)",
              "en": "After adding ($)"
            },
            "values": [
              -20,
              -30,
              -40
            ],
            "color": "#ba4b43",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Купили одну акцию по 100 $. При падении до 80 $ сравним прежнюю позицию с докупкой ещё одной акции по 80 $. По горизонтали — текущая цена, без комиссий.",
          "uk": "Купили одну акцію за 100 $. При падінні до 80 $ порівняємо попередню позицію з докупівлею ще однієї акції за 80 $. По горизонталі — поточна ціна, без комісій.",
          "en": "Buy one share at $100. At $80, compare keeping the original position with adding one share at $80. Horizontal axis is current price; ignore fees."
        },
        "question": {
          "ru": "Что происходит с убытком сразу после докупки и при дальнейшем падении до 70 $?",
          "uk": "Що відбувається зі збитком одразу після докупівлі та при подальшому падінні до 70 $?",
          "en": "What happens to loss immediately after adding, and if price later falls to $70?"
        },
        "options": [
          {
            "ru": "Убыток сразу стал меньше; при 70 он равен 20 $",
            "uk": "Збиток одразу став меншим; при 70 він дорівнює 20 $",
            "en": "Loss immediately shrinks; at 70 it is $20"
          },
          {
            "ru": "Сразу −20 $, при 70 — −40 $ вместо −30 $",
            "uk": "Одразу −20 $, при 70 — −40 $ замість −30 $",
            "en": "Immediately −$20, at 70 −$40 instead of −$30"
          },
          {
            "ru": "Покупка второй акции обнуляет прошлый убыток",
            "uk": "Купівля другої акції обнуляє попередній збиток",
            "en": "Buying a second share wipes out the previous loss"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "Средняя цена стала 90 $, но 2 × 80 − 180 = −20 $. При 70 $ результат 2 × 70 − 180 = −40 $. Дополнительная акция увеличила чувствительность к дальнейшему падению.",
          "uk": "Середня ціна стала 90 $, але 2 × 80 − 180 = −20 $. При 70 $ результат 2 × 70 − 180 = −40 $. Додаткова акція збільшила чутливість до подальшого падіння.",
          "en": "Average entry falls to $90, but 2×80−180=−$20. At $70, 2×70−180=−$40. The additional share increases sensitivity to further declines."
        }
      },
      {
        "chartTitle": {
          "ru": "Потери при удвоении размера",
          "uk": "Втрати при подвоєнні розміру",
          "en": "Losses under doubling"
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
              "ru": "Размер попытки ($)",
              "uk": "Розмір спроби ($)",
              "en": "Attempt size ($)"
            },
            "values": [
              50,
              100,
              200,
              400
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Накопленный убыток при полной потере каждой попытки ($)",
              "uk": "Накопичений збиток за повної втрати кожної спроби ($)",
              "en": "Cumulative loss if each attempt is fully lost ($)"
            },
            "values": [
              50,
              150,
              350,
              750
            ],
            "color": "#ba4b43",
            "dashed": false
          },
          {
            "label": {
              "ru": "Начальный капитал",
              "uk": "Початковий капітал",
              "en": "Starting capital"
            },
            "values": [
              600,
              600,
              600,
              600
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Условная схема мартингейла: первая попытка 50 $, после каждой полной потери сумму удваивают. Капитал 600 $, пополнения и плеча нет. Четвёртая попытка на графике показана теоретически.",
          "uk": "Умовна схема мартингейлу: перша спроба 50 $, після кожної повної втрати суму подвоюють. Капітал 600 $, поповнення та плеча немає. Четверту спробу на графіку показано теоретично.",
          "en": "Hypothetical martingale: first attempt $50, doubling after each complete loss. Capital $600, without additional funds or leverage. The fourth attempt is plotted theoretically."
        },
        "question": {
          "ru": "Можно ли после трёх полных убытков открыть четвёртую попытку на 400 $?",
          "uk": "Чи можна після трьох повних втрат відкрити четверту спробу на 400 $?",
          "en": "Can a fourth attempt of $400 be funded after three complete losses?"
        },
        "options": [
          {
            "ru": "Нет, осталось только 250 $",
            "uk": "Ні, залишилося лише 250 $",
            "en": "No, only $250 remains"
          },
          {
            "ru": "Да, осталось 400 $",
            "uk": "Так, залишилося 400 $",
            "en": "Yes, $400 remains"
          },
          {
            "ru": "Да, удвоение автоматически восстанавливает счёт",
            "uk": "Так, подвоєння автоматично відновлює рахунок",
            "en": "Yes, doubling automatically restores the account"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "50+100+200=350 $ потеряно, осталось 250 $. Требуемые 400 $ превышают остаток. Четвёртая точка графика — теоретический размер потерь при наличии средств, а не возможное исполнение на данном счёте.",
          "uk": "50+100+200=350 $ втрачено, залишилося 250 $. Потрібні 400 $ перевищують залишок. Четверта точка графіка — теоретичний розмір втрат за наявності коштів, а не можливе виконання на цьому рахунку.",
          "en": "$50+$100+$200=$350 lost, leaving $250. The required $400 exceeds the balance. The fourth plotted point is a theoretical loss if funds were available, not an executable attempt in this account."
        }
      }
    ]
  },
  "how-to-stop-overtrading": {
    "title": {
      "ru": "Фильтр лишних сделок",
      "uk": "Фільтр зайвих угод",
      "en": "Filtering unnecessary trades"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Две ситуации перед окончанием дня",
          "uk": "Дві ситуації перед завершенням дня",
          "en": "Two setups before the end of the day"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Доступно минут для наблюдения",
              "uk": "Доступно хвилин для спостереження",
              "en": "Minutes available to monitor"
            },
            "values": [
              40,
              15
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Правило плана",
              "uk": "Правило плану",
              "en": "Plan rule"
            },
            "values": [
              30,
              30
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "В вашей учебной стратегии после входа надо следить за ценой 30 минут. Работа до 18:00. Сигнал A — в 17:20, сигнал B — в 17:45. Остальные условия выполнены.",
          "uk": "У вашій навчальній стратегії після входу потрібно стежити за ціною 30 хвилин. Робота до 18:00. Сигнал A — о 17:20, сигнал B — о 17:45. Інші умови виконані.",
          "en": "Your practice strategy requires monitoring price for 30 minutes after entry. Work ends at 18:00. Signal A at 17:20, signal B at 17:45. Other conditions are met."
        },
        "question": {
          "ru": "Какая сделка проходит временной фильтр?",
          "uk": "Яка угода проходить часовий фільтр?",
          "en": "Which trade passes the time filter?"
        },
        "options": [
          {
            "ru": "Только A",
            "uk": "Лише A",
            "en": "Only A"
          },
          {
            "ru": "Только B",
            "uk": "Лише B",
            "en": "Only B"
          },
          {
            "ru": "Обе",
            "uk": "Обидві",
            "en": "Both"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Для A остаётся 40 минут; для B только 15. По записанному правилу B пропускаем, даже если сигнал кажется привлекательным.",
          "uk": "Для A залишається 40 хвилин; для B лише 15. За записаним правилом B пропускаємо, навіть якщо сигнал здається привабливим.",
          "en": "A leaves 40 minutes; B only 15. Under the written rule, skip B even if the setup looks appealing."
        }
      },
      {
        "chartTitle": {
          "ru": "Дни с покупками после 17:30",
          "uk": "Дні з покупками після 17:30",
          "en": "Days with buys after 17:30"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Число дней из 10",
              "uk": "Кількість днів із 10",
              "en": "Days out of 10"
            },
            "values": [
              6,
              2
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "A: десять сопоставимых торговых дней до введения ограничения, покупки после 17:30 в шесть дней. B: после ограничения — в два дня. На каждый период приходится десять дней.",
          "uk": "A: десять зіставних торгових днів до введення обмеження, покупки після 17:30 у шість днів. B: після обмеження — у два дні. На кожен період припадає десять днів.",
          "en": "A: ten comparable trading days before introducing the rule, buys after 17:30 on six days. B: ten days after introducing it, buys after 17:30 on two days."
        },
        "question": {
          "ru": "Что можно проверить по этим числам?",
          "uk": "Що можна перевірити за цими числами?",
          "en": "What can we assess using these counts?"
        },
        "options": [
          {
            "ru": "Прибыль стала в три раза больше",
            "uk": "Прибуток став утричі більшим",
            "en": "Profit tripled"
          },
          {
            "ru": "Стратегия теперь обязательно прибыльная",
            "uk": "Стратегія тепер обов’язково прибуткова",
            "en": "The strategy is now necessarily profitable"
          },
          {
            "ru": "Доля дней с покупками после 17:30 снизилась с 60% до 20%",
            "uk": "Частка днів із покупками після 17:30 знизилася з 60% до 20%",
            "en": "The share of days with buys after 17:30 fell from 60% to 20%"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Раньше поздние покупки встречались в шести днях из десяти, после введения ограничения — в двух. Изменение финансового результата проверяем отдельно по журналу с учётом расходов.",
          "uk": "Раніше пізні покупки траплялися в шести днях із десяти, після введення обмеження — у двох. Зміну фінансового результату перевіряємо окремо за журналом з урахуванням витрат.",
          "en": "Late purchases occurred on six of ten days before the restriction and two after it. Check changes in financial results separately in the journal, including costs."
        }
      }
    ]
  },
  "trading-without-a-stop-loss": {
    "title": {
      "ru": "Что меняется при дальнейшем падении",
      "uk": "Що змінюється при подальшому падінні",
      "en": "What changes during a further decline"
    },
    "cases": [
      {
        "chartTitle": {
          "ru": "Результат открытой позиции",
          "uk": "Результат відкритої позиції",
          "en": "Open-position result"
        },
        "labels": [
          "82",
          "79.5",
          "78",
          "75"
        ],
        "series": [
          {
            "label": {
              "ru": "P/L 20 акций ($)",
              "uk": "P/L 20 акцій ($)",
              "en": "P/L for 20 shares ($)"
            },
            "values": [
              0,
              -50,
              -80,
              -140
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "Купили 20 акций по 82 $. По плану позицию закрываем после завершения пятнадцатиминутной свечи ниже 80 $. Свеча закрылась по 79,50 $, но позиция осталась открытой. Сейчас цена 78 $.",
          "uk": "Купили 20 акцій за 82 $. За планом позицію закриваємо після завершення п’ятнадцятихвилинної свічки нижче 80 $. Свічка закрилася за 79,50 $, але позиція залишилася відкритою. Зараз ціна 78 $.",
          "en": "Bought 20 shares at $82. Under the plan, exit after a fifteen-minute candle closes below $80. The candle closed at $79.50, but the position remained open. Price is now $78."
        },
        "question": {
          "ru": "Какой текущий нереализованный результат при цене 78 $?",
          "uk": "Який поточний нереалізований результат за ціни 78 $?",
          "en": "What is the current unrealized result at $78?"
        },
        "options": [
          {
            "ru": "−50 $",
            "uk": "−50 $",
            "en": "−$50"
          },
          {
            "ru": "−80 $",
            "uk": "−80 $",
            "en": "−$80"
          },
          {
            "ru": "−140 $",
            "uk": "−140 $",
            "en": "−$140"
          }
        ],
        "correct": 1,
        "explanation": {
          "ru": "20 × (78−82) = −80 $ без расходов. При исполнении по 79,50 $ убыток составил бы 50 $, разница 30 $. При условном дальнейшем падении до 75 $ открытый убыток составил бы 140 $.",
          "uk": "20 × (78−82) = −80 $ без витрат. При виконанні за 79,50 $ збиток становив би 50 $, різниця 30 $. За умовного подальшого падіння до 75 $ відкритий збиток становив би 140 $.",
          "en": "20×(78−82)=−$80 before costs. Execution at $79.50 would have lost $50, a $30 difference. If price hypothetically fell further to $75, open loss would be $140."
        }
      },
      {
        "chartTitle": {
          "ru": "Два варианта выхода",
          "uk": "Два варіанти виходу",
          "en": "Two exit prices"
        },
        "labels": [
          "A",
          "B"
        ],
        "series": [
          {
            "label": {
              "ru": "Закрытый результат ($)",
              "uk": "Закритий результат ($)",
              "en": "Realized result ($)"
            },
            "values": [
              -80,
              -140
            ],
            "color": "#087fba",
            "dashed": false
          }
        ],
        "description": {
          "ru": "В той же учебной позиции 20 акций по 82 $. Вариант A — выход сейчас по 78 $, B — выход позже по 75 $. Предполагаем исполнение по указанным ценам; комиссии не учитываем.",
          "uk": "У тій самій навчальній позиції 20 акцій за 82 $. Варіант A — вихід зараз за 78 $, B — вихід пізніше за 75 $. Припускаємо виконання за вказаними цінами; комісії не враховуємо.",
          "en": "Same practice position of 20 shares at $82. A exits at $78, B later at $75. Assume execution at the stated prices and ignore fees."
        },
        "question": {
          "ru": "На сколько увеличился бы убыток в варианте B относительно A?",
          "uk": "На скільки збільшився б збиток у варіанті B порівняно з A?",
          "en": "By how much would loss in B increase relative to A?"
        },
        "options": [
          {
            "ru": "60 $",
            "uk": "60 $",
            "en": "$60"
          },
          {
            "ru": "3 $",
            "uk": "3 $",
            "en": "$3"
          },
          {
            "ru": "140 $",
            "uk": "140 $",
            "en": "$140"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Разница цены выхода 3 $, на 20 акций это 60 $. Этот расчёт показывает денежный эффект дополнительного движения, если выход не выполнен по первоначальному плану.",
          "uk": "Різниця ціни виходу 3 $, на 20 акцій це 60 $. Цей розрахунок показує грошовий ефект додаткового руху, якщо вихід не виконано за початковим планом.",
          "en": "The exit price difference is $3, or $60 for 20 shares. This illustrates the monetary effect of an additional move when the original exit plan was not executed."
        }
      }
    ]
  },
  "simple-trading-strategies-for-beginners": {
    "title": {
      "ru": "Выберите подходящую рыночную ситуацию",
      "uk": "Оберіть відповідну ринкову ситуацію",
      "en": "Choose the matching market setup"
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
              100,
              105,
              102,
              110,
              106,
              114,
              110,
              113
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Последняя область отката",
              "uk": "Остання область відкату",
              "en": "Latest pullback area"
            },
            "values": [
              110,
              110,
              110,
              110,
              110,
              110,
              110,
              110
            ],
            "color": "#16865e",
            "dashed": true
          }
        ],
        "description": {
          "ru": "График закрытий показывает повышенные максимумы и минимумы. Последнее движение: рост до 114, откат к 110, затем возврат к 113.",
          "uk": "Графік закриттів показує підвищені максимуми та мінімуми. Останній рух: зростання до 114, відкат до 110, потім повернення до 113.",
          "en": "The close chart shows higher highs and lows. Latest movement: rise to 114, pullback to 110 and recovery to 113."
        },
        "question": {
          "ru": "Какую из трёх моделей статьи здесь логично исследовать в первую очередь?",
          "uk": "Яку з трьох моделей статті тут логічно дослідити насамперед?",
          "en": "Which of the article's three models is most relevant to examine first?"
        },
        "options": [
          {
            "ru": "Покупку на откате по восходящему тренду",
            "uk": "Купівлю на відкаті за висхідним трендом",
            "en": "Buying a pullback in an uptrend"
          },
          {
            "ru": "Покупку на пробое 114",
            "uk": "Купівлю на пробої 114",
            "en": "Buying a breakout of 114"
          },
          {
            "ru": "Покупку от нижней границы длительного флета",
            "uk": "Купівлю від нижньої межі тривалого флету",
            "en": "Buying the lower boundary of a long range"
          }
        ],
        "correct": 0,
        "explanation": {
          "ru": "Структура пока восходящая, а цена вернулась после отката от 110. Это обращает внимание на модель отката; условие входа и риск оценивают отдельно.",
          "uk": "Структура поки висхідна, а ціна повернулася після відкату від 110. Це звертає увагу на модель відкату; умову входу й ризик оцінюють окремо.",
          "en": "The structure remains upward and price recovers after the pullback from 110. This points toward a pullback model; the entry condition and risk are evaluated separately."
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
          "7"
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
              107,
              100,
              108,
              101,
              107,
              111
            ],
            "color": "#087fba",
            "dashed": false
          },
          {
            "label": {
              "ru": "Верхняя граница",
              "uk": "Верхня межа",
              "en": "Upper boundary"
            },
            "values": [
              108,
              108,
              108,
              108,
              108,
              108,
              108
            ],
            "color": "#ba6443",
            "dashed": true
          }
        ],
        "description": {
          "ru": "Цена неоднократно останавливалась около 100–108, затем закрылась на 111. Учебное правило пробоя — закрытие выше верхней границы.",
          "uk": "Ціна неодноразово зупинялася близько 100–108, потім закрилася на 111. Навчальне правило пробою — закриття вище верхньої межі.",
          "en": "Price repeatedly oscillated around 100–108, then closed at 111. The practice breakout condition is a close above the upper boundary."
        },
        "question": {
          "ru": "Какая модель статьи сейчас имеет ценовое основание для дальнейшей проверки?",
          "uk": "Яка модель статті зараз має цінову підставу для подальшої перевірки?",
          "en": "Which model in the article now has a price basis for further examination?"
        },
        "options": [
          {
            "ru": "Отскок от нижней границы 100",
            "uk": "Відскок від нижньої межі 100",
            "en": "Bounce from the lower boundary at 100"
          },
          {
            "ru": "Покупку на откате к поддержке по тренду",
            "uk": "Купівлю на відкаті до підтримки за трендом",
            "en": "Buying a pullback to support in a trend"
          },
          {
            "ru": "Пробой верхней границы диапазона",
            "uk": "Пробій верхньої межі діапазону",
            "en": "Breakout above the range's upper boundary"
          }
        ],
        "correct": 2,
        "explanation": {
          "ru": "Последнее закрытие 111 выше 108. Это соответствует наблюдаемому условию пробоя; остановку, тест и дальнейшую реакцию можно проверять по выбранным правилам.",
          "uk": "Останнє закриття 111 вище 108. Це відповідає спостережуваній умові пробою; зупинку, тест і подальшу реакцію можна перевіряти за вибраними правилами.",
          "en": "The final close of 111 is above 108. This fulfills the observable breakout condition; examine a pause, retest and subsequent reaction using the chosen rules."
        }
      }
    ]
  }
} satisfies Record<string,ArticlePractice>;
