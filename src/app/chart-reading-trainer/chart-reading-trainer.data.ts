/** Didactic diagrams in arbitrary price units, not historical market data.
 * Every answer refers only to visible completed candles / marked areas.
 */
export type TrainerLang = 'ru'|'uk'|'en';
export type Candle = readonly [open:number, high:number, low:number, close:number];
export type Annotation =
 {kind:'level';price:number;label?:string} |
 {kind:'point';index:number;side:'high'|'low';label:string} |
 {kind:'segment';from:number;to:number;label?:string} |
 {kind:'candle';index:number} |
 {kind:'body';index:number} |
 {kind:'trend';points:readonly {index:number;price:number}[]};
export type QuestionCopy = {question:string;options:readonly string[];explanation:string};
export interface ReadingQuestion {id:number;topic:number;candles:readonly Candle[];ticks:readonly number[];before:readonly Annotation[];after:readonly Annotation[];correct:number;copy:Record<TrainerLang,QuestionCopy>;}
const words=(question:string,options:readonly string[],explanation:string):QuestionCopy=>({question,options,explanation});
const L=(price:number,label?:string):Annotation=>({kind:'level',price,label});
const P=(index:number,side:'high'|'low',label:string):Annotation=>({kind:'point',index,side,label});
const S=(from:number,to:number,label?:string):Annotation=>({kind:'segment',from,to,label});
const K=(index:number):Annotation=>({kind:'candle',index});
const B=(index:number):Annotation=>({kind:'body',index});
const T=(points:readonly {index:number;price:number}[]):Annotation=>({kind:'trend',points});
/** Contiguous open/close values and deliberately short wicks. Exact touches
 * and breakout/retest bars are defined with explicit overrides. */
function sequence(closes:readonly number[],overrides:Record<number,Partial<Record<'o'|'h'|'l'|'c',number>>>={}):Candle[]{
 return closes.map((c,i)=>{
  const k=overrides[i]??{},o=k.o??(i?closes[i-1]:c-1),cl=k.c??c;
  return [o,k.h??Math.max(o,cl)+(cl>=o?.8:.35),k.l??Math.min(o,cl)-(cl<o?.8:.35),cl];
 });
}
const range = [104,107,109,106,103,101,104,107,109,106,103,101,104,107,109,106,103,101,104];
const rangeTouches={2:{h:110},5:{l:100},8:{h:110},11:{l:100},14:{h:110},17:{l:100}};
const rangeCandles = sequence(range,rangeTouches);
const up=[100,102,105,108,107,105,108,111,114,112,110,113,116,118,115,114,117,120];
const down=[120,118,115,112,114,115,112,108,105,107,110,107,103,100,103,105,102,98];
const direction:Record<TrainerLang,readonly string[]>={ru:['Рост','Снижение','Боковик'],uk:['Зростання','Зниження','Флет'],en:['Rise','Decline','Range']};
const directions={ru:'Какое движение цены вы видите?',uk:'Який рух ціни ви бачите?',en:'What price movement do you see?'};
const letters=['A','B','C'];
const yesNo={ru:['Да','Нет'],uk:['Так','Ні'],en:['Yes','No']};
const type={ru:['Бычья','Медвежья'],uk:['Бичача','Ведмежа'],en:['Bullish','Bearish']};
const candleType={ru:'Какой это тип свечи?',uk:'Який це тип свічки?',en:'What type of candle is this?'};
const make=(id:number,topic:number,candles:readonly Candle[],ticks:readonly number[],before:readonly Annotation[],after:readonly Annotation[],correct:number,ru:QuestionCopy,uk:QuestionCopy,en:QuestionCopy):ReadingQuestion=>({id,topic,candles,ticks,before,after,correct,copy:{ru,uk,en}});
const wide=[95,100,105,110,115,120];
const mid=[95,100,105,110,115];
export const readingQuestions:readonly ReadingQuestion[]=[
 // 1 — completed candles
 make(1,0,[[100,109,97,106]],[97,100,106,109],[],[B(0)],0,
  words(candleType.ru,type.ru,'У растущей свечи открытие внизу тела (100), закрытие вверху (106). Цена выросла на 6.'),
  words(candleType.uk,type.uk,'У висхідної свічки відкриття внизу тіла (100), закриття вгорі (106). Ціна зросла на 6.'),
  words(candleType.en,type.en,'The bullish candle opened at the bottom of the body (100) and closed at the top (106), a rise of 6.')),
 make(2,0,[[108,111,99,102]],[99,102,108,111],[],[B(0)],1,
  words(candleType.ru,type.ru,'У падающей свечи открытие вверху тела (108), закрытие внизу (102). Цена снизилась на 6.'),
  words(candleType.uk,type.uk,'У низхідної свічки відкриття вгорі тіла (108), закриття внизу (102). Ціна знизилася на 6.'),
  words(candleType.en,type.en,'The bearish candle opened at the top of the body (108) and closed at the bottom (102), a fall of 6.')),
 make(3,0,[[100,110,97,105]],[97,100,105,110],[],[L(100)],1,
  words('Где открылась эта свеча?',['105','100','110'],'У бычьей свечи открытие находится внизу тела.'),
  words('Де відкрилася ця свічка?',['105','100','110'],'У бичачої свічки відкриття розташоване внизу тіла.'),
  words('Where did this candle open?',['105','100','110'],'The open of a bullish candle is at the bottom of its body.')),
 make(4,0,[[108,110,99,102]],[99,102,108,110],[],[L(102)],0,
  words('Где закрылась эта свеча?',['102','108','110'],'У медвежьей свечи закрытие находится внизу тела.'),
  words('Де закрилася ця свічка?',['102','108','110'],'У ведмежої свічки закриття розташоване внизу тіла.'),
  words('Where did this candle close?',['102','108','110'],'The close of a bearish candle is at the bottom of its body.')),
 make(5,0,[[105,112,101,108]],[101,105,108,112],[],[L(112)],2,
  words('Какой была максимальная цена?',['105','108','112'],'Верхняя точка тени показывает максимум цены за период.'),
  words('Якою була максимальна ціна?',['105','108','112'],'Верхня точка тіні показує максимум ціни за період.'),
  words('What was the highest price?',['105','108','112'],'The top of the wick shows the highest price during the period.')),
 make(6,0,[[104,107,96,100]],[96,100,104,107],[],[L(96)],1,
  words('Какой была минимальная цена?',['100','96','104'],'Нижняя точка тени показывает минимум цены за период.'),
  words('Якою була мінімальна ціна?',['100','96','104'],'Нижня точка тіні показує мінімум ціни за період.'),
  words('What was the lowest price?',['100','96','104'],'The bottom of the wick shows the lowest price during the period.')),
 // 2 — trends, range, impulses and pullbacks
 make(7,1,sequence(up),wide,[],[T([{index:3,price:108.8},{index:8,price:114.8},{index:13,price:118.8},{index:17,price:120.8}]),T([{index:5,price:104.2},{index:10,price:109.2},{index:15,price:113.2}])],0,
  words(directions.ru,direction.ru,'Максимумы и минимумы последовательно повышаются.'),
  words(directions.uk,direction.uk,'Максимуми й мінімуми послідовно підвищуються.'),
  words(directions.en,direction.en,'Successive highs and lows are moving higher.')),
 make(8,1,sequence(down),wide,[],[T([{index:0,price:120.8},{index:5,price:115.8},{index:10,price:110.8},{index:15,price:105.8}]),T([{index:3,price:111.2},{index:8,price:104.2},{index:13,price:99.2},{index:17,price:97.2}])],1,
  words(directions.ru,direction.ru,'Максимумы и минимумы последовательно понижаются.'),
  words(directions.uk,direction.uk,'Максимуми й мінімуми послідовно знижуються.'),
  words(directions.en,direction.en,'Successive highs and lows are moving lower.')),
 make(9,1,rangeCandles,mid,[],[L(100),L(110)],2,
  words('В какой фазе находится рынок?',direction.ru,'Цена движется между двумя границами диапазона.'),
  words('У якій фазі перебуває ринок?',direction.uk,'Ціна рухається між двома межами діапазону.'),
  words('What phase is the market in?',direction.en,'Price is moving between the two boundaries of a range.')),
 make(10,1,sequence([100,103,106,110,113,115,113,111,109,112,114,117,120]),wide,[S(6,8)],[S(6,8)],1,
  words('Как называется выделенное движение?',['Импульс','Откат','Флет'],'Цена временно движется против направления основного роста.'),
  words('Як називається виділений рух?',['Імпульс','Відкат','Флет'],'Ціна тимчасово рухається проти напряму основного зростання.'),
  words('What is the highlighted move called?',['Impulse','Pullback','Range'],'Price is temporarily moving against the main upward move.')),
 make(11,1,sequence([120,117,114,110,107,105,106,108,110,108,104,101]),wide,[S(1,5,'A'),S(6,8,'B')],[S(1,5,'A')],0,
  words('Какой участок является импульсом вниз?',['A','B'],'На участке A цена снизилась со 120 до 105. Участок B — меньший встречный ход от 105 до 110, то есть откат.'),
  words('Яка ділянка є імпульсом вниз?',['A','B'],'На ділянці A ціна знизилася зі 120 до 105. Ділянка B — менший зустрічний рух від 105 до 110, тобто відкат.'),
  words('Which section is a downward impulse?',['A','B'],'Price fell from 120 to 105 in A. The smaller move back up from 105 to 110 in B is a pullback.')),
 make(12,1,sequence([103,106,109,106,101,104,108,109,105,102,106,109,112,115,112,116,120],{2:{h:110},4:{l:100},7:{h:110},9:{l:100}}),wide,[L(100),L(110)],[S(12,16)],1,
  words('Что произошло после флета?',['Началось снижение','Начался рост','Флет продолжился'],'Цена вышла из диапазона вверх и сформировала более высокий максимум.'),
  words('Що сталося після флету?',['Почалося зниження','Почалося зростання','Флет продовжився'],'Ціна вийшла з діапазону вгору й сформувала вищий максимум.'),
  words('What happened after the range?',['A decline began','A rise began','The range continued'],'Price moved out of the range upward and formed a higher high.')),
 // 3 — highs and lows
 make(13,2,sequence([99,102,104,107,109,110,107,105,104,105],{5:{h:112}}),mid,[P(2,'high','A'),P(5,'high','B'),P(8,'high','C')],[P(5,'high','B')],1,
  words('Где находится локальный максимум?',letters,'В точке B рост сменился снижением.'),
  words('Де розташований локальний максимум?',letters,'У точці B зростання змінилося зниженням.'),
  words('Where is the local high?',letters,'At point B, the rise turned into a decline.')),
 make(14,2,sequence([111,109,107,105,102,101,103,105,107,106],{5:{l:100}}),mid,[P(2,'low','A'),P(5,'low','B'),P(8,'low','C')],[P(5,'low','B')],1,
  words('Где находится локальный минимум?',letters,'В точке B снижение сменилось ростом.'),
  words('Де розташований локальний мінімум?',letters,'У точці B зниження змінилося зростанням.'),
  words('Where is the local low?',letters,'At point B, the decline turned into a rise.')),
 make(15,2,sequence([100,104,107,109,106,103,106,110,114,111,108],{3:{h:110},8:{h:115}}),wide,[P(3,'high','A'),P(8,'high','B')],[P(8,'high','B')],1,
  words('Какая вершина выше?',['A','B','Одинаковые'],'Вторая волна роста превысила предыдущий максимум.'),
  words('Яка вершина вища?',['A','B','Однакові'],'Друга хвиля зростання перевищила попередній максимум.'),
  words('Which high is higher?',['A','B','Equal'],'The second upward wave exceeded the previous high.')),
 make(16,2,sequence([109,104,100,96,101,107,104,101,104,108],{3:{l:95},7:{l:100}}),mid,[P(3,'low','A'),P(7,'low','B')],[P(3,'low','A')],0,
  words('Какой минимум ниже?',['A','B','Одинаковые'],'Сравните концы нижних теней. Минимум A равен 95, а минимум B — 100.'),
  words('Який мінімум нижчий?',['A','B','Однакові'],'Порівняйте кінці нижніх тіней. Мінімум A дорівнює 95, а мінімум B — 100.'),
  words('Which low is lower?',['A','B','Equal'],'Compare the tips of the lower wicks. A reached 95 and B reached 100.')),
 make(17,2,sequence([102,106,110,114,111,107,105,108,111,109,106],{3:{h:115},8:{h:112}}),wide,[P(3,'high','A'),P(8,'high','B')],[L(115),P(8,'high','B')],1,
  words('Обновила ли цена предыдущий максимум?',yesNo.ru,'Вторая попытка роста закончилась ниже предыдущей вершины.'),
  words('Чи оновила ціна попередній максимум?',yesNo.uk,'Друга спроба зростання закінчилася нижче попередньої вершини.'),
  words('Did price exceed the previous high?',yesNo.en,'The second attempt to rise ended below the previous peak.')),
 make(18,2,sequence([111,107,104,101,105,108,109,106,103,101,104,107],{3:{l:100},9:{l:100}}),mid,[P(3,'low','A'),P(9,'low','B')],[L(100)],2,
  words('Что изменилось при повторном снижении?',['Минимум ниже','Минимум выше','Минимумы равны'],'Цена повторно остановилась на прежнем минимуме.'),
  words('Що змінилося під час повторного зниження?',['Мінімум нижчий','Мінімум вищий','Мінімуми рівні'],'Ціна повторно зупинилася на попередньому мінімумі.'),
  words('What changed on the second decline?',['Lower low','Higher low','Equal lows'],'Price stopped again at the previous low.')),
 // 4 — repeated reactions at support and resistance
 make(19,3,rangeCandles,mid,[L(100),L(110)],[L(100)],0,
  words('Какой уровень является поддержкой?',['100','110'],'Возле 100 снижение несколько раз останавливалось.'),
  words('Який рівень є підтримкою?',['100','110'],'Біля 100 зниження кілька разів зупинялося.'),
  words('Which level is support?',['100','110'],'The decline stopped several times near 100.')),
 make(20,3,sequence([103,106,109,106,101,104,107,109,105,102,104,108,109,106,103],{2:{h:110},7:{h:110},12:{h:110},4:{l:100}}),mid,[L(100),L(110)],[L(110)],1,
  words('Какой уровень является сопротивлением?',['100','110'],'Возле 110 рост несколько раз останавливался.'),
  words('Який рівень є опором?',['100','110'],'Біля 110 зростання кілька разів зупинялося.'),
  words('Which level is resistance?',['100','110'],'The rise stopped several times near 110.')),
 make(21,3,sequence([104,107,109,106,102,101,105,108,109,106,103,105,107,109],{2:{h:110},8:{h:110},5:{l:100}}),mid,[L(100),L(110)],[L(110),S(11,13)],1,
  words('К какому уровню приближается цена?',['К поддержке','К сопротивлению'],'Цена растёт и приближается к верхней границе диапазона.'),
  words('До якого рівня наближається ціна?',['До підтримки','До опору'],'Ціна зростає й наближається до верхньої межі діапазону.'),
  words('Which level is price approaching?',['Support','Resistance'],'Price is rising toward the upper boundary of the range.')),
 make(22,3,sequence([110,108,105,103,101,103,105,106],{4:{l:100}}),mid,[L(100)],[L(100),S(5,7)],1,
  words('Как цена отреагировала на поддержку?',['Продолжила снижение','Отскочила вверх'],'После касания поддержки цена пошла вверх.'),
  words('Як ціна відреагувала на підтримку?',['Продовжила зниження','Відскочила вгору'],'Після дотику до підтримки ціна пішла вгору.'),
  words('How did price react to support?',['Continued falling','Bounced upward'],'After touching support, price moved upward.')),
 make(23,3,sequence([107,104,101,104,108,105,101,104,108,105,101,104,108,104,102,106],{2:{l:100},6:{l:100},10:{l:100},14:{l:96}}),[96,100,105,110],[],[L(100)],1,
  words('Где лучше отметить поддержку на этой схеме?',['96','100','105'],'Цена трижды отскакивала от 100. Только одна свеча дошла до 96 и закрылась выше 100, на 102.'),
  words('Де краще позначити підтримку на цій схемі?',['96','100','105'],'Ціна тричі відскакувала від 100. Лише одна свічка сягнула 96 і закрилася вище 100, на 102.'),
  words('Where is the better support level on this diagram?',['96','100','105'],'Price bounced off 100 three times. Only one candle reached 96, and it closed back above 100 at 102.')),
 make(24,3,sequence([104,102,101,104,107,109,106,103,101,104,107,109,106,103,101,104],{2:{l:100},5:{h:110},8:{l:100},11:{h:110},14:{l:100}}),mid,[L(100),L(110)],[P(2,'low','1'),P(8,'low','2'),P(14,'low','3'),L(100)],0,
  words('Какой уровень цена проверяла чаще?',['100','110','Одинаково'],'К нижней границе цена возвращалась три раза, к верхней — два.'),
  words('Який рівень ціна перевіряла частіше?',['100','110','Однаково'],'До нижньої межі ціна поверталася тричі, до верхньої — двічі.'),
  words('Which level did price test more often?',['100','110','Equally'],'Price returned to the lower boundary three times and the upper one twice.')),
 // 5 — breakout and return
 make(25,4,sequence([103,106,108,106,104,107,113],{2:{h:110},6:{o:107,h:114,l:106,c:113}}),mid,[L(110),K(6)],[L(113),B(6)],1,
  words('Где закрылась выделенная свеча?',['Ниже сопротивления','Выше сопротивления'],'Верх тела растущей свечи показывает закрытие 113, выше сопротивления 110. Тень до 114 отмечает максимум.'),
  words('Де закрилася виділена свічка?',['Нижче опору','Вище опору'],'Верх тіла висхідної свічки показує закриття 113, вище опору 110. Тінь до 114 позначає максимум.'),
  words('Where did the highlighted candle close?',['Below resistance','Above resistance'],'The top of the bullish body marks the close at 113, above resistance at 110. The wick marks the high at 114.')),
 make(26,4,sequence([109,106,103,101,104,102,101,97,95],{3:{l:100},6:{l:100}}),mid,[L(100)],[S(7,8),L(100)],0,
  words('Что произошло с поддержкой?',['Цена пробила её вниз','Цена отскочила вверх'],'Цена закрылась ниже поддержки и продолжила снижение.'),
  words('Що сталося з підтримкою?',['Ціна пробила її вниз','Ціна відскочила вгору'],'Ціна закрилася нижче підтримки й продовжила зниження.'),
  words('What happened to support?',['Price broke below it','Price bounced upward'],'Price closed below support and continued falling.')),
 make(27,4,sequence([103,106,108,106,104,107,108,105,102],{2:{h:110},6:{o:107,h:113,l:106,c:108}}),mid,[L(110),K(6)],[L(110),B(6)],1,
  words('Удержалась ли цена выше сопротивления?',yesNo.ru,'Максимум 113 выше сопротивления 110, но свеча закрылась ниже него, на 108. Следующие закрытия ещё ниже — 105 и 102.'),
  words('Чи втрималася ціна вище опору?',yesNo.uk,'Максимум 113 вищий за опір 110, але свічка закрилася нижче нього, на 108. Наступні закриття ще нижчі — 105 і 102.'),
  words('Did price hold above resistance?',yesNo.en,'The high of 113 exceeded resistance at 110, but the candle closed below it at 108. The next two closes were lower at 105 and 102.')),
 make(28,4,sequence([108,105,102,101,104,102,101,97,102,105],{3:{l:100},6:{l:100}}),mid,[L(100),L(110)],[S(7,9),L(100)],1,
  words('Что произошло после выхода ниже поддержки?',['Снижение продолжилось','Цена вернулась в диапазон'],'После закрытия на 97 цена закрылась на 102 и 105. Обе цены снова внутри отмеченного диапазона 100–110.'),
  words('Що сталося після виходу нижче підтримки?',['Зниження продовжилося','Ціна повернулася в діапазон'],'Після закриття на 97 ціна закрилася на 102 і 105. Обидві ціни знову в межах позначеного діапазону 100–110.'),
  words('What happened after the move below support?',['The decline continued','Price returned to the range'],'After a close at 97, the next candles closed at 102 and 105, both inside the marked range of 100–110.')),
 make(29,4,sequence([103,106,109,106,104,108,112,116,114,111,113,116,120],{2:{h:110},9:{l:110}}),wide,[L(110)],[L(110),P(9,'low','A'),S(9,12)],0,
  words('Какую роль сыграло прежнее сопротивление после пробоя?',['Поддержки','Сопротивления'],'При возврате к пробитому уровню 110 снижение остановилось и рост возобновился.'),
  words('Яку роль відіграв попередній опір після пробою?',['Підтримки','Опору'],'Під час повернення до пробитого рівня 110 зниження зупинилося й зростання відновилося.'),
  words('What role did former resistance play after the breakout?',['Support','Resistance'],'The pullback stopped at the broken level of 110 and price resumed its rise.')),
 make(30,4,sequence([107,104,101,104,106,102,98,94,96,99,97,94,90],{2:{l:100},9:{h:100}}),[90,95,100,105,110],[L(100)],[L(100),P(9,'high','A'),S(9,12)],1,
  words('Какую роль сыграла прежняя поддержка после пробоя?',['Поддержки','Сопротивления'],'При возврате к пробитому уровню 100 рост остановился и снижение возобновилось.'),
  words('Яку роль відіграла попередня підтримка після пробою?',['Підтримки','Опору'],'Під час повернення до пробитого рівня 100 зростання зупинилося й зниження відновилося.'),
  words('What role did former support play after the breakdown?',['Support','Resistance'],'The rebound stopped at the broken level of 100 and price resumed its decline.'))
];

// The immutable educational questions are shared by the article and course.
// Build each topic subset and price range only on first use.
const topicQuestions = new Map<number, readonly ReadingQuestion[]>();
export function questionsForTopic(topic: number | null): readonly ReadingQuestion[] {
  if (topic === null) return readingQuestions;
  let result = topicQuestions.get(topic);
  if (!result) {
    result = readingQuestions.filter(q => q.topic === topic);
    if (result.length) topicQuestions.set(topic, result);
  }
  return result;
}

const chartBounds = new WeakMap<ReadingQuestion, {lo:number; hi:number}>();
export function readingChartBounds(question: ReadingQuestion) {
  let range = chartBounds.get(question);
  if (!range) {
    const values = [...question.ticks, ...question.candles.flatMap(c => [c[1], c[2]])];
    const lo = Math.min(...values), hi = Math.max(...values), pad = Math.max(1, (hi-lo)*.085);
    range = {lo:lo-pad, hi:hi+pad};
    chartBounds.set(question, range);
  }
  return range;
}
