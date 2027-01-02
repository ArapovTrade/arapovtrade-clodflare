// V10.1 compact guided sequence, preserving a verifiable action and one new idea per microstep.
const EARLY_GUIDES=(()=>{
 const A=['2020-04-24T11:00','2020-04-24T11:05','2020-04-24T11:10'],P=['2018-03-02','2018-03-13','2018-03-15'],D=['2022-01-24','2022-01-26','2022-01-28','2022-02-02'],B=['2021-08-30','2021-08-31'],F=['2020-01-02','2020-01-07','2020-01-08'];
 const row=(c,tf,d)=>c.bar(tf,d).row,p=(date,price)=>({date,price}),trace=(c,fn)=>c.trace.some(fn);
 const opts=(...a)=>a.map(([value,label])=>({value,label}));
 const capture=(key,field,prompt,hint,expected,teach=false,accept)=>({key,kind:'capture',field,prompt,hint,expected,teach,...(teach?{target:expected}:{}),...(accept?{accept}:{})});
 const FIELD_FEEDBACK={
  structure:"Друга вершина вища за першу, друга западина також вища. На цій ділянці структура висхідна.",
  comparison:{IMPULSE_LONGER_NO_BREAK:"Ціна зросла на 15,54 USD, потім знизилася на 5,94 USD. Мінімум 274,44 вищий за 264,84. Це спостереження, а не гарантія продовження.",SECOND_HIGHER_VOLUME_SMALLER_MOVE:"У другого дня обсяг вищий, але розмах свічки та рух ціни менші. Зіставляємо зусилля та результат, а не прогнозуємо ціну."},
  observation:"Максимум останньої свічки вищий за проведений рівень, закриття нижче, обсяг зріс. Утримання вище рівня не підтверджено.",
  hypothesis:"OHLCV описує ціни та обсяг, а не мотиви учасників. Зустрічна пропозиція тут залишається гіпотезою.",
  nextCheck:"За нового зростання перевіряємо не лише пробій попереднього максимуму, а й утримання вище нього.",
  changedFields:"Період змінює кількість закриттів у розрахунку та лінію MA. Ціни цієї свічки залишаються незмінними."
 };
 const field=(key,prompt,hint,expected,options)=>({key,kind:'field',field:key,prompt,hint,expected,options,teach:false,feedback:typeof FIELD_FEEDBACK[key]==='object'?FIELD_FEEDBACK[key][expected]:FIELD_FEEDBACK[key]});
 const act=(key,prompt,hint,target,done,expected)=>({key,kind:'action',prompt,hint,target,done,teach:true,...(expected!==undefined?{expected}:{})});
 const mark=(key,prompt,hint,kind,points)=>({key,kind:'mark',prompt,hint,teach:true,target:'[data-mark="'+kind+'"]',mark:{kind,points}});
 const readout=(key,prompt,hint,expected)=>({key,kind:'readout',field:key,prompt,hint,expected,target:'#readout-'+key,teach:true});
 return {
 T01:c=>[
  capture('find','barId',"Знайдіть свічку 24 квітня, 11:00","M5 означає п’ять хвилин. У рядку цін видно час відкриття. IEX надає котирування.",A[0],true),

 ],
 T02:c=>[
  act('bars',"Перемкніть вибрану свічку 11:00 на бар","Ті самі чотири ціни, але інша форма: ліворуч відкриття, праворуч закриття.",'#bars',c=>c.mode==='bars'&&trace(c,e=>e.type==='mode'&&e.mode==='bars'&&e.barId===A[0])),
  capture('sameBar','sameBarId',"Звірте ціни бара 11:00","Натисніть на бар. Порівняйте висоту лівої та правої рисок із відкриттям і закриттям у рядку цін.",A[0],true)
 ],
 T03:c=>[

  act('M15',"Перемкніть період на M15","Свічки 11:00, 11:05 та 11:10 утворюють одну 15-хвилинну свічку. Порівняйте початок і кінець інтервалу.",'[data-tf="M15"]',c=>c.tf==='M15'),
  capture('parent','parentId',"Знайдіть свічку M15 із початком 11:00","Відкриття беремо від першої свічки, закриття від останньої. Для максимуму та мінімуму дивимося всі три.",A[0],true)
 ],
 T04:c=>{const peak=A.map(d=>row(c,'M5',d)).reduce((a,b)=>a[5]>b[5]?a:b)[0];return [

  capture('peak','peakId',"Натисніть свічку з найбільшим обсягом","Знову M5. Порівняйте висоту трьох виділених стовпчиків під свічками.",peak,true)
 ]},
 T05:c=>[
  ...(c.s.structureLessonVersion===2?[act('schemeTrend',"Натисніть другу вершину на схемі","На вершині зростання змінюється зниженням. При зниженні і вершини, і западини дедалі нижчі. При зростанні всі вищі.",'#uspSchemeTrend',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeTrend'))]:[]),
  capture('high1','high1',"Знайдіть першу вершину","Знайдіть максимум 26 січня. Після нього ціна знизилася.",D[1],true),
  capture('high2','high2',"Натисніть другу вершину","Знайдіть максимум 2 лютого. Після нього ціна знову знизилася. Порівняйте обидві вершини.",D[3],true),
  mark('line',"З’єднайте дві западини лінією","У западині зниження змінюється зростанням. Почніть з першого мінімуму.",'trend',[p(D[0],row(c,'D1',D[0])[3]),p(D[2],row(c,'D1',D[2])[3])]),
  field('structure',"Який напрямок позначеної структури?","Порівняйте дві позначені вершини та дві западини.",'1',opts(['1',"Зростання"],['-1',"Зниження"],['0',"Без напрямку"]))
 ],
 T06:c=>[
  capture('low2','low2',"Позначте мінімум відкату 15 березня","Суцільна лінія показує зростання від мінімуму 2 березня до вершини 13 березня. Пунктир показує відкат. Натисніть на нижню тінь останньої свічки.",P[2],true),
  field('comparison',"Порівняйте імпульс і відкат","Порівняйте зростання від 264,84 до 280,38 та зниження до 274,44. Чи дійшла ціна до початку зростання?",'IMPULSE_LONGER_NO_BREAK',opts(['IMPULSE_LONGER_NO_BREAK',"Імпульс більший, перший мінімум не пробито"],['PULLBACK_LONGER',"Відкат більший за імпульс"],['BROKE_FIRST',"Перший мінімум пробито"]))
 ],
 T07:c=>{const f=c.fixtures.R,ls=f.visits.support,us=f.visits.resistance;const alternative=side=>(ctx,v)=>side.slice(1).some(x=>x.id===v);return[
  ...(c.s.rangeLessonVersion===2?[act('schemeFlat',"Натисніть повторний дотик підтримки","Ціна повертається вгору від підтримки та вниз від опору.",'#uspSchemeFlat',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeFlat'))]:[]),
  mark('lower',"Проведіть нижню межу діапазону","Підтримкою називають область, звідки ціна повертається вгору.",'level',[p(ls[0].id,ls[0].price)]),
  capture('lower2','lowerTouchIds',"Знайдіть ще один підхід до підтримки","Знайдіть 15 серпня: ціна знову підійшла до області підтримки та відскочила вгору.",ls[1].id,true,alternative(ls)),
  mark('upper',"Проведіть верхню межу діапазону","Біля опору зростання зустрічає зворотний рух.",'level',[p(us[0].id,us[0].price)]),
  capture('upper2','upperTouchIds',"Знайдіть ще один підхід до опору","Знайдіть 13 серпня: ціна повернулася до області опору, потім знизилася.",us[1].id,true,alternative(us))
 ]},
 T08:c=>{
  if(![2,3].includes(c.s.uspLessonVersion)){const f=c.fixtures.U,o=f.origin;return[
   mark('old',"Позначте попередній екстремум","Горизонталь показує попередній максимум.",'level',[p(f.priorExtreme.date,f.priorExtreme.price)]),
   capture('break','breakId',"Знайдіть перший бар оновлення","Порівняйте його максимум із проведеною лінією.",f.breakId,false),
   mark('origin',"Обведіть основу імпульсу","РЗП позначає зону початку руху, який оновив екстремум.",'zone',[p(o.start,o.low),p(o.end,o.high)])
  ]}
  const f=c.fixtures.U2,o=f.origin;return[
   act('schemeOrigin',"Натисніть останній РЗП на схемі","Рівень зміни пріоритету (РЗП) показує зону початку руху, який оновив вершину або западину. Знайдіть синю зону, звідки ціна пішла до нового мінімуму.",'#uspSchemeOrigin',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeOrigin')),
   act('schemeRetest',"Натисніть місце перевірки повернення","Ціна пробила зону та повернулася до неї. Перевіряємо утримання ціни над зоною.",'#uspSchemeRetest',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeRetest')),
   mark('origin',"Знайдіть РЗП на реальному SPY","12 травня почалася хвиля вниз, яка оновила мінімум 4 травня. Обведіть повний діапазон свічки 12 травня.",'zone',[p(o.start,o.low),p(o.end,o.high)]),
   capture('break','breakId',"Знайдіть перший пробій зони вгору","Після мінімуму 14 травня знайдіть першу свічку, яка закрилася вище зони.",f.breakId,true),
   capture('return','retestId',"Знайдіть останнє повернення до РЗП","Після вершини 20 травня шукайте останній тест зони із закриттям вище неї. Мінімум 22 травня вищий за мінімум 14 травня.",f.retest.date,true),
   capture('confirmation','confirmationId',"Знайдіть новий максимум після повернення","Яка перша свічка після тесту оновила вершину 20 травня? Так перевіряємо нову висхідну структуру.",f.postHighId,true),
   ...(c.s.uspLessonVersion===3?[
    {key:'counterexample',kind:'custom',action:'usp-counterexample',target:'#next',teach:true,prompt:"Порівняйте з іншим пробоєм РЗП",hint:"Зараз ціна утрималася вище зони. Відкрийте другий приклад SPY і перевірте, чи утрималася вона там.",done:c=>!!c.s.positiveUSP&&c.cutoff===c.fixtures.U2_FAIL.cutoffM5},
    {...field('failedDecision',"Що робити, якщо зона не втрималася?","Коло позначає закриття над зоною. Ромб показує наступне закриття під нею. Чи зберігся новий пріоритет?",'WAIT',opts(['BUY',"Купувати відразу після пробою"],['WAIT',"Переглянути пріоритет, не купувати"])),feedback:"Після першого закриття вище РЗП наступна свічка закрилася нижче зони. Утримання не підтверджене; купівлю не відкриваємо."}
   ]:[])
  ]
 },
 T09:c=>[

  mark('line',"Проведіть рівень попереднього максимуму","Беремо максимум за 12 попередніх сесій. Останню свічку поки не враховуємо.",'level',[p(F[0],row(c,'D1',F[0])[2])]),
  field('observation',"Що видно на останній свічці?","Порівняйте максимум і закриття з лінією, потім обсяг із попереднім днем.",'RETURN_VOLUME_UP',opts(['RETURN_VOLUME_UP',"Вихід і повернення, обсяг зріс"],['RETURN_VOLUME_DOWN',"Вихід і повернення, обсяг знизився"],['HELD_ABOVE',"Утримання вище рівня"]))
 ],
 T10:c=>[
  capture('first','pin1',"Виберіть передостанню денну свічку","Зусилля оцінюємо за обсягом, результат за різницею між максимумом і мінімумом свічки.",B[0],true),
  capture('second','pin2',"Натисніть другу денну свічку","Порівняйте обсяг і розмах останньої свічки з попередньою.",B[1],true),
  field('comparison',"На якій свічці більше зусилля та менше результату?","Перший день виділено синім, другий помаранчевим. Порівняйте обсяг і розмах свічок.",'SECOND_HIGHER_VOLUME_SMALLER_MOVE',opts(['SECOND_HIGHER_VOLUME_SMALLER_MOVE',"На другій"],['FIRST_HIGHER_VOLUME_SMALLER_MOVE',"На першій"],['SAME',"Обидві однакові"]))
 ],
 T11:c=>[
  field('hypothesis',"Про що свідчить великий обсяг при слабкому русі?","Порівняйте дві виділені свічки: обсяг зріс, а розмах зменшився.", 'hypothesis',opts(['fact',"Покупці посилили зростання"],['hypothesis',"Можлива зустрічна пропозиція"],['unverifiable',"Обсяг знизився"])),
  field('nextCheck',"Що перевірите за нового зростання?","Виберіть перевірку реакції на попередній максимум.",'break_and_hold_H1',opts(['break_and_hold_H1',"Пробій максимуму та утримання вище"],['green',"Лише зелену свічку"],['volume',"Лише зростання обсягу"]))
 ],
 T12:c=>[
  act('open',"Відкрийте список індикаторів","Натисніть ƒx. Зараз на графіку лише ціна та обсяг.",'#fx',c=>c.trace.at(-1)?.type==='modalOpen'&&c.trace.at(-1)?.modal==='indicator'&&!c.s.ind.ma.enabled),
  act('enableMA',"Додайте ковзну середню MA(10)","Поставте позначку поруч із MA.",'[data-ind="ma"]',c=>c.s.ind.ma.enabled&&c.s.ind.ma.period===10&&c.trace.at(-1)?.type==='indicator'&&c.trace.at(-1)?.id==='ma'&&c.trace.at(-1)?.enabled),
  act('observeMA',"Закрийте список і подивіться на MA(10)","На графіку з’явилася лінія MA(10), середня ціна за 10 свічок.",'#modalClose',c=>c.trace.at(-1)?.type==='modalClose'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===10),
  act('reopenMA',"Відкрийте налаштування MA ще раз","Тепер змінимо період і порівняємо дві середні.",'#fx',c=>c.trace.at(-1)?.type==='modalOpen'&&c.trace.at(-1)?.modal==='indicator'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===10),
  act('period',"Встановіть період MA: 20","У рядку MA замініть 10 на 20.",'[data-period="ma"]',c=>c.s.ind.ma.enabled&&c.s.ind.ma.period===20&&c.trace.at(-1)?.type==='indicator'&&c.trace.at(-1)?.id==='ma'&&c.trace.at(-1)?.period===20,20),
  act('close',"Закрийте список індикаторів","Порівняйте MA(20) із попередньою лінією MA(10).",'#modalClose',c=>c.trace.at(-1)?.type==='modalClose'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===20),
  field('changedFields',"Що змінилося при зміні періоду MA?","Порівняйте лінію та ціни тієї самої свічки.",'window_ma',opts(['window_ma',"Вікно розрахунку та лінія MA"],['ohlc',"Ціни OHLC"],['all',"І OHLC, і лінія"],['none',"Нічого"]))
 ]
 };
})();

// Exact author-owned teaching diagrams. They are schematic, not IEX quotations.
const MIDDLE_WYCKOFF_SRC="./img/img-cb02d39a27197daf66ad.webp";
const MIDDLE_TOUCH_SRC="./img/img-cb2eb724e2da1b4312e8.webp";
const MIDDLE_SCHEME=(ctx,point)=>{
 const boxes={wyckoffScheme1:{x:277,y:369,w:122,h:101,label:"1 · Зупинка"},wyckoffScheme2:{x:420,y:320,w:491,h:130,label:"2 · Діапазон"},wyckoffScheme3:{x:889,y:241,w:96,h:99,label:"3 · Пробій"},wyckoffScheme4:{x:1149,y:221,w:112,h:111,label:'4 · Тест'},wyckoffScheme5:{x:1340,y:64,w:236,h:163,label:"5 · Продовження"},entrySchemeMiss:{x:1235,y:515,w:150,h:130,label:"Відкат нижче області"}};
 const h=boxes[point];if(!h)return null;const miss=point==='entrySchemeMiss';
 const crops={wyckoffScheme1:[0,215,680,405],wyckoffScheme2:[305,205,730,420],wyckoffScheme3:[590,125,805,455],wyckoffScheme4:[850,110,745,420],wyckoffScheme5:[860,0,740,420],entrySchemeMiss:[765,25,766,900]};return {src:miss?MIDDLE_TOUCH_SRC:MIDDLE_WYCKOFF_SRC,width:miss?1531:1600,height:miss?933:900,hotspot:{id:point,...h},...(innerWidth<1000?{viewBox:crops[point]}:{})};
};
const mgScheme=(key,id,prompt,hint)=>({key,prompt,hint,kind:'action',target:'#'+id,teach:true,done:c=>mgTrace(c,'scheme',e=>e.id===id)});
/* V10: one action at a time for the verified M04–M05 exercises.
   Uses the unchanged V8 MIDDLE_TASKS validators and real IEX fixtures. */
const mgOpts=(pairs)=>pairs.map(([value,label])=>({value:String(value),label}));
const mgRelation=mgOpts([['-1',"Нижче / менше"],['0',"Дорівнює"],['1',"Вище / більше"]]);
const mgDecision=mgOpts([['WAIT',"Зачекати"],['PLAN_LONG',"Скласти план купівлі"],['PLAN_SHORT',"Скласти план продажу"],['SKIP',"Пропустити"]]);
const mgReason=mgOpts([['NO_TOUCH',"Відкат був, до рівня не дійшов"],['NO_PULLBACK',"Ціна відразу пішла далі без відкату"],['OTHER',"Відкат дійшов до рівня"]]);
const mgRatioDecision=mgOpts([['SIZE_CHECK',"Перейти до розрахунку обсягу"],['SKIP',"Пропустити"]]);
const mgRatioReason=mgOpts([['NONE',"Причини пропуску немає"],['TARGET_TOO_CLOSE',"До цілі недостатньо простору"],['OTHER',"Інша причина"]]);
const mgMoneySign=mgOpts([['-1',"Мінус"],['0',"Нуль"],['1','Плюс']]);
const mgRound=(n,p=2)=>Number(Number(n).toFixed(p));
const mgTrace=(ctx,t,p=()=>true)=>(ctx.s.trace||[]).some(e=>e.type===t&&p(e));
const mgHas=(ctx,field,id,multiple=false)=>multiple?(Array.isArray(ctx.value(field))&&ctx.value(field).includes(id)):ctx.value(field)===id;
const mgCap=(key,field,date,prompt,hint,teach=false,multiple=false)=>({
 key,prompt,hint,kind:'capture',field,expected:date,target:date,teach,multiple,
 done:ctx=>mgHas(ctx,field,date,multiple)
});
const mgFeedback=(key,want)=>{
 const fixed={
 't13-vol':"На повторному тесті обсяг нижчий. Це спостереження, а не доказ розвороту.",
 't13-decision':"До виходу з діапазону чекаємо: структуру ще не підтверджено.",
 't14-p0-decision':"Пробій є, але тесту ще не було. Чекаємо.",
 't14-p1-decision':"Відкат видно. Підтвердження продовження ще попереду.",
 't14-p2-decision':"Зростання відновилося після відкату. Складіть план купівлі.",
 't17-direction':"Sell дає позитивний результат до врахування витрат, якщо ціна знижується.",
 't18-net-meaning':"Чистий підсумок дорівнює P/L за вирахуванням комісії за обидва виконання.",
 't19-stop':"324,00 нижче мінімуму відкату 324,03: за ним умова виходу.",
 't19-target':"На 328,95 розташована найближча зустрічна область. Віддаленіша ціль не скасовує перешкоди.",
 't20-p0-decision':"На першій ділянці: до цілі 4,18, до стопа 0,77. Більше трьох; перевіряємо ризик.",
 't20-p1-decision':"До цілі 1,14 при відстані до стопа 0,53: менше трьох. Вхід пропускаємо."
 };
 if(key==='t15-side')return want==='PLAN_SHORT'?"Ціна залишилась нижче попередньої підтримки й оновила мінімум. Пріоритет продажу підтверджено.":"Відкат закрився вище підтримки. Не вважаємо продаж підтвердженим.";
 if(key.startsWith('t16-a-'))return "Закриття та мінімум кожної з трьох денних свічок вищі за попередні. Ціна продовжила зростання без відкату до рівня. Чекаємо відкату.";
 if(key.startsWith('t16-b-'))return "Відкат завершився на 387,39. Наміченої ціни входу 391,66 не досягнуто.";
 return fixed[key]||"Правильно. Натисніть «Далі».";
};
const mgField=(key,field,expected,prompt,hint,options,precision)=>({
 key,prompt,hint,kind:'field',field,expected,options,precision,feedback:mgFeedback(key,expected),
 done:ctx=>{
  const want=typeof expected==='function'?expected(ctx):expected,actual=ctx.value(field);
  if(actual==null||actual==='')return false;
  return typeof want==='number'?midEq(actual,want,precision===undefined?.00005:10**(-precision)*.001):String(actual)===String(want);
 }
});
const mgAction=(key,prompt,hint,target,done,teach=true)=>({key,prompt,hint,kind:'action',target,done,teach});
const mgCustom=(key,prompt,hint,action,done,teach=true)=>({key,prompt,hint,kind:'custom',action,target:'[data-action="'+action+'"]',done,teach});
const mgMark=(key,prompt,hint,kind,points,done,teach=true)=>({key,prompt,hint,kind:'mark',target:'#chart',mark:{kind,points},done,teach});
const mgPosition=(ctx,side)=>ctx.positions.find(p=>p.position.side===side)?.position.tradeEpoch??ctx.journal.find(r=>r.side===side)?.id??null;
const mgSelect=(ctx,id)=>id?'[data-select="'+id+'"]':'#positions';
const mgClose=(ctx,id)=>id?'[data-close="'+id+'"]':'#positions';
const mgJournalRow=id=>id?'[data-log-id="'+id+'"]':'#journalBtn';
const mgZone=(z)=>[{date:z.start??z.from,price:z.low??z.lo},{date:z.end??z.to,price:z.high??z.hi}];
const mgBookGross=(ctx,side)=>{const r=ctx.journal.find(t=>t.side===side);return r?(side==='long'?1:-1)*ctx.Core.FREE_NOTIONAL/r.entry*(r.exit-r.entry):NaN};
const mgBookFee=(ctx,side)=>{const r=ctx.journal.find(t=>t.side===side);return r?ctx.Core.FREE_FEE/100*ctx.Core.FREE_NOTIONAL/r.entry*(r.entry+r.exit):NaN};

const MIDDLE_GUIDES={
 T13:ctx=>{const f=midF(ctx,'L0');if(!f)return [];const stop=f.stopEvents[0],retry=f.retry,a=midRow(ctx,stop),b=midRow(ctx,retry);
  return [
   ...(ctx.s.middleTeachingVersion===2?[mgScheme('t13-scheme-1','wyckoffScheme1',"1. Знайдіть зупинку руху на схемі","Зниження зупинилося. Шукаємо область, у якій ціна почала рухатися в діапазоні."),
   mgScheme('t13-scheme-2','wyckoffScheme2',"2. Знайдіть діапазон на схемі","Ціна рухається між межами. Для оцінки дивимося й на обсяг, і на рух ціни.")]:[]),
   mgCap('t13-stop','stopId',stop,"Позначте свічку зупинки зниження","Натисніть виділену свічку: широкий діапазон ціни та підвищений обсяг.",true),
   mgCap('t13-retry','retestId',retry,"Позначте повторний підхід до області","28 грудня мінімум 376,50 вищий за мінімум 22 грудня 374,77. Знайдіть свічку повторного підходу.",true),
   mgMark('t13-zone',"Обведіть діапазон","З 22 грудня до 5 січня нижня межа проходить через мінімум 22 грудня, верхня через максимум 3 січня. Почніть із мінімуму.",'zone',mgZone(f.range),c=>midBox(c,f.range),true),
   mgField('t13-vol','volRelation',midSign(b[5]-a[5]),"Обсяг: "+a[5].toLocaleString('uk-UA')+' → '+b[5].toLocaleString('uk-UA')+". Як змінився?","Порівняйте обсяг при зупинці та повторному підході. Повторний мінімум вищий за перший.",mgRelation),
   mgField('t13-decision','decision','WAIT',"Що робити до виходу з діапазону?","Поки ні пробій, ні відкат не підтверджені.",mgDecision)
  ];
 },
 T14:ctx=>{const f=midF(ctx,'L1'),p=midCompactPhase(ctx);if(!f||p>=3)return [];const stage=p+3,pause=midEnd(ctx,midStageDate(f,stage)),prefix='t14-p'+p+'-';
  const prompts=["З’явився вихід із діапазону. Що далі?","Ціна перевірила межу. Що робити?","Ціна відновила зростання. Який план?"];
  return [
   ...(p===0&&ctx.s.middleTeachingVersion===2?[
    mgScheme('t14-scheme-3','wyckoffScheme3',"3. Знайдіть пробій діапазону на схемі","Ціна пройшла верхню межу. Тепер чекаємо повернення до неї."),
    mgScheme('t14-scheme-4','wyckoffScheme4',"4. Знайдіть тест межі на схемі","Ціна відкотилася до колишнього опору. Перевіряємо реакцію."),
    mgScheme('t14-scheme-5','wyckoffScheme5',"5. Знайдіть продовження на схемі","Після відкату рух відновився. На реальному графіку ще потрібно відкрити ці свічки.")
   ]:[]),
   mgAction(prefix+'reveal',["Відкрийте свічки після діапазону",ctx.Core.frameAdvance(ctx.H,'D1',ctx.cutoff,7)<=pause?"Відкрийте 7 сесій після пробою":"Перевірте наступну сесію","Відкрийте свічки після тесту"][p],"Натисніть виділену кнопку. Порівняйте закриття з верхньою межею діапазону.",c=>c.Core.frameAdvance(c.H,'D1',c.cutoff,7)<=pause?'#next7':'#next1',c=>c.cutoff===pause,true),
   mgField(prefix+'decision','decision'+stage,p===2?'PLAN_LONG':'WAIT',prompts[p],["6 січня закриття 388,01 вище за межу 386,425. Поки видно лише вихід.","10 січня мінімум 386,28 торкнувся межі, закриття 390,60 залишилося вище. Чекаємо продовження.","11 січня закриття 395,55 вище попереднього максимуму 393,66. Зростання продовжилося."][p],mgDecision)
  ];
 },
 T15:ctx=>{const f=midShortFixture(ctx),strict=ctx.s.shortLessonVersion===2;if(!f)return [];const w=Array.from({length:5},(_,i)=>midStageEvidence(f,i+1)),band=f.support??midRangeLow(f),level=Math.min(...midBand(band)),tol=midMarkTolerance(level,midRangeHigh(f));
  return [

   mgCap('t15-break','breakId',w[2],"Позначте вихід вниз","Шукаємо закриття нижче підтримки, потім відкат і продовження зниження.",true),
   mgMark('t15-support',"Проведіть попередню підтримку","Нижня межа діапазону до виходу.",'level',[{date:w[2],price:level}],c=>midLevelIn(c,band,tol),true),
   mgCap('t15-high4','high4',midDay(f.high4??w[3]),"Позначте вершину відкату",strict?"23.03 максимум відкату 235,315 залишився нижче попередньої підтримки 235,75. Натисніть вершину відкату.":"10.12 ціна повернулася вище попередньої підтримки. Порівняйте максимум і закриття з проведеною лінією.",true),
   mgField('t15-side','direction',strict?'PLAN_SHORT':'WAIT',strict?"Яку угоду шукати після відкату?":"Що робити з планом продажу?",strict?"Відкат залишився нижче підтримки 235,75. Потім ціна оновила мінімум. Який напрямок підтверджено?":"Ціна закрилася вище попередньої підтримки. План продажу вимагає утримання знизу. Чекати нового підтвердження чи відкривати угоду?",strict?mgOpts([['PLAN_LONG',"Шукати купівлю"],['PLAN_SHORT',"Шукати продаж"],['WAIT',"Напрямок не визначено"]]):mgOpts([['PLAN_LONG',"Відразу купити"],['PLAN_SHORT',"Відразу продати"],['WAIT',"Переглянути й чекати"]]))
  ];
 },
 T16:ctx=>{const p=midCompactPhase(ctx),k=ctx.s.caseOrder?.[p],f=midF(ctx,'N')?.[k];if(!f||p>=2)return [];return [
  ...(p===0&&k==='b'?[mgScheme('t16-scheme-miss','entrySchemeMiss',"Порівняйте два відкати на схемі","Ліворуч ціна дійшла до наміченого рівня входу, праворуч зупинилася раніше. Натисніть область праворуч.")]:[]),
  mgField('t16-'+k+'-'+p+'-reason','reason',k==='a'?'NO_PULLBACK':'NO_TOUCH',k==='a'?"Чому пропускаємо купівлю після пробою вгору?":"Чому не виконано план продажу від рівня?",k==='a'?"Після пробою 03.01 порівняйте три останні свічки. Чи було повернення до рівня, чи ціна продовжила зростання?":"Після пробою 15.12 порівняйте вершину відкату 21.12 (387,39) з наміченою ціною входу "+String(f.lowerEdge).replace('.',',')+". Чи дійшла ціна до неї?",mgReason)
 ];},
 T17:ctx=>[
  mgField('t17-direction','directionIfFalls','SELL',"Яка позиція виграє при зниженні ціни?","Згадайте дві угоди: купівлю та окремий короткий продаж.",mgOpts([['BUY',"Buy · купівля"],['SELL',"Sell · продаж"]]))
 ],
 T18:ctx=>{const r=midClosed(ctx,'B03');if(!r)return [];return [
  mgAction('t18-open',"Відкрийте навчальний журнал","Там збережено вашу закриту купівлю.",'#journalBtn',c=>mgTrace(c,'journal'),true),
  {...mgAction('t18-row',"Виберіть закриту купівлю","Натисніть номер реального запису Buy.",mgJournalRow(r.id),c=>mgTrace(c,'journalSelect',e=>e.id===r.id),true),field:'tradeId',expected:r.id},
  mgField('t18-net-meaning','netMeaning','FEES',"Чому чистий результат відрізняється від результату до витрат?","P/L показує результат до витрат. Комісія за вхід і вихід зменшує результат.",mgOpts([['FEES',"Через комісію за вхід і вихід"],['BALANCE',"Через розмір усього балансу"],['COLOR',"Через колір свічки"]]))
 ];},
 T19:ctx=>{const f=midF(ctx,'P');if(!f)return [];const pivot=midFrameId(f.frame,f.pivot4),side=midPlanSide(f),piv=midFRow(ctx,f,pivot)?.[side==='long'?3:2],targetChoices=[...new Set([...f.targetChoices,...f.visibleZones.map(z=>Number(z.low))])];
  return [
   ...(ctx.s.middleTeachingVersion===2?[mgAction('t19-zoom-near',"Збільште ділянку до 15 свічок","Спочатку знайдемо останню точку відкату, потім розширимо історію для пошуку цілі.",'#zoom15',c=>c.s.zoom===15&&mgTrace(c,'zoom',e=>e.to===15||e.zoom===15),true)]:[]),
   mgCap('t19-pivot','pivot4',pivot,"Позначте точку 4 · мінімум відкату","На M15 після пробою (3) ціна відкотилася до мінімуму (4), потім відновила зростання (5). Натисніть мінімум 4.",true),
   mgField('t19-stop','stopId',String(f.stop),"Де розмістити захисний стоп?","За мінімумом відкату "+piv+" USD, а не на ньому.",mgOpts(midPriceOpts(f.stopChoices))),
   ...(ctx.s.middleTeachingVersion===2?[mgAction('t19-zoom-wide',"Поверніть початкові 60 свічок","Для цілі потрібно більше історії: видно зустрічні області попередніх максимумів.",'#zoomOriginal',c=>c.s.zoom===60&&mgTrace(c,'zoom',e=>e.to===60||e.zoom===60),true)]:[]),
   mgField('t19-target','targetId',String(f.target),"Яка ціль розташована в найближчій зустрічній зоні?","Вхід "+f.entry+" USD. Знайдіть найближчу зустрічну область 24.01.",mgOpts(midPriceOpts(targetChoices)))
  ];
 },
 T20:ctx=>{const phase=midCompactPhase(ctx),f=midF(ctx,'P_PAIR'),p=phase===0?ctx.sessions.T19?.plan:midPlanValues(f?.b);if(phase>=2||!p)return [];const {d,g,ready}=midShortRatio(p);
  return [mgField('t20-p'+phase+'-decision','ratioDecision',ready?'SIZE_CHECK':'SKIP','До стопа '+mgRound(d,4).toLocaleString('uk-UA')+", до цілі "+mgRound(g,4).toLocaleString('uk-UA')+" USD. Чи достатньо 1:3?","До цілі потрібно не менше трьох відстаней до стопа.",mgRatioDecision)];
 }
};

/* Atomic guided flow for the existing V8 validators T21–T28.
   The reference fixture is never substituted for learner form/trace. */
const LATE_GUIDES=(()=>{
 const N=1000,F=.001;
 const round=(v,d=2)=>Math.sign(v)*Math.round((Math.abs(v)+Number.EPSILON)*10**d)/10**d;
 const num=v=>typeof v==='number'?v:Number(String(v??'').trim().replace(/[\s\u00a0\u202f]/g,'').replace(',','.'));
 const equal=(a,b,t=.000001)=>Number.isFinite(num(a))&&Math.abs(num(a)-b)<=t;
 const eqSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every(v=>b.includes(v))&&new Set(a).size===a.length;
 const display=(v,d=4)=>Number(v).toLocaleString('uk-UA',{maximumFractionDigits:d});
 const opts=(v)=>v.map(([value,label])=>({value,label}));
 const nopts=(values,unit=' USD')=>[...new Set(values.filter(Number.isFinite))].map(v=>({value:String(v),label:display(v)+unit}));
 const lossOpts=p=>nopts([round(amount(p)*Math.abs(p.E-p.S),2),round(loss(p),2),round(fee(p),2),round(loss(p)+fee(p),2)]);
 const ratioOpts=p=>{const r=Math.abs(p.T-p.E)/Math.abs(p.E-p.S);return nopts([round(1/r,2),3,round(r,2),round(Math.abs(p.T-p.E)-Math.abs(p.E-p.S),2)],'');};
 
 const decisionOpts=opts([['SKIP',"Пропустити"],['SELL',"Продаж"],['BUY',"Купівля"]]);
 const reasonOpts=opts([['RISK_LIMIT',"Втрата вище навчального ліміту"],['MISSING_STAGE',"Не виконано етап"],['NO_PULLBACK',"Немає тесту після пробою"],['NO_TOUCH',"Немає необхідного дотику"],['INSUFFICIENT',"Недостатньо даних"],['MIN_SIZE',"Недопустимий мінімальний обсяг"],['TARGET_TOO_CLOSE',"До цілі недостатньо простору"],['FUNDS',"Недостатньо вільних коштів"],['READY',"Усі умови виконано"]]);
 const stageOpts=opts([['INSUFFICIENT',"Недостатньо даних"],['PRESENT',"Спостерігається"],['ABSENT',"Відсутнє"]]);
 const stageNames=["Зупинка","Діапазон","Вихід із діапазону",'Тест',"Продовження"];
 const reviewOpts=opts([['UNPROTECTED',"Розкриття без захисту"],['MATCH',"План дотримано"],['EXTRA_ORDER',"Зайва заявка"],['WRONG_SIDE_OR_SIZE',"Неправильний напрямок або розмір"],['UNPLANNED_CHANGE',"Зміна межі поза планом"],['UNPLANNED_EXIT',"Незаплановане закриття"]]);
 const exitOpts=opts([['target',"Тейк-профіт"],['stop','Стоп-лосс'],['ambiguous',"Обидві межі всередині однієї M5"],['manual',"Ручне закриття"],['end',"Кінець історії"],['forced',"Примусове закриття"]]);
 const diffOpts=opts([['GAP',"Виконання за відкриттям поза межею"],['TOUCH',"Ціна збіглася з рівнем"],['AMBIGUOUS',"Обидві межі на одній M5, результат за стопом"],['MANUAL',"Закриття вручну"],['OTHER',"Інше фактичне виконання"]]);
 const feedbacks={
   budget:"У цьому прикладі допустима грошова втрата становить 350 USD.",
   perUnit:"Ризик одного контракту 1 500 USD.",
   action:"Навіть один цілий контракт перевищив би ліміт. Пропуск дає змогу контролювати ризик.",
   loss:"Втрата від руху ціни та обидві комісії враховані.",
   budgetChoice:"Ліміт має покривати всю розрахункову втрату, включно з комісіями.",
   planStage5:"Свічку продовження підтверджено до входу.",
   'lock-plan':"План входу, стопа, цілі та ризику збережено.",
   'open-one':"Навчальну позицію відкрито за вибраним напрямком.",
   'select-one':"Вибрано конкретну позицію: захисні рівні стосуються саме її.",
   'stop-atomic':"Ціну стоп-лоса прийнято. До призначення цілі майбутні свічки приховані.",
   'target-atomic':"Обидві захисні межі встановлено до відкриття наступних свічок.",
   'continue-trade':"Позиція закрилася автоматично за захисною межею.",
   'journal-open':"Навчальний журнал відкрито.",
   'journal-row':"Вибрано фактичний запис закриття, включно з комісією.",
   structure:"Видиму структуру визначено за закритими свічками.",
   'wave-line':"Першу завершену хвилю позначено.",
   'range-zone':"Розмічено межі діапазону до пробою.",
   'usp-zone':"Позначено область початку імпульсу, який оновив екстремум.",
   stagePins5:"Продовження після тесту підтверджено за закритою свічкою.",
   decisionReason:"Рішення відповідає видимій структурі та правилам плану.",
   evidenceRefs:"Вибрано реальну свічку, яка підтверджує рішення.",
   ratio:"Співвідношення відстаней звірено з вимогою не менше трьох.",
   stop:"Ціна захисту відповідає межі за тестом.",
   target:"Ціль узгоджується з найближчою непробитою зустрічною зоною.",
   risk:"Загальна втрата включає ціну та комісії.",
   'lock-final':"Рішення збережено до розкриття майбутнього.",
   'one-reveal':"Відкрито наступну свічку; пропущеної угоди не виникло.",
   priorReason:"Початкову причину пропуску збережено незалежно від майбутньої ціни.",
   deviation:"Перевірено дотримання плану, а не знак результату.",
   'journal-filter':"Фільтр застосовано до фактичних записів.",
   'journal-all':"У журнал повернуто всі результати, включно зі збитками.",
   remaining:"Розраховано залишок до 100 зіставних угод."
 };
 const f=(key,prompt,hint,expected,options,teach=true)=>({key,prompt,hint,feedback:feedbacks[key],kind:'field',field:key,expected,options,teach,done:ctx=>{const want=typeof expected==='function'?expected(ctx):expected,actual=ctx.value(key);return actual!==null&&actual!==undefined&&String(actual).trim()!==''&&(typeof want==='number'?equal(actual,want):String(actual)===String(want));}});
 const a=(key,prompt,hint,target,done,teach=true)=>({key,prompt,hint,feedback:feedbacks[key],kind:'action',target,done,teach});
 const custom=(key,prompt,hint,action,done,teach=true)=>({key,prompt,hint,feedback:feedbacks[key],kind:'custom',action,done,teach,target:teach?'[data-action="'+action+'"]':undefined});
 const cap=(key,prompt,hint,expected,teach=true,multiple=false,index=null,accept=null)=>({key:index===null?key:key+'-'+index,prompt,hint,feedback:feedbacks[key],kind:'capture',field:key,expected,teach,multiple,index,accept,target:teach&&typeof expected==='string'?expected:undefined,done:ctx=>{const v=ctx.value(key);if(multiple){if(!Array.isArray(v))return false;return index!==null?(accept?accept(ctx,v[index]):v[index]===expected):(accept?v.some(x=>accept(ctx,x)):v.includes(expected));}return accept?accept(ctx,v):v===expected;}});
 const mark=(key,prompt,hint,kind,points,teach=false)=>({key,prompt,hint,feedback:feedbacks[key],kind:'mark',mark:{kind,points},teach,target:teach?'#chart':undefined,done:ctx=>ctx.attempt.marks.some(m=>{
   if(m.kind!==kind)return false;
   if(kind==='level')return equal(m.price,points[0].price,.0001);
   if(!m.a||!m.b)return false;
   const matches=(p,d)=>{let b=ctx.bar(ctx.tf,d.date);return !!b&&p.index>=b.start&&p.index<=b.end&&equal(p.price,d.price,.0001);};
   return (matches(m.a,points[0])&&matches(m.b,points[1]))||(matches(m.b,points[0])&&matches(m.a,points[1]));
 })});
 const ev=(ctx,type,p=()=>true)=>ctx.trace.some(e=>e.type===type&&p(e));
 const trade=(ctx,step)=>ctx.journal.find(t=>t.id===ctx.sessions[step]?.openedId);
 const plan=(ctx)=>ctx.sessions.T20?.plan??ctx.sessions.T19?.plan;
 const p22=ctx=>ctx.sessions.T22?.plan??plan(ctx);
 const finalFixture=ctx=>ctx.s.fixture??ctx.sessions.T25?.fixture;
 const finalVariant=ctx=>{let x=finalFixture(ctx);return x?.acceptedVariants?.[ctx.sessions.T25?.snapshot?.variantIndex??0]??x?.variants?.[ctx.sessions.T25?.snapshot?.variantIndex??0]??x;};
 const date=x=>typeof x==='string'?x:x?.date??x?.id??x?.barId;
 const normalized=p=>p?{...p,E:p.E??p.entry,S:p.S??p.stop,T:p.T??p.target}:null;
 const amount=p=>N/p.E;
 const fee=p=>F*amount(p)*(p.E+p.S);
 const loss=p=>amount(p)*Math.abs(p.E-p.S)+fee(p);
 const money=v=>Number(v).toLocaleString('uk-UA',{minimumFractionDigits:2,maximumFractionDigits:2})+' USD';
 const breakdown=p=>{const gross=amount(p)*Math.abs(p.E-p.S),fees=fee(p),total=loss(p),g=round(gross,2),c=round(fees,2),t=round(total,2);
   // Display the true rounded components without changing the expected answer.
   const digits=round(g+c,2)===t?2:6,fmt=v=>Number(v).toLocaleString('uk-UA',{minimumFractionDigits:digits,maximumFractionDigits:digits})+' USD';
   return {gross,fees,total,hint:"Втрата від ціни: "+fmt(gross)+". Комісії за вхід і вихід: "+fmt(fees)+". Додайте й округліть до центів.",explain:"Втрата "+fmt(gross)+" + комісії "+fmt(fees)+' = '+money(total)+" (до центів)."};
 };
 const sk=(m,explain)=>({...m,skipExplain:explain});
 const terms=p=>"Вхід "+display(p.E)+" USD · захист "+display(p.S)+" USD · ціль "+display(p.T)+' USD.';
 const pDecision=v=>{let d=v?.decision??v?.expectedDecision??(v?.side==='long'?'BUY':v?.side==='short'?'SELL':'SKIP');return d==='PLAN_LONG'?'BUY':d==='PLAN_SHORT'?'SELL':d;};
 const pReason=v=>{let r=v?.reasonId??v?.reason??v?.blocker??(pDecision(v)==='SKIP'?'INSUFFICIENT':'READY');return r==='INSUFFICIENT_DATA'?'INSUFFICIENT':r;};
 const idOf=(ctx,step)=>ctx.sessions[step]?.openedId;
 const sltp=(key,prompt,hint,field,expected,teach=true,options)=>({key,prompt,hint,feedback:feedbacks[key],kind:'sltp',field,expected,teach,options});
 const day=s=>{const d=String(s??'').slice(0,10).split('-');return d.length===3?d[2]+'.'+d[1]:''};
 const episode=v=>{const a=day(v.range?.start??v.cutoff),b=day(v.cutoff);return a===b?"Ділянка "+b+'. ':"Ділянка "+a+'–'+b+'. ';};
 const advanceLabel=(ctx,n)=>ctx.tf==='D1'?n===1?'+1 день':"+7 днів":n===1?"+1 свічка":"+7 свічок";
 const choices=(values)=>Array.isArray(values)&&values.length?values.map(v=>display(v)+' USD').join(" або "):'';
 const savedPrice=(v)=>Number.isFinite(v)?display(v)+' USD':'';
 const selectedPlan=(ctx,p)=>({E:p.E,S:num(ctx.value('stop')),T:num(ctx.value('target'))});
 const hasSelectedPlan=(ctx)=>['stop','target'].every(k=>String(ctx.value(k)??'').trim()!==''&&Number.isFinite(num(ctx.value(k))));
 const decisionHint=(v,p)=>{
   const st=choices(v.stopChoices),tg=choices(v.targetChoices);
   if(!Number.isFinite(p.E)||!st||!tg)return "Чи достатньо закритих свічок для п’яти етапів? Без структури та плану входу немає.";
   return "Вхід "+display(p.E)+'. Стоп '+v.stopChoices.map(x=>display(x)).join('/')+". Ціль "+v.targetChoices.map(x=>display(x)).join('/')+". Стоп за тестом, ціль не ближче трьох стопів.";
 };
 
 const positionSteps=(ctx,getP,teach=true,locked=true)=>[
   a('open-one',"Відкрийте одну навчальну позицію", getP(ctx)?.side==='long'?"За збереженим планом вибрано купівлю. Натисніть Buy.":"За збереженим планом вибрано продаж. Натисніть Sell.", ctx=>getP(ctx)?.side==='long'?'#buy':'#sell',ctx=>!!ctx.s.openedId&&ev(ctx,getP(ctx)?.side==='long'?'buy':'sell'),teach),
   a('select-one',"Виберіть свою відкриту позицію","Під графіком з’явився рядок угоди. Натисніть виділене коло ліворуч: з’явиться позначка вибраної позиції.",ctx=>'[data-select="'+ctx.s.openedId+'"]',ctx=>ctx.s.selectedPosition===ctx.s.openedId&&ev(ctx,'selectPosition',e=>e.id===ctx.s.openedId),teach),
   sltp('stop-atomic',teach?"Натисніть рівень стоп-лоса":"Встановіть стоп-лос",locked&&Number.isFinite(getP(ctx)?.S)?"Стоп зі збереженого плану: "+display(getP(ctx).S)+' USD. '+(teach?"Натисніть на рівень на графіку або виберіть ціну.":"Виберіть цю ціну."):"Стоп задає захисну межу початкового плану. Майбутні свічки поки приховані.",'stop',ctx=>getP(ctx)?.S,teach,nopts([getP(ctx)?.E,getP(ctx)?.S,getP(ctx)?.T])),
   sltp('target-atomic',teach?"Натисніть рівень тейк-профіту":"Встановіть тейк-профіт",locked&&Number.isFinite(getP(ctx)?.T)?"Ціль зі збереженого плану: "+display(getP(ctx).T)+' USD. '+(teach?"Натисніть на рівень на графіку або виберіть ціну.":"Виберіть цю ціну, щоб зберегти обидві межі."):"Ціль задає протилежну межу плану. Після її введення збережіть обидві ціни.",'target',ctx=>getP(ctx)?.T,teach,nopts([getP(ctx)?.S,getP(ctx)?.E,getP(ctx)?.T]))
 ];
 const unknownExit=()=>[];
 const boundary=(p,t)=>t.reason==='target'?p.T:['stop','ambiguous'].includes(t.reason)?p.S:null;
 const difference=(p,t)=>t.reason==='ambiguous'?'AMBIGUOUS':t.reason==='manual'?'MANUAL':boundary(p,t)===null?'OTHER':equal(t.exit,boundary(p,t))?'TOUCH':'GAP';
 const executionSteps=(ctx,step,getP,teach=true)=>{
   const p=getP(ctx),t=trade(ctx,step),prefix=[
     a('continue-trade',"Просувайте захищену угоду","Відкривайте наступні свічки до спрацьовування стоп-лоса або тейк-профіту.",'#next7',q=>!!trade(q,step),teach)
   ];
   if(!t||!p)return prefix;
   const id=t.id;
   return [...prefix,
     custom('inspect-exit',"Відкрийте момент виконання","Поверніться до першої фактичної M5 виходу.",'inspect-exit',q=>q.s.inspectCutoff===q.bar('M5',t.exitDate)?.end,teach),
     a('journal-open',"Відкрийте навчальний журнал","У журналі зберігається фактичний запис, включно з витратами.",'#journalBtn',q=>ev(q,'journal'),teach),
     a('journal-row',"Виберіть запис закритої позиції","Знайдіть фактичний вихід саме цієї угоди.",()=> '[data-log-id="'+id+'"]',q=>ev(q,'journalSelect',e=>e.id===id),teach),
     a('journal-close',"Поверніться на графік","Закрийте журнал, зберігши вибраний запис.",'#modalClose',()=>document.getElementById('modal')?.hidden===true,teach),
     a('tf-m5',"Перейдіть на M5","На M5 знайдіть перше виконання, а не пізніший видимий бар.",'[data-tf="M5"]',q=>q.tf==='M5',teach),
     cap('exitBar',"Вкажіть свічку фактичного виконання","Зіставте час із журналу з першою M5 виходу.",t.exitDate,teach),
     f('tradeId',"Зіставте ID запису","Виберіть саме закриту позицію, а не іншу угоду.",id,opts([[id,t.exitDate+' · '+(t.side==='long'?'Buy':'Sell')]]),teach),
     f('reason',"Визначте причину виходу","Перевіряйте SL, TP або обидві межі на одній M5; журнал фіксує фактичну причину.",t.reason,exitOpts,teach),
     ...(boundary(p,t)!==null?[f('boundary',"Вкажіть початкову межу","Візьміть ціну стопа або цілі зі збереженого плану, а не ціну виконання.",boundary(p,t),undefined,teach)]:[]),
     f('actual',"Вкажіть фактичну ціну виходу","Використайте значення виконаної угоди з навчального журналу.",t.exit,undefined,teach),
     f('difference',"Зіставте виконання та межу","Перевірте: виконання за рівнем, за відкриттям після розриву або обидві межі всередині однієї M5.",difference(p,t),diffOpts,teach),
     f('net',"Вкажіть чистий результат","Результат у USD після обох комісій; від’ємний підсумок допустимий.",round(t.net,2),undefined,teach)
   ];
 };
 const zPoint=(z,side)=>({date:side==='start'?z.start:z.end,price:side==='start'?z.low:z.high});
 const dateForLevel=(v,price)=>v?.rows?.find(r=>equal(r[2],price,.0001)||equal(r[3],price,.0001))?.[0]??v?.cutoff;
 const stageData=(v,i)=>{const a=v?.stages??v?.stageEvidence??[];let s=Array.isArray(a)?a[i-1]:a[i];if(typeof s==='string')return {status:'PRESENT',dates:[s]};if(Array.isArray(s))return {status:'PRESENT',dates:s.map(date)};return {status:s?.status??'INSUFFICIENT',dates:(s?.dates??s?.ids??s?.referenceIds??s?.barIds??s?.evidence??[]).map(date)};};
 const finalProof=(ctx,v)=>{
   if(!v)return [];
   const stages=[],waves=(v.waveIds??v.turnIds??v.waves??[]).map(date),points=v.wavePoints??[];
   stages.push(f('structure',"Визначте видиму структуру","Порівняйте послідовність вершин і западин. Якщо історії мало, не вгадуйте продовження.",v.structure==='UNKNOWN'?'INSUFFICIENT':v.structure??v.trend,opts([['DOWN',"Низхідна"],['RANGE',"Діапазон"],['UP',"Висхідна"],['INSUFFICIENT',"Недостатньо даних"]]),false));
   waves.forEach((d,i)=>stages.push(cap('waveIds',"Позначте опору "+(i+1),"Виберіть наступну видиму вершину або западину за хронологією; орієнтуйтеся на реальний екстремум.",d,false,true,i)));
   if(waves.length>=2){
     const points2=waves.slice(0,2).map((d,i)=>({date:d,price:points[i]?.price??ctx.bar(v.frame??v.tf??ctx.tf,d)?.row[3]}));
     stages.push(mark('wave-line',"З’єднайте перші дві опори","Проведіть лінію між фактично позначеними опорами. Натискання відповідають часу та ціні.",'trend',points2,false));
   }
   if(v.range){
     stages.push(mark('range-low',"Розмітьте нижню межу діапазону","Зіставте реакцію ціни на мінімуми в робочій області.",'level',[{date:dateForLevel(v,v.range.low),price:v.range.low}],false));
     stages.push(mark('range-high',"Розмітьте верхню межу діапазону","Знайдіть рівень, який обмежував рух угору.",'level',[{date:dateForLevel(v,v.range.high),price:v.range.high}],false));
   }
   if(v.usp?.origin&&Number.isFinite(v.usp.origin.low)&&Number.isFinite(v.usp.origin.high))stages.push(mark('usp-zone',"Позначте область початку імпульсу","Покажіть РЗП як область, звідки почався імпульс, який оновив екстремум.",'zone',[zPoint(v.usp.origin,'start'),zPoint(v.usp.origin,'end')],false));
   const extreme=v.usp?.priorExtreme?.price??v.usp?.priorExtreme;
   if(Number.isFinite(extreme))stages.push(mark('usp-level',"Позначте попередній екстремум","Покажіть цінову межу, яку потім оновив імпульс.",'level',[{date:v.usp?.priorExtreme?.date??dateForLevel(v,extreme),price:extreme}],false));
   for(let i=1;i<=5;i++){
     const sd=stageData(v,i);
     stages.push(f('stage'+i,"Етап "+i+': '+stageNames[i-1],"Визначте, чи підтверджується цей етап уже доступною історією. Не видавайте припущення за факт.",sd.status,stageOpts,false));
     if(sd.status==='PRESENT')sd.dates.forEach((d,j)=>stages.push(cap('stagePins'+i,"Позначте свідчення: "+stageNames[i-1],"Вкажіть реальну закриту свічку, яка підтверджує цей етап.",d,false,true,j)));
   }
   const vp=v.volumeComparisons??v.volumePairs;
   if(vp?.length)vp.forEach((p,i)=>{
     let d1=date(p.a??p.refA??p[0]),d2=date(p.b??p.refB??p[1]),r1=ctx.bar(v.frame??v.tf??ctx.tf,d1)?.row,r2=ctx.bar(v.frame??v.tf??ctx.tf,d2)?.row;
     const hint=i===0?"Порівняйте обсяг при зупинці та подальшій реакції. Якщо історії мало, використайте дві доступні послідовні свічки.":"Зіставте обсяг на тесті та продовженні руху.";
     stages.push(cap('volumePins'+i,"Порівняння "+(i+1)+": виберіть першу свічку",hint,d1,false,true,0));
     stages.push(cap('volumePins'+i,"Порівняння "+(i+1)+": виберіть другу свічку",hint,d2,false,true,1));
     stages.push(f('volumeSign'+i,"Порівняйте два обсяги","Перевірте числове значення V першої та другої свічок; порівнюйте їх за порядком.",String(Math.sign((r1?.[5]??0)-(r2?.[5]??0))),opts([['0',"Рівні"],['1',"Перший більший"],['-1',"Перший менший"]]),false));
   });else stages.push(f('volumeKnown',"Чи можна порівняти обсяг?","Не підставляйте невідомі дані.",'INSUFFICIENT',opts([['PRESENT',"Порівняння можливе"],['INSUFFICIENT',"Недостатньо даних"]]),false));
   stages.push(custom('snapshot-final',"Збережіть знімок розбору","Зафіксуйте спостережену історію до розкриття майбутнього.",'snapshot-final',q=>!!q.s.snapshot,false));
   return stages;
 };
 const ledger=ctx=>{
   const b=ctx.book??{},a=ctx.sessions.T24?.result,r=ctx.sessions.T27?.review,d=ctx.sessions.T26?.decision,
     real=[...(ctx.sessions.T24?.account?.journal??[]),...(ctx.sessions.T27?.account?.journal??[])],
     ids=new Set(real.map(t=>t.id));
   let rows=[...new Map((b.closed??real).filter(t=>ids.has(t.id)).map(t=>[t.id,t])).values()];
   if(rows.length<ids.size)rows=[...new Map(real.map(t=>[t.id,t])).values()];
   rows=rows.map(t=>({...t,meta:t.id===a?.tradeId?a:t.id===r?.tradeId?r:null}));
   const base=a??r,eligible=rows.filter(t=>t.meta?.eligible&&base&&t.meta.planVersion===base.planVersion&&t.meta.symbol===base.symbol&&t.meta.tf===base.tf&&t.meta.execution===base.execution);
   const skips=[...new Map([...(b.skips??[]),...(d?.decision==='SKIP'?[d]:[])].map((q,i)=>{const id=q.id??q.decisionId??(q.taskId??'skip')+'-'+(q.caseId??q.ref??i);return [id,{...q,id}]})).values()];
   const total=rows.reduce((s,t)=>s+t.net,0),avg=eligible.length?eligible.reduce((s,t)=>s+t.net,0)/eligible.length:null;
   return {rows,eligible,skips,total,avg};
 };

 return {
  T21:()=>[
   sk(f('budget',"Розрахуйте грошовий ліміт","У прикладі 35 000 USD. Дозволено втратити не більше 1%: скільки це в доларах?",350,nopts([35,3500,350,35000])),"1% від 35 000 USD = 350 USD. Це максимальна грошова втрата за навчальним планом."),
   sk(f('perUnit',"Розрахуйте ризик на контракт","Один пункт коштує 10 USD. Стоп у 150 пунктах: скільки втратить один контракт?",1500,nopts([1500,150,15,15000])),"150 пунктів × 10 USD = 1 500 USD на контракт."),
   f('action',"Скільки цілих контрактів допустимо?","Ліміт 350 USD. Ризик контракту 1 500 USD. Чи можна відкрити один цілий контракт?",'SKIP',opts([['SKIP',"0: пропустити угоду"],['SEND',"1: відкрити угоду"]]))
  ],
  T22:ctx=>{
   const p=plan(ctx);if(!p)return [];
   let bs=ctx.fixtures.P_RISK??ctx.fixtures.P?.riskBudgets??ctx.fixtures.P?.budgets;
   if(bs?.budgets)bs=bs.budgets;if(bs&&typeof bs==='object'&&!Array.isArray(bs))bs=[bs.ok??bs.pass,bs.low??bs.fail];
   if(!Array.isArray(bs)||bs.length!==2||!bs.every(Number.isFinite)||!bs.some(x=>x>=loss(p))||!bs.some(x=>x<loss(p)))bs=[Math.max(0,Math.floor(loss(p)*50)/100),Math.ceil(loss(p)*150)/100];
   return [
     sk(f('loss',"Додайте втрату від ціни та комісії",breakdown(p).hint,round(loss(p),2),lossOpts(p)),breakdown(p).explain),
     f('budgetChoice',"За якого ліміту можна відкрити позицію?","Розрахункова втрата "+money(loss(p))+". Порівняйте її з двома лімітами: "+money(bs[0])+" та "+money(bs[1])+'.',loss(p)<=bs[0]+1e-8&&loss(p)<=bs[1]+1e-8?'BOTH':loss(p)<=bs[0]+1e-8?'A':loss(p)<=bs[1]+1e-8?'B':'NONE',opts([['A',"Лише "+display(bs[0],2)+' USD'],['B',"Лише "+display(bs[1],2)+' USD'],['BOTH',"Обидва ліміти"],['NONE',"Жоден"]]))
   ];
  },
  T23:ctx=>{
   const p=ctx.sessions.T22?.plan;if(!p)return [];
   return [{...custom('v11-lock-plan',"Збережіть план угоди",'TSLA M5 · Buy '+display(p.E)+' USD · стоп '+display(p.S)+" USD · ціль "+display(p.T)+" USD · ліміт "+money(p.budget)+". Розрахункова втрата "+money(loss(p))+'.','v11-lock-plan',q=>!!q.s.planLocked,true),feedback:"План зафіксовано. На наступному кроці відкриємо одну навчальну купівлю."}];
  },
  T24:ctx=>[
   {...a('v11-buy',"Натисніть Buy","Відкрийте одну навчальну купівлю TSLA за збереженим планом. Ціна входу 296,74 USD.",'#buy',q=>!!q.s.openedId&&ev(q,'buy',e=>e.id===q.s.openedId),true),feedback:"Навчальну купівлю відкрито; захист поки не призначено."}
  ],
  T25:ctx=>{
   const p=ctx.sessions.T23?.plan;if(!p)return [];
   return [
    {key:'v11-stop',prompt:"Натисніть помаранчевий рівень стоп-лоса",hint:'Стоп '+display(p.S)+" USD нижче мінімальної ціни тесту. Натисніть виділену лінію.",kind:'sltp',field:'stop',expected:p.S,teach:true,chartOnly:true,feedback:"Стоп вибрано. Тепер призначте ціль."},
    {key:'v11-target',prompt:"Натисніть помаранчевий рівень тейк-профіту",hint:"Ціль "+display(p.T)+" USD у найближчій зустрічній зоні. Натисніть виділену лінію.",kind:'sltp',field:'target',expected:p.T,teach:true,chartOnly:true,feedback:"Стоп і тейк-профіт призначено відкритій позиції."}
   ];
  },
  T26:ctx=>{
   const tr=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId);
   return [{...a('v11-reveal',"Відкривайте по 1 або 7 свічок","Натискайте +1 або +7. Графік зупиниться на свічці, де спрацює стоп або ціль.",'#next7',q=>q.journal.some(x=>x.id===q.sessions.T24?.openedId),true),feedback:"Угоду закрито. Подивіться на позначену ціну виходу."},
   ...(tr?[sk({...f('exitReason',"Який рівень закрив позицію?","На графіку позначено фактичний вихід "+display(tr.exit)+" USD. Чистий підсумок "+money(tr.net)+'.',tr.reason,opts([['stop','Стоп-лосс'],['target',"Тейк-профіт"]]),false),feedback:"Позицію закрито автоматично за захисним рівнем."},"Стоп-лос спрацював на виділеній свічці, тому позиція закрилася за ціною "+display(tr.exit)+' USD.')]:[])];
  },
  T27:ctx=>{
   const t=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId);if(!t)return [];
   const p=ctx.sessions.T23?.plan,summary="Вхід "+display(t.entry)+"; вихід "+display(t.exit)+"; комісія "+money(t.fees)+"; чистий підсумок "+money(t.net)+'.';
   return [
    {...a('v11-journal',"Відкрийте навчальний журнал","Натисніть «Навчальний журнал» під графіком. Тут збережено закриту угоду TSLA.",'#journalBtn',q=>ev(q,'journal'),true),feedback:"Журнал відкрито."},
    {...a('v11-journal-row',"Натисніть виділений запис угоди",summary,()=> '[data-log-id="'+t.id+'"]',q=>ev(q,'journalSelect',e=>e.id===t.id),true),feedback:summary},
    sk({...f('process',"Чи порушили ми торговий план?","Стоп із плану "+display(p?.S)+" USD. Фактичний вихід "+display(t.exit)+" USD, підсумок "+money(t.net)+'.','MATCH',opts([['BROKEN',"Так, збиток означає порушення"],['MATCH',"Ні, угода закрилася за плановим стопом"]]),false),feedback:"Стоп спрацював згідно зі збереженим планом."},'Стоп '+display(p?.S)+" USD було призначено до розкриття; фактичний вихід "+display(t.exit)+" USD. Угоду виконано за планом, незважаючи на збиток.")
   ];
  },
  T28:ctx=>{
   const t=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId),r=ctx.sessions.T27?.review;if(!t||!r)return [];
   return [{...custom('v11-summary',"Завершіть розбір угоди","TSLA: закрито одну навчальну угоду. Чистий підсумок "+money(t.net)+'. '+(r.eligible?"План виконано самостійно.":"План розібрано в навчальному режимі.")+" Тепер переходьте до самостійної практики у вільному тренажері.",'v11-summary',q=>!!q.s.summaryReady,true),feedback:"Курс завершено. Тепер переходьте до самостійної практики."}];
  }

 };
})();

/**
 * Beginner tool tour after candle/bar lessons and before analytical exercises.
 * No market forecasts, invented prices, or entry/exit rules.
 * Render only one phase prompt/target at a time. Mark phases are consecutive
 * real terminal actions; don't credit opening the tool without drawing.
 * Relative bar offset is from the last revealed bar (0); resolve to the actual
 * frame row and OHLC field at render time, never to a future bar.
 */
const TOOL_INTRO=[
 {
  id:'G01',title:"Час на графіку",kind:'chart',target:'timeAxis',
  prompt:"Натисніть на виділену дату внизу",
  theory:"Час рухається зліва направо. На D1 кожна свічка відповідає одному торговому дню.",
  hint:"Дата міститься під стовпчиками обсягу.",
  feedback:"Це дата торгового дня. За нижньою шкалою можна знайти потрібний період.",
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G02',title:"Шкала ціни",kind:'chart',target:'priceAxis',
  prompt:"Натисніть на виділену ціну праворуч",
  theory:"На вертикальній шкалі показано ціну інструмента. У SPY вона виражена в доларах США.",
  hint:"Що вище на шкалі, то вища ціна.",
  feedback:"Ви знайшли шкалу ціни. Вона допомагає зрозуміти, за якими цінами відбувалися угоди.",
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G03',title:"Перехрестя та дані свічки",kind:'chart',target:'volumePin',
  control:'[data-mark="cross"]',mark:'cross',point:{bar:'relative',offset:-4,field:'close'},
  prompt:"Натисніть на виділену свічку",
  theory:"Перехрестя дає змогу вибрати період. У рядку над графіком видно його дату, чотири ціни та обсяг. Обсяг SPY тут стосується угод на IEX.",
  hint:"Після вибору подивіться на рядок угорі та стовпчик обсягу під вибраною свічкою.",
  feedback:"Для вибраної свічки видно ціни та обсяг торгів на IEX.",
  phases:[
   {kind:'control',control:'[data-mark="cross"]',prompt:"Виберіть перехрестя",hint:"Це інструмент із лініями, що перетинаються."},
   {kind:'chart',target:'volumePin',point:{bar:'relative',offset:-4,field:'close'},prompt:"Натисніть на позначену свічку",hint:"Подивіться дату, ціни та обсяг у рядку над графіком."}
  ],
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G04',title:"Збільшення графіка",kind:'zoom',
  control:'#zoomIn',controlMobile:'#zoom15',direction:'in',startZoomMobile:30,startZoomDesktop:60,
  prompt:"Збільште графік",
  theory:"Збільшення масштабу робить свічки більшими. На екрані залишається менше свічок того самого періоду.",
  hint:"На комп’ютері натисніть «+», на телефоні натисніть 15.",
  feedback:"Свічки стали більшими, а дані залишилися незмінними.",
  verify:{visibleCount:'decrease',sameCutoff:true,sameTf:true},
  sourceRef:'terminal'
 },
 {
  id:'G05',title:"Зменшення графіка",kind:'zoom',
  control:'#zoomOut',controlMobile:'#zoom30',direction:'out',
  prompt:"Зменште графік",
  theory:"Зменшення масштабу дає змогу побачити ширшу ділянку графіка.",
  hint:"На комп’ютері натисніть «−», на телефоні натисніть 30.",
  feedback:"Тепер видно ширшу ділянку тієї самої історії.",
  verify:{visibleCount:'increase',sameCutoff:true,sameTf:true},
  sourceRef:'terminal'
 },
 {
  id:'G06',title:"Горизонтальна лінія",kind:'mark',
  control:'[data-mark="level"]',mark:'level',
  points:[{bar:'relative',offset:-6,field:'close'}],
  prompt:"Виберіть горизонтальну лінію",
  theory:"Горизонтальна лінія позначає вибрану ціну на всьому графіку.",
  hint:"Натисніть значок горизонтальної лінії на панелі інструментів.",
  feedback:"Ви позначили ціну горизонтальною лінією. Вона залишається на одному ціновому значенні.",
  phases:[
   {kind:'control',control:'[data-mark="level"]',prompt:"Виберіть горизонтальну лінію",hint:"Значок горизонтальної лінії розташований ліворуч."},
   {kind:'chart',target:'markPoint',point:0,prompt:"Натисніть на позначену точку",hint:"Через цю ціну пройде горизонтальна лінія."}
  ],
  sourceRef:'pcl'
 },
 {
  id:'G07',title:"Лінія через дві точки",kind:'mark',
  control:'[data-mark="trend"]',mark:'trend',
  points:[{bar:'relative',offset:-11,field:'low'},{bar:'relative',offset:-3,field:'close'}],
  prompt:"Виберіть похилу лінію",
  theory:"Похила лінія з’єднує дві точки графіка. Кожна точка має час і ціну.",
  hint:"Натисніть значок похилої лінії на панелі інструментів.",
  feedback:"Ви з’єднали дві позначені точки графіка.",
  phases:[
   {kind:'control',control:'[data-mark="trend"]',prompt:"Виберіть похилу лінію",hint:"Значок похилої лінії розташований ліворуч."},
   {kind:'chart',target:'markPoint',point:0,prompt:"Натисніть на першу позначену точку",hint:"Це початок лінії."},
   {kind:'chart',target:'markPoint',point:1,prompt:"Натисніть на другу позначену точку",hint:"Термінал з’єднає обидві точки."}
  ],
  sourceRef:'phases'
 },
 {
  id:'G08',title:"Прямокутна область",kind:'mark',
  control:'[data-mark="zone"]',mark:'zone',
  points:[{bar:'relative',offset:-10,field:'high'},{bar:'relative',offset:-5,field:'low'}],
  prompt:"Виберіть прямокутну область",
  theory:"Прямокутник виділяє ділянку графіка між двома датами та двома цінами.",
  hint:"Натисніть значок прямокутника на панелі інструментів.",
  feedback:"Ви виділили ділянку графіка прямокутником.",
  phases:[
   {kind:'control',control:'[data-mark="zone"]',prompt:"Виберіть прямокутник",hint:"Значок прямокутника розташований ліворуч."},
   {kind:'chart',target:'markPoint',point:0,prompt:"Позначте перший кут прямокутника",hint:"Натисніть на помаранчеву точку."},
   {kind:'chart',target:'markPoint',point:1,prompt:"Позначте протилежний кут",hint:"Дві точки зададуть межі області."}
  ],
  sourceRef:'pcl'
 },
 {
  id:'G09',title:"Скасування розмітки",kind:'control',
  control:'#undo',event:'undo',
  prompt:"Скасуйте останній прямокутник",
  theory:"Кнопка скасування видаляє останній доданий елемент розмітки.",
  hint:"Натисніть кнопку скасування зі стрілкою.",
  feedback:"Останній прямокутник видалено. Попередню розмітку збережено.",
  verify:{marksDelta:-1,lastMark:'zone',sameCutoff:true},
  sourceRef:'terminal'
 },
 {
  id:'G10',title:"Повернення до перехрестя",kind:'control',
  control:'[data-mark="cross"]',event:'tool',
  prompt:"Перемкніться назад на перехрестя",
  theory:"Вибраний інструмент визначає, що відбудеться при натисканні на графік. Перехрестя показує дані бара, інструменти розмітки створюють позначення.",
  hint:"Натисніть значок перехрестя.",
  feedback:"Тепер можна знову вибирати бар, не малюючи нових ліній.",
  verify:{draw:'cross',sameCutoff:true},
  sourceRef:'terminal'
 },
 {
  id:'G11',title:"Перший індикатор",kind:'indicator',
  control:'#fx',indicator:'ma',indicatorControl:'[data-ind="ma"]',enabled:true,period:20,
  prompt:"Відкрийте список індикаторів",
  theory:"Ковзна середня розраховується за цінами закритих барів. MA(20) показує середнє значення за 20 барів.",
  hint:"Натисніть ƒx у верхній частині панелі інструментів.",
  feedback:"На графіку з’явилася лінія MA(20). Вона розрахована за відкритою історією. Далі навчимося перевіряти її значення.",
  phases:[
   {kind:'control',control:'#fx',prompt:"Відкрийте список індикаторів",hint:"Натисніть ƒx на панелі інструментів."},
   {kind:'indicator',control:'[data-ind="ma"]',indicator:'ma',enabled:true,prompt:"Увімкніть ковзну середню (MA)",hint:"Поставте позначку поруч із MA."},
   {kind:'control',control:'#modalClose',prompt:"Закрийте список і подивіться на лінію",hint:"На графіку з’явиться додаткова лінія."}
  ],
  verify:{indicator:'ma',enabled:true,sameCutoff:true,sameTf:true},
  sourceRef:'indicatorsInTrading'
 }
];


// V11: actual 09.07.2025 TSLA archive; one sequential 1–5 model.
const nMFixture=c=>c.fixtures.P2;
const nMD={stop:'2025-07-09T11:00',rangeStart:'2025-07-09T12:10',rangeEnd:'2025-07-09T14:05',top1:'2025-07-09T12:50',top2:'2025-07-09T14:05',bottom1:'2025-07-09T12:20',bottom2:'2025-07-09T13:30',b3:'2025-07-09T14:10',b4:'2025-07-09T14:15',b5:'2025-07-09T14:20',target:'2025-07-09T10:15'};
const nMExpectedIndex={[nMD.stop]:55722,[nMD.rangeStart]:55736,[nMD.rangeEnd]:55759,[nMD.top1]:55744,[nMD.top2]:55759,[nMD.bottom1]:55738,[nMD.bottom2]:55752,[nMD.b3]:55760,[nMD.b4]:55761,[nMD.b5]:55762,[nMD.target]:55713};
const nMIndex=(f,d)=>{const i=f?.rows?.findIndex(r=>r[0]===d)??-1;return i<0?null:(f.startM5??f.startIndex)+i};
const nMRow=(f,d)=>f?.rows?.find(r=>r[0]===d);
const nMAt=(c,d)=>nMIndex(nMFixture(c),d)===c.cutoff;
const nMTrace=(c,type,p=()=>true)=>c.trace.some(e=>e.type===type&&p(e));
const nMTouch=(c,k,d)=>c.value(k)===d&&nMTrace(c,'capture',e=>e.key===k&&e.barId===d);
const nMFreeze=(c,e)=>!['buy','sell','close','sltp','advance'].includes(e.type)&&!(e.type==='tf'&&e.tf!=='M5')&&e.type!=='symbol';
const nMNoTrades=c=>!c.positions.length&&!c.journal.length&&!c.trace.some(e=>['buy','sell','close','sltp'].includes(e.type));
const nMResult=ok=>({ok:!!ok,...(!ok?{failedId:'sequence'}:{})});
const nMNear=45;
const nMInit=(c,d,zoom=nMNear)=>({symbol:'TSLA',tf:'M5',fixture:'P2',cutoffIndex:nMIndex(nMFixture(c),d),zoom,mode:'candles'});
const nMCarry=(id,zoom=nMNear)=>({carryFrom:id,symbol:'TSLA',tf:'M5',fixture:'P2',zoom,mode:'candles'});
const nMEq=(a,b)=>Number.isFinite(Number(a))&&Number.isFinite(Number(b))&&Math.abs(Number(a)-Number(b))<1e-6;
const nMReal=(c,d)=>{const f=nMFixture(c),r=nMRow(f,d),b=c.bar('M5',d);return !!(r&&b&&nMIndex(f,d)===nMExpectedIndex[d]&&b.end===nMExpectedIndex[d]&&r.length===b.row.length&&r[0]===b.row[0]&&r.slice(1).every((v,i)=>nMEq(v,b.row[i+1])))};
const nMReady=(c,d)=>nMAt(c,d)&&nMReal(c,d)&&c.tf==='M5'&&nMNoTrades(c);
const nMAll=(c,ids)=>ids.every(id=>nMReal(c,id));
const nMProofRange=c=>{
 const f=nMFixture(c),z=f.range,rr=f.rows.filter(r=>r[0]>=nMD.rangeStart&&r[0]<=nMD.rangeEnd),a=nMRow(f,nMD.top1),b=nMRow(f,nMD.top2),lo1=nMRow(f,nMD.bottom1),lo2=nMRow(f,nMD.bottom2);
 return !!(z&&rr.length===24&&z.start===nMD.rangeStart&&z.end===nMD.rangeEnd&&nMEq(Math.min(...rr.map(r=>r[3])),293.94)&&nMEq(Math.max(...rr.map(r=>r[2])),296.14)&&nMEq(z.low,293.94)&&nMEq(z.high,296.14)&&a&&b&&nMEq(a[2],296.14)&&nMEq(b[2],296.14)&&lo1&&lo2&&nMEq(lo1[3],294.40)&&nMEq(lo2[3],293.94)&&nMAll(c,[nMD.stop,nMD.rangeStart,nMD.rangeEnd,nMD.top1,nMD.top2,nMD.bottom1,nMD.bottom2])&&nMEq(nMRow(f,nMD.stop)[3],293.57))
};
const nMAnn=(c,upto=5,levels=false)=>{
 const f=nMFixture(c),ret=[],visible=d=>c.view.some(b=>b.row[0]===d)&&nMIndex(f,d)<=c.cutoff;
 const point=(d,col,label,color)=>{const r=nMRow(f,d);if(visible(d)&&r)ret.push({kind:'point',date:d,price:r[col],label,color})};
 const z=f.range;if(upto>=2&&visible(z.start)&&visible(z.end))ret.push({kind:'zone',start:z.start,end:z.end,low:z.low,high:z.high,label:"2 · Діапазон"});
 if(upto>=1)point(nMD.stop,3,"1 · Зупинка");
 if(upto>=2){for(const d of [nMD.top1,nMD.top2])point(d,2,'');for(const d of [nMD.bottom1,nMD.bottom2])point(d,3,'')}
 if(upto>=3)point(nMD.b3,2,"3 · Вихід");
 if(upto>=4)point(nMD.b4,3,'4 · Тест');
 if(upto>=5)point(nMD.b5,2,"5 · Продовження");
 if(levels&&visible(nMD.b5)){ret.push({kind:'level',date:nMD.b5,price:296.01,label:'SL 296,01',color:'#a84d41'},{kind:'level',date:nMD.b5,price:296.74,label:"Вхід 296,74",color:'#176f91'})}
 return ret
};
const nMStageAllow=(c,e,end,n=1)=>e.type==='advance'?e.n===n&&e.to===nMIndex(nMFixture(c),end)&&c.cutoff===e.to-1:nMFreeze(c,e);
const nMAct=(key,prompt,hint,target,done)=>({key,prompt,hint,kind:'action',target,teach:true,done});
const nMCap=(key,field,date,prompt,hint)=>({key,prompt,hint,kind:'capture',field,expected:date,target:date,teach:true,done:c=>nMTouch(c,field,date)});
const nMAsk=(key,field,expected,prompt,hint,choices,feedback)=>({key,kind:'field',field,expected,prompt,hint,options:choices.map(([value,label])=>({value:String(value),label})),feedback,teach:false,done:c=>String(c.value(field))===String(expected)});
const nMStageTrace=(c,d)=>nMTrace(c,'advance',e=>e.n===1&&e.from===nMIndex(nMFixture(c),d)-1&&e.to===nMIndex(nMFixture(c),d));
const nMPlan=(c)=>{
 const f=nMFixture(c),E=296.74,S=296.01,T=298.93,pivot=nMRow(f,nMD.b4),qty=1000/E,dist=E-S,gain=T-E,feeRate=.001,fees=qty*(E+S)*feeRate,loss=qty*dist+fees;
 if(!(pivot&&nMEq(pivot[3],296.05)&&S<pivot[3]&&S<E&&T>E&&nMEq(gain,3*dist)&&loss>4&&loss<=5&&nMReal(c,nMD.target)&&nMEq(nMRow(f,nMD.target)[2],T)&&nMEq(nMRow(f,nMD.b5)[4],E)))return null;
 return {id:'P2',symbol:'TSLA',tf:'M5',frame:'M5',side:'long',E,S,T,budget:5,budgets:[4,5],cutoff:55762,stageEvidence:[nMD.stop,nMD.rangeEnd,nMD.b3,nMD.b4,nMD.b5],pivot4:nMD.b4,zoneId:f.targetZone??'target-298.93',version:'v11-ru-1',riskConfirmed:true,riskDistance:dist,rewardDistance:gain,ratio:gain/dist,plannedLoss:loss,feesAtStop:fees,quantity:qty,notional:1000}
};
Object.assign(configs,{
 T17:{
  title:"П’ять етапів однієї моделі",theory:"Зупинка руху, діапазон, вихід, тест і продовження: автор перевіряє саме цю послідовність. Після пробою чекаємо відкат і продовження руху.",
  task:"Згадайте останню перевірку на авторській схемі.",feedback:"Тепер розберемо п’ять етапів на графіку TSLA.",
  init(c){return nMInit(c,nMD.rangeEnd)},scheme:(c,point)=>MIDDLE_SCHEME(c,point),allow:nMFreeze,
  validate(c){return nMResult(nMReady(c,nMD.rangeEnd)&&nMTrace(c,'scheme',e=>e.id==='wyckoffScheme5'))}
 },
 T18:{
  title:"Зупинка та діапазон TSLA",theory:"На окремому навчальному рахунку розберемо п’ять етапів від зупинки до продовження. 9 липня 2025 року на M5 TSLA зупинка об 11:00 відбулася перед окремим діапазоном 12:10–14:05. Два повернення до верхньої та два до нижньої області допомагають побачити його межі.",
  task:"Позначте зупинку. Подивіться на діапазон і чотири дотики.",feedback:"Зупинка 293,57; діапазон 293,94–296,14, окремі підходи до обох меж. До виходу не відкриваємо угоду.",
  init(c){return nMInit(c,nMD.rangeEnd)},allow:nMFreeze,annotations:c=>nMAnn(c,2),
  validate(c){return nMResult(nMReady(c,nMD.rangeEnd)&&nMTouch(c,'stopEvent',nMD.stop)&&nMProofRange(c))}
 },
 T19:{
  title:"Вихід із діапазону",theory:"Після зупинки та діапазону чекаємо закриття свічки вище верхньої межі. Потім перевіряємо повернення до цієї межі.",
  task:"Відкрийте наступну свічку. Позначте вихід.",feedback:"14:10 закрилася на 296,49 вище 296,14. Тепер чекаємо тесту.",
  init(c){return nMCarry('T18')},allow(c,e){return nMStageAllow(c,e,nMD.b3)},annotations:c=>nMAnn(c,3),
  validate(c){const f=nMFixture(c),r=nMRow(f,nMD.b3);return nMResult(nMReady(c,nMD.b3)&&nMStageTrace(c,nMD.b3)&&nMTouch(c,'breakId',nMD.b3)&&nMEq(r[4],296.49)&&r[4]>296.14)}
 },
 T20:{
  title:"Тест і продовження руху",theory:"Після виходу тест може коротко зайти всередину попереднього діапазону. Перевіряємо, чи повернулася ціна вище межі та чи відновилося зростання; лише потім оцінюємо план.",
  task:"Відкрийте по одній свічці тест і продовження, не зазираючи в майбутнє.",feedback:"14:15 мінімум 296,05, закриття 296,30 вище межі. 14:20 закриття 296,74. Можна скласти план купівлі.",
  init(c){return nMCarry('T19')},annotations:c=>nMAnn(c,5),
  allow(c,e){return c.cutoff<nMExpectedIndex[nMD.b4]?nMStageAllow(c,e,nMD.b4):c.cutoff<nMExpectedIndex[nMD.b5]?nMStageAllow(c,e,nMD.b5):nMFreeze(c,e)},
  validate(c){const f=nMFixture(c),a=nMRow(f,nMD.b4),b=nMRow(f,nMD.b5);return nMResult(nMReady(c,nMD.b5)&&nMTouch(c,'pivot4',nMD.b4)&&nMStageTrace(c,nMD.b4)&&nMStageTrace(c,nMD.b5)&&nMReal(c,nMD.b4)&&nMEq(a[3],296.05)&&nMEq(a[4],296.30)&&a[4]>296.14&&nMEq(b[4],296.74)&&b[4]>a[4]&&c.value('direction')==='PLAN_LONG')}
 },
 T21:{
  title:"Захисний стоп за тестом",theory:"Захисний стоп при купівлі розміщуємо нижче мінімуму відкату. Це межа, за якою ідея купівлі перестає працювати.",
  task:"Виберіть захисний стоп на вже відкритій моделі.",feedback:"Стоп 296,01 розташований нижче мінімуму відкату 296,05.",
  init(c){return nMCarry('T20')},allow:nMFreeze,annotations(c){const f=nMFixture(c),a=nMAnn(c,5);a.push({kind:'level',date:nMD.b4,price:296.05,label:"Мінімум 4"});return a},
  validate(c){const prior=c.sessions.T20;if(!nMReady(c,nMD.b5)||!prior||prior.form?.pivot4!==nMD.b4||Number(c.value('stopId'))!==296.01)return nMResult(false);c.s.protection={symbol:'TSLA',tf:'M5',pivot4:nMD.b4,S:296.01,cutoff:c.cutoff};return nMResult(true)}
 },
 T22:{
  title:"Ціль і допустимий ризик",theory:"Для купівлі шукаю найближчу зустрічну область. До цілі потрібно не менше трьох відстаней до стопа. Розрахунок допустимої грошової втрати включає комісію за обидві операції.",
  task:"Виберіть найближчу ціль і допустимий ліміт ризику.",feedback:"Ціль 298,93, до стопа 0,73, до цілі 2,19 (рівно 3R). Плановий збиток із комісіями 4,46 USD: ліміт 5 USD підходить. Тепер можна відпрацьовувати виконання.",
  init(c){return nMCarry('T21',60)},allow:nMFreeze,
  annotations(c){const f=nMFixture(c),a=nMAnn(c,5,true);if(c.view.some(v=>v.row[0]===nMD.target))a.push({kind:'level',date:nMD.target,price:298.93,label:"Найближча ціль 298,93"});return a},
  validate(c){const p=nMPlan(c),prior=c.sessions.T21?.protection;if(!nMReady(c,nMD.b5)||!p||prior?.S!==296.01||!nMReal(c,nMD.target)||Number(c.value('targetId'))!==298.93||Number(c.value('budget'))!==5)return nMResult(false);c.s.plan=p;return nMResult(true)}
 }
});
Object.assign(MIDDLE_GUIDES,{
 T17:c=>[mgScheme('n17-scheme','wyckoffScheme5',"Згадайте п’ятий етап: продовження","Після виходу та тесту рух відновився. Для TSLA почнемо окремий навчальний рахунок. Угоди SPY залишаться в журналі.")],
 T18:c=>[nMCap('n18-stop','stopEvent',nMD.stop,"Позначте зупинку об 11:00","Тепер TSLA на окремому навчальному рахунку. Після мінімуму 293,57 ціна двічі підійшла до кожної межі діапазону 293,94–296,14.")],
 T19:c=>[nMAct('n19-reveal',"Відкрийте наступну свічку","Натисніть +1. Перевіримо, чи закриється свічка вище верхньої межі діапазону.",'#next1',q=>nMAt(q,nMD.b3)&&nMStageTrace(q,nMD.b3)),nMCap('n19-break','breakId',nMD.b3,"Позначте фактичний вихід","О 14:10 ціна закрилася на 296,49, вище межі 296,14. Наступний етап: повернення до межі.")],
 T20:c=>[nMAct('n20-reveal4',"Перевірте повернення до межі","Натисніть +1 і порівняйте мінімум та закриття о 14:15 з межею 296,14.",'#next1',q=>nMAt(q,nMD.b4)&&nMStageTrace(q,nMD.b4)),nMCap('n20-pivot','pivot4',nMD.b4,"Позначте мінімум тесту","Мінімум 296,05, закриття 296,30 вище попередньої межі. Тепер перевіримо продовження зростання."),nMAct('n20-reveal5',"Відкрийте наступну свічку","Натисніть +1. Порівняйте закриття о 14:20 з ціною до відкату.",'#next1',q=>nMAt(q,nMD.b5)&&nMStageTrace(q,nMD.b5)),nMAsk('n20-direction','direction','PLAN_LONG',"Який план тепер можна оцінити?","Після тесту ціна закрилася на 296,74. Складемо план угоди.",[['PLAN_LONG',"План купівлі"],['PLAN_SHORT',"План продажу"],['WAIT',"Немає напрямку"]],"Продовження зростання підтверджено. Оцінимо захист, ціль і ризик, перш ніж відкривати позицію.")],
 T21:c=>[nMAsk('n21-stop','stopId','296.01',"Де розмістити захисний стоп?","Мінімум тесту 296,05. Захисний стоп купівлі вибираємо нижче.",[['296.01','296,01 USD'],['296.05','296,05 USD']],"296,01 нижче мінімуму 296,05. Фактичне виконання може відрізнятися.")],
 T22:c=>[nMAsk('n22-target','targetId','298.93',"Де найближча ціль купівлі?","Вхід 296,74. На розширеному графіку знайдіть найближчий попередній максимум.",[['296.14','296,14 USD'],['298.93','298,93 USD']],"На 298,93 розташований видимий попередній максимум. До цілі 2,19, до стопа 0,73: рівно 3R."),nMAsk('n22-budget','budget','5',"Яка допустима втрата покриває ризик угоди?","До стопа 0,73, до цілі 2,19 на акцію (1:3). При купівлі на 1 000 USD ризик з комісіями становитиме 4,46 USD.",[['4','4 USD'],['5','5 USD']],"Ліміт 5 USD покриває 4,46 USD, ліміт 4 USD ні. План готовий до навчального виконання.")]
});
delete LATE_GUIDES.T21;delete LATE_GUIDES.T22;


// Directly transpiled existing author model; input data unchanged.
const OrderModel=(()=>{const exports={};"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TRAINING_BOOK = void 0;
exports.executeOrder = executeOrder;
exports.TRAINING_BOOK = {
    asks: [{ price: 10010, quantity: 4 }, { price: 10020, quantity: 6 }, { price: 10030, quantity: 10 }],
    bids: [{ price: 9990, quantity: 5 }, { price: 9980, quantity: 9 }, { price: 9970, quantity: 6 }]
};
function executeOrder(book, request) {
    if (!Number.isSafeInteger(request.quantity) || request.quantity <= 0)
        throw new RangeError('Invalid order quantity');
    if (request.type === 'limit' && (!Number.isSafeInteger(request.limitPrice) || request.limitPrice <= 0))
        throw new RangeError('Invalid limit price');
    const normalize = (rows, ascending) => {
        const grouped = new Map();
        for (const l of rows)
            if (Number.isSafeInteger(l.price) && l.price > 0 && Number.isSafeInteger(l.quantity) && l.quantity > 0)
                grouped.set(l.price, (grouped.get(l.price) ?? 0) + l.quantity);
        return Array.from(grouped, ([price, quantity]) => ({ price, quantity })).sort((a, b) => ascending ? a.price - b.price : b.price - a.price);
    };
    const asks = normalize(book.asks, true), bids = normalize(book.bids, false);
    const levels = request.side === 'buy' ? asks : bids;
    const bestPrice = levels[0]?.price ?? null;
    const fills = [];
    let remaining = request.quantity, cost = 0;
    for (const level of levels) {
        if (!remaining)
            break;
        if (request.type === 'limit' && (request.side === 'buy' ? level.price > request.limitPrice : level.price < request.limitPrice))
            break;
        const quantity = Math.min(remaining, level.quantity);
        fills.push({ price: level.price, quantity });
        remaining -= quantity;
        cost += level.price * quantity;
    }
    const filled = request.quantity - remaining, averagePrice = filled ? cost / filled : null;
    const slippage = averagePrice !== null && bestPrice !== null ? (request.side === 'buy' ? averagePrice - bestPrice : bestPrice - averagePrice) : null;
    const resting = request.type === 'limit' ? remaining : 0;
    const limitPrice = request.type === 'limit' ? request.limitPrice : null;
    const consume = (rows) => rows.map(l => ({ price: l.price, quantity: l.quantity - (fills.find(f => f.price === l.price)?.quantity ?? 0) })).filter(l => l.quantity > 0);
    const rest = (rows, ascending) => normalize(resting && limitPrice !== null ? [...rows, { price: limitPrice, quantity: resting }] : rows, ascending);
    const afterBook = request.side === 'buy' ? { asks: consume(asks), bids: rest(bids, false) } : { asks: rest(asks, true), bids: consume(bids) };
    return { side: request.side, type: request.type, requested: request.quantity, fills, filled, remaining, resting, limitPrice, afterBook, averagePrice, bestPrice, slippage,
        status: remaining === 0 ? 'filled' : filled > 0 ? 'partial' : resting > 0 ? 'resting' : 'unfilled' };
}

;return exports})();
const PendingModel=(()=>{const exports={};"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ticks = exports.chart = exports.scenarios = exports.quantity = exports.cap = exports.trigger = exports.limitPrice = exports.orders = void 0;
exports.pendingState = pendingState;
exports.xAt = xAt;
exports.yAt = yAt;
exports.quotePath = quotePath;
exports.orders = ['limit', 'stop', 'stopLimit'];
exports.limitPrice = 98, exports.trigger = 102, exports.cap = 103, exports.quantity = 1;
exports.scenarios = [
    { id: 'A', quotes: [100, 101, 105, 104, 103, 100, 98] },
    { id: 'B', quotes: [100, 101, 105, 106, 104, 107, 108] }
];
/** Discrete displayed Ask quotes, no interpolation across gaps; one unit of
 * liquidity is available at each quote. Buy Stop becomes a market order;
 * Buy Stop Limit becomes a limit order at cap once the trigger is observed. */
function pendingState(order, quotes, through) {
    let status = order === 'limit' ? 'waitingLimit' : 'waitingTrigger';
    let activationStep = null, activationPrice = null, fillStep = null, fillPrice = null;
    for (let i = 0; i <= Math.min(through, quotes.length - 1); i++) {
        const ask = quotes[i];
        if (!Number.isFinite(ask) || ask <= 0)
            throw new RangeError('Invalid Ask quote');
        if (status === 'waitingTrigger' && ask >= exports.trigger) {
            activationStep = i;
            activationPrice = ask;
            status = order === 'stop' ? 'executed' : 'activatedLimit';
        }
        if (status === 'waitingLimit' && ask <= exports.limitPrice || status === 'activatedLimit' && ask <= exports.cap)
            status = 'executed';
        if (status === 'executed') {
            fillStep = i;
            fillPrice = ask;
            break;
        }
    }
    return { status, activationStep, activationPrice, fillStep, fillPrice };
}
exports.chart = { left: 12, right: 304, top: 12, bottom: 152, min: 96, max: 110 };
exports.ticks = [96, 100, 104, 108];
function xAt(index) { return exports.chart.left + (exports.chart.right - exports.chart.left) * index / (exports.scenarios[0].quotes.length - 1); }
function yAt(price) { return exports.chart.bottom - (price - exports.chart.min) * (exports.chart.bottom - exports.chart.top) / (exports.chart.max - exports.chart.min); }
function quotePath(quotes, through) { return quotes.slice(0, through + 1).map((ask, i) => xAt(i) + ',' + yAt(ask)).join(' '); }

;return exports})();
const ORDER_IMAGES=["./img/img-614c54357f458d3fb70a.webp", "./img/img-ce011c2cbcec4cccd309.webp"];
const ORDER_TOPICS=[
 {id:'O01',title:"Біржовий стакан: Bid, Ask і спред",theory:"Стакан показує доступні лімітні заявки на купівлю та продаж. Bid показує найкращу ціну купівлі, Ask показує найкращу ціну продажу. Різницю між ними називають спредом. Last показує ціну останньої угоди.",task:"Розгляньте авторський приклад стакана."},
 {id:'O02',title:"Ринковий ордер і зведення заявок",theory:"Ринкова заявка виконується за доступними зустрічними цінами. Якщо обсягу за найкращою ціною не вистачає, залишок може виконатися за наступною ціною.",task:"Купимо 8 одиниць в умовному стакані з авторського практикуму."},
 {id:'O03',title:"Лімітний ордер і залишок у стакані",theory:"Buy Limit задає максимальну ціну купівлі, а Sell Limit задає мінімальну ціну продажу. Відповідна частина може виконатися відразу, а невиконаний залишок лімітної заявки залишається в стакані. Залишок заявки чекає доступного зустрічного обсягу.",task:"Встановимо обмеження ціни та порівняємо виконання."},
 {id:'O04',title:"Стоп-ордер і стоп-ліміт",theory:"Стоп спочатку чекає умови активації. Buy Stop вище поточної ціни після активації стає ринковою заявкою. Sell Stop нижче поточної ціни після активації стає ринковою заявкою на продаж. Buy Stop Limit створює лімітну заявку й може залишитися без виконання.",task:"Порівняємо два ордери за тими самими умовними котируваннями з авторського практикуму."}
];
const orderFreeze=(c,e)=>!['buy','sell','close','sltp','advance'].includes(e.type);
const orderAction=(key,prompt,hint,target,feedback)=>({key,kind:'action',target:'#'+target,prompt,hint,teach:true,feedback,done:c=>c.trace.some(e=>e.type==='scheme'&&e.id===target)});
const orderSvg=(body,w=520,h=320)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><rect width="'+w+'" height="'+h+'" fill="#ffffff"/>'+body+'</svg>');
const oEsc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const oFmt=(x,d=2)=>Number(x/100).toLocaleString('uk-UA',{minimumFractionDigits:d,maximumFractionDigits:d});
const oText=(x,y,t,size=19,color='#193b50',weight=600,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+anchor+'">'+oEsc(t)+'</text>';
const oBox=(x,y,w,h,fill='#eff7fc',stroke='#c4dceb')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+fill+'" stroke="'+stroke+'"/>';
const oImage=(img,w,h,view,hot)=>({src:img,width:w,height:h,viewBox:view,hotspot:hot});
const oSpot=(id,x,y,w,h,label)=>({id,x,y,w,h,label});
const oIsSmall=()=>innerWidth<1000;
function oBook(c,p){
 const res=c.s.orderResult,book=res?res.afterBook:OrderModel.TRAINING_BOOK,limit=c.step.id==='O03',chosen=c.s.limitPrice===10010;
 let body=oText(20,26,"Навчальний стакан · "+(res?"після заявки":'до заявки'),19);
 body+=oText(20,52,"Заявки на продаж (Ask)",16,'#ac493d');
 const askRows=book.asks.slice().reverse(),bidRows=book.bids;
 for(let i=0;i<3;i++){const a=askRows[i],b=bidRows[i];if(a){body+=oBox(20,62+i*30,220,26,'#fbedeb','#ebc7c2')+oText(35,81+i*30,oFmt(a.price),18,'#983f34')+oText(220,81+i*30,a.quantity+" од.",17,'#983f34',600,'end')}
 if(b){body+=oBox(280,62+i*30,220,26,'#edf7f2','#cfebde')+oText(295,81+i*30,oFmt(b.price),18,'#236f55')+oText(480,81+i*30,b.quantity+" од.",17,'#236f55',600,'end')}}
 body+=oText(280,52,"Заявки на купівлю (Bid)",16,'#287a5b');
 body+=oBox(20,163,480,48,'#eef7fc','#c4dceb')+oText(32,182,(limit?"Buy Limit · 8 од.":"Market Buy · 8 од."),17);
 body+=oText(32,201,limit?(chosen?"Ліміт 100,10 USD":"Виберіть ціну 100,10 USD"):"Виконання за доступними цінами",14,'#497286');
 body+=oBox(352,171,139,32,res?'#dcece4':'#2f835f',res?'#8cb7a4':'#2f835f')+oText(421,193,res?(res.resting?"Виконано частково":"Виконано"):"Купити 8",res?.resting?13:16,res?'#22684b':'#ffffff',700,'middle');
 if(res){let y=235;for(const f of res.fills){body+=oText(20,y,f.quantity+" од. × "+oFmt(f.price)+' USD',17,'#1d566f');y+=23}
 let result=res.resting?"У стакані: "+res.resting+' × '+oFmt(res.limitPrice):"Середня ціна "+oFmt(res.averagePrice)+' USD';body+=oText(270,235,result,16,'#1d566f');if(!res.resting)body+=oText(270,258,"Прослизання "+oFmt(res.slippage)+" USD/од.",15,'#a65d11');body+=oText(20,298,"Виконано "+res.filled+" з "+res.requested+" · Без комісії (навчальна модель)",15,'#577789')}
 else body+=oText(20,298,"Навчальний стакан з практикуму",15,'#577789');
 const hot=p==='orderSchemeLimitPrice'?oSpot(p,20,122,220,26,"Ціна 100,10"):oSpot(p,352,171,139,32,"Купити 8");
 // TRAINING_BOOK has three asks sorted reverse above; row3 is lowest ask 100.10
 return oImage(orderSvg(body),520,320,[0,0,520,320],hot);
}
function oPending(c,p){
 const scenario=PendingModel.scenarios.find(x=>x.id==='B'),quotes=scenario.quotes,through=c.s.pendingThrough??0,order=c.s.pendingOrder||'stop',state=PendingModel.pendingState(order,quotes,through);
 if(oIsSmall()){
  const W=320,H=268,x=i=>18+i*37,y=v=>154-(v-96)*7.7;
  let body=oText(10,18,"Навчальні Ask · ситуація B",15)+oText(10,37,"Поточна: "+quotes[through]+' USD',16,'#176a95',700);
  for(const k of [100,102,103,105,108]){if(k===103&&order==='stop')continue;const yy=y(k),isKey=k===102||k===103,c=k===102?'#a36512':k===103?'#438dad':'#e3edf4';body+='<line x1="18" x2="242" y1="'+yy+'" y2="'+yy+'" stroke="'+c+'" stroke-dasharray="'+(isKey?'4 3':'none')+'"/>';if(isKey){const t=k===102?"Тригер":"Ліміт",ly=order==='stop'?yy+4:k===102?yy+10:yy-5;body+='<path d="M242 '+yy+'L246 '+(ly-3)+'" stroke="'+c+'" fill="none"/>'+oText(248,ly,t+' '+k,10,c,700)}else if(k!==105)body+=oText(248,yy+4,k,10,'#587687');}
  body+='<polyline points="'+quotes.slice(0,through+1).map((v,i)=>x(i)+','+y(v)).join(' ')+'" stroke="#1579a7" stroke-width="3" fill="none"/>';
  for(let i=0;i<=through;i++) body+='<circle cx="'+x(i)+'" cy="'+y(quotes[i])+'" r="4.5" fill="#1579a7"/>'+oText(x(i),y(quotes[i])-8,quotes[i],12,'#193b50',700,'middle');
  body+=oText(10,173,order==='stop'?"Buy Stop · тригер 102":"Buy Stop Limit · тригер 102, ліміт 103",14);
  if(state.status==='executed')body+=oText(10,193,"Виконано за "+state.fillPrice,15,'#287654',700);
  else if(state.status==='activatedLimit')body+=oText(10,193,"Активовано ліміт. Виконання немає.",14,'#a36512',700);
  else body+=oText(10,193,"Очікує активації",15,'#a36512',700);
  const label=p==='orderSchemeBuyStopLimit'?'Buy Stop Limit':p==='orderSchemeRest'?"Решта котирувань":"Наступна Ask";
  if(p==='orderSchemePendingReview')body+=oText(10,216,"Після активації всі Ask вище 103 USD.",13,'#31576b');
  else body+=oBox(10,207,300,39,'#2a7a9d','#2a7a9d')+oText(160,232,label,15,'white',700,'middle');
  return oImage(orderSvg(body,W,H),W,H,[0,0,W,H],oSpot(p,10,207,300,39,label));
 }
 let body=oText(20,26,"Навчальні Ask · ситуація B",20)+oText(20,50,"Поточна: "+quotes[through]+' USD',20,'#176a95',700);
 const x=i=>35+i*64,y=v=>214-(v-96)*10;
 for(const k of [100,102,103,105,108]){if(k===103&&order==='stop')continue;const yy=y(k),isKey=k===102||k===103,c=k===102?'#a36512':k===103?'#438dad':'#e3edf4';body+='<line x1="35" x2="432" y1="'+yy+'" y2="'+yy+'" stroke="'+c+'" stroke-dasharray="'+(isKey?'5 3':'none')+'"/>';if(isKey){const t=k===102?"Тригер":"Ліміт",ly=order==='stop'?yy+5:k===102?yy+10:yy-5;body+='<path d="M432 '+yy+'L437 '+(ly-4)+'" stroke="'+c+'" fill="none"/>'+oText(439,ly,t+' '+k,12,c,700)}else if(k!==105)body+=oText(439,yy+5,k,13,'#587687');}
 let pts=quotes.slice(0,through+1).map((v,i)=>x(i)+','+y(v)).join(' ');body+='<polyline points="'+pts+'" stroke="#1579a7" stroke-width="3" fill="none"/>';
 for(let i=0;i<=through;i++)body+='<circle cx="'+x(i)+'" cy="'+y(quotes[i])+'" r="6" fill="#1579a7"/>'+oText(x(i),y(quotes[i])-10,quotes[i],16,'#193b50',700,'middle');
 let activeState=order==='stop'?"Buy Stop · тригер 102":"Buy Stop Limit · тригер 102, ліміт 103";
 let stateText=state.status==='executed'?"Виконано за "+state.fillPrice:state.status==='activatedLimit'?"Активовано ліміт. Виконання немає.":"Очікує активації";
 body+=oText(20,240,activeState,17)+oText(20,264,stateText,17,state.status==='executed'?'#287654':'#a36512');
 const label=p==='orderSchemeBuyStopLimit'?'Buy Stop Limit':p==='orderSchemeRest'?"Решта котирувань":"Наступна Ask";
 if(p!=='orderSchemePendingReview')body+=oBox(20,274,480,35,'#2a7a9d','#2a7a9d')+oText(260,298,label,18,'white',700,'middle');
 else body+=oText(20,294,"Жодна Ask після активації не була ≤ 103 USD.",15,'#31576b');
 return oImage(orderSvg(body),520,320,[0,0,520,320],oSpot(p,20,274,480,35,label))
}
// Post-execution observation is based only on the stored author model result.
const orderReview=(key,field,prompt,hint,expected,choices,feedback)=>({
 key,kind:'field',field,prompt,hint,expected,options:choices.map(([value,label])=>({value:String(value),label})),teach:false,feedback,skipExplain:feedback,
 done:c=>!!c.s.orderResult&&String(c.value(field))===String(expected(c))
});
function oBookReview(c){
 const r=c.s.orderResult;if(!r)return null;
 // Desktop retains the original full executed book. On narrow screens the
 // exact same result and post-execution levels are redrawn at readable size.
 if(!oIsSmall())return {...oBook(c,'orderSchemeReview'),readOnly:true};
 const book=r.afterBook,limit=c.step.id==='O03',W=320,H=286;
 let body=oText(12,21,"Стакан після заявки",17,'#193b50',700)+oText(12,42,"Ask · продаж",14,'#983f34')+oText(172,42,"Bid · купівля",14,'#236f55');
 const asks=book.asks.slice().reverse(),bids=book.bids;
 for(let i=0;i<3;i++){
  const a=asks[i],b=bids[i],y=49+i*23;
  if(a)body+=oBox(12,y,144,20,'#fbedeb','#ebc7c2')+oText(19,y+15,oFmt(a.price),14,'#983f34')+oText(149,y+15,a.quantity+" од.",13,'#983f34',600,'end');
  if(b)body+=oBox(172,y,136,20,'#edf7f2','#cfebde')+oText(179,y+15,oFmt(b.price),14,'#236f55')+oText(302,y+15,b.quantity+" од.",13,'#236f55',600,'end');
 }
 body+=oBox(12,123,296,44,'#eef7fc','#c4dceb')+oText(22,140,limit?"Buy Limit · 8 од.":"Market Buy · 8 од.",16)+oText(22,157,"Виконано "+r.filled+" з "+r.requested,16,'#22684b',700);
 let y=188;for(const f of r.fills){body+=oText(20,y,f.quantity+" од. × "+oFmt(f.price)+' USD',16,'#1d566f');y+=21}
 if(limit){body+=oText(20,234,"Залишок у стакані: "+r.resting+" од.",16,'#1d566f',700)+oText(20,254,"Ліміт "+oFmt(r.limitPrice)+' USD',15,'#1d566f')}
 else{body+=oText(20,234,"Середня ціна "+oFmt(r.averagePrice)+' USD',16,'#1d566f',700)+oText(20,254,"Прослизання "+oFmt(r.slippage)+" USD/од.",14,'#a65d11')}
 body+=oText(12,277,"Умовна модель · без комісії",13,'#577789');
 return {...oImage(orderSvg(body,W,H),W,H,[0,0,W,H],oSpot('orderSchemeReview',0,0,1,1,"Перегляд виконання")),readOnly:true}
}
const orderGuides={
 O01:c=>[
  orderAction('ask',"Натисніть найкращу ціну продажу Ask","За 1 440 пропонують 45 одиниць. Це перша зустрічна ціна для ринкової купівлі.",'orderSchemeAsk',"Найкраща доступна ціна продажу Ask становить 1 440."),
  orderAction('bid',"Натисніть найкращу ціну купівлі Bid","За 1 430 готові купити 10 одиниць. Ціна останньої угоди тут також 1 430.",'orderSchemeBid',"Спред дорівнює 1 440 − 1 430 = 10. Last показує ціну останньої угоди.")
 ],
 O02:c=>[orderAction('marketBuy',"Надішліть Market Buy на 8 одиниць","За найкращою ціною доступні лише 4. Купимо 8 одиниць за наявними зустрічними заявками.",'orderSchemeMarket',"Виконано 4 за 100,10 і 4 за 100,20. Подивіться результат."),orderReview('marketAverage','marketAverage',"За якою середньою ціною куплено 8 одиниць?","Подивіться два рядки виконання та середню ціну в моделі.",q=>String(q.s.orderResult?.averagePrice??''),[[10010,'100,10 USD'],[10015,'100,15 USD'],[10020,'100,20 USD']],"4 за 100,10 і 4 за 100,20: середня 100,15, прослизання 0,05 USD на одиницю.")],
 O03:c=>[
  orderAction('limitPrice',"Натисніть ціну 100,10 в Ask","Buy Limit: дорожче зазначеної ціни купувати не можна.",'orderSchemeLimitPrice',"Ви вибрали ціну ліміту 100,10 USD."),
  orderAction('limitBuy',"Натисніть «Купити 8»","У початковому стакані за лімітом доступні лише 4 одиниці.",'orderSchemeLimitBuy',"4 одиниці куплено за 100,10. Подивіться результат."),
  orderReview('limitRest','limitRest',"Скільки одиниць залишилося в нашій заявці?","Ліміт 100,10: дорожче купувати не можна. Подивіться виконаний обсяг і залишок.",q=>String(q.s.orderResult?.resting??''),[[0,"0 одиниць"],[4,"4 одиниці"],[8,"8 одиниць"]],"Виконано 4 з 8; решта 4 залишаються лімітною заявкою за 100,10.")
 ],
 O04:c=>[
  orderAction('stopSchema',"Натисніть Buy Stop на авторській схемі","Вище ціни стоять Buy Stop і Sell Limit. Нижче стоять Sell Stop і Buy Limit. Стоп активує заявку, ліміт обмежує ціну.",'orderSchemeStop',"Стоп чекає умови активації; після активації Stop стає ринковою заявкою."),
  orderAction('stop1',"Відкрийте наступну Ask","Buy Stop спрацює, коли Ask досягне 102 або підніметься вище. Поки Ask дорівнює 100.",'orderSchemeStop1',"Ask 101: тригера не досягнуто."),
  orderAction('stop2',"Відкрийте ще одну Ask","Порівняйте наступну ціну продавця з порогом 102. Ринкова заявка виконується за доступною ціною.",'orderSchemeStop2',"Ask 105: стоп активовано й купівлю виконано за 105, а не за 102."),
  orderAction('stopLimit',"Повторіть з Buy Stop Limit","Поріг той самий, 102. Після активації купівля можлива лише за 103 або дешевше.",'orderSchemeBuyStopLimit',"Умови нового ордера: активація 102, ліміт ціни 103."),

  orderAction('limit2',"Відкрийте наступну Ask","Як і раніше, Ask 101 нижче порога 102. Що станеться при стрибку вище ліміту 103?",'orderSchemePending2',"Ask 105 активувала ордер. Купівля не виконується: 105 дорожче ліміту 103."),
  orderAction('rest',"Покажіть решту котирувань","Перевіримо, чи з’явилася зустрічна ціна не вище 103.",'orderSchemeRest',"У ситуації B жодна наступна Ask не досягла ліміту. Ордер залишився невиконаним."),
  {key:'stopLimitReview',kind:'field',field:'stopLimitReview',prompt:"Чи виконався Buy Stop Limit?",hint:"Порівняйте котирування після активації з лімітом 103 USD.",expected:c=>c.s.stopLimitResult?.fillPrice===null?'no':'yes',options:[{value:'yes',label:"Так, виконано за 105 USD"},{value:'no',label:"Ні, ордер активовано, але не виконано"}],teach:false,feedback:"Тригер 102 активував лімітну заявку, але жодна наступна Ask не досягла 103 USD або нижче. Купівлі не було.",skipExplain:"Тригер 102 активував лімітну заявку, але жодна наступна Ask не досягла 103 USD або нижче. Купівлі не було.",done:c=>!!c.s.stopLimitResult&&String(c.value('stopLimitReview'))===(c.s.stopLimitResult.fillPrice===null?'no':'yes')}
 ]
};
for(const o of ORDER_TOPICS){
 configs[o.id]={title:o.title,theory:o.theory,task:o.task,init(c){return{cutoffIndex:c.H.frames.D1.find(r=>r.row[0]==='2018-06-25').end,tf:'D1',mode:'candles',zoom:innerWidth<1000?15:60}},
 allow:orderFreeze,feedback:o.id==='O04'?"Наступні Ask не повернулися до 103 USD або нижче. Stop Limit активовано, але не виконано. Навчальний рахунок не змінився.":"Ви виконали авторську навчальну модель. Вона не змінює реальні котирування або навчальні угоди в терміналі.",
 scheme(c,p){
 if(o.id==='O01'){
 const view=oIsSmall()?[640,225,1640,1210]:[0,135,2948,1450];
 return oImage(ORDER_IMAGES[0],2948,1658,view,p==='orderSchemeAsk'?oSpot(p,1320,819,840,79,'Ask 1 440'):oSpot(p,708,900,910,82,'Bid 1 430'))
 }
 if(o.id==='O02'||o.id==='O03')return oBook(c,p);
 if(p==='orderSchemeStop')return oImage(ORDER_IMAGES[1],1600,770,oIsSmall()?[275,35,1080,580]:[0,0,1600,770],oSpot(p,286,44,1000,78,'Buy Stop'));
 return oPending(c,p)
 },
 onEvent(c,e){
 if(e.type!=='scheme')return;const k=e.id;
 if(k==='orderSchemeMarket')c.s.orderResult=OrderModel.executeOrder(OrderModel.TRAINING_BOOK,{side:'buy',type:'market',quantity:8});
 if(k==='orderSchemeLimitPrice')c.s.limitPrice=10010;
 if(k==='orderSchemeLimitBuy'&&c.s.limitPrice===10010)c.s.orderResult=OrderModel.executeOrder(OrderModel.TRAINING_BOOK,{side:'buy',type:'limit',quantity:8,limitPrice:c.s.limitPrice});
 if(k==='orderSchemeStop'){c.s.pendingOrder='stop';c.s.pendingThrough=0;}
 if(['orderSchemeStop1','orderSchemeStop2','orderSchemePending1','orderSchemePending2'].includes(k))c.s.pendingThrough=(c.s.pendingThrough||0)+1;
 if(k==='orderSchemeStop2')c.s.stopResult=PendingModel.pendingState('stop',PendingModel.scenarios[1].quotes,c.s.pendingThrough);
 if(k==='orderSchemeBuyStopLimit'){c.s.pendingOrder='stopLimit';c.s.pendingThrough=1;}
 if(k==='orderSchemeRest'){c.s.pendingThrough=PendingModel.scenarios[1].quotes.length-1;c.s.stopLimitResult=PendingModel.pendingState('stopLimit',PendingModel.scenarios[1].quotes,c.s.pendingThrough)}
 },
 validate(c){const q=c.s.orderResult,all=orderGuides[o.id](c).every(m=>m.done(c));let ok=all&&!c.positions.length&&!c.journal.length;
 if(o.id==='O02')ok&&=q?.filled===8&&q?.fills?.[0]?.quantity===4&&q?.fills?.[1]?.quantity===4&&q?.averagePrice===10015&&q?.slippage===5;
 if(o.id==='O03')ok&&=q?.filled===4&&q?.remaining===4&&q?.resting===4&&q?.afterBook?.bids?.some(b=>b.price===10010&&b.quantity===4);
 if(o.id==='O04')ok&&=c.s.stopResult?.activationPrice===105&&c.s.stopResult?.fillPrice===105&&c.s.stopLimitResult?.activationPrice===105&&c.s.stopLimitResult?.fillPrice===null&&c.s.stopLimitResult?.status==='activatedLimit';
 return {ok:!!ok,message:"Виконайте показані дії навчальної моделі."}}
 };
}

const studyPlates={"T02": {"src": "./img/img-3513f1eede1d4d4bdc33.webp", "width": 1448, "height": 814, "viewBox": [0, 0, 1448, 814], "prompt": "Натисніть на синій бар", "hint": "Риска ліворуч показує відкриття, праворуч закриття. Кінці лінії показують максимум і мінімум.", "feedback": "Тепер змінимо вигляд тієї самої свічки на графіку.", "asset": "course-terminal-uk.webp", "hotspot": {"x": 205, "y": 185, "w": 255, "h": 510, "label": "Натисніть на синій бар", "id": "authorSchemeT02"}}, "T04": {"src": "./img/img-b1a664b66ac696dda429.webp", "width": 1600, "height": 900, "viewBox": [0, 20, 1600, 600], "prompt": "Натисніть на групу з більшим обсягом", "hint": "Порівнюємо стовпчики за однакові інтервали. Що вищий стовпчик, то більше акцій змінило власника.", "feedback": "На графіку стовпчик стоїть під своєю свічкою.", "asset": "course-volume-uk.webp", "hotspot": {"x": 855, "y": 250, "w": 685, "h": 270, "label": "Натисніть на групу з більшим обсягом", "id": "authorSchemeT04"}, "mobile": {"prompt": "Натисніть на групу з більшим обсягом", "hint": "Порівнюємо стовпчики за однакові інтервали. Що вищий стовпчик, то більше акцій змінило власника.", "feedback": "На графіку стовпчик стоїть під своєю свічкою.", "asset": "course-volume-uk.webp", "src": "./img/img-14346725c2befcc1fa08.webp", "width": 800, "height": 870, "viewBox": [0, 0, 800, 870], "hotspot": {"x": 55, "y": 550, "w": 685, "h": 270, "label": "Натисніть на групу з більшим обсягом", "id": "authorSchemeT04"}}}, "T10": {"src": "./img/img-6fa24692346334d03c86.webp", "width": 1600, "height": 900, "viewBox": [0, 0, 1600, 900], "prompt": "Знайдіть великий обсяг при слабкому русі", "hint": "В одному прикладі обсяг високий, але ціна майже не просувається. В іншому зростають і обсяг, і ціна.", "feedback": "Порівняємо обсяг і розмах двох реальних свічок.", "asset": "course-wyckoff-uk.webp", "hotspot": {"x": 30, "y": 120, "w": 745, "h": 645, "label": "Знайдіть великий обсяг при слабкому русі", "id": "authorSchemeT10"}, "mobile": {"prompt": "Знайдіть великий обсяг при слабкому русі", "hint": "В одному прикладі обсяг високий, але ціна майже не просувається. В іншому зростають і обсяг, і ціна.", "feedback": "Порівняємо обсяг і розмах двох реальних свічок.", "asset": "course-wyckoff-uk.webp", "src": "./img/img-c7826e052709d31c7d0e.webp", "width": 800, "height": 1330, "viewBox": [0, 0, 800, 1330], "hotspot": {"x": 30, "y": 4, "w": 745, "h": 640, "label": "Знайдіть великий обсяг при слабкому русі", "id": "authorSchemeT10"}}}, "B01": {"src": "./img/img-81ac33c36ca188e4c7cd.webp", "width": 1600, "height": 900, "viewBox": [1050, 65, 550, 790], "prompt": "Натисніть на стрілку зростання", "hint": "Купівлю називають довгою позицією, або лонгом. Зростання ціни йде їй на користь. У короткої позиції все навпаки.", "feedback": "Buy відкриває купівлю. Пізніше спробуємо Sell.", "asset": "course-spredlotlongshort-uk.webp", "hotspot": {"x": 1080, "y": 190, "w": 475, "h": 310, "label": "Натисніть на стрілку зростання", "id": "authorSchemeB01"}}, "T21": {"src": "./img/img-ff5094c77cf08750a535.webp", "width": 1600, "height": 900, "viewBox": [610, 100, 990, 625], "prompt": "Натисніть на червоний пунктир стопа", "hint": "Стоп ставимо нижче мінімуму відкату. У нашому прикладі TSLA вхід буде після підтвердження зростання.", "feedback": "Перевіримо, де поставити стоп на графіку TSLA.", "asset": "course-howtoleave-uk.webp", "hotspot": {"x": 900, "y": 480, "w": 675, "h": 105, "label": "Натисніть на червоний пунктир стопа", "id": "authorSchemeT21"}}, "T27": {"src": "./img/img-40d921661fd144cc4a0e.webp", "width": 1991, "height": 790, "viewBox": [0, 0, 1991, 790], "prompt": "Натисніть «План і факт»", "hint": "Порівняйте заплановані умови угоди з її фактичним виконанням.", "feedback": "Перевіримо виконання в журналі.", "asset": "course-tradingjournal-part1-uk.webp", "hotspot": {"x": 575, "y": 145, "w": 465, "h": 400, "label": "Натисніть «План і факт»", "id": "authorSchemeT27"}}};
Object.assign(studyPlates.T21.hotspot,{y:491,h:74});
studyPlates.T21.viewBox=[610,97,990,610];
// The journal is a complete workflow, not an isolated Plan/Fact panel.
studyPlates.T27.viewBox=[0,0,1991,790];
Object.assign(studyPlates.T27.hotspot,{x:550,y:115,w:450,h:445});
studyPlates.T27.mobile={...studyPlates.T27,viewBox:[500,90,570,510]};
function courseSequence(c,raw){
 const spec=studyPlates[c.step.id];if(!spec)return raw;
 const id=spec.hotspot.id;
 return [{key:id,kind:'action',teach:true,prompt:spec.prompt,hint:spec.hint,target:'#'+id,feedback:spec.feedback,done:q=>q.trace.some(e=>e.type==='scheme'&&e.id===id)},...raw]
}
function createMicroEngine(bridge){
 const C=()=>bridge.ctx(),S=()=>C().s,resolve=(x,c=C())=>typeof x==='function'?x(c):x;
 const defs=()=>({...((typeof EARLY_GUIDES!=='undefined')?EARLY_GUIDES:{}),...((typeof MIDDLE_GUIDES!=='undefined')?MIDDLE_GUIDES:{}),...((typeof LATE_GUIDES!=='undefined')?LATE_GUIDES:{}),...(bridge.extraGuides||{})});
 const plan=()=>{try{return courseSequence(C(),defs()[C().step.id]?.(C())||[])}catch(e){S().microError=e.message;return []}};
 const doneKeys=()=>S().microDone??(S().microDone=[]);
 const current=()=>plan().find(x=>!doneKeys().includes(x.key))||null;
 const pending=()=>S().microPending||null;
 const skipPending=()=>S().microSkipPending||null;
 const markPoints=m=>(resolve(m?.mark?.points)||[]).map(p=>{const bar=C().bar(C().tf,resolve(p.date)),price=resolve(p.price);return {index:bar?.end,price,date:resolve(p.date)}});
 const complexMark=m=>m?.kind==='mark'&&(markPoints(m).length>1||m.teach===false);
 const canSkip=(m=current())=>!!(m&&(m.kind==='field'||complexMark(m)));
 const skipMark=m=>{const pts=markPoints(m);if(!pts.length||pts.some(p=>!Number.isFinite(p.index)||p.index>C().cutoff||!Number.isFinite(p.price)||!C().view.some(b=>b.end===p.index)))return null;
  const a=pts[0],b=pts[1];return m.mark.kind==='level'?{kind:'level',price:a.price}:{kind:m.mark.kind,a:{index:a.index,price:a.price},b:{index:b.index,price:b.price}}};
 function canonical(m){const w=expected(m);if(['number','string'].includes(typeof w)&&equal(w,w,m))return w;
  for(const x of Array.isArray(w)?w:[]){if(equal(x,w,m))return x}
  for(const o of opts(m)){if(equal(o.value,w,m))return o.value}
 }
 function beginSkip(){
  const m=current();if(!canSkip(m)||pending()||skipPending())return false;
  if(complexMark(m)){
   const mark=skipMark(m);if(!mark){fail("Потрібні точки мають бути видимі на графіку.");return false}
   const pts=markPoints(m),labels=pts.map(p=>p.date.replace('T',' ')+' · '+Number(p.price).toLocaleString('uk-UA',{maximumFractionDigits:4})).join(' → ');
   S().microSkipPending={type:'mark',topic:C().step.id,key:m.key,mark,explanation:"На графіку показано розмітку: "+labels+'.',at:Date.now()};
  }else{
   const want=canonical(m);if(!['number','string'].includes(typeof want)||typeof want==='number'&&!Number.isFinite(want)){fail("Не вдалося перевірити варіант розбору.");return false}
   const label=opts(m).find(o=>String(o.value)===String(want))?.label??(typeof want==='number'?want.toLocaleString('uk-UA',{maximumFractionDigits:6}):want);
   const explanation=("Відповідь: "+label+'. ')+(resolve(m.skipExplain)||resolve(m.feedback)||m.hint||'');
   S().microSkipPending={type:'field',topic:C().step.id,key:m.key,field:m.field,value:typeof want==='number'?String(want):want,explanation,at:Date.now()};
  }
  S().microNotice='';bridge.save();bridge.refresh();return true;
 }
 function finishSkip(){
  const p=skipPending(),m=current();if(!p||!canSkip(m)||p.key!==m.key||p.topic!==C().step.id)return false;
  if(p.type==='mark'){
   const mark=skipMark(m);if(!mark||JSON.stringify(mark)!==JSON.stringify(p.mark)||!bridge.addDemonstratedMark(mark))return false;
  }else{
   if(!equal(p.value,expected(m),m))return false;
   storeField(m,p.value);bridge.commit({type:'input',key:m.field,value:p.value,source:'demonstration',learningSkip:true});
  }
  bridge.recordSkip(p);if(!doneKeys().includes(p.key))doneKeys().push(p.key);
  S().microSkipPending=null;S().microAnswer='';S().microNotice='';S().microMark=null;bridge.save();bridge.refresh();return true;
 }
 const target=m=>resolve(m?.target);
 const expected=m=>resolve(m?.expected);
 const opts=m=>{
  const supplied=resolve(m?.options)||[];if(supplied.length||!m||!['field','sltp'].includes(m.kind))return supplied;
  const want=expected(m);if(typeof want!=='number'||!Number.isFinite(want))return [];
  const decimals=Math.max(0,Math.min(6,((String(want).split('.')[1]||'').length))),scale=10**decimals;
  const delta=Math.max(1/scale,Math.round(Math.abs(want)*.1*scale)/scale);
  const values=[want,Math.round((want+delta)*scale)/scale,Math.round((want+2*delta)*scale)/scale,Math.round((want- delta)*scale)/scale].filter(v=>Number.isFinite(v)&&(want<0||v>=0));
  while(values.length<4)values.push(Math.round((want+delta*(values.length+1))*scale)/scale);
  const unique=[...new Set(values)];const offset=Array.from(m.key).reduce((n,c)=>n+c.charCodeAt(0),0)%unique.length;
  return [...unique.slice(offset),...unique.slice(0,offset)].map(v=>({value:String(v),label:v.toLocaleString('uk-UA',{maximumFractionDigits:6})}));
 };
 const equal=(a,b,m)=>{if(m.accept)return !!m.accept(C(),a);if(Array.isArray(b))return b.some(x=>String(x)===String(a));if(typeof b==='number'){let n=Number(String(a).replace(/\s/g,'').replace(',','.'));return a!==''&&Number.isFinite(n)&&Math.abs(n-b)<= (m.precision!==undefined?Math.pow(10,-m.precision)*.001:Math.max(.00001,Math.abs(b)*1e-8))}return String(a)===String(b)};
 function storeField(m,v){const c=C();if(!m.field)return;const b=c.s.form[m.field];if(m.multiple)c.s.form[m.field]=[...new Set([...(Array.isArray(b)?b:[]),v])];else c.s.form[m.field]=v;}
 function complete(m,answer){
  if(!m||pending()||skipPending()||doneKeys().includes(m.key))return;
  if(m.field&&answer!==undefined)storeField(m,answer);
  S().microPending={key:m.key,prompt:m.prompt,hint:m.feedback||"Правильно. Натисніть «Далі».",optional:false};S().microMark=null;
  bridge.save();
  // Progress is committed once by the shared feedback timer, including modal actions.
 }
 function advancePending(redraw=true){const p=pending();if(!p)return false;if(!doneKeys().includes(p.key))doneKeys().push(p.key);S().microPending=null;S().microAnswer='';S().microNotice='';S().microMark=null;bridge.save();if(redraw)bridge.refresh();return true}
 function fail(msg){S().microNotice=msg||"Спробуйте ще раз. Подивіться підказку.";bridge.save();bridge.guide()}
 function handlePin(e,m=current()){
  if(!m||m.kind!=='capture'||pending())return;
  const value=e.barId||C().selected();if(!value)return;const want=expected(m);if(want!==undefined&&!equal(value,want,m)){fail((C().mode==='bars'?"Вибрано інший бар. ":"Вибрано іншу свічку. ")+(m.hint||''));return}
  storeField(m,value);bridge.commit({type:'capture',key:m.field,barId:value});complete(m);
 }
 function handleEvent(e,m=current()){
  if(!m||pending()||doneKeys().includes(m.key))return;
  if(m.kind==='capture'&&e.type==='pin'){handlePin(e,m);return}
  if(m.kind==='action'||m.kind==='custom'){
   // A guide completion always follows a real terminal event or committed custom action.
   let pass=false;try{pass=m.done?!!m.done(C()):eventMatches(m,e)}catch{}
   if(pass)complete(m,m.field?expected(m):undefined);
  }
 }
 function eventMatches(m,e){const t=target(m);if(!t)return false;if(t==='#buy')return e.type==='buy';if(t==='#sell')return e.type==='sell';if(t==='#next1'||t==='#next7')return e.type==='advance';if(t==='#bars'||t==='#candles')return e.type==='mode'&&e.mode===t.slice(1);if(t==='#undo')return e.type==='undo';if(t==='#fx')return e.type==='modalOpen'&&e.modal==='indicator';if(t==='#journalBtn')return e.type==='journal';if(t==='#modalClose')return e.type==='modalClose';if(t.includes('data-tf='))return e.type==='tf';if(t.includes('data-mark='))return e.type==='tool';if(t.includes('zoom'))return e.type==='zoom';return false}
 function submit(){
  if(pending()||skipPending())return
  const m=current();if(!m){bridge.validate();return}
  if(m.kind==='field'){
   const raw=S().microAnswer??'',want=expected(m),v=typeof want==='number'?Number(String(raw).replace(/\s/g,'').replace(',','.')):raw;
   if(raw===''||!equal(raw,want,m)){
 const clues={failedDecision:"Якщо ціна закрилася під зоною, покупці її не втримали.",volRelation:"Перше число стосується зупинки, друге повторного підходу.",decision2:"Усередині діапазону ще немає виходу за його межу.",decision3:"Вихід уже є. Чи повернулася ціна до межі?",decision4:"Після повернення перевірте, чи відновився рух.",decision5:"Порівняйте напрямок пробою та руху після відкату.",direction:C().step.id==='T15'?"Перевірте, чи залишився відкат нижче попередньої підтримки та чи оновився мінімум.":"Порівняйте закриття до та після повернення до 296,14.",reason:m.hint.includes('15.12')?"Відкат видно на графіку. Порівняйте його вершину 387,39 з рівнем 391,66.":"Порівняйте мінімуми й закриття трьох останніх денних свічок: вони зростають. Чи був відкат до рівня?",marketAverage:"За найкращою ціною куплено лише 4 одиниці. Врахуйте ціну решти чотирьох.",limitRest:"Від 8 одиниць відніміть обсяг купівлі за 100,10.",stopLimitReview:"Активація створює лімітну заявку. Чи з’являлася після цього Ask не вище 103?",structure:"Якщо і вершини, і западини піднімаються, ціна рухається вгору.",comparison:C().step.id==='T06'?"Порівняйте довжини рухів за вертикаллю. Чи дійшов відкат до початку зростання?":"Висота стовпчика показує обсяг. Відстань від мінімуму до максимуму показує розмах свічки.",hypothesis:"Великий обсяг і менший розмах вказують на зустрічну пропозицію. Перевіримо реакцію ціни за нового зростання.",nextCheck:"Одна зелена свічка не показує, чи утрималася ціна вище максимуму.",changedFields:"Період задає кількість закриттів для розрахунку середньої. Історичні ціни залишаються незмінними.",process:"Порівняйте фактичну ціну виходу зі стопом у плані.",observation:"Спочатку порівняйте закриття з рівнем. Потім порівняйте висоту останніх стовпчиків обсягу.",budget:"Ліміт має покривати весь розрахунковий збиток з комісіями.",stopId:"При купівлі стоп має бути нижче мінімуму тесту.",targetId:"Потрібна вершина вище входу. Знайдіть її ліворуч на графіку."};
 fail((clues[m.key]||clues[m.field]||m.hint||"Звірте відповідь із графіком.")+" Спробуйте ще раз.");return}
   storeField(m,typeof want==='number'?String(v):v);bridge.commit({type:'input',key:m.field,value:typeof want==='number'?String(v):v});complete(m);bridge.refresh();
  } else if(m.kind==='custom'){bridge.custom(m.action,m)}
  else if(m.kind==='sltp'){
   const raw=S().microAnswer??'',want=expected(m);if(raw===''||!equal(raw,want,m)){fail("Перевірте ціну за збереженим планом.");return}
   S().microSLTP??={};S().microSLTP[m.field]=Number(String(raw).replace(',','.'));
   if(S().microSLTP.stop!=null&&S().microSLTP.target!=null){if(!bridge.sltp(S().microSLTP.stop,S().microSLTP.target)){fail("Перевірте вибрану позицію та план.");return}}
   complete(m);bridge.refresh()
  }
 }
 function markPoint(m,bar,clickPrice,x,y,meta){
  const points=resolve(m.mark?.points)||[];let progress=S().microMark;if(!progress||progress.key!==m.key)progress=S().microMark={key:m.key,points:[]};
  const at=progress.points.length,p=points[at];if(!p){fail("Виберіть позначену точку.");return}
  const frame=C().bar(C().tf,resolve(p.date)),index=frame?.end;if(!frame){fail("Потрібна точка поза поточним графіком. Поверніть початковий масштаб.");return}
  const px=resolve(p.price),span=meta.hi-meta.lo,tol=Math.max(.0001,span*.055),visible=C().view.findIndex(b=>b.end===index);
  if(visible<0||Math.abs(bar.end-index)>0||Math.abs(clickPrice-px)>tol){fail(m.teach?"Натисніть на помаранчеву точку.":"Перевірте вибраний екстремум і ціну.");return}
  progress.points.push({index,price:px});bridge.save();
  if(progress.points.length===points.length){
   const a=progress.points[0],b=progress.points[1],mark=m.mark.kind==='level'?{kind:'level',price:a.price}:{kind:m.mark.kind,a,b};
   if(bridge.addMark(mark)){complete(m);bridge.refresh()}
  } else bridge.refresh()
 }
 function chartHit(bar,clickPrice,x,y,meta){const m=current();if(skipPending())return true;if(!m||pending())return false;
  if(m.kind==='sltp'&&m.teach){const want=expected(m),tol=(meta.hi-meta.lo)*15/Math.max(1,meta.bot-meta.top);
   if(y<meta.top||y>meta.bot||Math.abs(clickPrice-want)>tol){fail("Натисніть на помаранчевий рівень на графіку.");return true}
   S().microAnswer=String(want);bridge.save();submit();return true
  }
  if(m.kind==='mark'){markPoint(m,bar,clickPrice,x,y,meta);return true}
  if(m.kind==='axis'){const t=target(m),ok=t==='timeAxis'?y>=meta.volBot&&y<=meta.height:t==='priceAxis'?x>=meta.right-5&&x<=meta.svgWidth&&y>=meta.top&&y<=meta.bot:false;if(ok){bridge.commit({type:'axis',axis:t});complete(m);bridge.refresh()}else fail("Натисніть на виділену шкалу.");return true}
  return false;
 }
 function overlay(meta){
  const m=current();if(!m||pending()||skipPending())return null;let targetDate=null,price=null;
  if(m.kind==='sltp'&&m.teach){const v=expected(m);return Number.isFinite(v)?{level:true,price:v,label:(m.field==='stop'?"Стоп-лос ":"Тейк-профіт ")+Number(v).toLocaleString('uk-UA',{minimumFractionDigits:2,maximumFractionDigits:4})}:null}
  if(m.kind==='capture'&&m.teach)targetDate=target(m)||expected(m);
  if(m.kind==='mark'&&m.teach){const points=resolve(m.mark?.points)||[],p=points[S().microMark?.key===m.key?S().microMark.points.length:0];if(p){targetDate=resolve(p.date);price=resolve(p.price)}}
  if(m.kind==='axis')return {axis:target(m)};
  if(!targetDate)return null;let frame=C().bar(C().tf,targetDate),i=C().view.findIndex(b=>b.end===frame?.end);if(i<0)return null;if(C().step.id==='T06')price=C().view[i].row[3];return {index:i,price,label:(C().step.id==='T06'?"Мінімум":resolve(m.label))||({'n18-stop':"Зупинка",'n19-break':"Пробій",'n20-pivot':'Тест'}[m.key])||(m.kind==='mark'?'Точка':C().mode==='bars'?'Бар':"Свічка")}
 }
 function allow(e){
  if(pending()||skipPending())return false;const m=current();if(!m)return false;if(typeof target(m)==='string'&&target(m).includes('Scheme'))return false;
  if(['buy','sell','advance','close','sltp'].includes(e.type)){
   if(m.kind==='sltp')return e.type==='sltp';
   if(m.kind!=='action')return false;
   const t=target(m)||'';
   if(e.type==='buy')return t==='#buy';if(e.type==='sell')return t==='#sell';if(e.type==='advance')return ['#next1','#next7'].includes(t);if(e.type==='close')return t==='#close'||t.includes('data-close');if(e.type==='sltp')return t.includes('data-sl');
  }
  // Other state-changing actions are only accepted for current microstep.
  if(e.type==='mode')return m.kind==='action'&&target(m)==='#'+e.mode;
  if(e.type==='tf')return m.kind==='action'&&String(target(m)).includes('data-tf');
  if(e.type==='zoom')return m.kind==='action'&&String(target(m)).includes('zoom');
  if(e.type==='indicator')return m.kind==='action'&&(String(target(m)).includes('ind')||String(target(m)).includes('period')||target(m)==='#fx');
  if(e.type==='mark')return m.kind==='mark';
  if(e.type==='undo')return m.kind==='action'&&target(m)==='#undo';
  return true;
 }
 function info(){const m=current(),p=pending(),sk=skipPending();if(sk)return {prompt:"Розбір відповіді",hint:sk.explanation+"",ready:true,key:sk.key,skipped:true};if(p)return {prompt:"Чудово!",hint:p.hint,ready:true,key:p.key};if(!m)return {prompt:"Завдання готове до перевірки",hint:"Звіримо всі виконані дії.",ready:true};let prompt=m.prompt,hint=S().microNotice||m.hint||'';if(m.kind==='mark'&&S().microMark?.key===m.key&&S().microMark.points.length){const pts=resolve(m.mark?.points)||[],a=pts[0],b=pts[S().microMark.points.length];prompt=m.mark?.kind==='zone'?(b?.price>=a?.price?"Позначте верхню межу зони":"Позначте нижню межу зони"):"Натисніть на другу позначену точку";hint=m.mark?.kind==='zone'&&a?.date===b?.date?"Друга точка на тій самій свічці. Першу вже позначено.":"Першу точку вже позначено на графіку."}
 return {prompt,hint,m,ready:['field','custom','sltp'].includes(m.kind),error:!!S().microNotice}}
 return {plan,current,pending,skipPending,canSkip,beginSkip,finishSkip,expected,target,opts,complete,advancePending,handleEvent,submit,allow,chartHit,overlay,info,fail};
}
