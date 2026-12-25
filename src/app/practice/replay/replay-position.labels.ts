export const tradeLabels = {
 ru: {
  badEquity:'Введите положительный депозит.',badPosition:'Введите положительный размер позиции.',positionTooLarge:'Размер позиции вместе с комиссией за вход превышает депозит.',badRisk:'Риск должен быть больше 0% и не выше 100%.',badFee:'Комиссия должна быть от 0 до 5%.',badStopLong:'Для лонга стоп должен быть ниже цены входа.',badTargetLong:'Для лонга цель должна быть выше цены входа.',badStopShort:'Для шорта стоп должен быть выше цены входа.',badTargetShort:'Для шорта цель должна быть ниже цены входа.',
  title:'Расчёт учебной позиции',intro:'Укажите условия сделки, затем открывайте свечи кнопками под графиком.',
  enable:'Добавить учебную сделку',disable:'Без учебной сделки',long:'Лонг',short:'Шорт',side:'Направление сделки',
  equity:'Депозит, USDT',positionSize:'Размер позиции, USDT',risk:'Риск от депозита, %',fee:'Комиссия за сторону, %',stop:'Стоп-лосс, USDT',target:'Цель, USDT',
  entry:'Учебная цена входа',entryNote:'Вход по последнему видимому закрытию учебной модели. Расчёт в условных единицах, без плеча и биржевого мультипликатора.',
  enterLevels:'Укажите стоп-лосс и цель.',invalid:'Укажите депозит, размер позиции, комиссию и уровни по разные стороны от цены входа.',
  quantity:'Объём позиции',notional:'Размер позиции, USDT',loss:'Расчётный убыток по стопу',profit:'Расчётный результат по цели',budget:'Бюджет риска',
  result:'Результат моделируемой сделки',exit:'Цена выхода / оценки',gross:'Результат до комиссии',fees:'Комиссии',net:'Чистый результат',percent:'Изменение депозита',
  marked:'Позиция открыта · оценка по последней свече',stopHit:'Стоп сработал',targetHit:'Цель достигнута',
  ambiguous:'Стоп и цель внутри одной свечи. Порядок неизвестен; в расчёте выбран стоп.',
  note:'При гэпе выход по цене открытия свечи. На открытой позиции результат рассчитан с условной комиссией за закрытие.',
  frozen:'Условия сделки зафиксированы.'
 },
 uk: {
  badEquity:'Введіть додатний депозит.',badPosition:'Введіть додатний розмір позиції.',positionTooLarge:'Розмір позиції разом із комісією за вхід перевищує депозит.',badRisk:'Ризик має бути більшим за 0% і не вищим за 100%.',badFee:'Комісія має бути від 0 до 5%.',badStopLong:'Для лонгу стоп має бути нижчим за ціну входу.',badTargetLong:'Для лонгу ціль має бути вищою за ціну входу.',badStopShort:'Для шорту стоп має бути вищим за ціну входу.',badTargetShort:'Для шорту ціль має бути нижчою за ціну входу.',
  title:'Розрахунок навчальної позиції',intro:'Вкажіть умови угоди, потім відкривайте свічки кнопками під графіком.',
  enable:'Додати навчальну угоду',disable:'Без навчальної угоди',long:'Лонг',short:'Шорт',side:'Напрямок угоди',
  equity:'Депозит, USDT',positionSize:'Розмір позиції, USDT',risk:'Ризик від депозиту, %',fee:'Комісія за сторону, %',stop:'Стоп-лос, USDT',target:'Ціль, USDT',
  entry:'Навчальна ціна входу',entryNote:'Вхід за останньою видимою ціною закриття навчальної моделі. Розрахунок в умовних одиницях, без плеча та біржового мультиплікатора.',
  enterLevels:'Вкажіть стоп-лос і ціль.',invalid:'Вкажіть депозит, розмір позиції, комісію та рівні по різні боки від ціни входу.',
  quantity:'Обсяг позиції',notional:'Розмір позиції, USDT',loss:'Розрахунковий збиток за стопом',profit:'Розрахунковий результат за ціллю',budget:'Бюджет ризику',
  result:'Результат змодельованої угоди',exit:'Ціна виходу / оцінки',gross:'Результат до комісії',fees:'Комісії',net:'Чистий результат',percent:'Зміна депозиту',
  marked:'Позиція відкрита · оцінка за останньою свічкою',stopHit:'Стоп спрацював',targetHit:'Цілі досягнуто',
  ambiguous:'Стоп і ціль усередині однієї свічки. Порядок невідомий; у розрахунку обрано стоп.',
  note:'За гепу вихід за ціною відкриття свічки. Для відкритої позиції результат враховує умовну комісію за закриття.',
  frozen:'Умови угоди зафіксовано.'
 },
 en: {
  badEquity:'Enter a positive account balance.',badPosition:'Enter a positive position size.',positionTooLarge:'The position and entry fee exceed the account balance.',badRisk:'Risk must be above 0% and at most 100%.',badFee:'The fee must be from 0% to 5%.',badStopLong:'For a long, the stop must be below the entry.',badTargetLong:'For a long, the target must be above the entry.',badStopShort:'For a short, the stop must be above the entry.',badTargetShort:'For a short, the target must be below the entry.',
  title:'Practice position calculator',intro:'Set your trade parameters, then reveal candles using the buttons below the chart.',
  enable:'Add a practice trade',disable:'Without a practice trade',long:'Long',short:'Short',side:'Trade direction',
  equity:'Account balance, USDT',positionSize:'Position size, USDT',risk:'Account risk, %',fee:'Fee per side, %',stop:'Stop loss, USDT',target:'Target, USDT',
  entry:'Simulated entry price',entryNote:'Entry at the last visible close of the educational model. Unit-based calculation without leverage or exchange multipliers.',
  enterLevels:'Enter your stop loss and target.',invalid:'Enter your balance, position size, fee, and levels on opposite sides of the entry.',
  quantity:'Position quantity',notional:'Position size, USDT',loss:'Estimated stop loss',profit:'Estimated target P&L',budget:'Risk budget',
  result:'Simulated trade result',exit:'Exit / valuation price',gross:'P&L before fees',fees:'Fees',net:'Net P&L',percent:'Account change',
  marked:'Open position · valued at the latest candle',stopHit:'Stop triggered',targetHit:'Target reached',
  ambiguous:'Stop and target within the same candle. The sequence is unknown; the calculation assumes the stop.',
  note:'On a gap, exit uses the opening price. An open position includes an assumed closing fee.',
  frozen:'Trade conditions locked.'
 }
} as const;
