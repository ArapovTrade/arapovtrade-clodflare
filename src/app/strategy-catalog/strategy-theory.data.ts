type Lang='ru'|'uk'|'en';
type Local=Record<Lang,string>;
interface LearningExample {
 id:'smc'|'price'|'wyckoff';title:Local;subtitle:Local;intro:Local;entry:Local;exit:Local;
 slug:string;fragment:string;linkTitle:Local;practiceSlug:string;
}
export const THEORY_LABELS={
 ru:{label:'Учебные схемы · не бэктест',entry:'Вход',exit:'Выход / отмена',details:'Подробнее',other:'Другие стратегии и правила в библиотеке',practice:'Интерактивная практика из статьи',loading:'Загрузка задания…',openPractice:'Открыть исходное задание'},
 uk:{label:'Навчальні схеми · не бектест',entry:'Вхід',exit:'Вихід / скасування',details:'Докладніше',other:'Інші стратегії та правила в бібліотеці',practice:'Інтерактивна практика зі статті',loading:'Завантаження завдання…',openPractice:'Відкрити вихідне завдання'},
 en:{label:'Illustrative diagrams · not a backtest',entry:'Entry',exit:'Exit / invalidation',details:'Read more',other:'Other strategies and rules in the library',practice:'Interactive practice from the article',loading:'Loading exercise…',openPractice:'Open the original exercise'}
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

const green='#24866c',red='#ad5145',blue='#147ca4',line='#9cb4c4';
const start='<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" role="img" class="theory-diagram"><rect width="160" height="160" fill="#f2f6f9"/><path d="M10 30H150M10 65H150M10 100H150M10 135H150" stroke="#d8e5ed" fill="none"/>';
function level(y:number,n:string,color=line,left=false){return '<path d="M12 '+y+'H142" stroke="'+color+'" stroke-dasharray="4 3"/><text x="'+(left?12:148)+'" y="'+(y-3)+'" text-anchor="'+(left?'start':'end')+'" font-size="10" fill="#345b70">'+n+'</text>';}
function dot(x:number,y:number,c:string){return '<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="'+c+'" stroke="white" stroke-width="1.2"/>';}
function p(d:string,c=blue,dashed=false){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"'+(dashed?' stroke-dasharray="4 3"':'')+'/>';}
/** Diagrams use only the named source levels; connecting lines illustrate
 * qualitative movement, not an invented OHLC series or an execution claim. */
export function theoryDiagram(id:LearningExample['id'],side:'entry'|'exit'):string{
 let art='';
 if(id==='smc'){
  art=level(25,'110')+level(99,'100')+level(124,'98',red)+p('M12 99L30 30L48 99L62 124L77 90L94 95L109 64')+dot(62,124,red);
  if(side==='entry')art+=dot(94,95,green)+p('M109 64L139 47',green,true);
  else art+=dot(109,64,green)+p('M109 64L128 103L145 139',red,true)+dot(145,139,red);
  art+='<text x="93" y="89" text-anchor="middle" font-size="9" fill="#315b72">100.50</text>';
 }else if(id==='price'){
  art=level(70,'102.50')+level(105,'100')+level(129,'98',red)+p('M12 20L29 48L45 85L54 95');
  // Pin bar exact O101, H102.5, L98, C102. Only the next candle close 103.5 is given.
  art+='<path d="M65 70V129" stroke="'+green+'" stroke-width="2"/><rect x="60" y="77" width="10" height="14" rx="1" fill="'+green+'"/>';
  art+=p('M65 77L95 56')+dot(95,56,green)+'<text x="100" y="47" font-size="10" fill="#315b72">103.50</text>';
  if(side==='entry')art+=level(62,'103',green,true)+p('M95 56L119 62',green,true)+dot(119,62,green);
  else art+=level(135,'97.80',red,true)+dot(116,62,green)+p('M95 56L116 62L137 135',red,true)+dot(137,135,red);
 }else{
  art=level(35,'110')+level(100,'100')+level(124,'98',red)+p('M12 99L26 39L42 100L56 35L70 100L82 124L94 94L103 91L119 22L130 35')+dot(82,124,red);
  art+='<text x="103" y="87" font-size="9" text-anchor="middle" fill="#315b72">101</text>';
  if(side==='entry')art+=dot(130,35,green)+p('M130 35L146 13',green,true);
  else art+=p('M130 35L139 100L147 138',red,true)+dot(147,138,red);
 }
 return start+art+'</svg>';
}
