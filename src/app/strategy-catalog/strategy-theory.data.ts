type Lang='ru'|'uk'|'en';
type Local=Record<Lang,string>;
interface LearningExample {
 id:'smc'|'price'|'wyckoff';title:Local;subtitle:Local;intro:Local;entry:Local;exit:Local;
 slug:string;fragment:string;linkTitle:Local;
}
export const THEORY_LABELS={
 ru:{label:'Учебные схемы · не бэктест',entry:'Вход',exit:'Выход / отмена',risk:'Риск после входа',volume:'Нижние столбики — условный объём',details:'Подробнее',other:'Другие стратегии и правила в библиотеке'},
 uk:{label:'Навчальні схеми · не бектест',entry:'Вхід',exit:'Вихід / скасування',risk:'Ризик після входу',volume:'Нижні стовпчики — умовний обсяг',details:'Докладніше',other:'Інші стратегії та правила в бібліотеці'},
 en:{label:'Illustrative diagrams · not a backtest',entry:'Entry',exit:'Exit / invalidation',risk:'Risk after entry',volume:'Lower bars show illustrative volume',details:'Read more',other:'Other strategies and rules in the library'}
} as const;

/** Each example is sourced to an existing localized article's explicit
 * hypothetical scenario, not inferred historical prices or tested signals. */
export const THEORY:readonly LearningExample[]=[
 {id:'smc',title:{ru:'Smart Money',uk:'Smart Money',en:'Smart Money'},
 subtitle:{ru:'Прокол минимума и возврат',uk:'Прокол мінімуму й повернення',en:'Liquidity sweep and return'},
 intro:{ru:'В учебном примере из статьи о пулах ликвидности цена выходит ниже поддержки 100 и возвращается в диапазон. Один прокол сам по себе не подтверждает разворот.',uk:'У навчальному прикладі зі статті про пули ліквідності ціна виходить нижче підтримки 100 і повертається в діапазон. Один прокол сам по собі не підтверджує розворот.',en:'In the library’s liquidity-pool example, price moves below support at 100 and returns to the range. The pierce alone does not confirm a reversal.'},
 entry:{ru:'После снижения до 98 цена возвращается выше 100. Следующий откат останавливается на 100,50, не обновляет 98, и рост возобновляется. Только затем рассматривают покупку.',uk:'Після зниження до 98 ціна повертається вище 100. Наступний відкат зупиняється на 100,50, не оновлює 98, і зростання відновлюється. Лише тоді розглядають купівлю.',en:'After falling to 98, price returns above 100. The next pullback stops at 100.50, does not make a new low below 98, and price resumes rising. Only then consider buying.'},
 exit:{ru:'В этом примере обновление минимума 98 отменяет идею удержания. Область 110 — ближайшая верхняя граница, но не гарантированная цель.',uk:'У цьому прикладі оновлення мінімуму 98 скасовує ідею утримання. Область 110 — найближча верхня межа, але не гарантована ціль.',en:'In this example, a new low below 98 invalidates the support hypothesis. The 110 area is the nearest upper boundary, not a guaranteed target.'},
 slug:'liquidity-pools',fragment:'topic-06',linkTitle:{ru:'Пулы ликвидности: прокол минимума и возврат',uk:'Пули ліквідності: прокол мінімуму й повернення',en:'Liquidity pools: a pierce below the low and return'}},
 {id:'price',title:{ru:'Price Action',uk:'Price Action',en:'Price Action'},
 subtitle:{ru:'Пин-бар у поддержки',uk:'Пін-бар біля підтримки',en:'Pin bar at support'},
 intro:{ru:'В статье о Price Action одна и та же форма пин-бара рассматривается на поддержке 100. Решение зависит от последующего заранее заданного подтверждения.',uk:'У статті про Price Action одна й та сама форма пін-бара розглядається на підтримці 100. Рішення залежить від наступного заздалегідь визначеного підтвердження.',en:'The Price Action article places the same pin bar at support at 100. A decision depends on the predefined subsequent confirmation.'},
 entry:{ru:'Максимум пин-бара 102,50; подтверждение — закрытие выше него (103,50 в примере). Лишь после этого возможна отдельная условная покупка по 103, не задним числом.',uk:'Максимум пін-бара 102,50; підтвердження — закриття вище нього (103,50 у прикладі). Лише тоді можлива окрема умовна купівля за 103, не заднім числом.',en:'The pin bar high is 102.50; confirmation requires a close above it (103.50 in the example). A separate hypothetical purchase at 103 is considered only afterwards, not retroactively.'},
 exit:{ru:'Нарушение минимума 98 отменяет гипотезу. В условной сделке статьи защитный выход задан по 97,80; эта цена исполнения не гарантируется.',uk:'Порушення мінімуму 98 скасовує гіпотезу. В умовній угоді статті захисний вихід задано за 97,80; ця ціна виконання не гарантується.',en:'A move below 98 invalidates the hypothesis. In the article’s illustrative trade, the protective exit is set at 97.80; execution at that price is not guaranteed.'},
 slug:'price-action',fragment:'confirmation-and-failure',linkTitle:{ru:'Price Action: пин-бар и два варианта движения',uk:'Price Action: пін-бар і два сценарії руху',en:'Price Action: one pin bar, two possible outcomes'}},
 {id:'wyckoff',title:{ru:'Метод Вайкоффа',uk:'Метод Вайкоффа',en:'Wyckoff method'},
 subtitle:{ru:'Спринг, тест и проявление силы',uk:'Спринг, тест і прояв сили',en:'Spring, test and sign of strength'},
 intro:{ru:'В учебном примере из статьи диапазон 100–110 проверяется через поведение цены и объёма. Спринг не является достаточным основанием для покупки.',uk:'У навчальному прикладі зі статті діапазон 100–110 перевіряють через поведінку ціни й обсягу. Спринг не є достатньою підставою для купівлі.',en:'The article’s illustrative range of 100–110 is assessed through price and volume. A spring alone is insufficient to justify buying.'},
 entry:{ru:'После прокола до 98 цена возвращается выше 100. Тест на 101 проходит при меньшем объёме, цена выходит выше 110 и удерживает возврат к 110. Такая последовательность даёт больше оснований рассматривать продолжение роста.',uk:'Після проколу до 98 ціна повертається вище 100. Тест на 101 проходить за меншого обсягу, ціна виходить вище 110 та утримує повернення до 110. Така послідовність дає більше підстав розглядати продовження зростання.',en:'After a pierce to 98, price returns above 100. A test at 101 takes place on lower volume, price breaks above 110 and holds the pullback to 110. This sequence gives more grounds to consider continuation upward.'},
 exit:{ru:'Если цена остаётся ниже 100, возврат не удерживается и появляются новые минимумы, гипотеза накопления отменяется. Точную цену защитного выхода этот пример не задаёт.',uk:'Якщо ціна залишається нижче 100, повернення не утримується й з’являються нові мінімуми, гіпотеза накопичення скасовується. Точну ціну захисного виходу цей приклад не задає.',en:'If price remains below 100, the return fails and fresh lows appear, the accumulation hypothesis is invalidated. The example does not specify an exact protective exit price.'},
 slug:'wyckoff-method',fragment:'topic-06',linkTitle:{ru:'Метод Вайкоффа: как проверить фазу на графике',uk:'Метод Вайкоффа: як перевірити накопичення',en:'Wyckoff method: how to test a phase on a chart'}}
];

/** Additional existing theory only; the research catalogue does not create
 * new mechanical rules or imply these examples were backtested. */
export const OTHER_THEORY=[
 {slug:'simple-trading-strategies-for-beginners',fragment:'topic-01',title:{ru:'Покупка на откате по тренду',uk:'Купівля на відкаті за трендом',en:'Buying a trend pullback'}},
 {slug:'simple-trading-strategies-for-beginners',fragment:'topic-02',title:{ru:'Покупка на пробое',uk:'Купівля на пробої',en:'Buying a breakout'}},
 {slug:'simple-trading-strategies-for-beginners',fragment:'topic-03',title:{ru:'Покупка на отскоке от поддержки',uk:'Купівля на відскоку від підтримки',en:'Buying a bounce off support'}},
 {slug:'breakout-strategy',fragment:'topic-04',title:{ru:'Пробой уровня и ретест для входа',uk:'Пробій рівня та ретест для входу',en:'Level breakout and retest entry'}},
 {slug:'trading-system',fragment:'topic-03',title:{ru:'Торговый план по правилам системы',uk:'Торговий план за правилами системи',en:'A trading plan applying system rules'}},
 {slug:'smart-money-guide',fragment:'topic-08',title:{ru:'Smart Money: вход после ложного пробоя',uk:'Smart Money: вхід після хибного пробою',en:'Smart Money: entry after a false breakout'}}
] as const;

const green='#24866c',red='#ad5145',line='#9cb4c4';
const start='<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" role="img" class="theory-diagram"><rect width="160" height="160" fill="#f2f6f9"/><path d="M9 30H151M9 65H151M9 100H151M9 135H151" stroke="#d8e5ed" fill="none"/>';
type Candle=readonly [open:number,high:number,low:number,close:number];
/** Conditional, pedagogical OHLC shapes. Only levels and the exact Price
 * Action pin bar supplied by the source are literal. Other candle bodies
 * illustrate the article's qualitative sequence; they are not market data. */
export function theoryDiagram(id:LearningExample['id'],side:'entry'|'exit'):string{
 const price=id==='price',entry=side==='entry';
 const top=price?105:115,bottom=price?96.5:95;
 const y=(v:number)=>+(12+(id==='wyckoff'?106:136)*(top-v)/(top-bottom)).toFixed(2);
 const level=(v:number,n:string,color=line,left=false,offset=0)=>'<path d="M8 '+y(v)+'H150" stroke="'+color+'" stroke-dasharray="4 3"/><text x="'+(left?8:153)+'" y="'+(y(v)-3+offset)+'" text-anchor="'+(left?'start':'end')+'" font-size="10" paint-order="stroke" stroke="#f2f6f9" stroke-width="2" fill="#345b70">'+n+'</text>';
 const draw=(candles:readonly Candle[])=>candles.map(([o,h,l,c],i)=>{
  const x=12+i*13.1,col=c>=o?green:red,by=Math.min(y(o),y(c)),height=Math.max(1.5,Math.abs(y(o)-y(c)));
  return '<g class="theory-candle"><path d="M'+x.toFixed(1)+' '+y(h)+'V'+y(l)+'" stroke="'+col+'" stroke-width="1.5"/><rect x="'+(x-3.6).toFixed(1)+'" y="'+by+'" width="7.2" height="'+height.toFixed(2)+'" rx="0.5" fill="'+col+'"/></g>';
 }).join('');
 let art='',candles:readonly Candle[];
 if(id==='smc'){
  candles=[[103,105,100,104],[104,110,103,108],[108,108,100,101],[101,102,98,100.8],[100.8,104,100,103],[103,103.5,100.5,101.5],[101.5,106,101,105],...(entry?[[105,108,104,107] as Candle]:[[105,106,99,100] as Candle,[100,101,97,97.8] as Candle])];
  art=level(110,'110')+level(100,'100')+level(98,'98',red)+draw(candles)+level(100.5,'100.50',line,true,-1);
 }else if(price){
  // Exact source pin bar O101/H102.5/L98/C102, then close 103.5.
  candles=[[104,104.6,103,103.1],[103.1,103.5,100.8,101.1],[101,102.5,98,102],[102,104,101.8,103.5],[103.5,103.7,103,103.2],...(entry?[[103.2,104.5,103.1,104.2] as Candle]:[[103.2,103.4,100,100.5] as Candle,[100.5,101,97.5,97.7] as Candle])];
  art=level(102.5,'102.50')+level(100,'100')+level(98,'98',red)+draw(candles)+level(103.5,'103.50')+level(103,'103',green,true,1);
  if(!entry)art+=level(97.8,'97.80',red,true,10);
 }else{
  const spring:readonly Candle[]=[[101,106,100,105],[105,110,104,109],[109,110,100,101],[101,102,98,100.8]];
  candles=entry?[...spring,[100.8,105,100,104],[104,104.8,101,102],[102,108,101.5,107],[107,113,106,112],[112,112.5,110,111],[111,114,110.5,113]]:[...spring,[100.8,102,99,99.5],[99.5,100.3,97,97.5]];
  const volumes=entry?[3,4,5,9,5,3,5,8,4,5]:[3,4,5,9,5,7];
  const bars='<path d="M8 124H151" stroke="#b9cdd8"/>'+volumes.map((v,i)=>'<rect class="theory-volume" x="'+(12+i*13.1-3.6).toFixed(1)+'" y="'+(152-v*2.6)+'" width="7.2" height="'+v*2.6+'" fill="#7fa9bf"/>').join('');
  art=level(110,'110')+level(100,'100')+level(98,'98',red,true)+draw(candles)+bars;if(entry)art+=level(101,'101',line,true,-2);
 }
 return start+art+'</svg>';
}

// New self-contained exercises use different conditional prices and tasks from
// the source article trainers. They do not add mechanical strategies or stats.
interface PracticeQuestion {prompt:Local;choices:readonly Local[];correct:number;explanation:Local;candles:readonly Candle[];levels:readonly [number,string][];range:readonly [number,number];volumes?:readonly number[];}
const L=(ru:string,uk:string,en:string):Local=>({ru,uk,en});
export const QUIZ_LABELS={
 ru:{title:'Практика: примите решение',note:'Новая условная ситуация · не рыночные котировки',step:'Шаг',correct:'Верно',wrong:'Подумайте ещё',next:'Следующий шаг →',reset:'Начать заново',done:'Задание завершено'},
 uk:{title:'Практика: прийміть рішення',note:'Нова умовна ситуація · не ринкові котирування',step:'Крок',correct:'Правильно',wrong:'Подумайте ще',next:'Наступний крок →',reset:'Почати заново',done:'Завдання завершено'},
 en:{title:'Practice: make a decision',note:'New illustrative scenario · not market prices',step:'Step',correct:'Correct',wrong:'Think again',next:'Next step →',reset:'Start again',done:'Exercise complete'}
} as const;
const smart:readonly Candle[]=[[204,208,201,206],[206,207,200,201],[201,202,196,202],[202,205,201,204],[204,204.5,201,202],[202,207,201.5,206]];
const pin:readonly Candle[]=[[52,52.6,51.4,51.5],[51.5,51.8,50,50.6],[50.5,51.25,49,51],[51,52,50.8,51.1]];
const wy:readonly Candle[]=[[304,318,300,315],[315,330,311,327],[327,329,300,301],[301,302,294,302],[302,312,301,309],[309,310,303,305]];
export const PRACTICE:Record<LearningExample['id'],readonly [PracticeQuestion,PracticeQuestion]>={
 smc:[
  {prompt:L('Поддержка 200, прокол до 196, возврат выше 200. Откат удержался на 201, рост возобновился. Что теперь?','Підтримка 200, прокол до 196, повернення вище 200. Відкат утримався на 201, зростання відновилося. Що тепер?','Support 200, a sweep to 196, return above 200. The pullback holds 201 and price rises again. What now?'),choices:[L('Рассмотреть покупку после возврата и теста','Розглянути купівлю після повернення й тесту','Consider buying after the return and test'),L('Покупать сразу при проколе 196','Купувати одразу при проколі 196','Buy immediately at the sweep to 196')],correct:0,explanation:L('Цена вернулась выше поддержки, а тест не обновил минимум. Это даёт основание рассмотреть покупку, но не гарантирует рост.','Ціна повернулася вище підтримки, а тест не оновив мінімум. Це дає підставу розглянути купівлю, але не гарантує зростання.','Price returned above support and the test did not make a new low. That supports considering a purchase, not a guarantee of a rise.'),candles:smart,levels:[[200,'200'],[201,'201'],[196,'196']],range:[194,210]},
  {prompt:L('После условного входа цена закрылась на 195, ниже минимума 196. Что произошло с исходной идеей?','Після умовного входу ціна закрилася на 195, нижче мінімуму 196. Що сталося з початковою ідеєю?','After a hypothetical entry, price closes at 195, below the low of 196. What happened to the original idea?'),choices:[L('Идея остаётся в силе','Ідея залишається чинною','The idea is still valid'),L('Идея удержания отменена','Ідея утримання скасована','The holding idea is invalidated')],correct:1,explanation:L('Новый минимум ниже прокола нарушает условие удержания. Это отмена идеи, а не обещание исполнения по определённой цене.','Новий мінімум нижче проколу порушує умову утримання. Це скасування ідеї, а не обіцянка виконання за певною ціною.','A fresh low below the sweep breaks the holding condition. This invalidates the idea, not a promise of execution at a specific price.'),candles:[...smart,[206,207,199,200],[200,201,194.5,195]],levels:[[200,'200'],[196,'196']],range:[194,210]}
 ],
 price:[
  {prompt:L('Поддержка 50. Максимум пин-бара 51,25. Следующая свеча дошла до 52, но закрылась на 51,10. Есть подтверждение?','Підтримка 50. Максимум пін-бара 51,25. Наступна свічка дійшла до 52, але закрилася на 51,10. Є підтвердження?','Support 50. Pin bar high 51.25. The next candle reached 52 but closed at 51.10. Is there confirmation?'),choices:[L('Да, тень выше 51,25 достаточна','Так, тінь вище 51,25 достатня','Yes, a wick above 51.25 is enough'),L('Нет, ждать закрытия выше 51,25','Ні, чекати закриття вище 51,25','No, wait for a close above 51.25')],correct:1,explanation:L('По правилу примера требуется закрытие выше максимума пин-бара. Само касание или тень не подтверждает вход.','За правилом прикладу потрібне закриття вище максимуму пін-бара. Сам дотик або тінь не підтверджує вхід.','The example requires a close above the pin bar high. A touch or wick alone does not confirm entry.'),candles:pin,levels:[[50,'50'],[51.25,'51.25'],[49,'49']],range:[48,53]},
  {prompt:L('Затем свеча закрылась на 51,80, подтверждение было. После условного входа цена опустилась ниже минимума пин-бара 49. Как оценить идею?','Потім свічка закрилася на 51,80, підтвердження було. Після умовного входу ціна опустилася нижче мінімуму пін-бара 49. Як оцінити ідею?','Then a candle closed at 51.80, confirming the signal. After a hypothetical entry, price falls below the pin bar low of 49. What now?'),choices:[L('Условие отмены выполнено','Умову скасування виконано','The invalidation condition is met'),L('Предыдущее подтверждение гарантирует рост','Попереднє підтвердження гарантує зростання','The earlier confirmation guarantees a rise')],correct:0,explanation:L('Подтверждение могло дать основание для входа, но нарушение минимума 49 отменяет гипотезу. Защитный выход не означает гарантированную цену исполнения.','Підтвердження могло дати підставу для входу, але порушення мінімуму 49 скасовує гіпотезу. Захисний вихід не означає гарантовану ціну виконання.','Confirmation could justify considering entry, but breaking the low at 49 invalidates the hypothesis. A protective exit is not guaranteed execution at a particular price.'),candles:[...pin,[51.1,52,51,51.8],[51.8,52,49.8,50.2],[50.2,50.4,48.7,48.8]],levels:[[51.25,'51.25'],[49,'49']],range:[48,53]}
 ],
 wyckoff:[
  {prompt:L('Диапазон 300–330. Спринг до 294, возврат выше 300 и тест 303 на меньшем объёме. Пробоя 330 пока нет. Что теперь?','Діапазон 300–330. Спринг до 294, повернення вище 300 і тест 303 на меншому обсязі. Пробою 330 ще немає. Що тепер?','Range 300–330. A spring to 294, return above 300 and a test of 303 on lower volume. No break above 330 yet. What now?'),choices:[L('Спринг уже гарантирует рост','Спринг уже гарантує зростання','The spring already guarantees a rise'),L('Дождаться проявления силы и удержания возврата','Дочекатися прояву сили й утримання повернення','Wait for a sign of strength and a held pullback')],correct:1,explanation:L('В исходной логике спринг и тест — лишь часть последовательности. Выход выше диапазона и удержание возврата дают дополнительные основания.','У початковій логіці спринг і тест — лише частина послідовності. Вихід вище діапазону й утримання повернення дають додаткові підстави.','In the source logic, the spring and test are only part of the sequence. A break above the range and a held pullback give additional grounds.'),candles:wy,levels:[[300,'300'],[330,'330'],[294,'294']],range:[290,340],volumes:[3,4,5,9,5,3]},
  {prompt:L('Цена вышла выше 330 и сначала удержала возврат. Затем вернулась ниже 300 и обновила минимум до 292. Что с идеей накопления?','Ціна вийшла вище 330 і спочатку втримала повернення. Потім повернулася нижче 300 й оновила мінімум до 292. Що з ідеєю накопичення?','Price broke above 330 and initially held the pullback; then fell below 300 and made a new low at 292. What about the accumulation idea?'),choices:[L('Гипотеза накопления отменена','Гіпотезу накопичення скасовано','The accumulation hypothesis is invalidated'),L('Считать накопление завершённым независимо от цены','Вважати накопичення завершеним незалежно від ціни','Treat accumulation as complete regardless of price')],correct:0,explanation:L('Удержание диапазона нарушено, а новые минимумы противоречат исходной гипотезе накопления. Это условная оценка структуры, не точная цена защитного выхода.','Утримання діапазону порушено, а нові мінімуми суперечать початковій гіпотезі накопичення. Це умовна оцінка структури, не точна ціна захисного виходу.','The range failed to hold and the new lows contradict the accumulation hypothesis. This is a conditional structural assessment, not an exact protective exit price.'),candles:[...wy,[305,335,304,334],[334,335,330,332],[332,333,299,299.5],[299.5,301,292,293]],levels:[[330,'330'],[300,'300'],[294,'294']],range:[290,340],volumes:[3,4,5,9,5,3,8,4,8,7]}
 ]
};
export function practiceDiagram(q:PracticeQuestion):string {
 const [lo,hi]=q.range,chartBottom=q.volumes?118:146,y=(v:number)=>+(10+(chartBottom-10)*(hi-v)/(hi-lo)).toFixed(2);
 const x=(i:number)=>12+i*112/Math.max(1,q.candles.length-1),levels=q.levels.map(([v,n],i)=>'<path d="M8 '+y(v)+'H151" stroke="'+line+'" stroke-dasharray="4 3"/><text x="'+(i%2?8:153)+'" y="'+(y(v)-3)+'" text-anchor="'+(i%2?'start':'end')+'" font-size="10" paint-order="stroke" stroke="#f2f6f9" stroke-width="2" fill="#345b70">'+n+'</text>').join('');
 const bars=q.candles.map(([o,h,l,c],i)=>{const k=x(i),col=c>=o?green:red;return '<g><path d="M'+k.toFixed(1)+' '+y(h)+'V'+y(l)+'" stroke="'+col+'" stroke-width="1.6"/><rect x="'+(k-3.5).toFixed(1)+'" y="'+Math.min(y(o),y(c))+'" width="7" height="'+Math.max(1.5,Math.abs(y(o)-y(c))).toFixed(2)+'" fill="'+col+'"/></g>';}).join('');
 const volume=q.volumes?'<path d="M8 126H151" stroke="#b9cdd8"/>'+q.volumes.map((v,i)=>'<rect x="'+(x(i)-3.5).toFixed(1)+'" y="'+(151-v*2.4)+'" width="7" height="'+v*2.4+'" fill="#7fa9bf"/>').join(''):'';
 return start+levels+bars+volume+'</svg>';
}
