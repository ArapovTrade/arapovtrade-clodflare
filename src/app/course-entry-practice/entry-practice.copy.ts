export type Lang='ru'|'uk'|'en';
export const entryCopy={
 ru:{
  title:'Как выбрать момент входа',practice:'Практика',intro:'Уровень поддержки 100 пробит. Оценивайте только показанные закрытые свечи.',
  plan:'Правило упражнения: для продажи дождитесь касания уровня 100 снизу, затем закрытия нисходящей свечи ниже минимума свечи теста. Если цена закрылась на уровне или выше либо за три следующие свечи условия не выполнены, пропустите сделку.',
  scenarioHint:'Начало у трёх ситуаций одинаковое. Сверяйте каждое закрытие с правилом.',situation:'Ситуация',chart:'Учебный график',units:'Условные цены',level:'Уровень',step:'Показано свечей после пробоя',high:'Максимум',low:'Минимум',close:'Закрытие',open:'Открытие',
  question:'Как поступить по этому плану?',enter:'Войти в шорт',wait:'Подождать',skip:'Пропустить',correct:'По плану',retry:'Пересмотрите решение',next:'Следующая свеча показана.',done:'Задание завершено.',reset:'Начать заново',
  reasons:{
   awaitRetest:'Касания пробитого уровня ещё не было. По этому плану рано входить; дождитесь следующей свечи.',
   awaitConfirmation:'Цена коснулась уровня и закрылась ниже. Теперь дождитесь закрытия нисходящей свечи ниже минимума свечи теста.',
   confirmed:'После теста уровня 100 нисходящая свеча закрылась на 96,1, ниже минимума свечи теста 97,2. Условие входа выполнено. Осталось проверить риск и цель.',
   returned:'Свеча закрылась на уровне или выше него. По этому плану сценарий продажи отменён.',
   expired:'Окно наблюдения завершилось без полного условия входа. Не догоняйте цену: по этому плану сделку пропускаем.',
  },
  note:'Условная схема: проверяем соблюдение плана на показанных свечах.',
 },
 uk:{
  title:'Як обрати момент входу',practice:'Практика',intro:'Рівень підтримки 100 пробито. Оцінюйте лише показані закриті свічки.',
  plan:'Правило вправи: для продажу дочекайтеся дотику до рівня 100 знизу, потім закриття низхідної свічки нижче мінімуму свічки тесту. Якщо ціна закрилася на рівні чи вище або за три наступні свічки умови не виконано, пропустіть угоду.',
  scenarioHint:'Початок у трьох ситуацій однаковий. Зіставляйте кожне закриття з правилом.',situation:'Ситуація',chart:'Навчальний графік',units:'Умовні ціни',level:'Рівень',step:'Показано свічок після пробою',high:'Максимум',low:'Мінімум',close:'Закриття',open:'Відкриття',
  question:'Як діяти за цим планом?',enter:'Увійти в шорт',wait:'Зачекати',skip:'Пропустити',correct:'За планом',retry:'Перегляньте рішення',next:'Наступну свічку показано.',done:'Завдання завершено.',reset:'Почати заново',
  reasons:{
   awaitRetest:'Дотику до пробитого рівня ще не було. За цим планом рано входити; дочекайтеся наступної свічки.',
   awaitConfirmation:'Ціна торкнулася рівня та закрилася нижче. Тепер дочекайтеся закриття низхідної свічки нижче мінімуму свічки тесту.',
   confirmed:'Після тесту рівня 100 низхідна свічка закрилася на 96,1, нижче мінімуму свічки тесту 97,2. Умову входу виконано. Залишилося перевірити ризик і ціль.',
   returned:'Свічка закрилася на рівні чи вище нього. За цим планом сценарій продажу скасовано.',
   expired:'Вікно спостереження завершилося без повної умови входу. Не наздоганяйте ціну: за цим планом угоду пропускаємо.',
  },
  note:'Умовна схема: перевіряємо дотримання плану на показаних свічках.',
 },
 en:{
  title:'Choosing an entry point',practice:'Practice',intro:'Support at 100 has been broken. Assess only the displayed closed candles.',
  plan:'Rule for this exercise: to enter short, wait for a retest of 100 from below, then a bearish candle closing below the retest candle’s low. Skip if a candle closes at or above the level, or the conditions are not met within the next three candles.',
  scenarioHint:'All three situations start the same way. Compare each close with the rule.',situation:'Situation',chart:'Practice chart',units:'Illustrative prices',level:'Level',step:'Candles revealed after breakout',high:'High',low:'Low',close:'Close',open:'Open',
  question:'What does this plan call for?',enter:'Enter short',wait:'Wait',skip:'Skip',correct:'Follows the plan',retry:'Review your choice',next:'The next candle is revealed.',done:'Exercise complete.',reset:'Start again',
  reasons:{
   awaitRetest:'The broken level has not been touched yet. It is too early to enter under this plan; wait for the next candle.',
   awaitConfirmation:'Price touched the level and closed below it. Now wait for a bearish candle to close below the retest candle’s low.',
   confirmed:'After the test of 100, the bearish candle closed at 96.1, below the test candle’s low of 97.2. The entry condition is met. Risk and target still need checking.',
   returned:'A candle closed at or above the level. Under this plan, the short scenario is invalidated.',
   expired:'The observation window ended without the complete entry condition. Do not chase price; skip the trade under this plan.',
  },
  note:'Illustrative chart: check adherence to the plan using the displayed candles.',
 },
} as const;
