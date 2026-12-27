import type { LocalizedText } from '../learning/learning-routes.data';

export type SelfCheck = { id: string; question: LocalizedText; answer: LocalizedText } & (
  | { chapter: string; article?: never; title?: never }
  | { article: string; title: LocalizedText; chapter?: never }
);
// Generated from the course and library by tools/build-practice-selfcheck.mjs.
export const selfChecks: readonly SelfCheck[] = [
  {
    "id": "self-terminal-1",
    "chapter": "terminal",
    "question": {
      "ru": "Какие четыре цены показывает обычный бар или японская свеча?",
      "uk": "Які чотири ціни показує звичайний бар або японська свічка?",
      "en": "Which four prices does a standard bar or Japanese candlestick show?"
    },
    "answer": {
      "ru": "Открытие, максимум, минимум и закрытие одного периода.",
      "uk": "Відкриття, максимум, мінімум і закриття одного періоду.",
      "en": "The open, high, low and close of one period."
    }
  },
  {
    "id": "self-terminal-2",
    "chapter": "terminal",
    "question": {
      "ru": "Как по открытию и закрытию отличить бар роста от бара снижения?",
      "uk": "Як за відкриттям і закриттям відрізнити бар зростання від бара зниження?",
      "en": "How do the open and close distinguish an up bar from a down bar?"
    },
    "answer": {
      "ru": "У бара роста закрытие выше открытия. У бара снижения закрытие ниже открытия.",
      "uk": "У бара зростання закриття вище за відкриття. У бара зниження закриття нижче за відкриття.",
      "en": "An up bar closes above its open. A down bar closes below its open."
    }
  },
  {
    "id": "self-demoschet-1",
    "chapter": "demoschet",
    "question": {
      "ru": "Какие средства используют на демосчёте и для чего он нужен?",
      "uk": "Які кошти використовують на деморахунку й для чого він потрібен?",
      "en": "What money does a demo account use, and what can you practice with it?"
    },
    "answer": {
      "ru": "На демосчёте используют виртуальные средства. Он нужен для тренировки заявок и правил на доступных котировках без финансовой потери.",
      "uk": "На деморахунку використовують віртуальні кошти. Він потрібен для відпрацювання подання заявок і застосування правил на доступних котируваннях без ризику втратити реальні кошти.",
      "en": "Virtual funds. You can practice placing orders and following your rules using the available price feed without risking real money."
    }
  },
  {
    "id": "self-demoschet-2",
    "chapter": "demoschet",
    "question": {
      "ru": "Как подключить виртуальную торговлю в TradingView?",
      "uk": "Як підключити віртуальну торгівлю у TradingView?",
      "en": "How do you connect virtual trading in TradingView?"
    },
    "answer": {
      "ru": "Зарегистрировать бесплатный аккаунт, открыть график, затем открыть панель торговли и подключить Paper Trading.",
      "uk": "Зареєструвати безкоштовний акаунт, відкрити графік, потім відкрити панель торгівлі й підключити Paper Trading.",
      "en": "Register a free account, open a chart, then open the trading panel and connect Paper Trading."
    }
  },
  {
    "id": "self-spredLotLongShort-1",
    "chapter": "spredLotLongShort",
    "question": {
      "ru": "EUR/USD: Ask = 1,0850, Bid = 1,0848, один пипс = 0,0001. Чему равен спред в пипсах?",
      "uk": "EUR/USD: Ask = 1,0850, Bid = 1,0848, один піпс = 0,0001. Чому дорівнює спред у піпсах?",
      "en": "EUR/USD: Ask = 1.0850, Bid = 1.0848, one pip = 0.0001. What is the spread in pips?"
    },
    "answer": {
      "ru": "(1,0850 − 1,0848) / 0,0001 = 2 пипса.",
      "uk": "(1,0850 − 1,0848) / 0,0001 = 2 піпси.",
      "en": "(1.0850 − 1.0848) / 0.0001 = 2 pips."
    }
  },
  {
    "id": "self-spredLotLongShort-2",
    "chapter": "spredLotLongShort",
    "question": {
      "ru": "На какое направление движения цены рассчитаны лонг и шорт?",
      "uk": "На який напрямок руху ціни розраховані лонг і шорт?",
      "en": "Which price direction do long and short positions aim to benefit from?"
    },
    "answer": {
      "ru": "Лонг рассчитан на рост цены, шорт - на снижение.",
      "uk": "Лонг розрахований на зростання ціни, шорт - на зниження.",
      "en": "A long position aims to benefit from a rise; a short position from a decline."
    }
  },
  {
    "id": "self-ordertypes-1",
    "chapter": "ordertypes",
    "question": {
      "ru": "Чем рыночный ордер отличается от лимитного?",
      "uk": "Чим ринковий ордер відрізняється від лімітного?",
      "en": "How does a market order differ from a limit order?"
    },
    "answer": {
      "ru": "Рыночный ордер предназначен для исполнения по доступным встречным ценам. Лимитный задаёт максимальную цену покупки или минимальную цену продажи.",
      "uk": "Ринковий ордер призначений для виконання за доступними зустрічними цінами. Лімітний задає максимальну ціну купівлі або мінімальну ціну продажу.",
      "en": "A market order is intended to execute against available orders on the other side of the market. A limit order sets a maximum purchase price or minimum selling price."
    }
  },
  {
    "id": "self-ordertypes-2",
    "chapter": "ordertypes",
    "question": {
      "ru": "Что происходит со стоп-лимитным ордером после достижения условия активации?",
      "uk": "Що відбувається зі стоп-лімітним ордером після досягнення умови активації?",
      "en": "What happens to a stop-limit order once its activation condition is met?"
    },
    "answer": {
      "ru": "После активации появляется лимитная заявка. Покупка возможна по лимиту или дешевле, продажа — по лимиту или дороже. Если подходящей встречной заявки нет, исполнения может не быть.",
      "uk": "Після активації з’являється лімітна заявка. Купівля можлива за лімітом або дешевше, продаж — за лімітом або дорожче. Якщо відповідної зустрічної заявки немає, виконання може не відбутися.",
      "en": "Activation creates a limit order. It can buy at the limit or lower, or sell at the limit or higher. Without a matching order at an acceptable price, it may remain unfilled."
    }
  },
  {
    "id": "self-levarage-1",
    "chapter": "levarage",
    "question": {
      "ru": "Что позволяет сделать кредитное плечо?",
      "uk": "Що дозволяє зробити кредитне плече?",
      "en": "What does leverage allow you to do?"
    },
    "answer": {
      "ru": "Открыть позицию с номинальной стоимостью больше внесённого залога.",
      "uk": "Відкрити позицію з номінальною вартістю, більшою за внесену заставу.",
      "en": "Open a position whose total value exceeds the collateral deposited."
    }
  },
  {
    "id": "self-levarage-2",
    "chapter": "levarage",
    "question": {
      "ru": "Какой результат до расходов соответствует движению цены на 1% у позиции на 10 000 долларов?",
      "uk": "Який результат до витрат відповідає руху ціни на 1% у позиції на 10 000 доларів?",
      "en": "What profit or loss before costs corresponds to a 1% price movement on a $10,000 position?"
    },
    "answer": {
      "ru": "Примерно 100 долларов результата: положительного при движении в пользу позиции или отрицательного при движении против неё.",
      "uk": "Приблизно 100 доларів результату: додатного за руху на користь позиції або від’ємного за руху проти неї.",
      "en": "About $100: a profit if price moves in your favor, or a loss if it moves against you."
    }
  },
  {
    "id": "self-ta-2",
    "chapter": "ta",
    "question": {
      "ru": "Что задаёт таймфрейм?",
      "uk": "Що задає таймфрейм?",
      "en": "What does a timeframe specify?"
    },
    "answer": {
      "ru": "Таймфрейм задаёт период одного бара.",
      "uk": "Таймфрейм задає період одного бара.",
      "en": "The period of one bar."
    }
  },
  {
    "id": "self-phases-1",
    "chapter": "phases",
    "question": {
      "ru": "Чем тренд отличается от флета?",
      "uk": "Чим тренд відрізняється від флета?",
      "en": "How does a trend differ from a trading range?"
    },
    "answer": {
      "ru": "В тренде на выбранном таймфрейме максимумы и минимумы последовательно повышаются или понижаются. Во флете цена движется между поддержкой и сопротивлением без такого смещения.",
      "uk": "У тренді на вибраному таймфреймі максимуми й мінімуми послідовно зростають або знижуються. У флеті ціна рухається між підтримкою та опором без такого зміщення.",
      "en": "In a trend, highs and lows on the chosen timeframe rise together or fall together. In a range, price moves between support and resistance without that progression."
    }
  },
  {
    "id": "self-phases-2",
    "chapter": "phases",
    "question": {
      "ru": "Как по максимумам и минимумам различить бычий и медвежий тренд?",
      "uk": "Як за максимумами та мінімумами розрізнити бичачий і ведмежий тренд?",
      "en": "How do highs and lows distinguish bullish and bearish trends?"
    },
    "answer": {
      "ru": "В бычьем тренде максимумы и минимумы повышаются. В медвежьем они понижаются.",
      "uk": "У бичачому тренді максимуми та мінімуми підвищуються. У ведмежому вони знижуються.",
      "en": "In a bullish trend, highs and lows rise. In a bearish trend, they fall."
    }
  },
  {
    "id": "self-pcl-1",
    "chapter": "pcl",
    "question": {
      "ru": "Что в этом подходе называют уровнем смены приоритета, или УСП?",
      "uk": "Що в цьому підході називають рівнем зміни пріоритету, або РЗП?",
      "en": "What is a priority change level, or PCL, in this approach?"
    },
    "answer": {
      "ru": "Динамическую зону, откуда начинается импульсное движение, приводящее к обновлению ценовых экстремумов.",
      "uk": "Динамічну зону, звідки починається імпульсний рух, що призводить до оновлення цінових екстремумів.",
      "en": "A dynamic zone from which an impulse begins and goes on to make new price extremes."
    }
  },
  {
    "id": "self-reversals-1",
    "chapter": "reversals",
    "question": {
      "ru": "Как после пробоя может измениться роль прежнего сопротивления?",
      "uk": "Як після пробою може змінитися роль попереднього опору?",
      "en": "How can former resistance change its role after a breakout?"
    },
    "answer": {
      "ru": "Прежнее сопротивление может стать областью поддержки. Проверяют удержание этой области и продолжение движения.",
      "uk": "Попередній опір може стати областю підтримки. Перевіряють утримання цієї області та продовження руху.",
      "en": "It can become support. Check whether the area holds and movement continues."
    }
  },
  {
    "id": "self-reversals-2",
    "chapter": "reversals",
    "question": {
      "ru": "Какую последовательность проверяют для появления новой бычьей структуры?",
      "uk": "Яку послідовність перевіряють для появи нової бичачої структури?",
      "en": "Which sequence is checked for a new bullish structure?"
    },
    "answer": {
      "ru": "Цена пробивает УСП вверх. На откате уровень удерживается как поддержка, и формируется более высокий минимум. Затем проверяют, обновила ли цена предыдущий максимум.",
      "uk": "Ціна пробиває РЗП вгору. На відкаті рівень утримується як підтримка, і формується вищий мінімум. Потім перевіряють, чи оновила ціна попередній максимум.",
      "en": "Price breaks above the marked PCL, the level holds on a retest, and a higher low forms. Then check whether price rises above the previous high."
    }
  },
  {
    "id": "self-strength-1",
    "chapter": "strength",
    "question": {
      "ru": "Что сравнивают, чтобы оценить силу тренда?",
      "uk": "Що порівнюють, щоб оцінити силу тренду?",
      "en": "What do you compare to assess trend strength?"
    },
    "answer": {
      "ru": "Размах и скорость импульса сравнивают с откатом на том же масштабе.",
      "uk": "Розмах і швидкість імпульсу порівнюють із відкатом на тому самому масштабі.",
      "en": "The distance and speed of the impulse compared with those of its pullback on the same timeframe."
    }
  },
  {
    "id": "self-strength-2",
    "chapter": "strength",
    "question": {
      "ru": "Какое соотношение импульсов и откатов указывает на возможное ослабление тренда?",
      "uk": "Яке співвідношення імпульсів і відкатів указує на можливе ослаблення тренду?",
      "en": "What relationship between impulses and pullbacks suggests a weakening trend?"
    },
    "answer": {
      "ru": "Импульсы по тренду становятся короче, а откаты — глубже. Это повод проверить, не ослабевает ли структура. Одного этого признака для входа недостаточно.",
      "uk": "Імпульси зменшуються, а відкати розширюються. Це привід перевірити ослаблення структури, а не самостійна підстава для ордера.",
      "en": "Impulses shrink while pullbacks expand. This is a reason to check for weakening structure, not a standalone entry signal."
    }
  },
  {
    "id": "self-volume-1",
    "chapter": "volume",
    "question": {
      "ru": "Что сопоставляет объёмный анализ?",
      "uk": "Що зіставляє об’ємний аналіз?",
      "en": "What does volume analysis compare?"
    },
    "answer": {
      "ru": "Количество проторгованных единиц инструмента и движение цены. Для биржевого фьючерса объём показывает число контрактов в исполненных сделках.",
      "uk": "Кількість проторгованих одиниць інструмента та рух ціни. Для біржового ф’ючерсу обсяг показує число контрактів у виконаних угодах.",
      "en": "The number of units traded and the movement in price. For an exchange-traded future, volume shows the number of contracts in executed trades."
    }
  },
  {
    "id": "self-volume-2",
    "chapter": "volume",
    "question": {
      "ru": "Чем отличается рост биржевого объёма фьючерса от роста тикового объёма?",
      "uk": "Чим зростання біржового обсягу ф’ючерсу відрізняється від зростання тикового обсягу?",
      "en": "How does a rise in exchange-traded futures volume differ from a rise in tick volume?"
    },
    "answer": {
      "ru": "За сопоставимые периоды в первом случае прошло больше контрактов, во втором чаще обновлялись котировки. По числу обновлений нельзя определить число контрактов.",
      "uk": "За зіставні періоди в першому випадку проторгували більше контрактів, у другому частіше оновлювалися котирування. За кількістю оновлень не можна визначити кількість контрактів.",
      "en": "Compare similar periods. Higher futures volume means more contracts changed hands. Higher tick volume means more quote updates, which do not tell you how many contracts traded."
    }
  },
  {
    "id": "self-working-with-levels-1",
    "chapter": "working-with-levels",
    "question": {
      "ru": "Что называют ложным пробоем уровня?",
      "uk": "Що називають хибним пробоєм рівня?",
      "en": "What is a false breakout of a level?"
    },
    "answer": {
      "ru": "Цена выходит за уровень и возвращается. Например, при проверке по закрытию одной свечи её максимум выше сопротивления, а закрытие снова под ним.",
      "uk": "Ціна виходить за рівень і повертається. Наприклад, під час перевірки за закриттям однієї свічки її максимум вище опору, а закриття знову під ним.",
      "en": "Price moves beyond a level and then returns. For example, using a single candle close as the test, the high exceeds resistance but the close is back below it."
    }
  },
  {
    "id": "self-working-with-levels-2",
    "chapter": "working-with-levels",
    "question": {
      "ru": "Фьючерс на евро вышел выше зоны сопротивления, вернулся под неё, а диапазоны следующих баров роста сократились. Затем широкий бар снижения на высоком объёме прошёл ниже ближайших поддержек. Подтвердился ли выход выше сопротивления?",
      "uk": "Ф’ючерс на євро вийшов вище зони опору, повернувся під неї, а діапазони наступних висхідних барів звузилися. Потім широкий низхідний бар на великому обсязі пройшов нижче найближчих підтримок. Чи підтвердився вихід вище опору?",
      "en": "Euro futures broke above a resistance zone, fell back below it, and subsequent up bars narrowed. A wide down bar on high volume then broke nearby support levels. Was the breakout above resistance confirmed?"
    },
    "answer": {
      "ru": "Нет. Цена не удержалась выше зоны, рост ослабевал, затем цена прошла ниже поддержек.",
      "uk": "Ні. Ціна не утрималася вище зони, зростання слабшало, потім ціна пройшла нижче підтримок.",
      "en": "No. Price failed to hold above the zone, the rally weakened, and price then broke support."
    }
  },
  {
    "id": "self-wyckoff-1",
    "chapter": "wyckoff",
    "question": {
      "ru": "Что анализируют методом Вайкоффа?",
      "uk": "Що аналізують методом Вайкоффа?",
      "en": "What does the Wyckoff method analyze?"
    },
    "answer": {
      "ru": "Сопоставляют цену и объём для анализа накопления, распределения и направленного движения.",
      "uk": "Зіставляють ціну та обсяг для аналізу накопичення, розподілу й спрямованого руху.",
      "en": "It compares price and volume to analyze accumulation, distribution and directional movement."
    }
  },
  {
    "id": "self-wyckoff-2",
    "chapter": "wyckoff",
    "question": {
      "ru": "Что означает композитный оператор в методе Вайкоффа?",
      "uk": "Що означає композитний оператор у методі Вайкоффа?",
      "en": "What does the Composite Operator mean in the Wyckoff method?"
    },
    "answer": {
      "ru": "Это модель действий крупного капитала, а не доказательство управления всем рынком одной стороной.",
      "uk": "Це модель дій великого капіталу, а не доказ керування всім ринком однією стороною.",
      "en": "It is a model of the activity of large market participants, not proof that one side controls the entire market."
    }
  },
  {
    "id": "self-effort-1",
    "chapter": "effort",
    "question": {
      "ru": "Что означает усилие и по чему оценивают результат движения?",
      "uk": "Що називають зусиллям і як оцінюють результат руху?",
      "en": "What does “effort” mean, and how do you assess the result?"
    },
    "answer": {
      "ru": "Усилие описывает торговую активность через объём. Результат проверяют по размаху, закрытию и последующему движению цены.",
      "uk": "Зусилля описує торговельну активність через обсяг. Результат перевіряють за розмахом, закриттям і подальшим рухом ціни.",
      "en": "Volume represents the trading activity, or effort. Assess the result using the price range, close and the movement that follows."
    }
  },
  {
    "id": "self-effort-2",
    "chapter": "effort",
    "question": {
      "ru": "Как сопоставляют большой объём с продвижением цены?",
      "uk": "Як зіставляють великий обсяг із просуванням ціни?",
      "en": "How do you assess price movement alongside high volume?"
    },
    "answer": {
      "ru": "При высоком объёме и слабом продвижении цены движение могут сдерживать встречные заявки. Если диапазоны баров расширяются, проверьте, куда смещаются цены закрытия и продолжается ли движение.",
      "uk": "Якщо за великого обсягу ціна майже не просувається, припускають, що рух стримують зустрічні заявки. Коли діапазони барів розширюються, перевіряють, куди зміщуються ціни закриття й чи триває рух у цьому напрямку.",
      "en": "High volume with little price movement may indicate that opposing orders are absorbing the activity. If the range expands as volume rises, check where the bar closes and whether the next bars extend the move."
    }
  },
  {
    "id": "self-entry-1",
    "chapter": "entry",
    "question": {
      "ru": "Какую последовательность проверяют перед входом в системе курса?",
      "uk": "Яку послідовність перевіряють перед входом у системі курсу?",
      "en": "What sequence is checked before entry in the course’s system?"
    },
    "answer": {
      "ru": "После импульса ждут откат и проверяют продолжение в направлении новой структуры.",
      "uk": "Після імпульсу чекають на відкат і перевіряють продовження в напрямку нової структури.",
      "en": "After an impulse, wait for a pullback and check for continuation in the direction of the new structure."
    }
  },
  {
    "id": "self-entry-2",
    "chapter": "entry",
    "question": {
      "ru": "Что поддерживает сценарий продажи после отката к пробитой области?",
      "uk": "Що підтримує сценарій продажу після відкату до пробитої області?",
      "en": "What supports a short setup after a pullback to a broken level?"
    },
    "answer": {
      "ru": "Удержание цены ниже пробитой области и новый импульс вниз. Возврат выше области заставляет пересмотреть сценарий.",
      "uk": "Утримання ціни нижче пробитої області та новий імпульс униз. Повернення вище області змушує переглянути сценарій.",
      "en": "Price stays below the level and begins a new downward impulse. A return above the level calls for reassessment."
    }
  },
  {
    "id": "self-psychology-2",
    "chapter": "psychology",
    "question": {
      "ru": "Каким двум критериям должны соответствовать депозит и риск на сделку?",
      "uk": "Яким двом критеріям мають відповідати депозит і ризик на угоду?",
      "en": "Which two criteria should account funding and risk per trade meet?"
    },
    "answer": {
      "ru": "Депозит и риск должны быть психологически комфортными и финансово посильными. Для проверки представьте 5 убытков подряд по 20 долларов. Сможете ли вы потерять 100 долларов без ущерба для бюджета и соблюдать план дальше?",
      "uk": "Депозит і ризик мають бути психологічно комфортними та фінансово посильними. Для перевірки уявіть 5 збитків поспіль по 20 доларів. Чи зможете ви втратити 100 доларів без шкоди для бюджету й далі дотримуватися плану?",
      "en": "Both should feel manageable and be affordable. Imagine 5 consecutive losses of $20 each. Could you lose $100 without straining your budget and still follow your plan?"
    }
  },
  {
    "id": "self-size-1",
    "chapter": "size",
    "question": {
      "ru": "Как рассчитывают объём позиции с учётом риска?",
      "uk": "Як розраховують обсяг позиції з урахуванням ризику?",
      "en": "How do you calculate position size for a chosen risk?"
    },
    "answer": {
      "ru": "Объём позиции = допустимая денежная потеря / (расстояние до стопа × стоимость пункта для одного контракта). В примере 350 / 1 500 ≈ 0,233 контракта. Если торгуют только целыми контрактами, допустимо 0; сделку пропускают.",
      "uk": "Обсяг позиції = допустима грошова втрата / (відстань до стопа × вартість пункту для одного контракту). У прикладі 350 / 1 500 ≈ 0,233 контракту. Якщо торгують лише цілими контрактами, допустимо 0; угоду пропускають.",
      "en": "Position size = acceptable monetary loss / (stop distance × point value for one contract). In the example, 350 / 1,500 ≈ 0.233 contracts. If only whole contracts are traded, zero are allowed; skip the trade."
    }
  },
  {
    "id": "self-size-2",
    "chapter": "size",
    "question": {
      "ru": "Лимит риска 350 долларов, риск одного контракта 150 долларов. Сколько целых контрактов допустимо открыть?",
      "uk": "Ліміт ризику 350 доларів, ризик одного контракту 150 доларів. Скільки цілих контрактів допустимо відкрити?",
      "en": "Risk limit $350, risk per contract $150. How many whole contracts can be opened?"
    },
    "answer": {
      "ru": "Допустимы 2 контракта. Риск 2 × 150 = 300 долларов укладывается в лимит 350, а 3 × 150 = 450 уже превышает его.",
      "uk": "Допустимі 2 контракти. Ризик 2 × 150 = 300 доларів вкладається в ліміт 350, а 3 × 150 = 450 уже перевищує його.",
      "en": "You can open 2 contracts. Risk of 2 × $150 = $300 is within the $350 limit, but 3 × $150 = $450 exceeds it."
    }
  },
  {
    "id": "self-fear-1",
    "chapter": "fear",
    "question": {
      "ru": "Как страх и жадность могут изменить действия трейдера при входе и выходе?",
      "uk": "Як страх і жадібність можуть змінити дії трейдера під час входу й виходу?",
      "en": "How can fear and greed change a trader’s entry and exit decisions?"
    },
    "answer": {
      "ru": "Из страха упустить движение трейдер входит без запланированного отката. Из страха признать убыток отменяет стоп. Из жадности может увеличить позицию сверх плана.",
      "uk": "Через страх пропустити рух трейдер входить без запланованого відкату. Через страх визнати збиток скасовує стоп. Через жадібність може збільшити позицію понад план.",
      "en": "Fear of missing out can prompt an entry before the planned pullback. Fear of realizing a loss can lead to canceling a stop. Greed can lead to taking a larger position than planned."
    }
  },
  {
    "id": "self-cognitivebiases-1",
    "chapter": "cognitivebiases",
    "question": {
      "ru": "Как проявляется эффект диспозиции?",
      "uk": "Як виявляється ефект диспозиції?",
      "en": "How does the disposition effect appear?"
    },
    "answer": {
      "ru": "Трейдер быстро закрывает прибыль ради ощущения победы, но удерживает убыток, чтобы не признавать ошибку.",
      "uk": "Трейдер швидко закриває прибуток заради відчуття перемоги, але утримує збиток, щоб не визнавати помилку.",
      "en": "A trader quickly closes a winner to lock in the feeling of success but holds a loser to avoid admitting a mistake."
    }
  },
  {
    "id": "self-cognitivebiases-2",
    "chapter": "cognitivebiases",
    "question": {
      "ru": "Чем предвзятость подтверждения отличается от эффекта якоря?",
      "uk": "Чим упередження підтвердження відрізняється від ефекту якоря?",
      "en": "How does confirmation bias differ from anchoring?"
    },
    "answer": {
      "ru": "При предвзятости подтверждения ищут доводы в пользу своей позиции и игнорируют возражения. При эффекте якоря исходному ориентиру, например цене входа, придают слишком большой вес даже после появления новых данных.",
      "uk": "За упередження підтвердження шукають аргументи на користь своєї позиції й ігнорують заперечення. За ефекту якоря початковому орієнтиру, наприклад ціні входу, надають надмірної ваги навіть після появи нових даних.",
      "en": "Confirmation bias favors evidence that supports a view and discounts contrary evidence. Anchoring gives too much weight to an initial reference, such as the entry price, even after new evidence appears."
    }
  },
  {
    "id": "self-reducingbias-1",
    "chapter": "reducingbias",
    "question": {
      "ru": "Как записанные правила помогают снижать влияние эмоций на решения?",
      "uk": "Як записані правила допомагають знижувати вплив емоцій на рішення?",
      "en": "How do written rules help reduce emotional influence on decisions?"
    },
    "answer": {
      "ru": "Правила помогают следовать плану даже под влиянием эмоций. Например, уровень защиты выбирают до входа. Связанный с заявкой на вход защитный стоп вступает в силу только после открытия позиции.",
      "uk": "Правила допомагають дотримуватися плану навіть під впливом емоцій. Наприклад, рівень захисту обирають до входу. Пов’язаний із заявкою на вхід захисний стоп набуває чинності лише після відкриття позиції.",
      "en": "Written rules help you follow the plan even when emotions run high. For example, choose the protective level before entry. A protective stop attached to the entry order becomes active only once the position opens."
    }
  },
  {
    "id": "self-reducingbias-2",
    "chapter": "reducingbias",
    "question": {
      "ru": "Что записывать в журнал для разбора повторяющихся нарушений?",
      "uk": "Що записувати в журнал для розбору повторюваних порушень?",
      "en": "What should you record in the journal to review recurring violations?"
    },
    "answer": {
      "ru": "Запишите результат, основание входа и своё состояние в момент решения. Укажите исходный стоп и все изменения. Отметьте, отменяли ли вы стоп или отодвигали его дальше от входа, увеличивая риск.",
      "uk": "Запишіть результат, підставу входу та свій стан у момент рішення. Зазначте початковий стоп і всі зміни. Позначте, чи скасовували ви стоп або відсували його далі від входу, збільшуючи ризик.",
      "en": "Record the result, your reason for entering and how you felt when deciding. Include the original stop and every change. Flag any cancellation or move farther from entry that increased risk."
    }
  },
  {
    "id": "self-indicatorsInTrading-1",
    "chapter": "indicatorsInTrading",
    "question": {
      "ru": "Что отображает торговый индикатор?",
      "uk": "Що відображає торговий індикатор?",
      "en": "What does a trading indicator display?"
    },
    "answer": {
      "ru": "Расчёт по выбранным данным. Для его использования нужно понимать формулу, период и условия сигнала.",
      "uk": "Розрахунок за вибраними даними. Для його використання потрібно розуміти формулу, період і умови сигналу.",
      "en": "A calculation based on selected data. To use it, understand the formula, period and signal conditions."
    }
  },
  {
    "id": "self-indicatorsInTrading-2",
    "chapter": "indicatorsInTrading",
    "question": {
      "ru": "Какую роль играют индикаторы в системе курса?",
      "uk": "Яку роль відіграють індикатори в системі курсу?",
      "en": "What role do indicators play in the course system?"
    },
    "answer": {
      "ru": "Вспомогательную. Сначала проверяют структуру, объём и реакцию цены. Индикатор используют, если понятно, какое наблюдение он добавляет.",
      "uk": "Допоміжну. Спочатку перевіряють структуру, обсяг і реакцію ціни. Індикатор використовують, якщо зрозуміло, яке спостереження він додає.",
      "en": "Indicators play a supporting role. Check structure, volume and the price reaction first. Use an indicator when it adds a clear observation."
    }
  },
  {
    "id": "self-fundamentalAnalysis-1",
    "chapter": "fundamentalAnalysis",
    "question": {
      "ru": "Что изучает фундаментальный анализ?",
      "uk": "Що вивчає фундаментальний аналіз?",
      "en": "What does fundamental analysis study?"
    },
    "answer": {
      "ru": "Условия, которые влияют на стоимость актива. Для валют это могут быть ставки и инфляция, для компании - доходы и обязательства.",
      "uk": "Економічні чинники та умови, від яких залежить вартість активу. Для валют це можуть бути ставки та інфляція, для компанії - доходи й зобов’язання.",
      "en": "The economic and business factors that affect an asset’s value. These may include interest rates and inflation for currencies, and income and liabilities for a company."
    }
  },
  {
    "id": "self-fundamentalAnalysis-2",
    "chapter": "fundamentalAnalysis",
    "question": {
      "ru": "Почему одинаковая новость может сопровождаться разной реакцией цены?",
      "uk": "Чому однакова новина може супроводжуватися різною реакцією ціни?",
      "en": "Why can the same news produce different market reactions?"
    },
    "answer": {
      "ru": "Рынок реагирует не только на значение показателя, но и на его отличие от ожиданий.",
      "uk": "Ринок реагує не лише на значення показника, а й на його відмінність від очікувань.",
      "en": "The market reacts to both the reported figure and how it compares with expectations."
    }
  },
  {
    "id": "self-system-1",
    "chapter": "system",
    "question": {
      "ru": "В каком порядке проверяют модели покупки и продажи в системе курса?",
      "uk": "У якому порядку перевіряють моделі купівлі та продажу в системі курсу?",
      "en": "In what order are long and short setups checked in the course system?"
    },
    "answer": {
      "ru": "Высокая активность и остановка движения, диапазон, пробой, тест и продолжение.",
      "uk": "Висока активність і зупинка руху, діапазон, пробій, тест і продовження.",
      "en": "High activity and a stall, a range, a breakout, a test and continuation."
    }
  },
  {
    "id": "self-system-2",
    "chapter": "system",
    "question": {
      "ru": "Фьючерс на евро вышел из диапазона выше сопротивления, затем откатился. С каким минимумом сравнивают минимум отката и какого движения ждут перед покупкой в системе курса?",
      "uk": "Ф’ючерс на євро вийшов із діапазону вище опору, потім відкотився. З яким мінімумом порівнюють мінімум відкату і якого руху чекають перед купівлею в системі курсу?",
      "en": "Euro futures break above a range’s resistance, then pull back. Which previous low do you compare the pullback low with, and what move do you wait for before buying in the course system?"
    },
    "answer": {
      "ru": "Минимум отката должен остаться выше минимума предыдущего диапазона. Затем проверяют возврат цены выше уровня смены приоритета (УСП) и возобновление роста.",
      "uk": "Мінімум відкату має залишитися вище мінімуму попереднього діапазону. Потім перевіряють повернення ціни вище рівня зміни пріоритету (РЗП) і відновлення зростання.",
      "en": "The pullback low must stay above the low of the previous range. Then check that price moves back above the priority change level (PCL) and rallies again."
    }
  },
  {
    "id": "self-howToLeave-1",
    "chapter": "howToLeave",
    "question": {
      "ru": "В модели курса перед покупкой минимум отката выше минимума предыдущего диапазона; перед продажей максимум отката ниже максимума предыдущего диапазона. Где планируют стоп в каждом случае?",
      "uk": "У моделі курсу перед купівлею мінімум відкату вищий за мінімум попереднього діапазону; перед продажем максимум відкату нижчий за максимум попереднього діапазону. Де планують стоп у кожному випадку?",
      "en": "In the course setup, before a long entry the pullback low is above the previous range low; before a short entry the pullback high is below the previous range high. Where would you plan each stop?"
    },
    "answer": {
      "ru": "При покупке стоп ставят под минимумом отката, а при продаже — над его максимумом.",
      "uk": "Під час купівлі стоп ставлять під мінімумом відкату, а під час продажу — над його максимумом.",
      "en": "For a long, place the stop below the pullback low; for a short, above the pullback high."
    }
  },
  {
    "id": "self-howToLeave-2",
    "chapter": "howToLeave",
    "question": {
      "ru": "Как в системе курса выбирают цель сделки?",
      "uk": "Як у системі курсу вибирають ціль угоди?",
      "en": "How is the trade target chosen in the course system?"
    },
    "answer": {
      "ru": "До входа отмечают ближайшую значимую противоположную зону. Если ближайшее препятствие не оставляет места для выбранного соотношения риска и прибыли, сделку пропускают.",
      "uk": "До входу позначають найближчу значущу протилежну зону. Якщо найближча перешкода не залишає місця для вибраного співвідношення ризик/прибуток, угоду пропускають.",
      "en": "Before entering, mark the nearest significant opposing zone. If the nearest obstacle leaves too little room for the chosen risk/reward ratio, skip the trade."
    }
  },
  {
    "id": "self-math-1",
    "chapter": "math",
    "question": {
      "ru": "От чего зависит средний результат торговой системы?",
      "uk": "Від чого залежить середній результат торгової системи?",
      "en": "What determines a trading system’s average result?"
    },
    "answer": {
      "ru": "От доли прибыльных сделок, размера выигрыша, размера убытка и расходов.",
      "uk": "Від частки прибуткових угод, розміру виграшу, розміру збитку та витрат.",
      "en": "Win rate, win size, loss size and costs."
    }
  },
  {
    "id": "self-math-2",
    "chapter": "math",
    "question": {
      "ru": "Каков результат примера с четырьмя выигрышами по 15 пунктов и шестью убытками по 5 пунктов?",
      "uk": "Який результат прикладу з чотирма виграшами по 15 пунктів і шістьма збитками по 5 пунктів?",
      "en": "What is the result of four 15-point wins and six 5-point losses?"
    },
    "answer": {
      "ru": "4 × 15 − 6 × 5 = +30 пунктов до расходов. В модели размер всех сделок одинаков, а исполнение происходит по заданным ценам.",
      "uk": "4 × 15 − 6 × 5 = +30 пунктів до витрат. У моделі розмір усіх угод однаковий, а виконання відбувається за заданими цінами.",
      "en": "4 × 15 − 6 × 5 = +30 points before costs. All trades use the same position size and fill at the specified prices in this example."
    }
  },
  {
    "id": "self-mistakes-1",
    "chapter": "mistakes",
    "question": {
      "ru": "Какие ошибки меняют запланированный риск сделки?",
      "uk": "Які помилки змінюють запланований ризик угоди?",
      "en": "Which mistakes alter a trade’s planned risk?"
    },
    "answer": {
      "ru": "Торговля без стопа, незапланированное увеличение убыточной позиции и увеличение объёма ради попытки отыграться.",
      "uk": "Торгівля без стопа, незаплановане збільшення збиткової позиції та збільшення обсягу заради спроби відігратися.",
      "en": "Trading without a stop, unplanned increases to a losing position, and increasing position size to try to win back losses."
    }
  },
  {
    "id": "self-mistakes-2",
    "chapter": "mistakes",
    "question": {
      "ru": "Что в разделе называется овертрейдингом?",
      "uk": "Що в розділі називається овертрейдингом?",
      "en": "What does this chapter call overtrading?"
    },
    "answer": {
      "ru": "Открытие лишних сделок без предусмотренных условий. Если система не даёт основания, новую позицию не открывают.",
      "uk": "Відкриття зайвих угод без передбачених умов. Якщо система не дає підстави, нову позицію не відкривають.",
      "en": "Opening unnecessary trades without the required conditions. If the system gives no reason, do not open another position."
    }
  },
  {
    "id": "self-chooseTheBroker-1",
    "chapter": "chooseTheBroker",
    "question": {
      "ru": "Что нужно проверить при выборе брокера?",
      "uk": "Що потрібно перевірити під час вибору брокера?",
      "en": "What should you check when choosing a broker?"
    },
    "answer": {
      "ru": "Регуляцию и лицензию, доступные инструменты, исполнение ордеров, комиссии и спреды, платформу и работу поддержки.",
      "uk": "Регулювання та ліцензію, доступні інструменти, виконання ордерів, комісії та спреди, платформу й роботу підтримки.",
      "en": "Regulation and licensing, available instruments, order execution, commissions and spreads, the platform and support."
    }
  },
  {
    "id": "self-chooseTheBroker-2",
    "chapter": "chooseTheBroker",
    "question": {
      "ru": "Как проверить лицензию торговой компании?",
      "uk": "Як перевірити ліцензію торгової компанії?",
      "en": "How do you check a trading company’s license?"
    },
    "answer": {
      "ru": "Найти точное юридическое лицо в реестре регулятора и проверить разрешённые услуги, юрисдикцию договора и контакты.",
      "uk": "Знайти точну юридичну особу в реєстрі регулятора та перевірити дозволені послуги, юрисдикцію договору й контакти.",
      "en": "Find the exact legal entity in the regulator’s register and check permitted services, the agreement’s jurisdiction and contact details."
    }
  },
  {
    "id": "self-exchange-trade-2",
    "chapter": "exchange-trade",
    "question": {
      "ru": "С чего новичку начать выбор инструмента?",
      "uk": "З чого новачку почати вибір інструмента?",
      "en": "How should a beginner choose an instrument?"
    },
    "answer": {
      "ru": "Начните с одного доступного инструмента. Разберитесь в его котировке, размере позиции и расходах, проверьте спецификацию, условия демо и ликвидность.",
      "uk": "Зосередитися на одному доступному інструменті. Розібратися в його котируванні, розмірі позиції й витратах, перевірити специфікацію, умови демо та ліквідність.",
      "en": "Focus on one available instrument. Learn how it is quoted, how position size is measured and what the costs are. Check the contract specifications, demo conditions and liquidity."
    }
  },
  {
    "id": "self-demo-1",
    "chapter": "demo",
    "question": {
      "ru": "Что нужно отметить перед каждой сделкой на демосчёте?",
      "uk": "Що потрібно позначити перед кожною угодою на деморахунку?",
      "en": "What should you mark before each demo trade?"
    },
    "answer": {
      "ru": "Структуру, условие входа, стоп, цель и допустимый размер позиции.",
      "uk": "Структуру, умову входу, стоп, ціль і допустимий розмір позиції.",
      "en": "The structure, entry condition, stop, target and permitted position size."
    }
  },
  {
    "id": "self-demo-2",
    "chapter": "demo",
    "question": {
      "ru": "Какую серию сделок рекомендует курс для начала демопрактики и зачем её разбирать?",
      "uk": "Яку серію угод рекомендує курс для початку демопрактики й навіщо її аналізувати?",
      "en": "What initial series of demo trades does the course suggest, and why review it?"
    },
    "answer": {
      "ru": "Запишите не менее 100 демо-сделок по одним правилам. Эта учебная выборка поможет оценить результат после расходов и выявить нарушения, даже если серия прибыльная.",
      "uk": "Запишіть щонайменше 100 демо-угод за однаковими правилами. Ця навчальна вибірка допоможе оцінити результат після витрат і виявити порушення, навіть якщо серія прибуткова.",
      "en": "Record at least 100 demo trades under the same rules. Use this practice sample to review results after costs and spot rule violations even if the series was profitable."
    }
  },
  {
    "id": "self-tradingJournal-1",
    "chapter": "tradingJournal",
    "question": {
      "ru": "Что нужно записывать о каждой сделке в журнал?",
      "uk": "Що потрібно записувати про кожну угоду в журнал?",
      "en": "What should you record about every trade?"
    },
    "answer": {
      "ru": "Запишите дату и время, инструмент, направление, объём, причину входа, стоп и цель. Укажите фактические цены входа и выхода, расходы и результат до и после них.",
      "uk": "Запишіть дату й час, інструмент, напрямок, обсяг, причину входу, стоп і ціль. Зазначте фактичні ціни входу й виходу, витрати та результат до й після них.",
      "en": "Record the date and time, instrument, direction, size, entry rationale, stop and target. Include actual entry and exit prices, costs and the result before and after costs."
    }
  },
  {
    "id": "self-tradingJournal-2",
    "chapter": "tradingJournal",
    "question": {
      "ru": "Как в журнале отделять оценку системы от общего результата счёта?",
      "uk": "Як у журналі відокремлювати оцінку системи від загального результату рахунку?",
      "en": "How do you separate system assessment from the overall account result?"
    },
    "answer": {
      "ru": "Для анализа системы выделять сделки по её правилам отдельно от нарушений. Общий результат счёта считать по всем сделкам, включая случайные входы.",
      "uk": "Для аналізу системи виділяти угоди за її правилами окремо від порушень. Загальний результат рахунку розраховувати за всіма угодами, включно з випадковими входами.",
      "en": "Analyze trades under the system’s rules separately from violations. Calculate the overall account result using every trade, including accidental entries."
    }
  },
  {
    "id": "self-adx-direction",
    "article": "adx-indicator#topic-01",
    "title": {
      "ru": "Сила и направление тренда",
      "uk": "Сила й напрямок тренду",
      "en": "Trend strength and direction"
    },
    "question": {
      "ru": "Почему ADX может расти, когда цена падает? Какие линии помогают проверить направление?",
      "uk": "Чому ADX може зростати, коли ціна падає? Які лінії допомагають перевірити напрямок?",
      "en": "Why can ADX rise as price falls? Which lines help you check direction?"
    },
    "answer": {
      "ru": "ADX отражает силу тренда. Нисходящий тренд тоже может усиливаться. Сравните +DI и −DI. Когда −DI выше +DI, преобладает движение вниз.",
      "uk": "ADX відображає силу тренду. Низхідний тренд теж може посилюватися. Порівняйте +DI та −DI. Коли −DI вище за +DI, переважає рух униз.",
      "en": "ADX measures trend strength. A downtrend can strengthen too. Compare +DI and −DI. When −DI is above +DI, downward movement dominates."
    }
  },
  {
    "id": "self-atr-gap",
    "article": "atr-indicator#topic-02",
    "title": {
      "ru": "Истинный диапазон",
      "uk": "Істинний діапазон",
      "en": "True range"
    },
    "question": {
      "ru": "Почему после гэпа при расчёте ATR разницы между максимумом и минимумом бара может быть недостаточно?",
      "uk": "Чому після гепа для розрахунку ATR може бути замало різниці між максимумом і мінімумом бара?",
      "en": "Why can the high–low range of a bar understate the movement used to calculate ATR after a gap?"
    },
    "answer": {
      "ru": "Предыдущее закрытие может оказаться за пределами бара. Для TR выбирают наибольшее из трёх расстояний между максимумом, минимумом и предыдущим закрытием.",
      "uk": "Попереднє закриття може опинитися за межами бара. Для TR обирають найбільшу з трьох відстаней між максимумом, мінімумом і попереднім закриттям.",
      "en": "The previous close may lie outside the bar. True range is the largest of the three distances between the high, low and previous close."
    }
  },
  {
    "id": "self-token-unlock",
    "article": "tokenomics#topic-02",
    "title": {
      "ru": "Эмиссия и разблокировка",
      "uk": "Емісія та розблокування",
      "en": "Issuance and unlocks"
    },
    "question": {
      "ru": "У проекта разблокировали ранее выпущенные токены. Как изменились их доступность и общее предложение?",
      "uk": "У проєкті розблокували раніше випущені токени. Як змінилися їхня доступність і загальна пропозиція?",
      "en": "A project unlocks previously issued tokens. What happens to their availability and to total supply?"
    },
    "answer": {
      "ru": "Разблокировка снимает ограничения на доступ к токенам. Общее предложение при этом не растёт. Новые единицы создаются при эмиссии.",
      "uk": "Розблокування знімає обмеження на доступ до токенів. Загальна пропозиція при цьому не зростає. Нові одиниці створюються під час емісії.",
      "en": "The unlock lifts restrictions on access to the tokens. The unlock itself leaves total supply unchanged. Issuance creates new units."
    }
  },
  {
    "id": "self-btc-dominance",
    "article": "bitcoin-dominance#topic-03",
    "title": {
      "ru": "Доминация биткоина",
      "uk": "Домінація біткоїна",
      "en": "Bitcoin dominance"
    },
    "question": {
      "ru": "Как может вырасти доминация биткоина, если его долларовая цена снизилась?",
      "uk": "Як може зрости домінація біткоїна, якщо його доларова ціна знизилася?",
      "en": "How can Bitcoin dominance rise while its dollar price falls?"
    },
    "answer": {
      "ru": "Доминация показывает долю BTC в общей капитализации. Если капитализация остальных учтённых активов упадёт сильнее в процентах, доля BTC вырастет.",
      "uk": "Домінація показує частку BTC у загальній капіталізації. Якщо капіталізація решти врахованих активів упаде сильніше у відсотках, частка BTC зросте.",
      "en": "Dominance is BTC’s share of total market capitalization. Its share rises if the combined market cap of the other tracked assets falls by a larger percentage."
    }
  },
  {
    "id": "self-funding-base",
    "article": "crypto-perpetuals-margin#topic-02",
    "title": {
      "ru": "Фандинг",
      "uk": "Фандинг",
      "en": "Funding payments"
    },
    "question": {
      "ru": "У двух трейдеров лонги одинаковой стоимости по одному бессрочному контракту. Повлияет ли разная маржа на платёж по фандингу за один и тот же период?",
      "uk": "У двох трейдерів лонги однакової вартості за одним безстроковим контрактом. Чи вплине різна маржа на платіж за фандингом за той самий період?",
      "en": "Two traders hold equally sized long positions in the same perpetual contract. Does posting different amounts of margin change the funding payment for the same period?"
    },
    "answer": {
      "ru": "По формуле из статьи платежи равны. Ставку за период умножают на стоимость позиции. Размер маржи в этот расчёт не входит.",
      "uk": "За формулою зі статті платежі однакові. Ставку за період множать на вартість позиції. Розмір маржі до цього розрахунку не входить.",
      "en": "Under the formula in the lesson, the payments are equal. Multiply the funding rate for the period by position value. Margin does not enter this calculation."
    }
  },
  {
    "id": "self-signals-history",
    "article": "telegram-trading-signals#topic-03",
    "title": {
      "ru": "Проверка торговых сигналов",
      "uk": "Перевірка торгових сигналів",
      "en": "Testing trade alerts"
    },
    "question": {
      "ru": "Сигнал опубликован утром, а вы прочитали его вечером. Что записать, чтобы проверить, смогли бы вы повторить результат канала?",
      "uk": "Сигнал опублікували вранці, а ви прочитали його ввечері. Що записати, щоб перевірити, чи змогли б ви повторити результат каналу?",
      "en": "You read a morning trade alert in the evening. What should you record to see whether you could replicate the channel’s result?"
    },
    "answer": {
      "ru": "Запишите время прочтения и доступную тогда цену входа. Повторите проверку для выхода. Для входа и выхода запишите исполненный объём и комиссии. При фактических ценах исполнения спред уже учтён. Учитывайте все сигналы за выбранный срок, отметьте пропущенные и вычтите стоимость подписки.",
      "uk": "Запишіть час прочитання й доступну тоді ціну входу. Повторіть перевірку для виходу. Для входу й виходу запишіть виконаний обсяг і комісії. У фактичних цінах виконання спред уже враховано. Врахуйте всі сигнали за обраний період, позначте пропущені й відніміть вартість підписки.",
      "en": "Record when you read the message and the entry price available then. Do the same for the exit. Record filled size and fees on entry and exit. Actual fill prices already include the spread. Track every alert during the chosen period, flag missed ones and deduct the subscription cost."
    }
  },
  {
    "id": "self-copy-fill",
    "article": "copy-trading#topic-03",
    "title": {
      "ru": "Исполнение при копировании",
      "uk": "Виконання під час копіювання",
      "en": "Copy trading execution"
    },
    "question": {
      "ru": "Почему подписчик и автор сделки могут получить разные результаты даже при одинаковом объёме и нулевых комиссиях?",
      "uk": "Чому підписник і автор угоди можуть отримати різні результати навіть за однакового обсягу й нульових комісій?",
      "en": "Why can a follower and the original trader get different results even with the same position size and no fees?"
    },
    "answer": {
      "ru": "К моменту исполнения заявки подписчика доступные цены могут измениться. Сравните фактические цены входа и выхода у обоих участников.",
      "uk": "До моменту виконання заявки підписника доступні ціни можуть змінитися. Порівняйте фактичні ціни входу й виходу в обох учасників.",
      "en": "Prices may change before the follower’s order fills. Compare the actual entry and exit prices for both traders."
    }
  },
  {
    "id": "self-ai-test",
    "article": "ai-in-trading#topic-04",
    "title": {
      "ru": "Проверка стратегии ИИ",
      "uk": "Перевірка стратегії ШІ",
      "en": "Testing an AI strategy"
    },
    "question": {
      "ru": "После проверки стратегии ИИ на новом периоде вы изменили настройки по его результатам. Можно ли считать этот период независимой проверкой обновлённых правил?",
      "uk": "Після перевірки стратегії ШІ на новому періоді ви змінили налаштування за його результатами. Чи є цей період незалежною перевіркою оновлених правил?",
      "en": "You tested an AI strategy on a new period and adjusted the settings based on its results. Is that period still an independent test of the revised rules?"
    },
    "answer": {
      "ru": "Нет. Эти данные уже повлияли на настройки. Зафиксируйте правила и проверьте их на более поздних данных, которые ещё не использовали для настройки.",
      "uk": "Ні. Ці дані вже вплинули на налаштування. Зафіксуйте правила й перевірте їх на пізніших даних, яких ще не використовували для налаштування.",
      "en": "No. Those data already influenced the settings. Freeze the rules and test them on a later period that played no part in tuning."
    }
  },
  {
    "id": "self-stop-gap",
    "article": "holding-trades-overnight-and-over-the-weekend#topic-02",
    "title": {
      "ru": "Стоп при гэпе",
      "uk": "Стоп під час гепа",
      "en": "Stops and price gaps"
    },
    "question": {
      "ru": "В пятницу выставили стоп-маркет на продажу. Что проверить перед выходными и почему в понедельник цена продажи может оказаться ниже уровня стопа?",
      "uk": "У п’ятницю виставили стоп-маркет на продаж. Що перевірити перед вихідними й чому в понеділок ціна продажу може бути нижчою за рівень стопа?",
      "en": "You place a sell stop-market order on Friday. What should you check before the weekend, and why might it fill below the stop price on Monday?"
    },
    "answer": {
      "ru": "Проверьте срок действия заявки и часы активации. При гэпе вниз после срабатывания стопа рыночная заявка может исполниться по более низким ценам, доступным у покупателей.",
      "uk": "Перевірте строк дії заявки й години активації. У разі гепа вниз після спрацювання стопа ринкова заявка може виконатися за нижчими цінами, доступними у покупців.",
      "en": "Check the order’s expiry and the hours when it can trigger. If the market gaps down, the resulting market order may fill at the lower prices buyers are offering."
    }
  }
];
