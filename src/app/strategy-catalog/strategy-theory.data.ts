type Lang='ru'|'uk'|'en';
type Local=Record<Lang,string>;
interface LearningExample {
 id:'smc'|'price'|'wyckoff';title:Local;subtitle:Local;intro:Local;entry:Local;exit:Local;
 slug:string;fragment:string;linkTitle:Local;practiceSlug:string;
}
export const THEORY_LABELS={
 ru:{label:'Учебные схемы · не бэктест',entry:'Вход',exit:'Выход / отмена',risk:'Риск после входа',volume:'Нижние столбики — условный объём',transfer:'Теперь другой план: для шорта дождитесь теста 100 снизу и подтверждения закрытием.',details:'Подробнее',other:'Другие стратегии и правила в библиотеке',practice:'Интерактивная практика из статьи',loading:'Загрузка задания…',openPractice:'Открыть исходное задание'},
 uk:{label:'Навчальні схеми · не бектест',entry:'Вхід',exit:'Вихід / скасування',risk:'Ризик після входу',volume:'Нижні стовпчики — умовний обсяг',transfer:'Тепер інший план: для шорту дочекайтеся тесту 100 знизу й підтвердження закриттям.',details:'Докладніше',other:'Інші стратегії та правила в бібліотеці',practice:'Інтерактивна практика зі статті',loading:'Завантаження завдання…',openPractice:'Відкрити вихідне завдання'},
 en:{label:'Illustrative diagrams · not a backtest',entry:'Entry',exit:'Exit / invalidation',risk:'Risk after entry',volume:'Lower bars show illustrative volume',transfer:'Now a different plan: for a short, wait for a retest of 100 from below and confirmation on a close.',details:'Read more',other:'Other strategies and rules in the library',practice:'Interactive practice from the article',loading:'Loading exercise…',openPractice:'Open the original exercise'}
} as const;

/** Each example is sourced to an existing localized article's explicit
 * hypothetical scenario, not inferred historical prices or tested signals. */
export const THEORY:readonly LearningExample[]=[
 {id:'smc',title:{ru:'Smart Money',uk:'Smart Money',en:'Smart Money'},
 subtitle:{ru:'Прокол минимума и возврат',uk:'Прокол мінімуму й повернення',en:'Liquidity sweep and return'},
 intro:{ru:'В учебном примере из статьи о пулах ликвидности цена выходит ниже поддержки 100 и возвращается в диапазон. Один прокол сам по себе не подтверждает разворот.',uk:'У навчальному прикладі зі статті про пули ліквідності ціна виходить нижче підтримки 100 і повертається в діапазон. Один прокол сам по собі не підтверджує розворот.',en:'In the library’s liquidity-pool example, price moves below support at 100 and returns to the range. The pierce alone does not confirm a reversal.'},
 entry:{ru:'После снижения до 98 цена возвращается выше 100. Следующий откат останавливается на 100,50, не обновляет 98, и рост возобновляется. Только затем рассматривают покупку.',uk:'Після зниження до 98 ціна повертається вище 100. Наступний відкат зупиняється на 100,50, не оновлює 98, і зростання відновлюється. Лише тоді розглядають купівлю.',en:'After falling to 98, price returns above 100. The next pullback stops at 100.50, does not make a new low below 98, and price resumes rising. Only then consider buying.'},
 exit:{ru:'В этом примере обновление минимума 98 отменяет идею удержания. Область 110 — ближайшая верхняя граница, но не гарантированная цель.',uk:'У цьому прикладі оновлення мінімуму 98 скасовує ідею утримання. Область 110 — найближча верхня межа, але не гарантована ціль.',en:'In this example, a new low below 98 invalidates the support hypothesis. The 110 area is the nearest upper boundary, not a guaranteed target.'},
 slug:'liquidity-pools',fragment:'topic-06',linkTitle:{ru:'Пулы ликвидности: прокол минимума и возврат',uk:'Пули ліквідності: прокол мінімуму й повернення',en:'Liquidity pools: a pierce below the low and return'},practiceSlug:'liquidity-pools'},
 {id:'price',title:{ru:'Price Action',uk:'Price Action',en:'Price Action'},
 subtitle:{ru:'Пин-бар у поддержки',uk:'Пін-бар біля підтримки',en:'Pin bar at support'},
 intro:{ru:'В статье о Price Action одна и та же форма пин-бара рассматривается на поддержке 100. Решение зависит от последующего заранее заданного подтверждения.',uk:'У статті про Price Action одна й та сама форма пін-бара розглядається на підтримці 100. Рішення залежить від наступного заздалегідь визначеного підтвердження.',en:'The Price Action article places the same pin bar at support at 100. A decision depends on the predefined subsequent confirmation.'},
 entry:{ru:'Максимум пин-бара 102,50; подтверждение — закрытие выше него (103,50 в примере). Лишь после этого возможна отдельная условная покупка по 103, не задним числом.',uk:'Максимум пін-бара 102,50; підтвердження — закриття вище нього (103,50 у прикладі). Лише тоді можлива окрема умовна купівля за 103, не заднім числом.',en:'The pin bar high is 102.50; confirmation requires a close above it (103.50 in the example). A separate hypothetical purchase at 103 is considered only afterwards, not retroactively.'},
 exit:{ru:'Нарушение минимума 98 отменяет гипотезу. В условной сделке статьи защитный выход задан по 97,80; эта цена исполнения не гарантируется.',uk:'Порушення мінімуму 98 скасовує гіпотезу. В умовній угоді статті захисний вихід задано за 97,80; ця ціна виконання не гарантується.',en:'A move below 98 invalidates the hypothesis. In the article’s illustrative trade, the protective exit is set at 97.80; execution at that price is not guaranteed.'},
 slug:'price-action',fragment:'confirmation-and-failure',linkTitle:{ru:'Price Action: пин-бар и два варианта движения',uk:'Price Action: пін-бар і два сценарії руху',en:'Price Action: one pin bar, two possible outcomes'},practiceSlug:'price-action'},
 {id:'wyckoff',title:{ru:'Метод Вайкоффа',uk:'Метод Вайкоффа',en:'Wyckoff method'},
 subtitle:{ru:'Спринг, тест и проявление силы',uk:'Спринг, тест і прояв сили',en:'Spring, test and sign of strength'},
 intro:{ru:'В учебном примере из статьи диапазон 100–110 проверяется через поведение цены и объёма. Спринг не является достаточным основанием для покупки.',uk:'У навчальному прикладі зі статті діапазон 100–110 перевіряють через поведінку ціни й обсягу. Спринг не є достатньою підставою для купівлі.',en:'The article’s illustrative range of 100–110 is assessed through price and volume. A spring alone is insufficient to justify buying.'},
 entry:{ru:'После прокола до 98 цена возвращается выше 100. Тест на 101 проходит при меньшем объёме, цена выходит выше 110 и удерживает возврат к 110. Такая последовательность даёт больше оснований рассматривать продолжение роста.',uk:'Після проколу до 98 ціна повертається вище 100. Тест на 101 проходить за меншого обсягу, ціна виходить вище 110 та утримує повернення до 110. Така послідовність дає більше підстав розглядати продовження зростання.',en:'After a pierce to 98, price returns above 100. A test at 101 takes place on lower volume, price breaks above 110 and holds the pullback to 110. This sequence gives more grounds to consider continuation upward.'},
 exit:{ru:'Если цена остаётся ниже 100, возврат не удерживается и появляются новые минимумы, гипотеза накопления отменяется. Точную цену защитного выхода этот пример не задаёт.',uk:'Якщо ціна залишається нижче 100, повернення не утримується й з’являються нові мінімуми, гіпотеза накопичення скасовується. Точну ціну захисного виходу цей приклад не задає.',en:'If price remains below 100, the return fails and fresh lows appear, the accumulation hypothesis is invalidated. The example does not specify an exact protective exit price.'},
 slug:'wyckoff-method',fragment:'topic-06',linkTitle:{ru:'Метод Вайкоффа: как проверить фазу на графике',uk:'Метод Вайкоффа: як перевірити накопичення',en:'Wyckoff method: how to test a phase on a chart'},practiceSlug:'wyckoff-method'}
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
