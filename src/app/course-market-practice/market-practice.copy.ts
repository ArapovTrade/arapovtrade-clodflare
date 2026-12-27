import type {Lang} from '../course-micro-practice/micro-practice.copy';
export type MarketMode='spread'|'effort'|'size';
const ru={
 practice:'Практика',titles:{spread:'Спред: вход и выход',effort:'Усилие и результат',size:'Расчёт размера позиции'},
 note:'Учебная схема, без исторических котировок.', 
 spreadIntro:'Выберите спред и направление позиции. Откройте и сразу закройте её при неизменных котировках EUR/USD.',
 spread:'Спред',pip:'пипс',pips:'пипсов',buyPrice:'Цена покупки (Ask)',sellPrice:'Цена продажи (Bid)',buy:'Купить · лонг',sell:'Продать · шорт',spreadUnits:'Объём: 10 000 EUR',spreadClose:'Сразу закрыть',reset:'Повторить',entry:'Открытие',exit:'Закрытие',result:'Результат',opened:'Позиция открыта',closed:'Позиция закрыта',
 spreadRule:'Покупаем по Ask, продаём по Bid. При немедленном закрытии на неизменных котировках результат лонга и шорта одинаков: минус спред. Комиссия рассчитывается отдельно.',
 spreadFixed:'Котировки фиксированы на время учебной сделки. Результат до комиссии, без проскальзывания.', 
 effortIntro:'На обоих графиках одинаковый высокий объём — 1 000 контрактов. Где цена продвинулась дальше к закрытию выделенной свечи?',situation:'Ситуация',price:'Цена',volume:'Объём',nextBars:'Следующие свечи',choose:'Выберите график',correct:'Верно!',answer:'Ответ — Б',move:'Изменение цены на выделенной свече',effortRule:'При одинаковой торговой активности цена в ситуации Б продвинулась дальше. В ситуации А рост почти остановился. Можно предположить встречное предложение и проверить эту гипотезу по следующим закрытиям.',effortAfter:'После выделенной свечи цена в А вернулась к 99, а в Б поднялась к 113. Это разные реакции цены на одинаковое усилие.',
 sizeIntro:'Выберите расстояние до стопа в пунктах. Сравните допустимое число целых контрактов при неизменном лимите риска.',
 capital:'Капитал',riskLimit:'Лимит риска',cost:'Стоимость пункта на контракт',distance:'Расстояние до стопа',points:'пунктов',riskOne:'Риск одного контракта',contracts:'Допустимо контрактов',plannedRisk:'Плановый риск',entryLevel:'Вход',stop:'Стоп',skip:'Сделку пропускаем',skipWhy:'Риск одного контракта превышает лимит 350 $.',sizeRule:'Чем дальше обоснованный стоп, тем больше риск одного контракта. При неизменном денежном лимите размер позиции уменьшается. Количество округляем вниз до целых контрактов.',sizeNote:'Условные параметры примера из главы. Расчёт до расходов и проскальзывания; фактический убыток может отличаться.'
};
const uk:typeof ru={
 practice:'Практика',titles:{spread:'Спред: вхід і вихід',effort:'Зусилля й результат',size:'Розрахунок розміру позиції'},
 note:'Навчальна схема, без історичних котирувань.',
 spreadIntro:'Оберіть спред і напрям позиції. Відкрийте та одразу закрийте її за незмінних котирувань EUR/USD.',
 spread:'Спред',pip:'піпс',pips:'піпсів',buyPrice:'Ціна купівлі (Ask)',sellPrice:'Ціна продажу (Bid)',buy:'Купити · лонг',sell:'Продати · шорт',spreadUnits:'Обсяг: 10 000 EUR',spreadClose:'Одразу закрити',reset:'Повторити',entry:'Відкриття',exit:'Закриття',result:'Результат',opened:'Позицію відкрито',closed:'Позицію закрито',
 spreadRule:'Купуємо за Ask, продаємо за Bid. За негайного закриття при незмінних котируваннях результат лонгу й шорту однаковий: мінус спред. Комісія розраховується окремо.',
 spreadFixed:'Котирування зафіксовано на час навчальної угоди. Результат до комісії, без прослизання.',
 effortIntro:'На обох графіках однаковий високий обсяг — 1 000 контрактів. Де ціна просунулася далі до закриття виділеної свічки?',situation:'Ситуація',price:'Ціна',volume:'Обсяг',nextBars:'Наступні свічки',choose:'Оберіть графік',correct:'Правильно!',answer:'Відповідь — Б',move:'Зміна ціни на виділеній свічці',effortRule:'За однакової торгової активності ціна в ситуації Б просунулася далі. У ситуації А зростання майже зупинилося. Можна припустити зустрічну пропозицію та перевірити цю гіпотезу за наступними закриттями.',effortAfter:'Після виділеної свічки ціна в А повернулася до 99, а в Б піднялася до 113. Це різні реакції ціни на однакове зусилля.',
 sizeIntro:'Оберіть відстань до стопа в пунктах. Порівняйте допустиму кількість цілих контрактів за незмінного ліміту ризику.',
 capital:'Капітал',riskLimit:'Ліміт ризику',cost:'Вартість пункту на контракт',distance:'Відстань до стопа',points:'пунктів',riskOne:'Ризик одного контракту',contracts:'Допустимо контрактів',plannedRisk:'Плановий ризик',entryLevel:'Вхід',stop:'Стоп',skip:'Угоду пропускаємо',skipWhy:'Ризик одного контракту перевищує ліміт 350 $.',sizeRule:'Що далі обґрунтований стоп, то більший ризик одного контракту. За незмінного грошового ліміту розмір позиції зменшується. Кількість округлюємо вниз до цілих контрактів.',sizeNote:'Умовні параметри прикладу з розділу. Розрахунок до витрат і прослизання; фактичний збиток може відрізнятися.'
};
const en:typeof ru={
 practice:'Practice',titles:{spread:'Spread: entry and exit',effort:'Effort and result',size:'Position size calculation'},
 note:'Educational illustration, not historical quotes.',
 spreadIntro:'Choose a spread and position direction. Open and immediately close at unchanged EUR/USD quotes.',
 spread:'Spread',pip:'pip',pips:'pips',buyPrice:'Buy price (Ask)',sellPrice:'Sell price (Bid)',buy:'Buy · long',sell:'Sell · short',spreadUnits:'Quantity: 10,000 EUR',spreadClose:'Close immediately',reset:'Try again',entry:'Entry',exit:'Exit',result:'Result',opened:'Position opened',closed:'Position closed',
 spreadRule:'Buy at Ask, sell at Bid. Immediately closing at unchanged quotes produces the same long or short result: minus the spread. Commission is calculated separately.',
 spreadFixed:'Quotes are fixed during the practice trade. Result before commission, without slippage.',
 effortIntro:'Both charts have the same high volume — 1,000 contracts. Where did price move further by the close of the highlighted candle?',situation:'Situation',price:'Price',volume:'Volume',nextBars:'Next candles',choose:'Choose the chart',correct:'Correct!',answer:'Answer — B',move:'Price change on the highlighted candle',effortRule:'With the same trading activity, price advanced further in situation B. In situation A, the rise almost stopped. One possible explanation is opposing supply. Check the next closes to test that idea.',effortAfter:'After the highlighted candle, price in A returned to 99, while price in B rose to 113. These are different price responses to the same effort.',
 sizeIntro:'Choose a stop distance in points. Compare the number of whole contracts allowed by the same risk limit.',
 capital:'Capital',riskLimit:'Risk limit',cost:'Point value per contract',distance:'Distance to stop',points:'points',riskOne:'Risk per contract',contracts:'Permitted contracts',plannedRisk:'Planned risk',entryLevel:'Entry',stop:'Stop',skip:'Skip the trade',skipWhy:'The risk of one contract exceeds the $350 limit.',sizeRule:'The further away the justified stop is, the greater the risk of one contract. With an unchanged monetary limit, position size decreases. Round down to whole contracts.',sizeNote:'Illustrative parameters from the lesson. Calculation before costs and slippage; actual loss may differ.'
};
export const marketCopy:Record<Lang,typeof ru>={ru,uk,en};
