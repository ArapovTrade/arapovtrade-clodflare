import type {AiTrial} from "./ai-trading.model";
// Frozen responses from the complete 47-point, zero-failure experiment. RU is verbatim; UK/EN are translations.
// Complete frozen ledger SHA-256: bd00f68b4e1fefc4db0211395837c66495419e9bb4defabab0cc035bdb281b2e.
// Only decisions and explanations are embedded; normalized chart inputs and results are recomputed from the canonical archive.
export const AI_TRIALS:readonly AiTrial[]=[
 {
  "k": 0,
  "i": 29,
  "decision": "SELL",
  "reason": {
   "ru": "После максимума 111,46 сформировалось нисходящее движение с повышенным объёмом при падении. Последующий отскок оказался слабым, что допускает продолжение снижения.",
   "uk": "Після максимуму 111,46 сформувався низхідний рух із підвищеним обсягом під час падіння. Подальший відскок виявився слабким, що допускає продовження зниження.",
   "en": "After the high of 111.46, a downward move developed with increased volume during the decline. The subsequent bounce was weak, leaving room for a further decline."
  }
 },
 {
  "k": 1,
  "i": 36,
  "decision": "SELL",
  "reason": {
   "ru": "Цена формирует понижающиеся максимумы и минимумы, а пробой поддержки сопровождается повышенным объёмом. Несмотря на нижнюю тень последней свечи, подтверждения разворота пока нет.",
   "uk": "Ціна формує дедалі нижчі максимуми й мінімуми, а пробій підтримки супроводжується підвищеним обсягом. Попри нижню тінь останньої свічки, підтвердження розвороту поки немає.",
   "en": "Price is forming lower highs and lower lows, and the support breakout is accompanied by increased volume. Despite the lower wick of the last candle, a reversal has not yet been confirmed."
  }
 },
 {
  "k": 2,
  "i": 43,
  "decision": "SKIP",
  "reason": {
   "ru": "Нисходящий тренд сохраняется, но резкий отскок на повышенном объёме указывает на возможное ослабление продавцов. Подтверждения нового направления пока нет.",
   "uk": "Низхідний тренд зберігається, але різкий відскок на підвищеному обсязі вказує на можливе ослаблення продавців. Підтвердження нового напрямку поки немає.",
   "en": "The downtrend persists, but a sharp bounce on increased volume indicates possible weakening of sellers. A new direction has not yet been confirmed."
  }
 },
 {
  "k": 3,
  "i": 50,
  "decision": "SKIP",
  "reason": {
   "ru": "После резкого падения на повышенном объёме произошёл отскок, но устойчивого разворота пока не видно. Последняя восходящая свеча на небольшом объёме не даёт ясного направления.",
   "uk": "Після різкого падіння на підвищеному обсязі відбувся відскок, але стійкого розвороту поки не видно. Остання висхідна свічка на невеликому обсязі не дає ясного напрямку.",
   "en": "A bounce followed a sharp decline on increased volume, but no sustained reversal is yet visible. The last bullish candle on low volume does not indicate a clear direction."
  }
 },
 {
  "k": 4,
  "i": 57,
  "decision": "SKIP",
  "reason": {
   "ru": "После сильного падения цена консолидируется в диапазоне 73–80. Последние свечи показывают восстановление, но направление выхода из диапазона пока неясно.",
   "uk": "Після сильного падіння ціна консолідується в діапазоні 73–80. Останні свічки показують відновлення, але напрямок виходу з діапазону поки неясний.",
   "en": "After a strong decline, price is consolidating in the 73–80 range. Recent candles show a recovery, but the direction of the eventual breakout from the range remains unclear."
  }
 },
 {
  "k": 5,
  "i": 64,
  "decision": "SELL",
  "reason": {
   "ru": "Сохраняется нисходящая структура максимумов, а последний отскок к 78,69 не получил продолжения. Наиболее вероятный сценарий — повторная проверка зоны 71–73.",
   "uk": "Зберігається низхідна структура максимумів, а останній відскок до 78,69 не отримав продовження. Найімовірніший сценарій — повторна перевірка зони 71–73.",
   "en": "The structure of lower highs persists, and the last bounce to 78.69 did not follow through. The most likely scenario is a retest of the 71–73 zone."
  }
 },
 {
  "k": 6,
  "i": 71,
  "decision": "SELL",
  "reason": {
   "ru": "Попытка пробоя уровня 98–100 не получила продолжения: две следующие свечи вернули цену в прежний диапазон. Ожидаю движения к поддержке 86–90.",
   "uk": "Спроба пробити рівень 98–100 не отримала продовження: дві наступні свічки повернули ціну в попередній діапазон. Очікую руху до підтримки 86–90.",
   "en": "The attempt to break through 98–100 did not follow through: the next two candles returned price to the previous range. I expect a move toward the 86–90 support."
  }
 },
 {
  "k": 7,
  "i": 78,
  "decision": "SKIP",
  "reason": {
   "ru": "Цена формирует повышающиеся минимумы, но попытка преодолеть сопротивление около 110 сопровождается длинной верхней тенью и увеличением объёма. Направление дальнейшего движения пока неясно.",
   "uk": "Ціна формує дедалі вищі мінімуми, але спроба подолати опір близько 110 супроводжується довгою верхньою тінню та збільшенням обсягу. Напрямок подальшого руху поки неясний.",
   "en": "Price is forming higher lows, but the attempt to overcome resistance around 110 is accompanied by a long upper wick and increased volume. The direction of the next move remains unclear."
  }
 },
 {
  "k": 8,
  "i": 85,
  "decision": "SKIP",
  "reason": {
   "ru": "После максимума 114,22 цена снижается, а последняя попытка восстановления проходит на пониженном объёме. Однако зона поддержки 103–104 пока удерживается, поэтому направление дальнейшего движения неясно.",
   "uk": "Після максимуму 114,22 ціна знижується, а остання спроба відновлення відбувається на зниженому обсязі. Однак зона підтримки 103–104 поки утримується, тому напрямок подальшого руху неясний.",
   "en": "After the high of 114.22, price has declined, and the latest recovery attempt is occurring on lower volume. However, the 103–104 support zone is still holding, so the direction of the next move is unclear."
  }
 },
 {
  "k": 9,
  "i": 92,
  "decision": "SELL",
  "reason": {
   "ru": "После максимума 111,71 формируется нисходящая структура, а последний отскок завершился ниже предыдущих максимумов. Снижение ускорилось на растущем объёме.",
   "uk": "Після максимуму 111,71 формується низхідна структура, а останній відскок завершився нижче попередніх максимумів. Зниження прискорилося на зростаючому обсязі.",
   "en": "After the high of 111.71, a downward structure is forming, and the last bounce ended below previous highs. The decline accelerated on rising volume."
  }
 },
 {
  "k": 10,
  "i": 99,
  "decision": "SELL",
  "reason": {
   "ru": "Последовательно снижаются максимумы, а восстановление цены до 95,17 сменилось новым снижением. Последняя свеча на пониженном объёме не показывает убедительного восстановления спроса.",
   "uk": "Максимуми послідовно знижуються, а відновлення ціни до 95,17 змінилося новим зниженням. Остання свічка на зниженому обсязі не показує переконливого відновлення попиту.",
   "en": "Highs are declining sequentially, and the price recovery to 95.17 was followed by a renewed decline. The last candle on lower volume does not show a convincing recovery in demand."
  }
 },
 {
  "k": 11,
  "i": 106,
  "decision": "BUY",
  "reason": {
   "ru": "После формирования дна цена обновляет локальные максимумы и минимумы, а последние две свечи выросли на повышенном объёме. Закрепление выше уровня 103,8 поддерживает сценарий продолжения роста.",
   "uk": "Після формування дна ціна оновлює локальні максимуми й мінімуми, а останні дві свічки зросли на підвищеному обсязі. Закріплення вище рівня 103,8 підтримує сценарій продовження зростання.",
   "en": "After forming a bottom, price is setting new local highs and lows, and the last two candles rose on increased volume. Holding above 103.8 supports the scenario of continued growth."
  }
 },
 {
  "k": 12,
  "i": 113,
  "decision": "BUY",
  "reason": {
   "ru": "Цена формирует повышающиеся максимумы и минимумы, а последние восходящие свечи сопровождаются ростом объёма. Это поддерживает сценарий продолжения роста.",
   "uk": "Ціна формує дедалі вищі максимуми й мінімуми, а останні висхідні свічки супроводжуються зростанням обсягу. Це підтримує сценарій продовження зростання.",
   "en": "Price is forming higher highs and higher lows, and the latest bullish candles are accompanied by growing volume. This supports the scenario of continued growth."
  }
 },
 {
  "k": 13,
  "i": 120,
  "decision": "BUY",
  "reason": {
   "ru": "Рынок формирует повышающиеся максимумы и минимумы, а рост сопровождается увеличением объёма. Последняя коррекция проходит на меньшем объёме, что поддерживает сценарий продолжения роста.",
   "uk": "Ринок формує дедалі вищі максимуми й мінімуми, а зростання супроводжується збільшенням обсягу. Остання корекція відбувається на меншому обсязі, що підтримує сценарій продовження зростання.",
   "en": "The market is forming higher highs and higher lows, and the rise is accompanied by increased volume. The latest pullback is occurring on lower volume, supporting the scenario of continued growth."
  }
 },
 {
  "k": 14,
  "i": 127,
  "decision": "BUY",
  "reason": {
   "ru": "После коррекции к 110,29 цена восстановилась, а последняя свеча закрылась вблизи максимума на повышенном объёме. Это поддерживает сценарий продолжения восходящего движения.",
   "uk": "Після корекції до 110,29 ціна відновилася, а остання свічка закрилася поблизу максимуму на підвищеному обсязі. Це підтримує сценарій продовження висхідного руху.",
   "en": "Following a pullback to 110.29, price recovered, and the last candle closed near its high on increased volume. This supports the scenario of continued upward movement."
  }
 },
 {
  "k": 15,
  "i": 134,
  "decision": "BUY",
  "reason": {
   "ru": "Сохраняется восходящая структура с повышающимися максимумами и минимумами. Последняя коррекция проходит на сниженном объёме вблизи ранее пробитого сопротивления.",
   "uk": "Зберігається висхідна структура з дедалі вищими максимумами й мінімумами. Остання корекція відбувається на зниженому обсязі поблизу раніше пробитого опору.",
   "en": "The upward structure of higher highs and higher lows persists. The latest pullback is occurring on lower volume near previously broken resistance."
  }
 },
 {
  "k": 16,
  "i": 141,
  "decision": "SELL",
  "reason": {
   "ru": "После максимума 112,23 формируется последовательность понижающихся максимумов, а последняя свеча практически полностью нивелировала предыдущий рост. Это указывает на ослабление покупателей и повышает вероятность продолжения снижения.",
   "uk": "Після максимуму 112,23 формується послідовність дедалі нижчих максимумів, а остання свічка майже повністю нівелювала попереднє зростання. Це вказує на ослаблення покупців і підвищує ймовірність продовження зниження.",
   "en": "After the high of 112.23, a sequence of lower highs is forming, and the last candle almost completely erased the preceding rise. This indicates weakening buyers and increases the likelihood of continued decline."
  }
 },
 {
  "k": 17,
  "i": 148,
  "decision": "SKIP",
  "reason": {
   "ru": "Цена снижается, формируя более низкие максимумы и минимумы, но приблизилась к поддержке около 96 на пониженном объёме. Пробой этой зоны пока не подтверждён.",
   "uk": "Ціна знижується, формуючи нижчі максимуми й мінімуми, але наблизилася до підтримки близько 96 на зниженому обсязі. Пробій цієї зони поки не підтверджено.",
   "en": "Price is declining, forming lower highs and lower lows, but has approached support around 96 on lower volume. A breakout through this zone has not yet been confirmed."
  }
 },
 {
  "k": 18,
  "i": 155,
  "decision": "SELL",
  "reason": {
   "ru": "На графике формируются последовательно понижающиеся максимумы и минимумы. Последний отскок не изменил нисходящую структуру рынка.",
   "uk": "На графіку послідовно формуються дедалі нижчі максимуми й мінімуми. Останній відскок не змінив низхідну структуру ринку.",
   "en": "The chart is forming successively lower highs and lower lows. The last bounce did not change the market’s downward structure."
  }
 },
 {
  "k": 19,
  "i": 162,
  "decision": "SELL",
  "reason": {
   "ru": "Цена последовательно обновляет минимумы, а снижение ускоряется на растущем объёме. Признаков подтверждённого разворота пока нет.",
   "uk": "Ціна послідовно оновлює мінімуми, а зниження прискорюється на зростаючому обсязі. Ознак підтвердженого розвороту поки немає.",
   "en": "Price is successively setting new lows, and the decline is accelerating on rising volume. There are no signs of a confirmed reversal yet."
  }
 },
 {
  "k": 20,
  "i": 169,
  "decision": "SKIP",
  "reason": {
   "ru": "После сильного падения на повышенном объёме цена перешла в консолидацию между 75 и 81. Подтверждения разворота или продолжения снижения пока нет.",
   "uk": "Після сильного падіння на підвищеному обсязі ціна перейшла в консолідацію між 75 та 81. Підтвердження розвороту або продовження зниження поки немає.",
   "en": "After a strong decline on increased volume, price entered consolidation between 75 and 81. Neither a reversal nor a continuation of the decline has yet been confirmed."
  }
 },
 {
  "k": 21,
  "i": 176,
  "decision": "SKIP",
  "reason": {
   "ru": "После сильного падения на повышенном объёме сформировался отскок, но цена вновь снизилась. Убедительного подтверждения разворота или продолжения падения пока нет.",
   "uk": "Після сильного падіння на підвищеному обсязі сформувався відскок, але ціна знову знизилася. Переконливого підтвердження розвороту або продовження падіння поки немає.",
   "en": "A bounce formed after a strong decline on increased volume, but price declined again. There is no convincing confirmation of either a reversal or continued decline."
  }
 },
 {
  "k": 22,
  "i": 183,
  "decision": "SKIP",
  "reason": {
   "ru": "Нисходящая структура сохраняется, но цена вернулась выше предыдущего минимума после его обновления. Уверенного подтверждения продолжения снижения или разворота пока нет.",
   "uk": "Низхідна структура зберігається, але ціна повернулася вище попереднього мінімуму після його оновлення. Впевненого підтвердження продовження зниження або розвороту поки немає.",
   "en": "The downward structure persists, but price returned above the previous low after setting a new low. Neither continued decline nor a reversal has yet been confidently confirmed."
  }
 },
 {
  "k": 23,
  "i": 190,
  "decision": "BUY",
  "reason": {
   "ru": "Повторное тестирование зоны 90–91 сопровождалось восстановлением цены на повышенном объёме. Три последовательных растущих закрытия поддерживают сценарий продолжения восстановления.",
   "uk": "Повторне тестування зони 90–91 супроводжувалося відновленням ціни на підвищеному обсязі. Три послідовні зростаючі закриття підтримують сценарій продовження відновлення.",
   "en": "The retest of the 90–91 zone was accompanied by a price recovery on increased volume. Three consecutive higher closes support the scenario of continued recovery."
  }
 },
 {
  "k": 24,
  "i": 197,
  "decision": "BUY",
  "reason": {
   "ru": "После формирования поддержки около 94,5 цена восстановилась на повышенном объёме. Последние свечи показывают возобновление роста после коррекции.",
   "uk": "Після формування підтримки близько 94,5 ціна відновилася на підвищеному обсязі. Останні свічки показують відновлення зростання після корекції.",
   "en": "After forming support around 94.5, price recovered on increased volume. Recent candles show renewed growth following the pullback."
  }
 },
 {
  "k": 25,
  "i": 204,
  "decision": "SKIP",
  "reason": {
   "ru": "После восстановления от 90 цена консолидируется в диапазоне 95–102. Покупатели и продавцы пока не демонстрируют явного преимущества.",
   "uk": "Після відновлення від 90 ціна консолідується в діапазоні 95–102. Покупці й продавці поки не демонструють явної переваги.",
   "en": "After recovering from 90, price is consolidating in the 95–102 range. Neither buyers nor sellers are showing a clear advantage yet."
  }
 },
 {
  "k": 26,
  "i": 211,
  "decision": "SELL",
  "reason": {
   "ru": "После обновления максимума до 109,55 сформировались три нисходящие свечи на повышенном объёме. Неудачное закрепление выше предыдущих максимумов указывает на усиление давления продавцов.",
   "uk": "Після оновлення максимуму до 109,55 сформувалися три низхідні свічки на підвищеному обсязі. Невдала спроба закріпитися вище попередніх максимумів вказує на посилення тиску продавців.",
   "en": "After setting a new high at 109.55, three bearish candles formed on increased volume. The failure to hold above the previous highs indicates increased selling pressure."
  }
 },
 {
  "k": 27,
  "i": 218,
  "decision": "SELL",
  "reason": {
   "ru": "После максимума 111,55 сформировалась последовательность снижающихся максимумов. Последняя медвежья свеча закрылась около минимума на повышенном объёме, что указывает на усиление давления продавцов.",
   "uk": "Після максимуму 111,55 сформувалася послідовність дедалі нижчих максимумів. Остання ведмежа свічка закрилася близько до мінімуму на підвищеному обсязі, що вказує на посилення тиску продавців.",
   "en": "After the high of 111.55, a sequence of lower highs formed. The last bearish candle closed near its low on increased volume, indicating increased selling pressure."
  }
 },
 {
  "k": 28,
  "i": 225,
  "decision": "BUY",
  "reason": {
   "ru": "После удержания поддержки около 100 сформировалась последовательность повышающихся минимумов и максимумов. Восстановление цены сопровождается объёмом выше среднего.",
   "uk": "Після утримання підтримки близько 100 сформувалася послідовність дедалі вищих мінімумів і максимумів. Відновлення ціни супроводжується обсягом вище середнього.",
   "en": "After support around 100 held, a sequence of higher lows and highs formed. The price recovery is accompanied by above-average volume."
  }
 },
 {
  "k": 29,
  "i": 232,
  "decision": "SELL",
  "reason": {
   "ru": "После неудачной попытки закрепиться выше 100 цена формирует понижающиеся максимумы и минимумы. Последнее снижение сопровождается повышенным объёмом.",
   "uk": "Після невдалої спроби закріпитися вище 100 ціна формує дедалі нижчі максимуми й мінімуми. Останнє зниження супроводжується підвищеним обсягом.",
   "en": "After a failed attempt to hold above 100, price is forming lower highs and lower lows. The latest decline is accompanied by increased volume."
  }
 },
 {
  "k": 30,
  "i": 239,
  "decision": "BUY",
  "reason": {
   "ru": "Цена вышла из длительного боковика тремя сильными восходящими свечами, закрывающимися вблизи максимумов. Рост объёма на последней свече поддерживает сценарий продолжения движения.",
   "uk": "Ціна вийшла з тривалого бокового діапазону трьома сильними висхідними свічками, що закриваються поблизу максимумів. Зростання обсягу на останній свічці підтримує сценарій продовження руху.",
   "en": "Price broke out of a prolonged sideways range with three strong bullish candles closing near their highs. Rising volume on the last candle supports the scenario of continued movement."
  }
 },
 {
  "k": 31,
  "i": 246,
  "decision": "SKIP",
  "reason": {
   "ru": "После сильного роста цена перешла в боковик, а последняя свеча показала давление продавцов. Поддержка 118–120 пока не пробита, поэтому направление дальнейшего движения неясно.",
   "uk": "Після сильного зростання ціна перейшла в боковий діапазон, а остання свічка показала тиск продавців. Підтримку 118–120 поки не пробито, тому напрямок подальшого руху неясний.",
   "en": "Following a strong rise, price entered a sideways range, and the last candle showed selling pressure. The 118–120 support has not yet been broken, so the direction of the next move is unclear."
  }
 },
 {
  "k": 32,
  "i": 253,
  "decision": "SKIP",
  "reason": {
   "ru": "После сильного роста цена перешла в боковик 118–126. Последний пробой верхней границы не закрепился, а явного подтверждения снижения пока нет.",
   "uk": "Після сильного зростання ціна перейшла в боковий діапазон 118–126. Останній пробій верхньої межі не закріпився, а явного підтвердження зниження поки немає.",
   "en": "After a strong rise, price entered the 118–126 sideways range. The latest breakout through the upper boundary failed to hold, and a decline has not yet been clearly confirmed."
  }
 },
 {
  "k": 33,
  "i": 260,
  "decision": "SKIP",
  "reason": {
   "ru": "Цена вернулась к поддержке 120–121, но уверенного пробоя или разворота пока нет. Последняя свеча показывает сопротивление продавцов в районе 125.",
   "uk": "Ціна повернулася до підтримки 120–121, але впевненого пробою або розвороту поки немає. Остання свічка показує опір продавців у районі 125.",
   "en": "Price returned to the 120–121 support, but there is no convincing breakout or reversal yet. The last candle shows resistance from sellers around 125."
  }
 },
 {
  "k": 34,
  "i": 267,
  "decision": "BUY",
  "reason": {
   "ru": "Последняя свеча на повышенном объёме пробила несколько локальных максимумов и закрылась вблизи своего максимума. Это указывает на усиление спроса.",
   "uk": "Остання свічка на підвищеному обсязі пробила кілька локальних максимумів і закрилася поблизу свого максимуму. Це вказує на посилення попиту.",
   "en": "The last candle broke through several local highs on increased volume and closed near its own high. This indicates strengthening demand."
  }
 },
 {
  "k": 35,
  "i": 274,
  "decision": "BUY",
  "reason": {
   "ru": "Цена пробила предыдущий диапазон на повышенном объёме и удерживается выше его верхней границы около 104. Последующая коррекция пока не нарушила восходящую структуру.",
   "uk": "Ціна пробила попередній діапазон на підвищеному обсязі й утримується вище його верхньої межі близько 104. Подальша корекція поки не порушила висхідну структуру.",
   "en": "Price broke out of the previous range on increased volume and is holding above its upper boundary around 104. The subsequent pullback has not yet disrupted the upward structure."
  }
 },
 {
  "k": 36,
  "i": 281,
  "decision": "SELL",
  "reason": {
   "ru": "Повторная попытка закрепиться выше 112 завершилась возвратом к 109,3 на повышенном объёме. Это указывает на сопротивление и повышает вероятность движения к поддержке около 107.",
   "uk": "Повторна спроба закріпитися вище 112 завершилася поверненням до 109,3 на підвищеному обсязі. Це вказує на опір і підвищує ймовірність руху до підтримки близько 107.",
   "en": "A repeated attempt to hold above 112 ended with a return to 109.3 on increased volume. This indicates resistance and increases the likelihood of a move toward support around 107."
  }
 },
 {
  "k": 37,
  "i": 288,
  "decision": "SELL",
  "reason": {
   "ru": "Цена пробила нижнюю границу боковика на повышенном объёме. Последующее восстановление сопровождается снижением объёма, что поддерживает сценарий продолжения снижения.",
   "uk": "Ціна пробила нижню межу бокового діапазону на підвищеному обсязі. Подальше відновлення супроводжується зниженням обсягу, що підтримує сценарій продовження зниження.",
   "en": "Price broke through the lower boundary of the sideways range on increased volume. The subsequent recovery is accompanied by declining volume, supporting the scenario of continued decline."
  }
 },
 {
  "k": 38,
  "i": 295,
  "decision": "SELL",
  "reason": {
   "ru": "После пробоя поддержки в районе 109 восстановление к 110 на повышенном объёме не получило продолжения. Последующее обновление минимума указывает на сохранение давления продавцов.",
   "uk": "Після пробою підтримки в районі 109 відновлення до 110 на підвищеному обсязі не отримало продовження. Подальше оновлення мінімуму вказує на збереження тиску продавців.",
   "en": "After the support breakout around 109, a recovery to 110 on increased volume did not follow through. The subsequent new low indicates continued selling pressure."
  }
 },
 {
  "k": 39,
  "i": 302,
  "decision": "SKIP",
  "reason": {
   "ru": "Попытка восстановления до 100,5 завершилась резким снижением, однако цена находится возле поддержки 94,7–96. Убедительного пробоя поддержки или подтверждения разворота пока нет.",
   "uk": "Спроба відновлення до 100,5 завершилася різким зниженням, однак ціна перебуває біля підтримки 94,7–96. Переконливого пробою підтримки або підтвердження розвороту поки немає.",
   "en": "The recovery attempt to 100.5 ended with a sharp decline, but price is near the 94.7–96 support. There is no convincing support breakout or confirmation of a reversal yet."
  }
 },
 {
  "k": 40,
  "i": 309,
  "decision": "SELL",
  "reason": {
   "ru": "Цена пробила область поддержки 95–97 и обновила минимум на резко возросшем объёме. Пока признаков разворота нет, структура поддерживает сценарий дальнейшего снижения.",
   "uk": "Ціна пробила область підтримки 95–97 й оновила мінімум на різко зрослому обсязі. Поки ознак розвороту немає, структура підтримує сценарій подальшого зниження.",
   "en": "Price broke the 95–97 support area and set a new low on sharply increased volume. While there are no signs of a reversal, the structure supports the scenario of further decline."
  }
 },
 {
  "k": 41,
  "i": 316,
  "decision": "SELL",
  "reason": {
   "ru": "Цена формирует понижающиеся минимумы, а попытка восстановления к 97 была отвергнута на повышенном объёме. Это указывает на сохранение давления продавцов.",
   "uk": "Ціна формує дедалі нижчі мінімуми, а спробу відновлення до 97 було відхилено на підвищеному обсязі. Це вказує на збереження тиску продавців.",
   "en": "Price is forming lower lows, and the recovery attempt toward 97 was rejected on increased volume. This indicates continued selling pressure."
  }
 },
 {
  "k": 42,
  "i": 323,
  "decision": "SELL",
  "reason": {
   "ru": "Цена последовательно формирует более низкие максимумы и минимумы на повышенном объёме. Последние две свечи показывают ускорение нисходящего движения.",
   "uk": "Ціна послідовно формує нижчі максимуми й мінімуми на підвищеному обсязі. Останні дві свічки показують прискорення низхідного руху.",
   "en": "Price is successively forming lower highs and lows on increased volume. The last two candles show an acceleration of the downward move."
  }
 },
 {
  "k": 43,
  "i": 330,
  "decision": "SELL",
  "reason": {
   "ru": "Последовательное снижение максимумов и минимумов подтверждает нисходящую тенденцию. Последняя свеча пробила предыдущие минимумы, а убедительных признаков разворота пока нет.",
   "uk": "Послідовне зниження максимумів і мінімумів підтверджує низхідну тенденцію. Остання свічка пробила попередні мінімуми, а переконливих ознак розвороту поки немає.",
   "en": "The successive decline in highs and lows confirms the downward trend. The last candle broke previous lows, and there are no convincing signs of a reversal yet."
  }
 },
 {
  "k": 44,
  "i": 337,
  "decision": "SKIP",
  "reason": {
   "ru": "После выраженного нисходящего тренда цена перешла в боковик на пониженном объёме. Убедительного подтверждения продолжения снижения или разворота пока нет.",
   "uk": "Після вираженого низхідного тренду ціна перейшла в боковий діапазон на зниженому обсязі. Переконливого підтвердження продовження зниження або розвороту поки немає.",
   "en": "After a pronounced downtrend, price entered a sideways range on lower volume. Neither continued decline nor a reversal has yet been convincingly confirmed."
  }
 },
 {
  "k": 45,
  "i": 344,
  "decision": "SELL",
  "reason": {
   "ru": "После продолжительного боковика цена пробила поддержку на растущем объёме. Последние две свечи подтверждают преобладание продавцов.",
   "uk": "Після тривалого бокового діапазону ціна пробила підтримку на зростаючому обсязі. Останні дві свічки підтверджують переважання продавців.",
   "en": "After a prolonged sideways range, price broke support on rising volume. The last two candles confirm the predominance of sellers."
  }
 },
 {
  "k": 46,
  "i": 351,
  "decision": "SELL",
  "reason": {
   "ru": "Нисходящая структура сохраняется, а восстановление от 55,67 не закрепилось выше 68. Последние свечи показывают ослабление покупательской инициативы.",
   "uk": "Низхідна структура зберігається, а відновлення від 55,67 не закріпилося вище 68. Останні свічки показують ослаблення ініціативи покупців.",
   "en": "The downward structure persists, and the recovery from 55.67 failed to hold above 68. The latest candles show weakening buying initiative."
  }
 }
];

// Compact projection of the frozen ledger for the strategy backtest. Its equality
// to the original immutable decisions is verified in ai-trading.test.mjs.
export const AI_DECISIONS=[[29,"SELL"],[36,"SELL"],[43,"SKIP"],[50,"SKIP"],[57,"SKIP"],[64,"SELL"],[71,"SELL"],[78,"SKIP"],[85,"SKIP"],[92,"SELL"],[99,"SELL"],[106,"BUY"],[113,"BUY"],[120,"BUY"],[127,"BUY"],[134,"BUY"],[141,"SELL"],[148,"SKIP"],[155,"SELL"],[162,"SELL"],[169,"SKIP"],[176,"SKIP"],[183,"SKIP"],[190,"BUY"],[197,"BUY"],[204,"SKIP"],[211,"SELL"],[218,"SELL"],[225,"BUY"],[232,"SELL"],[239,"BUY"],[246,"SKIP"],[253,"SKIP"],[260,"SKIP"],[267,"BUY"],[274,"BUY"],[281,"SELL"],[288,"SELL"],[295,"SELL"],[302,"SKIP"],[309,"SELL"],[316,"SELL"],[323,"SELL"],[330,"SELL"],[337,"SKIP"],[344,"SELL"],[351,"SELL"]] as const;
