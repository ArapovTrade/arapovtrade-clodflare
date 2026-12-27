// Generate the self-check bank from the existing course and library articles.
import fs from 'node:fs';
import { parse } from 'parse5';
const data=fs.readFileSync('src/app/learning/learning-routes.data.ts','utf8');
const titles=JSON.parse(data.match(/export const courseChapterTitles: Readonly<Record<string, LocalizedText>> = ([\s\S]*?);\nexport function unitKey/)[1]);
const walk=(n,f)=>{f(n);for(const x of n.childNodes||[])walk(x,f)};
const attrs=n=>Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]));
const text=n=>n.nodeName==='#text'?n.value:(n.childNodes||[]).map(text).join('');
const tidy=n=>text(n).replace(/\s+/g,' ').trim();
const all={};
for(const l of ['ru','uk','en']){
 const file=`src/app/${l}-module/${l}-home/${l}-trading/fourty-five-${l}-artickle/home-${l}-fourty-five/home-${l}-fourty-five.component.html`;
 let current='',counts={};
 walk(parse(fs.readFileSync(file,'utf8')),n=>{
  if(n.tagName==='h2'&&(titles[attrs(n).id]||attrs(n).id==='roadmap'))current=attrs(n).id;
  if(!(attrs(n).class||'').split(' ').includes('course-selfcheck-question'))return;
  if(!current)throw Error('Self-check outside a course chapter');
  const question=n.childNodes.find(x=>x.tagName==='p'),details=n.childNodes.find(x=>x.tagName==='details');
  const answer=details?.childNodes.filter(x=>x.tagName==='p').map(tidy).join(' ');
  if(!question||!answer)throw Error('Invalid question '+current+' '+l);
  const i=counts[current]=(counts[current]||0)+1,id=`self-${current}-${i}`;
  all[id]??={id,chapter:current,question:{},answer:{}};
  all[id].question[l]=tidy(question);all[id].answer[l]=answer;
 });
 if(Object.keys(counts).length!==32||Object.values(counts).some(x=>x!==2))throw Error('Expected 64 questions '+l);
}
// The course preserves the author's voice; the workshop uses neutral instructional wording.
// These adaptations retain the exact course concepts and source anchors.
const l=(ru,uk,en)=>({ru,uk,en});
const neutral={
 'self-indicatorsInTrading-2':{
  question:l('Какую роль играют индикаторы в системе курса?','Яку роль відіграють індикатори в системі курсу?','What role do indicators play in the course system?'),
  answer:l('Вспомогательную. Сначала проверяют структуру, объём и реакцию цены. Индикатор используют, если понятно, какое наблюдение он добавляет.','Допоміжну. Спочатку перевіряють структуру, обсяг і реакцію ціни. Індикатор використовують, якщо зрозуміло, яке спостереження він додає.','Indicators play a supporting role. Check structure, volume and the price reaction first. Use an indicator when it adds a clear observation.')},
 'self-system-1':{question:l('В каком порядке проверяют модели покупки и продажи в системе курса?','У якому порядку перевіряють моделі купівлі та продажу в системі курсу?','In what order are long and short setups checked in the course system?')},
 'self-system-2':{
  question:l('Фьючерс на евро вышел из диапазона выше сопротивления, затем откатился. С каким минимумом сравнивают минимум отката и какого движения ждут перед покупкой в системе курса?', 'Ф’ючерс на євро вийшов із діапазону вище опору, потім відкотився. З яким мінімумом порівнюють мінімум відкату і якого руху чекають перед купівлею в системі курсу?', 'Euro futures break above a range’s resistance, then pull back. Which previous low do you compare the pullback low with, and what move do you wait for before buying in the course system?'),
  answer:l('Минимум отката должен остаться выше минимума предыдущего диапазона. Затем проверяют возврат цены выше уровня смены приоритета (УСП) и возобновление роста.', 'Мінімум відкату має залишитися вище мінімуму попереднього діапазону. Потім перевіряють повернення ціни вище рівня зміни пріоритету (РЗП) і відновлення зростання.', 'The pullback low must stay above the low of the previous range. Then check that price moves back above the priority change level (PCL) and rallies again.')},
 'self-howToLeave-1':{
  question:l('В модели курса перед покупкой минимум отката выше минимума предыдущего диапазона; перед продажей максимум отката ниже максимума предыдущего диапазона. Где планируют стоп в каждом случае?', 'У моделі курсу перед купівлею мінімум відкату вищий за мінімум попереднього діапазону; перед продажем максимум відкату нижчий за максимум попереднього діапазону. Де планують стоп у кожному випадку?', 'In the course setup, before a long entry the pullback low is above the previous range low; before a short entry the pullback high is below the previous range high. Where would you plan each stop?'),
  answer:l('При покупке стоп ставят под минимумом отката, а при продаже — над его максимумом.', 'Під час купівлі стоп ставлять під мінімумом відкату, а під час продажу — над його максимумом.', 'For a long, place the stop below the pullback low; for a short, above the pullback high.')},
 'self-howToLeave-2':{
  question:l('Как в системе курса выбирают цель сделки?','Як у системі курсу вибирають ціль угоди?','How is the trade target chosen in the course system?'),
  answer:l('До входа отмечают ближайшую значимую противоположную зону. Если ближайшее препятствие не оставляет места для выбранного соотношения риска и прибыли, сделку пропускают.','До входу позначають найближчу значущу протилежну зону. Якщо найближча перешкода не залишає місця для вибраного співвідношення ризик/прибуток, угоду пропускають.','Before entering, mark the nearest significant opposing zone. If the nearest obstacle leaves too little room for the chosen risk/reward ratio, skip the trade.')},
 'self-exchange-trade-2':{
  question:l('С чего новичку начать выбор инструмента?','З чого новачку почати вибір інструмента?','How should a beginner choose an instrument?'),
  answer:{...all['self-exchange-trade-2'].answer,ru:'Начните с одного доступного инструмента. Разберитесь в его котировке, размере позиции и расходах, проверьте спецификацию, условия демо и ликвидность.'}},
 'self-demo-2':{
  question:l('Какую серию сделок рекомендует курс для начала демопрактики и зачем её разбирать?', 'Яку серію угод рекомендує курс для початку демопрактики й навіщо її аналізувати?', 'What initial series of demo trades does the course suggest, and why review it?'),
  answer:l('Запишите не менее 100 демо-сделок по одним правилам. Эта учебная выборка поможет оценить результат после расходов и выявить нарушения, даже если серия прибыльная.',
           'Запишіть щонайменше 100 демо-угод за однаковими правилами. Ця навчальна вибірка допоможе оцінити результат після витрат і виявити порушення, навіть якщо серія прибуткова.',
           'Record at least 100 demo trades under the same rules. Use this practice sample to review results after costs and spot rule violations even if the series was profitable.')},
 'self-working-with-levels-2':{
  question:l('Фьючерс на евро вышел выше зоны сопротивления, вернулся под неё, а диапазоны следующих баров роста сократились. Затем широкий бар снижения на высоком объёме прошёл ниже ближайших поддержек. Подтвердился ли выход выше сопротивления?', 'Ф’ючерс на євро вийшов вище зони опору, повернувся під неї, а діапазони наступних висхідних барів звузилися. Потім широкий низхідний бар на великому обсязі пройшов нижче найближчих підтримок. Чи підтвердився вихід вище опору?', 'Euro futures broke above a resistance zone, fell back below it, and subsequent up bars narrowed. A wide down bar on high volume then broke nearby support levels. Was the breakout above resistance confirmed?'),
  answer:l('Нет. Цена не удержалась выше зоны, рост ослабевал, затем цена прошла ниже поддержек.', 'Ні. Ціна не утрималася вище зони, зростання слабшало, потім ціна пройшла нижче підтримок.', 'No. Price failed to hold above the zone, the rally weakened, and price then broke support.')},
 'self-volume-2':{
  question:l('Чем отличается рост биржевого объёма фьючерса от роста тикового объёма?', 'Чим зростання біржового обсягу ф’ючерсу відрізняється від зростання тикового обсягу?', 'How does a rise in exchange-traded futures volume differ from a rise in tick volume?'),
  answer:l('За сопоставимые периоды в первом случае прошло больше контрактов, во втором чаще обновлялись котировки. По числу обновлений нельзя определить число контрактов.',
           'За зіставні періоди в першому випадку проторгували більше контрактів, у другому частіше оновлювалися котирування. За кількістю оновлень не можна визначити кількість контрактів.',
           'Compare similar periods. Higher futures volume means more contracts changed hands. Higher tick volume means more quote updates, which do not tell you how many contracts traded.')},
 'self-fear-1':{
  question:l('Как страх и жадность могут изменить действия трейдера при входе и выходе?', 'Як страх і жадібність можуть змінити дії трейдера під час входу й виходу?', 'How can fear and greed change a trader’s entry and exit decisions?'),
  answer:l('Из страха упустить движение трейдер входит без запланированного отката. Из страха признать убыток отменяет стоп. Из жадности может увеличить позицию сверх плана.',
           'Через страх пропустити рух трейдер входить без запланованого відкату. Через страх визнати збиток скасовує стоп. Через жадібність може збільшити позицію понад план.',
           'Fear of missing out can prompt an entry before the planned pullback. Fear of realizing a loss can lead to canceling a stop. Greed can lead to taking a larger position than planned.')},
 'self-reducingbias-2':{
  answer:l('Запишите результат, основание входа и своё состояние в момент решения. Укажите исходный стоп и все изменения. Отметьте, отменяли ли вы стоп или отодвигали его дальше от входа, увеличивая риск.',
           'Запишіть результат, підставу входу та свій стан у момент рішення. Зазначте початковий стоп і всі зміни. Позначте, чи скасовували ви стоп або відсували його далі від входу, збільшуючи ризик.',
           'Record the result, your reason for entering and how you felt when deciding. Include the original stop and every change. Flag any cancellation or move farther from entry that increased risk.')},
 'self-tradingJournal-1':{
  answer:l('Запишите дату и время, инструмент, направление, объём, причину входа, стоп и цель. Укажите фактические цены входа и выхода, расходы и результат до и после них.',
           'Запишіть дату й час, інструмент, напрямок, обсяг, причину входу, стоп і ціль. Зазначте фактичні ціни входу й виходу, витрати та результат до й після них.',
           'Record the date and time, instrument, direction, size, entry rationale, stop and target. Include actual entry and exit prices, costs and the result before and after costs.')},
 'self-reversals-2':{answer:l('Цена пробивает УСП вверх. На откате уровень удерживается как поддержка, и формируется более высокий минимум. Затем проверяют, обновила ли цена предыдущий максимум.','Ціна пробиває РЗП вгору. На відкаті рівень утримується як підтримка, і формується вищий мінімум. Потім перевіряють, чи оновила ціна попередній максимум.','Price breaks above the marked PCL, the level holds on a retest, and a higher low forms. Then check whether price rises above the previous high.')},
 'self-size-1':{answer:l('Объём позиции = допустимая денежная потеря / (расстояние до стопа × стоимость пункта для одного контракта). В примере 350 / 1 500 ≈ 0,233 контракта. Если торгуют только целыми контрактами, допустимо 0; сделку пропускают.', 'Обсяг позиції = допустима грошова втрата / (відстань до стопа × вартість пункту для одного контракту). У прикладі 350 / 1 500 ≈ 0,233 контракту. Якщо торгують лише цілими контрактами, допустимо 0; угоду пропускають.', 'Position size = acceptable monetary loss / (stop distance × point value for one contract). In the example, 350 / 1,500 ≈ 0.233 contracts. If only whole contracts are traded, zero are allowed; skip the trade.')},
 'self-spredLotLongShort-1':{
  question:l('EUR/USD: Ask = 1,0850, Bid = 1,0848, один пипс = 0,0001. Чему равен спред в пипсах?', 'EUR/USD: Ask = 1,0850, Bid = 1,0848, один піпс = 0,0001. Чому дорівнює спред у піпсах?', 'EUR/USD: Ask = 1.0850, Bid = 1.0848, one pip = 0.0001. What is the spread in pips?'),
  answer:l('(1,0850 − 1,0848) / 0,0001 = 2 пипса.', '(1,0850 − 1,0848) / 0,0001 = 2 піпси.', '(1.0850 − 1.0848) / 0.0001 = 2 pips.')},
 'self-size-2':{question:l('Лимит риска 350 долларов, риск одного контракта 150 долларов. Сколько целых контрактов допустимо открыть?','Ліміт ризику 350 доларів, ризик одного контракту 150 доларів. Скільки цілих контрактів допустимо відкрити?','Risk limit $350, risk per contract $150. How many whole contracts can be opened?'),
  answer:l('Допустимы 2 контракта. Риск 2 × 150 = 300 долларов укладывается в лимит 350, а 3 × 150 = 450 уже превышает его.',
           'Допустимі 2 контракти. Ризик 2 × 150 = 300 доларів вкладається в ліміт 350, а 3 × 150 = 450 уже перевищує його.',
           'You can open 2 contracts. Risk of 2 × $150 = $300 is within the $350 limit, but 3 × $150 = $450 exceeds it.')},
 'self-effort-2':{answer:{...all['self-effort-2'].answer,ru:'При высоком объёме и слабом продвижении цены движение могут сдерживать встречные заявки. Если диапазоны баров расширяются, проверьте, куда смещаются цены закрытия и продолжается ли движение.'}}
};
for(const [id,override] of Object.entries(neutral)){if(!all[id])throw Error('Missing original self-check '+id);Object.assign(all[id],override);}

// Leave the original course intact. The workshop omits duplicated checks and
// chapter-list recall. Never reuse a retired ID for a new learning objective.
for (const id of [
 'self-roadmap-1', 'self-roadmap-2', 'self-start-1', 'self-start-2',
 'self-pcl-2', 'self-psychology-1', 'self-exchange-trade-1', 'self-ta-1', 'self-fear-2'
]) {
 if (!all[id]) throw Error('Unknown retired check ' + id);
 delete all[id];
}

const articles = [
 {
  id: 'self-adx-direction', article: 'adx-indicator#topic-01',
  title: l('Сила и направление тренда', 'Сила й напрямок тренду', 'Trend strength and direction'),
  question: l('Почему ADX может расти, когда цена падает? Какие линии помогают проверить направление?',
              'Чому ADX може зростати, коли ціна падає? Які лінії допомагають перевірити напрямок?',
              'Why can ADX rise as price falls? Which lines help you check direction?'),
  answer: l('ADX отражает силу тренда. Нисходящий тренд тоже может усиливаться. Сравните +DI и −DI. Когда −DI выше +DI, преобладает движение вниз.',
            'ADX відображає силу тренду. Низхідний тренд теж може посилюватися. Порівняйте +DI та −DI. Коли −DI вище за +DI, переважає рух униз.',
            'ADX measures trend strength. A downtrend can strengthen too. Compare +DI and −DI. When −DI is above +DI, downward movement dominates.')
 },
 {
  id: 'self-atr-gap', article: 'atr-indicator#topic-02',
  title: l('Истинный диапазон', 'Істинний діапазон', 'True range'),
  question: l('Почему после гэпа при расчёте ATR разницы между максимумом и минимумом бара может быть недостаточно?',
              'Чому після гепа для розрахунку ATR може бути замало різниці між максимумом і мінімумом бара?',
              'Why can the high–low range of a bar understate the movement used to calculate ATR after a gap?'),
  answer: l('Предыдущее закрытие может оказаться за пределами бара. Для TR выбирают наибольшее из трёх расстояний между максимумом, минимумом и предыдущим закрытием.',
            'Попереднє закриття може опинитися за межами бара. Для TR обирають найбільшу з трьох відстаней між максимумом, мінімумом і попереднім закриттям.',
            'The previous close may lie outside the bar. True range is the largest of the three distances between the high, low and previous close.')
 },
 {
  id: 'self-token-unlock', article: 'tokenomics#topic-02',
  title: l('Эмиссия и разблокировка', 'Емісія та розблокування', 'Issuance and unlocks'),
  question: l('У проекта разблокировали ранее выпущенные токены. Как изменились их доступность и общее предложение?',
              'У проєкті розблокували раніше випущені токени. Як змінилися їхня доступність і загальна пропозиція?',
              'A project unlocks previously issued tokens. What happens to their availability and to total supply?'),
  answer: l('Разблокировка снимает ограничения на доступ к токенам. Общее предложение при этом не растёт. Новые единицы создаются при эмиссии.',
            'Розблокування знімає обмеження на доступ до токенів. Загальна пропозиція при цьому не зростає. Нові одиниці створюються під час емісії.',
            'The unlock lifts restrictions on access to the tokens. The unlock itself leaves total supply unchanged. Issuance creates new units.')
 },
 {
  id: 'self-btc-dominance', article: 'bitcoin-dominance#topic-03',
  title: l('Доминация биткоина', 'Домінація біткоїна', 'Bitcoin dominance'),
  question: l('Как может вырасти доминация биткоина, если его долларовая цена снизилась?',
              'Як може зрости домінація біткоїна, якщо його доларова ціна знизилася?',
              'How can Bitcoin dominance rise while its dollar price falls?'),
  answer: l('Доминация показывает долю BTC в общей капитализации. Если капитализация остальных учтённых активов упадёт сильнее в процентах, доля BTC вырастет.',
            'Домінація показує частку BTC у загальній капіталізації. Якщо капіталізація решти врахованих активів упаде сильніше у відсотках, частка BTC зросте.',
            'Dominance is BTC’s share of total market capitalization. Its share rises if the combined market cap of the other tracked assets falls by a larger percentage.')
 },
 {
  id: 'self-funding-base', article: 'crypto-perpetuals-margin#topic-02',
  title: l('Фандинг', 'Фандинг', 'Funding payments'),
  question: l('У двух трейдеров лонги одинаковой стоимости по одному бессрочному контракту. Повлияет ли разная маржа на платёж по фандингу за один и тот же период?',
              'У двох трейдерів лонги однакової вартості за одним безстроковим контрактом. Чи вплине різна маржа на платіж за фандингом за той самий період?',
              'Two traders hold equally sized long positions in the same perpetual contract. Does posting different amounts of margin change the funding payment for the same period?'),
  answer: l('По формуле из статьи платежи равны. Ставку за период умножают на стоимость позиции. Размер маржи в этот расчёт не входит.',
            'За формулою зі статті платежі однакові. Ставку за період множать на вартість позиції. Розмір маржі до цього розрахунку не входить.',
            'Under the formula in the lesson, the payments are equal. Multiply the funding rate for the period by position value. Margin does not enter this calculation.')
 },
 {
  id: 'self-signals-history', article: 'telegram-trading-signals#topic-03',
  title: l('Проверка торговых сигналов', 'Перевірка торгових сигналів', 'Testing trade alerts'),
  question: l('Сигнал опубликован утром, а вы прочитали его вечером. Что записать, чтобы проверить, смогли бы вы повторить результат канала?',
              'Сигнал опублікували вранці, а ви прочитали його ввечері. Що записати, щоб перевірити, чи змогли б ви повторити результат каналу?',
              'You read a morning trade alert in the evening. What should you record to see whether you could replicate the channel’s result?'),
  answer: l('Запишите время прочтения и доступную тогда цену входа. Повторите проверку для выхода. Для входа и выхода запишите исполненный объём и комиссии. При фактических ценах исполнения спред уже учтён. Учитывайте все сигналы за выбранный срок, отметьте пропущенные и вычтите стоимость подписки.',
            'Запишіть час прочитання й доступну тоді ціну входу. Повторіть перевірку для виходу. Для входу й виходу запишіть виконаний обсяг і комісії. У фактичних цінах виконання спред уже враховано. Врахуйте всі сигнали за обраний період, позначте пропущені й відніміть вартість підписки.',
            'Record when you read the message and the entry price available then. Do the same for the exit. Record filled size and fees on entry and exit. Actual fill prices already include the spread. Track every alert during the chosen period, flag missed ones and deduct the subscription cost.')
 },
 {
  id: 'self-copy-fill', article: 'copy-trading#topic-03',
  title: l('Исполнение при копировании', 'Виконання під час копіювання', 'Copy trading execution'),
  question: l('Почему подписчик и автор сделки могут получить разные результаты даже при одинаковом объёме и нулевых комиссиях?',
              'Чому підписник і автор угоди можуть отримати різні результати навіть за однакового обсягу й нульових комісій?',
              'Why can a follower and the original trader get different results even with the same position size and no fees?'),
  answer: l('К моменту исполнения заявки подписчика доступные цены могут измениться. Сравните фактические цены входа и выхода у обоих участников.',
            'До моменту виконання заявки підписника доступні ціни можуть змінитися. Порівняйте фактичні ціни входу й виходу в обох учасників.',
            'Prices may change before the follower’s order fills. Compare the actual entry and exit prices for both traders.')
 },
 {
  id: 'self-ai-test', article: 'ai-in-trading#topic-04',
  title: l('Проверка стратегии ИИ', 'Перевірка стратегії ШІ', 'Testing an AI strategy'),
  question: l('После проверки стратегии ИИ на новом периоде вы изменили настройки по его результатам. Можно ли считать этот период независимой проверкой обновлённых правил?',
              'Після перевірки стратегії ШІ на новому періоді ви змінили налаштування за його результатами. Чи є цей період незалежною перевіркою оновлених правил?',
              'You tested an AI strategy on a new period and adjusted the settings based on its results. Is that period still an independent test of the revised rules?'),
  answer: l('Нет. Эти данные уже повлияли на настройки. Зафиксируйте правила и проверьте их на более поздних данных, которые ещё не использовали для настройки.',
            'Ні. Ці дані вже вплинули на налаштування. Зафіксуйте правила й перевірте їх на пізніших даних, яких ще не використовували для налаштування.',
            'No. Those data already influenced the settings. Freeze the rules and test them on a later period that played no part in tuning.')
 },
 {
  id: 'self-stop-gap', article: 'holding-trades-overnight-and-over-the-weekend#topic-02',
  title: l('Стоп при гэпе', 'Стоп під час гепа', 'Stops and price gaps'),
  question: l('В пятницу выставили стоп-маркет на продажу. Что проверить перед выходными и почему в понедельник цена продажи может оказаться ниже уровня стопа?',
              'У п’ятницю виставили стоп-маркет на продаж. Що перевірити перед вихідними й чому в понеділок ціна продажу може бути нижчою за рівень стопа?',
              'You place a sell stop-market order on Friday. What should you check before the weekend, and why might it fill below the stop price on Monday?'),
  answer: l('Проверьте срок действия заявки и часы активации. При гэпе вниз после срабатывания стопа рыночная заявка может исполниться по более низким ценам, доступным у покупателей.',
            'Перевірте строк дії заявки й години активації. У разі гепа вниз після спрацювання стопа ринкова заявка може виконатися за нижчими цінами, доступними у покупців.',
            'Check the order’s expiry and the hours when it can trigger. If the market gaps down, the resulting market order may fill at the lower prices buyers are offering.')
 }
];

const checks = [...Object.values(all), ...articles];
if (new Set(checks.map(x=>x.id)).size !== checks.length) throw Error('Duplicate self-check ID');
fs.writeFileSync('src/app/practice/selfcheck.data.ts', `import type { LocalizedText } from '../learning/learning-routes.data';

export type SelfCheck = { id: string; question: LocalizedText; answer: LocalizedText } & (
  | { chapter: string; article?: never; title?: never }
  | { article: string; title: LocalizedText; chapter?: never }
);
// Generated from the course and library by tools/build-practice-selfcheck.mjs.
export const selfChecks: readonly SelfCheck[] = ${JSON.stringify(checks,null,2)};
`);
console.log(`${checks.length} self-checks including ${articles.length} article questions in three languages`);
