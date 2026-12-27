export type Lang = 'ru'|'uk'|'en';
export type Mode = 'timeframes'|'direction'|'exit';
const ru = {
 titles:{timeframes:'Таймфреймы: как объединяются свечи',direction:'Лонг и шорт: результат сделки',exit:'Стоп и тейк-профит'},
 practice:'Практика',note:'Учебная схема, без исторических котировок.',chart:'Учебный график',units:'Условные единицы',
 timeIntro:'Переключите 1, 5 и 15 минут. Посмотрите, как меняется число свечей за один и тот же час. Нажмите на свечу, чтобы увидеть её четыре цены.',
 timeRule:'Открытие берётся из первой минутной свечи, максимум и минимум — за весь интервал, закрытие — из последней. Начальная и конечная цены часа сохраняются.',
 candles:'Свечей за час',selected:'Свеча',open:'Открытие',high:'Максимум',low:'Минимум',close:'Закрытие',minute:'мин',prev:'Предыдущая свеча',nextCandle:'Следующая свеча',
 directionIntro:'Выберите лонг или шорт. Изменяйте цену ползунком или нажатием на графике и наблюдайте за результатом учебной позиции.',
 long:'Лонг',short:'Шорт',entry:'Цена входа',exit:'Цена выхода',qty:'Количество: 1 единица',price:'Цена',priceChange:'Изменение цены',pnl:'Результат позиции',reset:'Сбросить',
 directionRule:'Лонг: цена выхода − цена входа. Шорт: цена входа − цена выхода.',
 costs:'Результат в условных единицах до учёта спреда, комиссии и других расходов.',
 stopStep:'1/2. Укажите цену стопа.',targetStep:'2/2. Укажите цель.',startStep:'Оба уровня заданы. Нажмите «Начать сделку».',
 exitIntro:'Выберите учебную ситуацию. Отметьте на графике защитный стоп за экстремумом отката и ближайшую обоснованную цель. Затем откройте следующие свечи.',
 situation:'Ситуация',stop:'Стоп',target:'Цель',choose:'Выберите уровень',reference:'Экстремум отката',opposite:'Ближайшая противоположная зона',risk:'Риск',reward:'Потенциальная прибыль',ratio:'Риск / прибыль',
 placement:'Нажмите на график или выберите цену в списке.',locked:'Уровни сделки зафиксированы.',invalid:'Уровни должны находиться по разные стороны от цены входа.',start:'Начать сделку',reveal:'Открыть следующую свечу',revealed:'Открыто свечей',stopHit:'Достигнут стоп',targetHit:'Достигнута цель',ambiguous:'Оба уровня достигнуты в одной свече: порядок касаний неизвестен.',end:'Сценарий завершён',
 planGood:'Стоп расположен за экстремумом отката, цель — у выделенной противоположной зоны.',
 planReview:'В этом примере автор размещает стоп за экстремумом отката и выбирает ближайшую противоположную зону. Сопоставьте с этим свои уровни.',
 planSeparate:'Расположение уровней оценивается отдельно от результата сделки. Убыток по плану и нарушение плана — разные ситуации.',
 execution:'Учебное исполнение по выбранной цене без расходов и проскальзывания. Свечи заранее заданы.',
 future:'Следующие свечи',completed:'Результат сделки'
};
const uk:typeof ru = {
 titles:{timeframes:'Таймфрейми: як об’єднуються свічки',direction:'Лонг і шорт: результат угоди',exit:'Стоп і тейк-профіт'},
 practice:'Практика',note:'Навчальна схема, без історичних котирувань.',chart:'Навчальний графік',units:'Умовні одиниці',
 timeIntro:'Перемкніть 1, 5 і 15 хвилин. Подивіться, як змінюється кількість свічок за ту саму годину. Натисніть на свічку, щоб побачити її чотири ціни.',
 timeRule:'Відкриття береться з першої хвилинної свічки, максимум і мінімум — за весь інтервал, закриття — з останньої. Початкова й кінцева ціни години зберігаються.',
 candles:'Свічок за годину',selected:'Свічка',open:'Відкриття',high:'Максимум',low:'Мінімум',close:'Закриття',minute:'хв',prev:'Попередня свічка',nextCandle:'Наступна свічка',
 directionIntro:'Оберіть лонг або шорт. Змінюйте ціну повзунком або натисканням на графіку та спостерігайте за результатом навчальної позиції.',
 long:'Лонг',short:'Шорт',entry:'Ціна входу',exit:'Ціна виходу',qty:'Кількість: 1 одиниця',price:'Ціна',priceChange:'Зміна ціни',pnl:'Результат позиції',reset:'Скинути',
 directionRule:'Лонг: ціна виходу − ціна входу. Шорт: ціна входу − ціна виходу.',
 costs:'Результат в умовних одиницях до врахування спреду, комісії та інших витрат.',
 stopStep:'1/2. Укажіть ціну стопа.',targetStep:'2/2. Укажіть ціль.',startStep:'Обидва рівні задано. Натисніть «Почати угоду».',
 exitIntro:'Оберіть навчальну ситуацію. Позначте на графіку захисний стоп за екстремумом відкату й найближчу обґрунтовану ціль. Потім відкривайте наступні свічки.',
 situation:'Ситуація',stop:'Стоп',target:'Ціль',choose:'Оберіть рівень',reference:'Екстремум відкату',opposite:'Найближча протилежна зона',risk:'Ризик',reward:'Потенційний прибуток',ratio:'Ризик / прибуток',
 placement:'Натисніть на графік або оберіть ціну зі списку.',locked:'Рівні угоди зафіксовано.',invalid:'Рівні мають бути по різні боки від ціни входу.',start:'Розпочати угоду',reveal:'Відкрити наступну свічку',revealed:'Відкрито свічок',stopHit:'Досягнуто стопа',targetHit:'Досягнуто цілі',ambiguous:'Обидва рівні досягнуті в одній свічці: порядок дотиків невідомий.',end:'Сценарій завершено',
 planGood:'Стоп розміщено за екстремумом відкату, ціль — біля виділеної протилежної зони.',
 planReview:'У цьому прикладі автор розміщує стоп за екстремумом відкату й обирає найближчу протилежну зону. Зіставте з цим свої рівні.',
 planSeparate:'Розміщення рівнів оцінюється окремо від результату угоди. Збиток за планом і порушення плану — різні ситуації.',
 execution:'Навчальне виконання за обраною ціною без витрат і прослизання. Свічки задані заздалегідь.',
 future:'Наступні свічки',completed:'Результат угоди'
};
const en:typeof ru = {
 titles:{timeframes:'Timeframes: how candles combine',direction:'Long and short: trade result',exit:'Stop-loss and take-profit'},
 practice:'Practice',note:'Educational illustration, not historical quotes.',chart:'Educational chart',units:'Illustrative units',
 timeIntro:'Switch between 1, 5 and 15 minutes. See how the candle count changes for the same hour. Tap any candle to inspect its four prices.',
 timeRule:'The first minute supplies the open, the entire interval supplies the high and low, and the last minute supplies the close. The first and last prices of the hour stay the same.',
 candles:'Candles per hour',selected:'Candle',open:'Open',high:'High',low:'Low',close:'Close',minute:'min',prev:'Previous candle',nextCandle:'Next candle',
 directionIntro:'Choose long or short. Move the price with the slider or tap the chart and observe the result of the practice position.',
 long:'Long',short:'Short',entry:'Entry price',exit:'Exit price',qty:'Quantity: 1 unit',price:'Price',priceChange:'Price change',pnl:'Position result',reset:'Reset',
 directionRule:'Long: exit price − entry price. Short: entry price − exit price.',
 costs:'Result in illustrative units before spread, commission and other costs.',
 stopStep:'1/2. Set the stop price.',targetStep:'2/2. Set the target.',startStep:'Both levels are set. Select “Start trade”.',
 exitIntro:'Choose a practice situation. Mark a protective stop beyond the pullback extreme and a nearby justified target on the chart. Then reveal the next candles.',
 situation:'Situation',stop:'Stop',target:'Target',choose:'Choose level',reference:'Pullback extreme',opposite:'Nearest opposing zone',risk:'Risk',reward:'Potential profit',ratio:'Risk / reward',
 placement:'Tap the chart or select a price from the list.',locked:'Trade levels are locked.',invalid:'Levels must be on opposite sides of the entry price.',start:'Start trade',reveal:'Reveal next candle',revealed:'Candles revealed',stopHit:'Stop reached',targetHit:'Target reached',ambiguous:'Both levels were reached in one candle: the order of touches is unknown.',end:'Scenario complete',
 planGood:'The stop is beyond the pullback extreme and the target is at the marked opposing zone.',
 planReview:'In this example, the author places the stop beyond the pullback extreme and chooses the nearest opposing zone. Compare your levels with this plan.',
 planSeparate:'Assess level placement separately from the trade outcome. A planned loss and a broken rule are different situations.',
 execution:'Illustrative execution at the chosen price without costs or slippage. Candles are predetermined.',
 future:'Next candles',completed:'Trade result'
};
export const microCopy = {ru,uk,en};
