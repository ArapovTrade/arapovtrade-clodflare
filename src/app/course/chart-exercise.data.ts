/** Interactive tasks on exact archived, user-authored video frames.
 * Coordinates are in the original image's pixels, not reconstructed OHLC.
 * Source charts are not edited, and any forecast drawn by the author stays an opinion.
 */
export type ExerciseLang = 'ru' | 'uk' | 'en';
export type ExerciseId = 'range' | 'priority' | 'reversal' | 'level-return' | 'effort-result' | 'wyckoff-evidence';
export type Text3 = Record<ExerciseLang,string>;
export type Crop = readonly [number,number,number,number];
export interface Frame { file:string; time:string; width:number; height:number; crop:Crop; }
export interface Area { kind:'point'|'level'; x:number; y:number; w:number; h:number; label:Text3; }
export interface ExerciseCopy { title:string; prompt:string; steps?:readonly string[]; options?:readonly string[]; explanation:string; }
export interface ChartExercise { id:ExerciseId; chapter:string; reviewId:string; date:string; instrument:string; venue:string; timeframe:string; url:string; initial:Frame; author:Frame; areas?:readonly Area[]; correct?:number; copy:Record<ExerciseLang,ExerciseCopy>; }
const frame=(file:string,time:string,width:number,height:number,crop:Crop):Frame => ({file,time,width,height,crop});
export const chartExercises: Record<ExerciseId,ChartExercise> = {
 range:{
 id:'range',chapter:'phases',reviewId:'WzTj4qhC',date:'26.10.2025',instrument:'BTC/USDT',venue:'Binance',timeframe:'4H',
 url:'https://ru.tradingview.com/chart/BTCUSDT/WzTj4qhC-bitkoin-obzor-tekuschej-situatsii/',
 initial:frame('WzTj4qhC-17.webp','00:17',1600,900,[815,133,633,613]),
 author:frame('WzTj4qhC-102.webp','01:42',1600,900,[755,133,693,613]),
 areas:[
 {kind:'level',x:820,y:473,w:529,h:38,label:{ru:'Поддержка около 106 000',uk:'Підтримка близько 106 000',en:'Support near 106,000'}},
 {kind:'level',x:820,y:305,w:529,h:38,label:{ru:'Сопротивление около 116 000',uk:'Опір близько 116 000',en:'Resistance near 116,000'}}
 ],
 copy:{
 ru:{title:'Поставьте уровни диапазона',prompt:'После октябрьского снижения найдите границы диапазона по повторным разворотам. Курсор подсказывает нижнюю область. Сравните её с одиночным длинным проколом.',steps:['Отметьте любую границу диапазона','Отметьте вторую границу диапазона'],explanation:'После обвала цена несколько раз отскакивала от поддержки около 106 000, а сопротивление сформировалось около 116 000. Длинная нижняя тень до 102 000 показывает отдельный прокол. Синей стрелкой на авторском кадре показан возможный сценарий роста: пробой 116 000 на повышенном объёме, удержание уровня при откате и возобновление роста. Без такого подтверждения автор допускал возврат к нижней границе диапазона.'},
 uk:{title:'Поставте рівні діапазону',prompt:'Після жовтневого зниження знайдіть межі діапазону за повторними розворотами. Курсор підказує нижню область. Порівняйте її з одиничним довгим проколом.',steps:['Позначте будь-яку межу діапазону','Позначте другу межу діапазону'],explanation:'Після обвалу ціна кілька разів відскакувала від підтримки близько 106 000, а опір сформувався близько 116 000. Довга нижня тінь до 102 000 показує окремий прокол. Синя стрілка на авторському кадрі показує можливий сценарій зростання: пробій 116 000 на підвищеному обсязі, утримання рівня під час відкату та відновлення зростання. Без такого підтвердження автор допускав повернення до нижньої межі діапазону.'},
 en:{title:'Mark the range boundaries',prompt:'After the October decline, use repeated turns to mark the range boundaries. The cursor hints at the lower area. Compare it with the isolated long wick.',steps:['Mark either range boundary','Mark the other range boundary'],explanation:'After the sell-off, price repeatedly bounced from support around 106,000, while resistance formed around 116,000. The long lower wick down to 102,000 shows an isolated penetration. The blue arrow in the author’s frame illustrates a possible bullish scenario: a break above 116,000 on higher volume, holding above the level during a pullback, and renewed growth. Without that confirmation, the author considered a return to the lower range boundary possible.'}
 }},
 priority:{
 id:'priority',chapter:'pcl',reviewId:'zoXfu002',date:'10.04.2025',instrument:'6C1!',venue:'CME',timeframe:'4H',
 url:'https://ru.tradingview.com/chart/6C1!/zoXfu002-kanadskij-dollar-ot-medvezhbego-trenda-k-bychbemu/',
 initial:frame('zoXfu002-131.webp','02:11',1600,900,[625,139,823,551]),
 author:frame('zoXfu002-290.webp','04:50',1600,900,[680,139,768,551]),
 areas:[
 {kind:'point',x:831,y:267,w:43,h:32,label:{ru:'Вершина конца марта около 0,705–0,706',uk:'Вершина кінця березня близько 0,705–0,706',en:'Late-March high around 0.705–0.706'}},
 {kind:'point',x:903,y:359,w:44,h:42,label:{ru:'Основание апрельского импульса, около 0,697',uk:'Основа квітневого імпульсу, близько 0,697',en:'Base of the April impulse, near 0.697'}}
 ],
 copy:{
 ru:{title:'Найдите основание импульса',prompt:'Найдите вершину конца марта и область начала апрельского движения, которое её обновило.',steps:['Отметьте вершину конца марта','Отметьте основание следующего импульса'],explanation:'Апрельский импульс от области 0,697–0,700 обновил предыдущие максимумы около 0,705–0,706. На старшем таймфрейме автор заметил высокий объём у поддержки и предположил, что в диапазоне шло накопление. Поэтому он ожидал дальнейшего укрепления канадского доллара и следил за удержанием поддержки около 0,70. Позднее автор отметил локальный ориентир около 0,7035.'},
 uk:{title:'Знайдіть основу імпульсу',prompt:'Знайдіть вершину кінця березня й область початку квітневого руху, який її оновив.',steps:['Позначте вершину кінця березня','Позначте основу наступного імпульсу'],explanation:'Квітневий імпульс від області 0,697–0,700 оновив попередні максимуми близько 0,705–0,706. На старшому таймфреймі автор помітив високий обсяг біля підтримки та припустив, що в діапазоні відбувалося накопичення. Тому він очікував подальшого зміцнення канадського долара та стежив за утриманням підтримки близько 0,70. Пізніше автор позначив локальний орієнтир близько 0,7035.'},
 en:{title:'Find the origin of the impulse',prompt:'Find the late-March high and the area from which the subsequent April move exceeded it.',steps:['Mark the late-March high','Mark the base of the next impulse'],explanation:'The April impulse from around 0.697–0.700 surpassed the previous highs near 0.705–0.706. On a higher timeframe, the author observed high volume at support and hypothesized that accumulation had taken place within the range. He therefore expected further Canadian dollar strength and watched whether support near 0.70 would hold. The author later marked a local reference around 0.7035.'}
 }},
 reversal:{
 id:'reversal',chapter:'reversals',reviewId:'ph3tu5p1',date:'13.02.2024',instrument:'EUR/USD',venue:'OANDA',timeframe:'4H',
 url:'https://ru.tradingview.com/chart/EURUSD/ph3tu5p1-evro-dollar-obzor-rynka/',
 initial:frame('ph3tu5p1-45.webp','00:45',1600,900,[790,255,760,455]),
 author:frame('ph3tu5p1-115.webp','01:55',1600,900,[1035,330,515,380]),
 areas:[
 {kind:'point',x:910,y:510,w:64,h:29,label:{ru:'Первый минимум около 1,0723',uk:'Перший мінімум близько 1,0723',en:'First low around 1.0723'}},
 {kind:'point',x:1020,y:480,w:35,h:31,label:{ru:'Более высокий минимум около 1,0742',uk:'Вищий мінімум близько 1,0742',en:'Higher low around 1.0742'}}
 ],
 copy:{
 ru:{title:'Сравните два минимума',prompt:'Отметьте минимум 5–6 февраля у горизонтальной линии и следующий выраженный минимум справа, до отметки 13 февраля. Сравните их высоту.',steps:['Отметьте первый минимум','Отметьте следующий минимум'],explanation:'Первый минимум около 1,0723, а повторная попытка снижения остановилась выше, около 1,0742. Более высокий минимум позволил автору предположить возможную смену структуры рынка. В этом торговом сценарии первой целью роста он считал сопротивление около 1,09, ещё не достигнутое на кадре. Если бы продавцы не смогли удержать эту зону, автор допускал дальнейший рост к 1,11.'},
 uk:{title:'Порівняйте два мінімуми',prompt:'Позначте мінімум 5–6 лютого біля горизонтальної лінії та наступний виразний мінімум праворуч, до позначки 13 лютого. Порівняйте їхню висоту.',steps:['Позначте перший мінімум','Позначте наступний мінімум'],explanation:'Перший мінімум близько 1,0723, а повторна спроба зниження зупинилася вище, близько 1,0742. Вищий мінімум дозволив автору припустити можливу зміну структури ринку. У цьому торговому сценарії першою ціллю зростання він вважав опір близько 1,09, якого ще не досягнуто на кадрі. Якби продавці не змогли утримати цю зону, автор допускав подальше зростання до 1,11.'},
 en:{title:'Compare the two lows',prompt:'Mark the 5–6 February low by the horizontal line and the next pronounced low to its right before the 13 February label. Compare their heights.',steps:['Mark the first low','Mark the next low'],explanation:'The first low was around 1.0723, while the next attempt to move lower stopped higher, near 1.0742. The higher low led the author to hypothesize a possible change in market structure. In this trading scenario, his first upside target was resistance around 1.09, not yet reached in the frame. If sellers failed to defend that zone, he considered a further rise toward 1.11 possible.'}
 }},
 'level-return':{
 id:'level-return',chapter:'working-with-levels',reviewId:'OpQJSDWn',date:'23.04.2025',instrument:'NQ1!',venue:'CME',timeframe:'4H',
 url:'https://ru.tradingview.com/chart/NQ1!/OpQJSDWn-indeks-nasdak-priznaki-vosstanovleniya/',
 initial:frame('OpQJSDWn-97.webp','01:37',1600,900,[640,248,808,455]),
 author:frame('OpQJSDWn-140.webp','02:20',1600,900,[680,250,768,453]),
 correct:1,
 copy:{
 ru:{title:'Проверьте возврат выше уровня',prompt:'Бар под курсором 21 апреля 2025 года, 21:00 UTC+3 (18:00 UTC). Открытие 17 712,75, максимум 17 952,25, минимум 17 700, закрытие 17 914. Что подтверждает возврат выше 17 900 к закрытию?',options:['Максимум 17 952,25 сам по себе.','Открытие 17 712,75 ниже уровня и закрытие 17 914,00 выше.','Минимум 17 700,00 сам по себе.'],explanation:'Открытие 17 712,75 было ниже 17 900, закрытие 17 914 — выше на 14 пунктов: именно закрытие подтверждает возврат. На следующем кадре автор сопоставляет объёмы: при повторном проколе поддержки объём заметно ниже, чем при прежних распродажах, а медвежий пин-бар не привёл к снижению. Автор предположил ослабление давления продавцов. Пока цена оставалась выше 17 900, он ожидал продолжения восстановления и допускал движение к сопротивлению без повторного возврата к поддержке.'},
 uk:{title:'Перевірте повернення вище рівня',prompt:'Бар під курсором 21 квітня 2025 року, 21:00 UTC+3 (18:00 UTC). Відкриття 17 712,75, максимум 17 952,25, мінімум 17 700, закриття 17 914. Що підтверджує повернення вище 17 900 на момент закриття?',options:['Сам факт максимуму 17 952,25.','Відкриття 17 712,75 нижче рівня й закриття 17 914,00 вище.','Сам факт мінімуму 17 700,00.'],explanation:'Відкриття 17 712,75 було нижче 17 900, закриття 17 914 — вище на 14 пунктів: саме закриття підтверджує повернення. На наступному кадрі автор зіставляє обсяги: під час повторного проколу підтримки обсяг помітно нижчий, ніж під час попередніх розпродажів, а ведмежий пін-бар не призвів до зниження. Автор припустив ослаблення тиску продавців. Поки ціна залишалася вище 17 900, він очікував продовження відновлення та допускав рух до опору без повторного повернення до підтримки.'},
 en:{title:'Check the return above a level',prompt:'Bar under the cursor on 21 April 2025, 21:00 UTC+3 (18:00 UTC). Open 17,712.75, high 17,952.25, low 17,700, close 17,914. What confirms a return above 17,900 by the close?',options:['The high of 17,952.25 alone.','The open at 17,712.75 below the level and the close at 17,914.00 above it.','The low of 17,700.00 alone.'],explanation:'The open at 17,712.75 was below 17,900 and the close at 17,914 was 14 points above it: the close confirms the return. In the next frame, the author compares volume: the repeated penetration of support had noticeably lower volume than earlier sell-offs, and a bearish pin bar did not lead to further decline. The author hypothesized that selling pressure was weakening. While price remained above 17,900, he expected the recovery to continue and considered a move toward resistance without another return to support possible.'}
 }},
 'effort-result':{
 id:'effort-result',chapter:'effort',reviewId:'gkYiQjsS',date:'27.05.2022',instrument:'BTC/USDT',venue:'Binance',timeframe:'1H',
 url:'https://ru.tradingview.com/chart/BTCUSDT/gkYiQjsS-bitkoin-slabyj-pokupatelb-zhdem-snizhenie/',
 initial:frame('gkYiQjsS-37.webp','00:37',1366,768,[745,165,573,480]),
 author:frame('gkYiQjsS-76.webp','01:16',1366,768,[730,142,588,502]),
 areas:[
 {kind:'point',x:1003,y:499,w:28,h:122,label:{ru:'Самый высокий столбик общего объёма 26 мая',uk:'Найвищий стовпчик загального обсягу 26 травня',en:'Tallest total-volume bar on 26 May'}},
 {kind:'point',x:1023,y:274,w:33,h:49,label:{ru:'Вершина последующего отскока около 29 800',uk:'Вершина наступного відскоку близько 29 800',en:'High of the subsequent bounce, near 29,800'}}
 ],
 copy:{
 ru:{title:'Сопоставьте объём и результат',prompt:'Сравните объём под обведённой тенью 26 мая с соседними столбиками. Отметьте всплеск и вершину последующего отскока.',steps:['Коснитесь столбика объёма','Отметьте вершину отскока'],explanation:'Автор первоначально рассчитывал на отскок от 29 000. Однако после всплеска общего объёма и нижней тени около 28 000 отскок достиг примерно 29 800 и не преодолел сопротивление 30 000. Такое расхождение между высокой торговой активностью и слабым результатом роста автор расценил как признак преимущества продавцов и ожидал пробоя поддержки вниз. Для возврата к сценарию роста ему требовался пробой 30 000.'},
 uk:{title:'Зіставте обсяг і результат',prompt:'Порівняйте обсяг під обведеною тінню 26 травня із сусідніми стовпчиками. Позначте сплеск і вершину наступного відскоку.',steps:['Торкніться стовпчика обсягу','Позначте вершину відскоку'],explanation:'Автор спочатку розраховував на відскок від 29 000. Однак після сплеску загального обсягу та нижньої тіні близько 28 000 відскок досяг приблизно 29 800 і не подолав опір 30 000. Таку розбіжність між високою торговою активністю та слабким результатом зростання автор розцінив як ознаку переваги продавців і очікував пробою підтримки вниз. Для повернення до сценарію зростання йому був потрібен пробій 30 000.'},
 en:{title:'Compare volume and result',prompt:'Compare volume under the circled wick on 26 May with neighboring bars. Mark the spike and the high of the bounce that followed.',steps:['Tap the volume bar','Mark the high of the bounce'],explanation:'The author initially expected a bounce from 29,000. However, after a spike in total volume and a lower wick around 28,000, the bounce reached roughly 29,800 and failed to break resistance at 30,000. The author interpreted the divergence between high trading activity and a weak upside response as a sign of sellers’ advantage and expected support to break downward. A break above 30,000 was needed for him to return to a bullish scenario.'}
 }},
 'wyckoff-evidence':{
 id:'wyckoff-evidence',chapter:'wyckoff',reviewId:'u5yqfONg',date:'26.11.2021',instrument:'ETH/USDT',venue:'Binance',timeframe:'4H',
 url:'https://ru.tradingview.com/chart/ETHUSDT/u5yqfONg-ehfir-globalbnyj-razvorot-trenda-obval-v-tsene/',
 initial:frame('u5yqfONg-298.webp','04:58',1366,768,[770,115,548,525]),
 author:frame('u5yqfONg-355.webp','05:55',1366,768,[480,134,838,508]),
 correct:2,
 copy:{
 ru:{title:'Отделите факт от гипотезы Вайкоффа',prompt:'Сопоставьте рост к ноябрьской вершине и последующую волну снижения. Какой вывод действительно подтверждает видимый график?',options:['Рост объёма при снижении показывает, что продавал один крупный участник.','На всём снижении от 4 800 закрытия оставались выше 4 400.','В ходе снижения от 4 800 цена опускалась ниже 4 400. Распределение остаётся гипотезой.'],explanation:'Видны область около 4 800, возврат ниже 4 400 и снижение примерно к 4 000. Общий объём не позволяет определить конкретного участника или его намерение. Автор на следующем кадре выделил рост на сравнительно невысоком объёме, за которым последовала резкая волна снижения. Он предположил, что крупный покупатель мог распределять ранее накопленную позицию. Пока цена не закрепилась выше 4 833 на повышенном объёме, автор ожидал как минимум коррекции.'},
 uk:{title:'Відокремте факт від гіпотези Вайкоффа',prompt:'Зіставте зростання до листопадової вершини та наступну хвилю зниження. Який висновок справді підтверджує видимий графік?',options:['Зростання обсягу під час зниження показує, що продавав один великий учасник.','Протягом усього зниження від 4 800 ціни закриття залишалися вище 4 400.','Під час зниження від 4 800 ціна опускалася нижче 4 400. Розподіл залишається гіпотезою.'],explanation:'Видно область близько 4 800, повернення нижче 4 400 та зниження приблизно до 4 000. Загальний обсяг не дає визначити конкретного учасника чи його намір. На наступному кадрі автор виділив зростання на порівняно невисокому обсязі, за яким відбулася різка хвиля зниження. Він припустив, що великий покупець міг розподіляти раніше накопичену позицію. Поки ціна не закріпилася вище 4 833 на підвищеному обсязі, автор очікував щонайменше корекції.'},
 en:{title:'Separate fact from the Wyckoff hypothesis',prompt:'Compare the rally toward the November peak with the subsequent decline. Which conclusion is supported by the visible chart?',options:['Higher volume on the decline shows that a single large participant was selling.','Throughout the drop from 4,800, closes stayed above 4,400.','During the decline from 4,800, price fell below 4,400. Distribution remains a hypothesis.'],explanation:'The chart shows the area around 4,800, a return below 4,400, and a drop toward 4,000. Total volume cannot identify a particular participant or their intent. In the next frame the author highlighted the rise on relatively modest volume, followed by a sharp decline. He hypothesized that a large buyer might have been distributing a previously accumulated position. Until price held above 4,833 on elevated volume, the author expected at least a correction.'}
 }}
};
export interface ChartPoint {x:number;y:number}
export function pointMatches(area:Area,p:ChartPoint):boolean {
 return Number.isFinite(p.x)&&Number.isFinite(p.y)&&(area.kind==='level'||(p.x>=area.x&&p.x<=area.x+area.w))&&p.y>=area.y&&p.y<=area.y+area.h;
}
// A learner may place the two independent marks in either order.
// Each reference area can count at most once, even if both marks hit it.
export function matchedPointFlags(areas:readonly Area[],points:readonly ChartPoint[]):boolean[] {
 const assigned=areas.map(()=>-1);
 const match=(pointIndex:number,seen:Set<number>):boolean=>{
  for(let areaIndex=0;areaIndex<areas.length;areaIndex++){
   if(seen.has(areaIndex)||!pointMatches(areas[areaIndex],points[pointIndex]))continue;
   seen.add(areaIndex);
   if(assigned[areaIndex]===-1||match(assigned[areaIndex],seen)){assigned[areaIndex]=pointIndex;return true;}
  }
  return false;
 };
 points.forEach((_,i)=>match(i,new Set<number>()));
 return points.map((_,i)=>assigned.includes(i));
}
export function scorePoints(areas:readonly Area[],points:readonly ChartPoint[]):number {
 return matchedPointFlags(areas,points).filter(Boolean).length;
}
