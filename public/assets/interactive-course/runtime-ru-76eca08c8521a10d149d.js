// V10.1 compact guided sequence, preserving a verifiable action and one new idea per microstep.
const EARLY_GUIDES=(()=>{
 const A=['2020-04-24T11:00','2020-04-24T11:05','2020-04-24T11:10'],P=['2018-03-02','2018-03-13','2018-03-15'],D=['2022-01-24','2022-01-26','2022-01-28','2022-02-02'],B=['2021-08-30','2021-08-31'],F=['2020-01-02','2020-01-07','2020-01-08'];
 const row=(c,tf,d)=>c.bar(tf,d).row,p=(date,price)=>({date,price}),trace=(c,fn)=>c.trace.some(fn);
 const opts=(...a)=>a.map(([value,label])=>({value,label}));
 const capture=(key,field,prompt,hint,expected,teach=false,accept)=>({key,kind:'capture',field,prompt,hint,expected,teach,...(teach?{target:expected}:{}),...(accept?{accept}:{})});
 const FIELD_FEEDBACK={
  structure:'Вторая вершина выше первой, вторая впадина тоже выше. На этом участке структура восходящая.',
  comparison:{IMPULSE_LONGER_NO_BREAK:'Цена выросла на 15,54 USD, затем снизилась на 5,94 USD. Минимум 274,44 выше 264,84. Это наблюдение, не гарантия продолжения.',SECOND_HIGHER_VOLUME_SMALLER_MOVE:'У второго дня объём выше, но размах свечи и движение цены меньше. Сопоставляем усилие и результат, а не предсказываем цену.'},
  observation:'Максимум последней свечи выше проведённого уровня, закрытие ниже, объём вырос. Удержание выше уровня не подтверждено.',
  hypothesis:'OHLCV описывает цены и объём, а не мотивы участников. Встречное предложение здесь остаётся гипотезой.',
  nextCheck:'При новом росте проверяем не только пробой прошлого максимума, но и удержание выше него.',
  changedFields:'Период меняет число закрытий в расчёте и линию MA. Цены этой свечи остаются прежними.'
 };
 const field=(key,prompt,hint,expected,options)=>({key,kind:'field',field:key,prompt,hint,expected,options,teach:false,feedback:typeof FIELD_FEEDBACK[key]==='object'?FIELD_FEEDBACK[key][expected]:FIELD_FEEDBACK[key]});
 const act=(key,prompt,hint,target,done,expected)=>({key,kind:'action',prompt,hint,target,done,teach:true,...(expected!==undefined?{expected}:{})});
 const mark=(key,prompt,hint,kind,points)=>({key,kind:'mark',prompt,hint,teach:true,target:'[data-mark="'+kind+'"]',mark:{kind,points}});
 const readout=(key,prompt,hint,expected)=>({key,kind:'readout',field:key,prompt,hint,expected,target:'#readout-'+key,teach:true});
 return {
 T01:c=>[
  capture('find','barId','Найдите свечу 24 апреля, 11:00','M5 означает пять минут. В строке цен видно время открытия. IEX поставляет котировки.',A[0],true),

 ],
 T02:c=>[
  act('bars','Переключите выбранную свечу 11:00 на бар','Те же четыре цены, но другая форма: слева открытие, справа закрытие.','#bars',c=>c.mode==='bars'&&trace(c,e=>e.type==='mode'&&e.mode==='bars'&&e.barId===A[0])),
  capture('sameBar','sameBarId','Сверьте цены бара 11:00','Нажмите на бар. Сравните высоту левой и правой засечек с открытием и закрытием в строке цен.',A[0],true)
 ],
 T03:c=>[

  act('M15','Переключите период на M15','Свечи 11:00, 11:05 и 11:10 составляют одну 15-минутную свечу. Сравните начало и конец интервала.','[data-tf="M15"]',c=>c.tf==='M15'),
  capture('parent','parentId','Найдите свечу M15 с началом 11:00','Открытие берём у первой свечи, закрытие у последней. Для максимума и минимума смотрим все три.',A[0],true)
 ],
 T04:c=>{const peak=A.map(d=>row(c,'M5',d)).reduce((a,b)=>a[5]>b[5]?a:b)[0];return [

  capture('peak','peakId','Нажмите свечу с наибольшим объёмом','Снова M5. Сравните высоту трёх выделенных столбиков под свечами.',peak,true)
 ]},
 T05:c=>[
  ...(c.s.structureLessonVersion===2?[act('schemeTrend','Нажмите вторую вершину на схеме','На вершине рост сменяется снижением. При снижении и вершины, и впадины всё ниже. При росте всё выше.','#uspSchemeTrend',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeTrend'))]:[]),
  capture('high1','high1','Найдите первую вершину','Найдите максимум 26 января. После него цена снизилась.',D[1],true),
  capture('high2','high2','Нажмите вторую вершину','Найдите максимум 2 февраля. После него цена снова снизилась. Сравните обе вершины.',D[3],true),
  mark('line','Соедините две впадины линией','Во впадине снижение сменяется ростом. Начните с первого минимума.','trend',[p(D[0],row(c,'D1',D[0])[3]),p(D[2],row(c,'D1',D[2])[3])]),
  field('structure','Как направлена отмеченная структура?','Сравните две отмеченные вершины и две впадины.','1',opts(['1','Рост'],['-1','Снижение'],['0','Без направления']))
 ],
 T06:c=>[
  capture('low2','low2','Отметьте минимум отката 15 марта','Сплошная линия показывает рост от минимума 2 марта до вершины 13 марта. Пунктир показывает откат. Нажмите на нижнюю тень последней свечи.',P[2],true),
  field('comparison','Сравните импульс и откат','Сравните рост от 264,84 до 280,38 и снижение до 274,44. Дошла ли цена до начала роста?','IMPULSE_LONGER_NO_BREAK',opts(['IMPULSE_LONGER_NO_BREAK','Импульс больше, первый минимум не пробит'],['PULLBACK_LONGER','Откат больше импульса'],['BROKE_FIRST','Первый минимум пробит']))
 ],
 T07:c=>{const f=c.fixtures.R,ls=f.visits.support,us=f.visits.resistance;const alternative=side=>(ctx,v)=>side.slice(1).some(x=>x.id===v);return[
  ...(c.s.rangeLessonVersion===2?[act('schemeFlat','Нажмите повторное касание поддержки','Цена возвращается вверх от поддержки и вниз от сопротивления.','#uspSchemeFlat',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeFlat'))]:[]),
  mark('lower','Проведите нижнюю границу диапазона','Поддержкой называют область, откуда цена возвращается вверх.','level',[p(ls[0].id,ls[0].price)]),
  capture('lower2','lowerTouchIds','Найдите ещё один подход к поддержке','Найдите 15 августа: цена снова пришла в область поддержки и отскочила вверх.',ls[1].id,true,alternative(ls)),
  mark('upper','Проведите верхнюю границу диапазона','У сопротивления рост встречает обратное движение.','level',[p(us[0].id,us[0].price)]),
  capture('upper2','upperTouchIds','Найдите ещё один подход к сопротивлению','Найдите 13 августа: цена вернулась в область сопротивления, затем снизилась.',us[1].id,true,alternative(us))
 ]},
 T08:c=>{
  if(![2,3].includes(c.s.uspLessonVersion)){const f=c.fixtures.U,o=f.origin;return[
   mark('old','Отметьте прежний экстремум','Горизонталь показывает прежний максимум.','level',[p(f.priorExtreme.date,f.priorExtreme.price)]),
   capture('break','breakId','Найдите первый бар обновления','Сравните его максимум с проведённой линией.',f.breakId,false),
   mark('origin','Обведите основание импульса','УСП обозначает зону начала движения, которое обновило экстремум.','zone',[p(o.start,o.low),p(o.end,o.high)])
  ]}
  const f=c.fixtures.U2,o=f.origin;return[
   act('schemeOrigin','Нажмите последний УСП на схеме','Уровень смены приоритета (УСП) показывает зону начала движения, обновившего вершину или впадину. Найдите синюю зону, откуда цена пошла к новому минимуму.','#uspSchemeOrigin',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeOrigin')),
   act('schemeRetest','Нажмите место проверки возврата','Цена пробила зону и вернулась к ней. Проверяем удержание цены над зоной.','#uspSchemeRetest',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeRetest')),
   mark('origin','Найдите УСП на реальном SPY','12 мая началась волна вниз, обновившая минимум 4 мая. Обведите полный диапазон свечи 12 мая.','zone',[p(o.start,o.low),p(o.end,o.high)]),
   capture('break','breakId','Найдите первый пробой зоны вверх','После минимума 14 мая найдите первую свечу, закрывшуюся выше зоны.',f.breakId,true),
   capture('return','retestId','Найдите последний возврат к УСП','После вершины 20 мая ищите последний тест зоны с закрытием выше неё. Минимум 22 мая выше минимума 14 мая.',f.retest.date,true),
   capture('confirmation','confirmationId','Найдите новый максимум после возврата','Какая первая свеча после теста обновила вершину 20 мая? Так проверяем новую восходящую структуру.',f.postHighId,true),
   ...(c.s.uspLessonVersion===3?[
    {key:'counterexample',kind:'custom',action:'usp-counterexample',target:'#next',teach:true,prompt:'Сравните с другим пробоем УСП',hint:'Сейчас цена удержалась выше зоны. Откройте второй пример SPY и проверьте, удержалась ли она там.',done:c=>!!c.s.positiveUSP&&c.cutoff===c.fixtures.U2_FAIL.cutoffM5},
    {...field('failedDecision','Что делать, если зона не удержалась?','Круг отмечает закрытие над зоной. Ромб показывает следующее закрытие под ней. Сохранился ли новый приоритет?','WAIT',opts(['BUY','Покупать сразу после пробоя'],['WAIT','Пересмотреть приоритет, не покупать'])),feedback:'После первого закрытия выше УСП следующая свеча закрылась ниже зоны. Удержание не подтверждено; вход в покупку не открываем.'}
   ]:[])
  ]
 },
 T09:c=>[

  mark('line','Проведите уровень прошлого максимума','Берём максимум за 12 предыдущих сессий. Последнюю свечу пока не учитываем.','level',[p(F[0],row(c,'D1',F[0])[2])]),
  field('observation','Что видно на последней свече?','Сравните максимум и закрытие с линией, затем объём с предыдущим днём.','RETURN_VOLUME_UP',opts(['RETURN_VOLUME_UP','Выход и возврат, объём вырос'],['RETURN_VOLUME_DOWN','Выход и возврат, объём снизился'],['HELD_ABOVE','Удержание выше уровня']))
 ],
 T10:c=>[
  capture('first','pin1','Выберите предпоследнюю дневную свечу','Усилие оцениваем по объёму, результат по разнице между максимумом и минимумом свечи.',B[0],true),
  capture('second','pin2','Нажмите вторую дневную свечу','Сравните объём и размах последней свечи с предыдущей.',B[1],true),
  field('comparison','На какой свече больше усилие и меньше результат?','Первый день выделен синим, второй оранжевым. Сравните объём и размах свечей.','SECOND_HIGHER_VOLUME_SMALLER_MOVE',opts(['SECOND_HIGHER_VOLUME_SMALLER_MOVE','На второй'],['FIRST_HIGHER_VOLUME_SMALLER_MOVE','На первой'],['SAME','Обе одинаковы']))
 ],
 T11:c=>[
  field('hypothesis','Что подсказывает высокий объём при слабом движении?','Сравните две выделенные свечи: объём вырос, а размах уменьшился.', 'hypothesis',opts(['fact','Покупатели усилили рост'],['hypothesis','Возможно встречное предложение'],['unverifiable','Объём снизился'])),
  field('nextCheck','Что проверите при новом росте?','Выберите проверку реакции на прежний максимум.','break_and_hold_H1',opts(['break_and_hold_H1','Пробой максимума и удержание выше'],['green','Только зелёную свечу'],['volume','Только рост объёма']))
 ],
 T12:c=>[
  act('open','Откройте список индикаторов','Нажмите ƒx. Сейчас на графике только цена и объём.','#fx',c=>c.trace.at(-1)?.type==='modalOpen'&&c.trace.at(-1)?.modal==='indicator'&&!c.s.ind.ma.enabled),
  act('enableMA','Добавьте скользящую среднюю MA(10)','Поставьте галочку рядом с MA.','[data-ind="ma"]',c=>c.s.ind.ma.enabled&&c.s.ind.ma.period===10&&c.trace.at(-1)?.type==='indicator'&&c.trace.at(-1)?.id==='ma'&&c.trace.at(-1)?.enabled),
  act('observeMA','Закройте список и посмотрите на MA(10)','На графике появилась линия MA(10), средняя цена за 10 свечей.','#modalClose',c=>c.trace.at(-1)?.type==='modalClose'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===10),
  act('reopenMA','Откройте настройки MA ещё раз','Теперь изменим период и сравним две средние.','#fx',c=>c.trace.at(-1)?.type==='modalOpen'&&c.trace.at(-1)?.modal==='indicator'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===10),
  act('period','Установите период MA: 20','В строке MA замените 10 на 20.','[data-period="ma"]',c=>c.s.ind.ma.enabled&&c.s.ind.ma.period===20&&c.trace.at(-1)?.type==='indicator'&&c.trace.at(-1)?.id==='ma'&&c.trace.at(-1)?.period===20,20),
  act('close','Закройте список индикаторов','Сравните MA(20) с прежней линией MA(10).','#modalClose',c=>c.trace.at(-1)?.type==='modalClose'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===20),
  field('changedFields','Что изменилось при смене периода MA?','Сравните линию и цены той же свечи.','window_ma',opts(['window_ma','Окно расчёта и линия MA'],['ohlc','Цены OHLC'],['all','И OHLC, и линия'],['none','Ничего']))
 ]
 };
})();

// Exact author-owned teaching diagrams. They are schematic, not IEX quotations.
const MIDDLE_WYCKOFF_SRC='./img/img-5d86595a9cf6bb271422.webp';
const MIDDLE_TOUCH_SRC='./img/img-ca080f0566a97cfdcc7f.png';
const MIDDLE_SCHEME=(ctx,point)=>{
 const boxes={wyckoffScheme1:{x:277,y:369,w:122,h:101,label:'1 · Остановка'},wyckoffScheme2:{x:420,y:320,w:491,h:130,label:'2 · Диапазон'},wyckoffScheme3:{x:889,y:241,w:96,h:99,label:'3 · Пробой'},wyckoffScheme4:{x:1149,y:221,w:112,h:111,label:'4 · Тест'},wyckoffScheme5:{x:1340,y:64,w:236,h:163,label:'5 · Продолжение'},entrySchemeMiss:{x:1280,y:496,w:154,h:151,label:'Откат ниже области'}};
 const h=boxes[point];if(!h)return null;const miss=point==='entrySchemeMiss';
 const crops={wyckoffScheme1:[0,215,680,405],wyckoffScheme2:[305,205,730,420],wyckoffScheme3:[590,125,805,455],wyckoffScheme4:[850,110,745,420],wyckoffScheme5:[860,0,740,420],entrySchemeMiss:[770,95,766,700]};return {src:miss?MIDDLE_TOUCH_SRC:MIDDLE_WYCKOFF_SRC,width:miss?1536:1600,height:miss?864:900,hotspot:{id:point,...h},...(innerWidth<1000?{viewBox:crops[point]}:{})};
};
const mgScheme=(key,id,prompt,hint)=>({key,prompt,hint,kind:'action',target:'#'+id,teach:true,done:c=>mgTrace(c,'scheme',e=>e.id===id)});
/* V10: one action at a time for the verified M04–M05 exercises.
   Uses the unchanged V8 MIDDLE_TASKS validators and real IEX fixtures. */
const mgOpts=(pairs)=>pairs.map(([value,label])=>({value:String(value),label}));
const mgRelation=mgOpts([['-1','Ниже / меньше'],['0','Равно'],['1','Выше / больше']]);
const mgDecision=mgOpts([['WAIT','Подождать'],['PLAN_LONG','Составить план покупки'],['PLAN_SHORT','Составить план продажи'],['SKIP','Пропустить']]);
const mgReason=mgOpts([['NO_TOUCH','Откат был, до уровня не дошёл'],['NO_PULLBACK','Цена сразу пошла дальше без отката'],['OTHER','Откат дошёл до уровня']]);
const mgRatioDecision=mgOpts([['SIZE_CHECK','Перейти к расчёту объёма'],['SKIP','Пропустить']]);
const mgRatioReason=mgOpts([['NONE','Причины пропуска нет'],['TARGET_TOO_CLOSE','До цели недостаточно места'],['OTHER','Иная причина']]);
const mgMoneySign=mgOpts([['-1','Минус'],['0','Ноль'],['1','Плюс']]);
const mgRound=(n,p=2)=>Number(Number(n).toFixed(p));
const mgTrace=(ctx,t,p=()=>true)=>(ctx.s.trace||[]).some(e=>e.type===t&&p(e));
const mgHas=(ctx,field,id,multiple=false)=>multiple?(Array.isArray(ctx.value(field))&&ctx.value(field).includes(id)):ctx.value(field)===id;
const mgCap=(key,field,date,prompt,hint,teach=false,multiple=false)=>({
 key,prompt,hint,kind:'capture',field,expected:date,target:date,teach,multiple,
 done:ctx=>mgHas(ctx,field,date,multiple)
});
const mgFeedback=(key,want)=>{
 const fixed={
 't13-vol':'На повторном тесте объём ниже. Это наблюдение, не доказательство разворота.',
 't13-decision':'До выхода из диапазона ждём: структура ещё не подтверждена.',
 't14-p0-decision':'Пробой есть, но тест ещё не состоялся. Ждём.',
 't14-p1-decision':'Откат виден. Подтверждение продолжения ещё впереди.',
 't14-p2-decision':'Рост возобновился после отката. Составьте план покупки.',
 't17-direction':'Sell получает положительный результат до расходов при снижении цены.',
 't18-net-meaning':'Чистый итог равен P/L за вычетом комиссии за оба исполнения.',
 't19-stop':'324,00 ниже минимума отката 324,03: за ним находится условие выхода.',
 't19-target':'На 328,95 находится ближайшая встречная область. Более далёкая цель не отменяет препятствие.',
 't20-p0-decision':'На первом участке: до цели 4,18, до стопа 0,77. Больше трёх; проверяем риск.',
 't20-p1-decision':'До цели 1,14 при расстоянии до стопа 0,53: меньше трёх. Вход пропускаем.'
 };
 if(key==='t15-side')return want==='PLAN_SHORT'?'Цена осталась ниже прежней поддержки и обновила минимум. Приоритет продажи подтверждён.':'Откат закрылся выше поддержки. Не считаем продажу подтверждённой.';
 if(key.startsWith('t16-a-'))return 'Закрытие и минимум каждой из трёх дневных свечей выше предыдущих. Цена продолжила рост без отката к уровню. Ждём откат.';
 if(key.startsWith('t16-b-'))return 'Откат завершился на 387,39. Намеченная цена входа 391,66 не достигнута.';
 return fixed[key]||'Верно. Нажмите «Дальше».';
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
   ...(ctx.s.middleTeachingVersion===2?[mgScheme('t13-scheme-1','wyckoffScheme1','1. Найдите остановку движения на схеме','Снижение остановилось. Ищем область, в которой цена начала двигаться в диапазоне.'),
   mgScheme('t13-scheme-2','wyckoffScheme2','2. Найдите диапазон на схеме','Цена ходит между границами. Для оценки смотрим и объём, и движение цены.')]:[]),
   mgCap('t13-stop','stopId',stop,'Отметьте свечу остановки снижения','Нажмите выделенную свечу: широкий диапазон цены и повышенный объём.',true),
   mgCap('t13-retry','retestId',retry,'Отметьте повторный подход к области','28 декабря минимум 376,50 выше минимума 22 декабря 374,77. Найдите свечу повторного подхода.',true),
   mgMark('t13-zone','Обведите диапазон','С 22 декабря по 5 января нижняя граница проходит по минимуму 22 декабря, верхняя по максимуму 3 января. Начните с минимума.','zone',mgZone(f.range),c=>midBox(c,f.range),true),
   mgField('t13-vol','volRelation',midSign(b[5]-a[5]),'Объём: '+a[5].toLocaleString('ru-RU')+' → '+b[5].toLocaleString('ru-RU')+'. Как изменился?','Сравните объём при остановке и повторном подходе. Повторный минимум выше первого.',mgRelation),
   mgField('t13-decision','decision','WAIT','Что делать до выхода из диапазона?','Пока ни пробой, ни откат не подтверждены.',mgDecision)
  ];
 },
 T14:ctx=>{const f=midF(ctx,'L1'),p=midCompactPhase(ctx);if(!f||p>=3)return [];const stage=p+3,pause=midEnd(ctx,midStageDate(f,stage)),prefix='t14-p'+p+'-';
  const prompts=['Появился выход из диапазона. Что дальше?','Цена проверила границу. Что делать?','Цена возобновила рост. Какой план?'];
  return [
   ...(p===0&&ctx.s.middleTeachingVersion===2?[
    mgScheme('t14-scheme-3','wyckoffScheme3','3. Найдите пробой диапазона на схеме','Цена прошла верхнюю границу. Теперь ждём возврата к ней.'),
    mgScheme('t14-scheme-4','wyckoffScheme4','4. Найдите тест границы на схеме','Цена откатилась к бывшему сопротивлению. Проверяем реакцию.'),
    mgScheme('t14-scheme-5','wyckoffScheme5','5. Найдите продолжение на схеме','После отката движение возобновилось. В реальном графике ещё предстоит открыть эти свечи.')
   ]:[]),
   mgAction(prefix+'reveal',['Откройте свечи после диапазона',ctx.Core.frameAdvance(ctx.H,'D1',ctx.cutoff,7)<=pause?'Откройте 7 сессий после пробоя':'Проверьте следующую сессию','Откройте свечи после теста'][p],'Нажмите выделенную кнопку. Сравните закрытие с верхней границей диапазона.',c=>c.Core.frameAdvance(c.H,'D1',c.cutoff,7)<=pause?'#next7':'#next1',c=>c.cutoff===pause,true),
   mgField(prefix+'decision','decision'+stage,p===2?'PLAN_LONG':'WAIT',prompts[p],['6 января закрытие 388,01 выше границы 386,425. Пока виден только выход.','10 января минимум 386,28 коснулся границы, закрытие 390,60 осталось выше. Ждём продолжения.','11 января закрытие 395,55 выше предыдущего максимума 393,66. Рост продолжился.'][p],mgDecision)
  ];
 },
 T15:ctx=>{const f=midShortFixture(ctx),strict=ctx.s.shortLessonVersion===2;if(!f)return [];const w=Array.from({length:5},(_,i)=>midStageEvidence(f,i+1)),band=f.support??midRangeLow(f),level=Math.min(...midBand(band)),tol=midMarkTolerance(level,midRangeHigh(f));
  return [

   mgCap('t15-break','breakId',w[2],'Отметьте выход вниз','Ищем закрытие ниже поддержки, затем откат и продолжение снижения.',true),
   mgMark('t15-support','Проведите прежнюю поддержку','Нижняя граница диапазона до выхода.','level',[{date:w[2],price:level}],c=>midLevelIn(c,band,tol),true),
   mgCap('t15-high4','high4',midDay(f.high4??w[3]),'Отметьте вершину отката',strict?'23.03 максимум отката 235,315 остался ниже прежней поддержки 235,75. Нажмите вершину отката.':'10.12 цена вернулась выше прежней поддержки. Сравните максимум и закрытие с проведённой линией.',true),
   mgField('t15-side','direction',strict?'PLAN_SHORT':'WAIT',strict?'Какую сделку искать после отката?':'Что делать с планом продажи?',strict?'Откат остался ниже поддержки 235,75. После него цена обновила минимум. Какое направление подтверждено?':'Цена закрылась выше прежней поддержки. План продажи требует удержания снизу. Ждать нового подтверждения или открывать сделку?',strict?mgOpts([['PLAN_LONG','Искать покупку'],['PLAN_SHORT','Искать продажу'],['WAIT','Направление не определено']]):mgOpts([['PLAN_LONG','Сразу купить'],['PLAN_SHORT','Сразу продать'],['WAIT','Пересмотреть и ждать']]))
  ];
 },
 T16:ctx=>{const p=midCompactPhase(ctx),k=ctx.s.caseOrder?.[p],f=midF(ctx,'N')?.[k];if(!f||p>=2)return [];return [
  ...(p===0&&k==='b'?[mgScheme('t16-scheme-miss','entrySchemeMiss','Сравните два отката на схеме','Слева цена дошла до намеченного уровня входа, справа остановилась раньше. Нажмите область справа.')]:[]),
  mgField('t16-'+k+'-'+p+'-reason','reason',k==='a'?'NO_PULLBACK':'NO_TOUCH',k==='a'?'Почему пропускаем покупку после пробоя вверх?':'Почему не выполнен план продажи от уровня?',k==='a'?'После пробоя 03.01 сравните три последние свечи. Был ли возврат к уровню или цена продолжила рост?':'После пробоя 15.12 сравните вершину отката 21.12 (387,39) с намеченной ценой входа '+String(f.lowerEdge).replace('.',',')+'. Дошла ли цена до неё?',mgReason)
 ];},
 T17:ctx=>[
  mgField('t17-direction','directionIfFalls','SELL','Какая позиция выигрывает при снижении цены?','Вспомните две сделки: покупка и отдельная короткая продажа.',mgOpts([['BUY','Buy · покупка'],['SELL','Sell · продажа']]))
 ],
 T18:ctx=>{const r=midClosed(ctx,'B03');if(!r)return [];return [
  mgAction('t18-open','Откройте учебный журнал','Там сохранена ваша закрытая покупка.','#journalBtn',c=>mgTrace(c,'journal'),true),
  {...mgAction('t18-row','Выберите закрытую покупку','Нажмите номер реальной записи Buy.',mgJournalRow(r.id),c=>mgTrace(c,'journalSelect',e=>e.id===r.id),true),field:'tradeId',expected:r.id},
  mgField('t18-net-meaning','netMeaning','FEES','Почему чистый результат отличается от результата до расходов?','P/L показывает результат до расходов. Комиссия за вход и выход уменьшает результат.',mgOpts([['FEES','Из-за комиссии за вход и выход'],['BALANCE','Из-за размера всего баланса'],['COLOR','Из-за цвета свечи']]))
 ];},
 T19:ctx=>{const f=midF(ctx,'P');if(!f)return [];const pivot=midFrameId(f.frame,f.pivot4),side=midPlanSide(f),piv=midFRow(ctx,f,pivot)?.[side==='long'?3:2],targetChoices=[...new Set([...f.targetChoices,...f.visibleZones.map(z=>Number(z.low))])];
  return [
   ...(ctx.s.middleTeachingVersion===2?[mgAction('t19-zoom-near','Увеличьте участок до 15 свечей','Сначала найдём последнюю точку отката, затем расширим историю для поиска цели.','#zoom15',c=>c.s.zoom===15&&mgTrace(c,'zoom',e=>e.to===15||e.zoom===15),true)]:[]),
   mgCap('t19-pivot','pivot4',pivot,'Отметьте точку 4 · минимум отката','На M15 после пробоя (3) цена откатилась к минимуму (4), затем возобновила рост (5). Нажмите минимум 4.',true),
   mgField('t19-stop','stopId',String(f.stop),'Где разместить защитный стоп?','За минимумом отката '+piv+' USD, не на нём.',mgOpts(midPriceOpts(f.stopChoices))),
   ...(ctx.s.middleTeachingVersion===2?[mgAction('t19-zoom-wide','Верните исходные 60 свечей','Для цели нужна более широкая история: видны встречные области прежних максимумов.','#zoomOriginal',c=>c.s.zoom===60&&mgTrace(c,'zoom',e=>e.to===60||e.zoom===60),true)]:[]),
   mgField('t19-target','targetId',String(f.target),'Какая цель находится в ближайшей встречной зоне?','Вход '+f.entry+' USD. Найдите ближайшую встречную область 24.01.',mgOpts(midPriceOpts(targetChoices)))
  ];
 },
 T20:ctx=>{const phase=midCompactPhase(ctx),f=midF(ctx,'P_PAIR'),p=phase===0?ctx.sessions.T19?.plan:midPlanValues(f?.b);if(phase>=2||!p)return [];const {d,g,ready}=midShortRatio(p);
  return [mgField('t20-p'+phase+'-decision','ratioDecision',ready?'SIZE_CHECK':'SKIP','До стопа '+mgRound(d,4).toLocaleString('ru-RU')+', до цели '+mgRound(g,4).toLocaleString('ru-RU')+' USD. Хватает ли 1:3?','До цели нужно не меньше трёх расстояний до стопа.',mgRatioDecision)];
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
 const display=(v,d=4)=>Number(v).toLocaleString('ru-RU',{maximumFractionDigits:d});
 const opts=(v)=>v.map(([value,label])=>({value,label}));
 const nopts=(values,unit=' USD')=>[...new Set(values.filter(Number.isFinite))].map(v=>({value:String(v),label:display(v)+unit}));
 const lossOpts=p=>nopts([round(amount(p)*Math.abs(p.E-p.S),2),round(loss(p),2),round(fee(p),2),round(loss(p)+fee(p),2)]);
 const ratioOpts=p=>{const r=Math.abs(p.T-p.E)/Math.abs(p.E-p.S);return nopts([round(1/r,2),3,round(r,2),round(Math.abs(p.T-p.E)-Math.abs(p.E-p.S),2)],'');};
 
 const decisionOpts=opts([['SKIP','Пропустить'],['SELL','Продажа'],['BUY','Покупка']]);
 const reasonOpts=opts([['RISK_LIMIT','Потеря выше учебного лимита'],['MISSING_STAGE','Не выполнен этап'],['NO_PULLBACK','Нет теста после пробоя'],['NO_TOUCH','Нет необходимого касания'],['INSUFFICIENT','Недостаточно данных'],['MIN_SIZE','Недопустимый минимальный объём'],['TARGET_TOO_CLOSE','До цели недостаточно места'],['FUNDS','Недостаточно свободных средств'],['READY','Все условия выполнены']]);
 const stageOpts=opts([['INSUFFICIENT','Недостаточно данных'],['PRESENT','Наблюдается'],['ABSENT','Отсутствует']]);
 const stageNames=['Остановка','Диапазон','Выход из диапазона','Тест','Продолжение'];
 const reviewOpts=opts([['UNPROTECTED','Раскрытие без защиты'],['MATCH','План соблюдён'],['EXTRA_ORDER','Лишняя заявка'],['WRONG_SIDE_OR_SIZE','Неверное направление или размер'],['UNPLANNED_CHANGE','Изменение границы вне плана'],['UNPLANNED_EXIT','Незапланированное закрытие']]);
 const exitOpts=opts([['target','Тейк-профит'],['stop','Стоп-лосс'],['ambiguous','Обе границы внутри одной M5'],['manual','Ручное закрытие'],['end','Конец истории'],['forced','Принудительное закрытие']]);
 const diffOpts=opts([['GAP','Исполнение по открытию за границей'],['TOUCH','Цена совпала с уровнем'],['AMBIGUOUS','Обе границы на одном M5, результат по стопу'],['MANUAL','Закрытие вручную'],['OTHER','Иное фактическое исполнение']]);
 const feedbacks={
   budget:'В этом примере допустимая денежная потеря составляет 350 USD.',
   perUnit:'Один контракт рискует 1 500 USD.',
   action:'Даже один целый контракт превысил бы лимит. Пропуск сохраняет риск под контролем.',
   loss:'Потеря от движения цены и обе комиссии учтены.',
   budgetChoice:'Лимит должен покрывать всю расчётную потерю, включая комиссии.',
   planStage5:'Свеча продолжения подтверждена до входа.',
   'lock-plan':'План входа, стопа, цели и риска сохранён.',
   'open-one':'Учебная позиция открыта по выбранному направлению.',
   'select-one':'Выбрана конкретная позиция: защитные уровни относятся именно к ней.',
   'stop-atomic':'Цена стоп-лосса принята. До назначения цели будущие свечи закрыты.',
   'target-atomic':'Обе защитные границы установлены до открытия следующих свечей.',
   'continue-trade':'Позиция закрылась автоматически по защитной границе.',
   'journal-open':'Учебный журнал открыт.',
   'journal-row':'Выбрана фактическая запись закрытия, включая комиссию.',
   structure:'Видимая структура определена по закрытым свечам.',
   'wave-line':'Первая завершённая волна отмечена.',
   'range-zone':'Размечены границы диапазона до пробоя.',
   'usp-zone':'Отмечена область начала импульса, обновившего экстремум.',
   stagePins5:'Продолжение после теста подтверждено по закрытой свече.',
   decisionReason:'Решение соответствует видимой структуре и правилам плана.',
   evidenceRefs:'Выбрана реальная свеча, подтверждающая решение.',
   ratio:'Отношение расстояний сверено с требованием не менее трёх.',
   stop:'Цена защиты соответствует границе за тестом.',
   target:'Цель согласуется с ближайшей непробитой встречной зоной.',
   risk:'Общая потеря включает цену и комиссии.',
   'lock-final':'Решение сохранено до раскрытия будущего.',
   'one-reveal':'Открыта следующая свеча; пропущенной сделки не возникло.',
   priorReason:'Исходная причина пропуска сохранена независимо от будущей цены.',
   deviation:'Проверено соблюдение плана, а не знак результата.',
   'journal-filter':'Фильтр применён к фактическим записям.',
   'journal-all':'В журнал возвращены все результаты, включая убытки.',
   remaining:'Остаток до 100 сопоставимых сделок рассчитан.'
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
 const money=v=>Number(v).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' USD';
 const breakdown=p=>{const gross=amount(p)*Math.abs(p.E-p.S),fees=fee(p),total=loss(p),g=round(gross,2),c=round(fees,2),t=round(total,2);
   // Display the true rounded components without changing the expected answer.
   const digits=round(g+c,2)===t?2:6,fmt=v=>Number(v).toLocaleString('ru-RU',{minimumFractionDigits:digits,maximumFractionDigits:digits})+' USD';
   return {gross,fees,total,hint:'Потеря от цены: '+fmt(gross)+'. Комиссии за вход и выход: '+fmt(fees)+'. Сложите и округлите до центов.',explain:'Потеря '+fmt(gross)+' + комиссии '+fmt(fees)+' = '+money(total)+' (до центов).'};
 };
 const sk=(m,explain)=>({...m,skipExplain:explain});
 const terms=p=>'Вход '+display(p.E)+' USD · защита '+display(p.S)+' USD · цель '+display(p.T)+' USD.';
 const pDecision=v=>{let d=v?.decision??v?.expectedDecision??(v?.side==='long'?'BUY':v?.side==='short'?'SELL':'SKIP');return d==='PLAN_LONG'?'BUY':d==='PLAN_SHORT'?'SELL':d;};
 const pReason=v=>{let r=v?.reasonId??v?.reason??v?.blocker??(pDecision(v)==='SKIP'?'INSUFFICIENT':'READY');return r==='INSUFFICIENT_DATA'?'INSUFFICIENT':r;};
 const idOf=(ctx,step)=>ctx.sessions[step]?.openedId;
 const sltp=(key,prompt,hint,field,expected,teach=true,options)=>({key,prompt,hint,feedback:feedbacks[key],kind:'sltp',field,expected,teach,options});
 const day=s=>{const d=String(s??'').slice(0,10).split('-');return d.length===3?d[2]+'.'+d[1]:''};
 const episode=v=>{const a=day(v.range?.start??v.cutoff),b=day(v.cutoff);return a===b?'Участок '+b+'. ':'Участок '+a+'–'+b+'. ';};
 const advanceLabel=(ctx,n)=>ctx.tf==='D1'?n===1?'+1 день':'+7 дней':n===1?'+1 свеча':'+7 свечей';
 const choices=(values)=>Array.isArray(values)&&values.length?values.map(v=>display(v)+' USD').join(' или '):'';
 const savedPrice=(v)=>Number.isFinite(v)?display(v)+' USD':'';
 const selectedPlan=(ctx,p)=>({E:p.E,S:num(ctx.value('stop')),T:num(ctx.value('target'))});
 const hasSelectedPlan=(ctx)=>['stop','target'].every(k=>String(ctx.value(k)??'').trim()!==''&&Number.isFinite(num(ctx.value(k))));
 const decisionHint=(v,p)=>{
   const st=choices(v.stopChoices),tg=choices(v.targetChoices);
   if(!Number.isFinite(p.E)||!st||!tg)return 'Хватает ли закрытых свечей для пяти этапов? Без структуры и плана входа нет.';
   return 'Вход '+display(p.E)+'. Стоп '+v.stopChoices.map(x=>display(x)).join('/')+'. Цель '+v.targetChoices.map(x=>display(x)).join('/')+'. Стоп за тестом, цель не ближе трёх стопов.';
 };
 
 const positionSteps=(ctx,getP,teach=true,locked=true)=>[
   a('open-one','Откройте одну учебную позицию', getP(ctx)?.side==='long'?'По сохранённому плану выбрана покупка. Нажмите Buy.':'По сохранённому плану выбрана продажа. Нажмите Sell.', ctx=>getP(ctx)?.side==='long'?'#buy':'#sell',ctx=>!!ctx.s.openedId&&ev(ctx,getP(ctx)?.side==='long'?'buy':'sell'),teach),
   a('select-one','Выберите свою открытую позицию','Под графиком появилась строка сделки. Нажмите выделенный кружок слева: появится галочка выбранной позиции.',ctx=>'[data-select="'+ctx.s.openedId+'"]',ctx=>ctx.s.selectedPosition===ctx.s.openedId&&ev(ctx,'selectPosition',e=>e.id===ctx.s.openedId),teach),
   sltp('stop-atomic',teach?'Нажмите на уровень стоп-лосса':'Установите стоп-лосс',locked&&Number.isFinite(getP(ctx)?.S)?'Стоп из сохранённого плана: '+display(getP(ctx).S)+' USD. '+(teach?'Нажмите на уровень на графике или выберите цену.':'Выберите эту цену.'):'Стоп задаёт защитную границу исходного плана. Будущие свечи пока скрыты.','stop',ctx=>getP(ctx)?.S,teach,nopts([getP(ctx)?.E,getP(ctx)?.S,getP(ctx)?.T])),
   sltp('target-atomic',teach?'Нажмите на уровень тейк-профита':'Установите тейк-профит',locked&&Number.isFinite(getP(ctx)?.T)?'Цель из сохранённого плана: '+display(getP(ctx).T)+' USD. '+(teach?'Нажмите на уровень на графике или выберите цену.':'Выберите эту цену, чтобы сохранить обе границы.'):'Цель задаёт противоположную границу плана. После её ввода сохраните обе цены.','target',ctx=>getP(ctx)?.T,teach,nopts([getP(ctx)?.S,getP(ctx)?.E,getP(ctx)?.T]))
 ];
 const unknownExit=()=>[];
 const boundary=(p,t)=>t.reason==='target'?p.T:['stop','ambiguous'].includes(t.reason)?p.S:null;
 const difference=(p,t)=>t.reason==='ambiguous'?'AMBIGUOUS':t.reason==='manual'?'MANUAL':boundary(p,t)===null?'OTHER':equal(t.exit,boundary(p,t))?'TOUCH':'GAP';
 const executionSteps=(ctx,step,getP,teach=true)=>{
   const p=getP(ctx),t=trade(ctx,step),prefix=[
     a('continue-trade','Продвигайте защищённую сделку','Открывайте следующие свечи до срабатывания стоп-лосса или тейк-профита.','#next7',q=>!!trade(q,step),teach)
   ];
   if(!t||!p)return prefix;
   const id=t.id;
   return [...prefix,
     custom('inspect-exit','Откройте момент исполнения','Вернитесь к первой фактической M5 выхода.','inspect-exit',q=>q.s.inspectCutoff===q.bar('M5',t.exitDate)?.end,teach),
     a('journal-open','Откройте учебный журнал','В журнале хранится фактическая запись, включая расходы.','#journalBtn',q=>ev(q,'journal'),teach),
     a('journal-row','Выберите запись закрытой позиции','Найдите фактический выход именно этой сделки.',()=> '[data-log-id="'+id+'"]',q=>ev(q,'journalSelect',e=>e.id===id),teach),
     a('journal-close','Вернитесь на график','Закройте журнал, сохранив выбранную запись.','#modalClose',()=>document.getElementById('modal')?.hidden===true,teach),
     a('tf-m5','Перейдите на M5','На M5 найдите первое исполнение, а не более поздний видимый бар.','[data-tf="M5"]',q=>q.tf==='M5',teach),
     cap('exitBar','Укажите свечу фактического исполнения','Сопоставьте время из журнала с первой M5 выхода.',t.exitDate,teach),
     f('tradeId','Сопоставьте ID записи','Выберите именно закрытую позицию; не другую сделку.',id,opts([[id,t.exitDate+' · '+(t.side==='long'?'Buy':'Sell')]]),teach),
     f('reason','Определите причину выхода','Проверяйте SL, TP или обе границы на одной M5; журнал фиксирует фактическую причину.',t.reason,exitOpts,teach),
     ...(boundary(p,t)!==null?[f('boundary','Укажите исходную границу','Возьмите цену стопа или цели из сохранённого плана, а не цену исполнения.',boundary(p,t),undefined,teach)]:[]),
     f('actual','Укажите фактическую цену выхода','Используйте значение исполненной сделки из учебного журнала.',t.exit,undefined,teach),
     f('difference','Сопоставьте исполнение и границу','Проверьте: исполнение по уровню, по открытию после разрыва или обе границы внутри одной M5.',difference(p,t),diffOpts,teach),
     f('net','Укажите чистый результат','Результат в USD после обеих комиссий; отрицательный итог допустим.',round(t.net,2),undefined,teach)
   ];
 };
 const zPoint=(z,side)=>({date:side==='start'?z.start:z.end,price:side==='start'?z.low:z.high});
 const dateForLevel=(v,price)=>v?.rows?.find(r=>equal(r[2],price,.0001)||equal(r[3],price,.0001))?.[0]??v?.cutoff;
 const stageData=(v,i)=>{const a=v?.stages??v?.stageEvidence??[];let s=Array.isArray(a)?a[i-1]:a[i];if(typeof s==='string')return {status:'PRESENT',dates:[s]};if(Array.isArray(s))return {status:'PRESENT',dates:s.map(date)};return {status:s?.status??'INSUFFICIENT',dates:(s?.dates??s?.ids??s?.referenceIds??s?.barIds??s?.evidence??[]).map(date)};};
 const finalProof=(ctx,v)=>{
   if(!v)return [];
   const stages=[],waves=(v.waveIds??v.turnIds??v.waves??[]).map(date),points=v.wavePoints??[];
   stages.push(f('structure','Определите видимую структуру','Сравните последовательность вершин и впадин. Если истории мало, не угадывайте продолжение.',v.structure==='UNKNOWN'?'INSUFFICIENT':v.structure??v.trend,opts([['DOWN','Нисходящая'],['RANGE','Диапазон'],['UP','Восходящая'],['INSUFFICIENT','Недостаточно данных']]),false));
   waves.forEach((d,i)=>stages.push(cap('waveIds','Отметьте опору '+(i+1),'Выберите следующую видимую вершину или впадину по хронологии; ориентируйтесь на реальный экстремум.',d,false,true,i)));
   if(waves.length>=2){
     const points2=waves.slice(0,2).map((d,i)=>({date:d,price:points[i]?.price??ctx.bar(v.frame??v.tf??ctx.tf,d)?.row[3]}));
     stages.push(mark('wave-line','Соедините первые две опоры','Проведите линию между фактически отмеченными опорами. Щелчки относятся к времени и цене.','trend',points2,false));
   }
   if(v.range){
     stages.push(mark('range-low','Разметьте нижнюю границу диапазона','Сопоставьте реакцию цены на минимумы в рабочей области.','level',[{date:dateForLevel(v,v.range.low),price:v.range.low}],false));
     stages.push(mark('range-high','Разметьте верхнюю границу диапазона','Найдите уровень, который ограничивал движение вверх.','level',[{date:dateForLevel(v,v.range.high),price:v.range.high}],false));
   }
   if(v.usp?.origin&&Number.isFinite(v.usp.origin.low)&&Number.isFinite(v.usp.origin.high))stages.push(mark('usp-zone','Отметьте область начала импульса','Покажите УСП как область, откуда начался импульс, обновивший экстремум.','zone',[zPoint(v.usp.origin,'start'),zPoint(v.usp.origin,'end')],false));
   const extreme=v.usp?.priorExtreme?.price??v.usp?.priorExtreme;
   if(Number.isFinite(extreme))stages.push(mark('usp-level','Отметьте прежний экстремум','Покажите ценовую границу, которую затем обновил импульс.','level',[{date:v.usp?.priorExtreme?.date??dateForLevel(v,extreme),price:extreme}],false));
   for(let i=1;i<=5;i++){
     const sd=stageData(v,i);
     stages.push(f('stage'+i,'Этап '+i+': '+stageNames[i-1],'Определите, подтверждается ли этот этап уже доступной историей. Не выдавайте предположение за факт.',sd.status,stageOpts,false));
     if(sd.status==='PRESENT')sd.dates.forEach((d,j)=>stages.push(cap('stagePins'+i,'Отметьте свидетельство: '+stageNames[i-1],'Укажите реальную закрытую свечу, которая подтверждает этот этап.',d,false,true,j)));
   }
   const vp=v.volumeComparisons??v.volumePairs;
   if(vp?.length)vp.forEach((p,i)=>{
     let d1=date(p.a??p.refA??p[0]),d2=date(p.b??p.refB??p[1]),r1=ctx.bar(v.frame??v.tf??ctx.tf,d1)?.row,r2=ctx.bar(v.frame??v.tf??ctx.tf,d2)?.row;
     const hint=i===0?'Сравните объём при остановке и последующей реакции. Если истории мало, используйте две доступные последовательные свечи.':'Сопоставьте объём на тесте и продолжении движения.';
     stages.push(cap('volumePins'+i,'Сравнение '+(i+1)+': выберите первую свечу',hint,d1,false,true,0));
     stages.push(cap('volumePins'+i,'Сравнение '+(i+1)+': выберите вторую свечу',hint,d2,false,true,1));
     stages.push(f('volumeSign'+i,'Сравните два объёма','Проверьте числовое значение V у первой и второй свечи; сравнивайте их по порядку.',String(Math.sign((r1?.[5]??0)-(r2?.[5]??0))),opts([['0','Равны'],['1','Первый больше'],['-1','Первый меньше']]),false));
   });else stages.push(f('volumeKnown','Можно ли сравнить объём?','Не подставляйте неизвестные данные.','INSUFFICIENT',opts([['PRESENT','Сравнение возможно'],['INSUFFICIENT','Недостаточно данных']]),false));
   stages.push(custom('snapshot-final','Сохраните снимок разбора','Зафиксируйте наблюдённую историю до раскрытия будущего.','snapshot-final',q=>!!q.s.snapshot,false));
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
   sk(f('budget','Рассчитайте денежный лимит','В примере 35 000 USD. Разрешено потерять не более 1%: сколько это в долларах?',350,nopts([35,3500,350,35000])),'1% от 35 000 USD = 350 USD. Это максимальная денежная потеря по учебному плану.'),
   sk(f('perUnit','Рассчитайте риск на контракт','Один пункт стоит 10 USD. Стоп в 150 пунктах: сколько потеряет один контракт?',1500,nopts([1500,150,15,15000])),'150 пунктов × 10 USD = 1 500 USD на контракт.'),
   f('action','Сколько целых контрактов допустимо?','Лимит 350 USD. Риск контракта 1 500 USD. Можно ли открыть один целый контракт?','SKIP',opts([['SKIP','0: пропустить сделку'],['SEND','1: открыть сделку']]))
  ],
  T22:ctx=>{
   const p=plan(ctx);if(!p)return [];
   let bs=ctx.fixtures.P_RISK??ctx.fixtures.P?.riskBudgets??ctx.fixtures.P?.budgets;
   if(bs?.budgets)bs=bs.budgets;if(bs&&typeof bs==='object'&&!Array.isArray(bs))bs=[bs.ok??bs.pass,bs.low??bs.fail];
   if(!Array.isArray(bs)||bs.length!==2||!bs.every(Number.isFinite)||!bs.some(x=>x>=loss(p))||!bs.some(x=>x<loss(p)))bs=[Math.max(0,Math.floor(loss(p)*50)/100),Math.ceil(loss(p)*150)/100];
   return [
     sk(f('loss','Сложите потерю от цены и комиссии',breakdown(p).hint,round(loss(p),2),lossOpts(p)),breakdown(p).explain),
     f('budgetChoice','При каком лимите можно открыть позицию?','Расчётная потеря '+money(loss(p))+'. Сравните её с двумя лимитами: '+money(bs[0])+' и '+money(bs[1])+'.',loss(p)<=bs[0]+1e-8&&loss(p)<=bs[1]+1e-8?'BOTH':loss(p)<=bs[0]+1e-8?'A':loss(p)<=bs[1]+1e-8?'B':'NONE',opts([['A','Только '+display(bs[0],2)+' USD'],['B','Только '+display(bs[1],2)+' USD'],['BOTH','Оба лимита'],['NONE','Ни один']]))
   ];
  },
  T23:ctx=>{
   const p=ctx.sessions.T22?.plan;if(!p)return [];
   return [{...custom('v11-lock-plan','Сохраните план сделки','TSLA M5 · Buy '+display(p.E)+' USD · стоп '+display(p.S)+' USD · цель '+display(p.T)+' USD · лимит '+money(p.budget)+'. Расчётная потеря '+money(loss(p))+'.','v11-lock-plan',q=>!!q.s.planLocked,true),feedback:'План зафиксирован. На следующем шаге откроем одну учебную покупку.'}];
  },
  T24:ctx=>[
   {...a('v11-buy','Нажмите Buy','Откройте одну учебную покупку TSLA по сохранённому плану. Цена входа 296,74 USD.','#buy',q=>!!q.s.openedId&&ev(q,'buy',e=>e.id===q.s.openedId),true),feedback:'Учебная покупка открыта; защита пока не назначена.'}
  ],
  T25:ctx=>{
   const p=ctx.sessions.T23?.plan;if(!p)return [];
   return [
    {key:'v11-stop',prompt:'Нажмите оранжевый уровень стоп-лосса',hint:'Стоп '+display(p.S)+' USD ниже минимальной цены теста. Нажмите выделенную линию.',kind:'sltp',field:'stop',expected:p.S,teach:true,chartOnly:true,feedback:'Стоп выбран. Теперь назначьте цель.'},
    {key:'v11-target',prompt:'Нажмите оранжевый уровень тейк-профита',hint:'Цель '+display(p.T)+' USD в ближайшей встречной зоне. Нажмите выделенную линию.',kind:'sltp',field:'target',expected:p.T,teach:true,chartOnly:true,feedback:'Стоп и тейк-профит назначены открытой позиции.'}
   ];
  },
  T26:ctx=>{
   const tr=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId);
   return [{...a('v11-reveal','Открывайте по 1 или 7 свечей','Нажимайте +1 или +7. График остановится на свече, где сработает стоп или цель.','#next7',q=>q.journal.some(x=>x.id===q.sessions.T24?.openedId),true),feedback:'Сделка закрыта. Посмотрите на отмеченную цену выхода.'},
   ...(tr?[sk({...f('exitReason','Какой уровень закрыл позицию?','На графике отмечен фактический выход '+display(tr.exit)+' USD. Чистый итог '+money(tr.net)+'.',tr.reason,opts([['stop','Стоп-лосс'],['target','Тейк-профит']]),false),feedback:'Позиция закрыта автоматически по защитному уровню.'},'Стоп-лосс сработал на выделенной свече, поэтому позиция закрылась по цене '+display(tr.exit)+' USD.')]:[])];
  },
  T27:ctx=>{
   const t=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId);if(!t)return [];
   const p=ctx.sessions.T23?.plan,summary='Вход '+display(t.entry)+'; выход '+display(t.exit)+'; комиссия '+money(t.fees)+'; чистый итог '+money(t.net)+'.';
   return [
    {...a('v11-journal','Откройте учебный журнал','Нажмите «Учебный журнал» под графиком. Здесь сохранена закрытая сделка TSLA.','#journalBtn',q=>ev(q,'journal'),true),feedback:'Журнал открыт.'},
    {...a('v11-journal-row','Нажмите выделенную запись сделки',summary,()=> '[data-log-id="'+t.id+'"]',q=>ev(q,'journalSelect',e=>e.id===t.id),true),feedback:summary},
    sk({...f('process','Нарушили ли мы торговый план?','Стоп из плана '+display(p?.S)+' USD. Фактический выход '+display(t.exit)+' USD, итог '+money(t.net)+'.','MATCH',opts([['BROKEN','Да, убыток означает нарушение'],['MATCH','Нет, сделка закрылась по плановому стопу']]),false),feedback:'Стоп сработал согласно сохранённому плану.'},'Стоп '+display(p?.S)+' USD был назначен до раскрытия; фактический выход '+display(t.exit)+' USD. Сделка выполнена по плану, несмотря на убыток.')
   ];
  },
  T28:ctx=>{
   const t=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId),r=ctx.sessions.T27?.review;if(!t||!r)return [];
   return [{...custom('v11-summary','Завершите разбор сделки','TSLA: закрыта одна учебная сделка. Чистый итог '+money(t.net)+'. '+(r.eligible?'План выполнен самостоятельно.':'План разобран в учебном режиме.')+' Теперь переходите к самостоятельной практике в свободном тренажёре.','v11-summary',q=>!!q.s.summaryReady,true),feedback:'Курс завершён. Теперь переходите к самостоятельной практике.'}];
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
  id:'G01',title:'Время на графике',kind:'chart',target:'timeAxis',
  prompt:'Нажмите на выделенную дату внизу',
  theory:'Время движется слева направо. На D1 каждая свеча соответствует одному торговому дню.',
  hint:'Дата находится под столбиками объёма.',
  feedback:'Это дата торгового дня. По нижней шкале можно найти нужный период.',
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G02',title:'Шкала цены',kind:'chart',target:'priceAxis',
  prompt:'Нажмите на выделенную цену справа',
  theory:'По вертикальной шкале показана цена инструмента. У SPY она выражена в долларах США.',
  hint:'Чем выше на шкале, тем выше цена.',
  feedback:'Вы нашли шкалу цены. Она помогает понять, на каких ценах проходили сделки.',
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G03',title:'Перекрестие и данные свечи',kind:'chart',target:'volumePin',
  control:'[data-mark="cross"]',mark:'cross',point:{bar:'relative',offset:-4,field:'close'},
  prompt:'Нажмите на выделенную свечу',
  theory:'Перекрестие позволяет выбрать период. В строке над графиком видны его дата, четыре цены и объём. Объём SPY здесь относится к сделкам на IEX.',
  hint:'После выбора посмотрите строку сверху и столбик объёма под выбранной свечой.',
  feedback:'Для выбранной свечи видны цены и объём торгов на IEX.',
  phases:[
   {kind:'control',control:'[data-mark="cross"]',prompt:'Выберите перекрестие',hint:'Это инструмент с перекрещивающимися линиями.'},
   {kind:'chart',target:'volumePin',point:{bar:'relative',offset:-4,field:'close'},prompt:'Нажмите на отмеченную свечу',hint:'Посмотрите дату, цены и объём в строке над графиком.'}
  ],
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G04',title:'Увеличение графика',kind:'zoom',
  control:'#zoomIn',controlMobile:'#zoom15',direction:'in',startZoomMobile:30,startZoomDesktop:60,
  prompt:'Увеличьте график',
  theory:'Увеличение масштаба делает свечи крупнее. На экране остаётся меньше свечей того же периода.',
  hint:'На компьютере нажмите «+», на телефоне нажмите 15.',
  feedback:'Свечи стали крупнее, а данные остались прежними.',
  verify:{visibleCount:'decrease',sameCutoff:true,sameTf:true},
  sourceRef:'terminal'
 },
 {
  id:'G05',title:'Уменьшение графика',kind:'zoom',
  control:'#zoomOut',controlMobile:'#zoom30',direction:'out',
  prompt:'Уменьшите график',
  theory:'Уменьшение масштаба позволяет увидеть более широкий участок графика.',
  hint:'На компьютере нажмите «−», на телефоне нажмите 30.',
  feedback:'Теперь виден более широкий участок той же истории.',
  verify:{visibleCount:'increase',sameCutoff:true,sameTf:true},
  sourceRef:'terminal'
 },
 {
  id:'G06',title:'Горизонтальная линия',kind:'mark',
  control:'[data-mark="level"]',mark:'level',
  points:[{bar:'relative',offset:-6,field:'close'}],
  prompt:'Выберите горизонтальную линию',
  theory:'Горизонтальная линия отмечает выбранную цену на всём графике.',
  hint:'Нажмите значок горизонтальной линии на панели инструментов.',
  feedback:'Вы отметили цену горизонтальной линией. Она остаётся на одном ценовом значении.',
  phases:[
   {kind:'control',control:'[data-mark="level"]',prompt:'Выберите горизонтальную линию',hint:'Значок горизонтальной линии находится слева.'},
   {kind:'chart',target:'markPoint',point:0,prompt:'Нажмите на отмеченную точку',hint:'Через эту цену пройдёт горизонтальная линия.'}
  ],
  sourceRef:'pcl'
 },
 {
  id:'G07',title:'Линия через две точки',kind:'mark',
  control:'[data-mark="trend"]',mark:'trend',
  points:[{bar:'relative',offset:-11,field:'low'},{bar:'relative',offset:-3,field:'close'}],
  prompt:'Выберите наклонную линию',
  theory:'Наклонная линия соединяет две точки графика. У каждой точки есть время и цена.',
  hint:'Нажмите значок наклонной линии на панели инструментов.',
  feedback:'Вы соединили две отмеченные точки графика.',
  phases:[
   {kind:'control',control:'[data-mark="trend"]',prompt:'Выберите наклонную линию',hint:'Значок наклонной линии расположен слева.'},
   {kind:'chart',target:'markPoint',point:0,prompt:'Нажмите на первую отмеченную точку',hint:'Это начало линии.'},
   {kind:'chart',target:'markPoint',point:1,prompt:'Нажмите на вторую отмеченную точку',hint:'Терминал соединит обе точки.'}
  ],
  sourceRef:'phases'
 },
 {
  id:'G08',title:'Прямоугольная область',kind:'mark',
  control:'[data-mark="zone"]',mark:'zone',
  points:[{bar:'relative',offset:-10,field:'high'},{bar:'relative',offset:-5,field:'low'}],
  prompt:'Выберите прямоугольную область',
  theory:'Прямоугольник выделяет участок графика между двумя датами и двумя ценами.',
  hint:'Нажмите значок прямоугольника на панели инструментов.',
  feedback:'Вы выделили участок графика прямоугольником.',
  phases:[
   {kind:'control',control:'[data-mark="zone"]',prompt:'Выберите прямоугольник',hint:'Значок прямоугольника находится слева.'},
   {kind:'chart',target:'markPoint',point:0,prompt:'Отметьте первый угол прямоугольника',hint:'Нажмите на оранжевую точку.'},
   {kind:'chart',target:'markPoint',point:1,prompt:'Отметьте противоположный угол',hint:'Две точки зададут границы области.'}
  ],
  sourceRef:'pcl'
 },
 {
  id:'G09',title:'Отмена разметки',kind:'control',
  control:'#undo',event:'undo',
  prompt:'Отмените последний прямоугольник',
  theory:'Кнопка отмены удаляет последний добавленный элемент разметки.',
  hint:'Нажмите кнопку отмены со стрелкой.',
  feedback:'Последний прямоугольник удалён. Предыдущая разметка сохранена.',
  verify:{marksDelta:-1,lastMark:'zone',sameCutoff:true},
  sourceRef:'terminal'
 },
 {
  id:'G10',title:'Возврат к перекрестию',kind:'control',
  control:'[data-mark="cross"]',event:'tool',
  prompt:'Переключитесь обратно на перекрестие',
  theory:'Выбранный инструмент определяет, что произойдёт при нажатии на график. Перекрестие показывает данные бара, инструменты разметки создают обозначения.',
  hint:'Нажмите значок перекрестия.',
  feedback:'Теперь можно снова выбирать бар, не рисуя новые линии.',
  verify:{draw:'cross',sameCutoff:true},
  sourceRef:'terminal'
 },
 {
  id:'G11',title:'Первый индикатор',kind:'indicator',
  control:'#fx',indicator:'ma',indicatorControl:'[data-ind="ma"]',enabled:true,period:20,
  prompt:'Откройте список индикаторов',
  theory:'Скользящая средняя рассчитывается по ценам закрытых баров. MA(20) показывает среднее значение за 20 баров.',
  hint:'Нажмите ƒx в верхней части панели инструментов.',
  feedback:'На графике появилась линия MA(20). Она рассчитана по раскрытой истории. Дальше научимся проверять её значения.',
  phases:[
   {kind:'control',control:'#fx',prompt:'Откройте список индикаторов',hint:'Нажмите ƒx в панели инструментов.'},
   {kind:'indicator',control:'[data-ind="ma"]',indicator:'ma',enabled:true,prompt:'Включите скользящую среднюю (MA)',hint:'Поставьте галочку рядом с MA.'},
   {kind:'control',control:'#modalClose',prompt:'Закройте список и посмотрите на линию',hint:'На графике появится дополнительная линия.'}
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
 const z=f.range;if(upto>=2&&visible(z.start)&&visible(z.end))ret.push({kind:'zone',start:z.start,end:z.end,low:z.low,high:z.high,label:'2 · Диапазон'});
 if(upto>=1)point(nMD.stop,3,'1 · Остановка');
 if(upto>=2){for(const d of [nMD.top1,nMD.top2])point(d,2,'');for(const d of [nMD.bottom1,nMD.bottom2])point(d,3,'')}
 if(upto>=3)point(nMD.b3,2,'3 · Выход');
 if(upto>=4)point(nMD.b4,3,'4 · Тест');
 if(upto>=5)point(nMD.b5,2,'5 · Продолжение');
 if(levels&&visible(nMD.b5)){ret.push({kind:'level',date:nMD.b5,price:296.01,label:'SL 296,01',color:'#a84d41'},{kind:'level',date:nMD.b5,price:296.74,label:'Вход 296,74',color:'#176f91'})}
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
  title:'Пять этапов одной модели',theory:'Остановка движения, диапазон, выход, тест и продолжение: автор проверяет именно эту последовательность. После пробоя ждём откат и продолжение движения.',
  task:'Вспомните последнюю проверку на авторской схеме.',feedback:'Теперь разберём пять этапов на графике TSLA.',
  init(c){return nMInit(c,nMD.rangeEnd)},scheme:(c,point)=>MIDDLE_SCHEME(c,point),allow:nMFreeze,
  validate(c){return nMResult(nMReady(c,nMD.rangeEnd)&&nMTrace(c,'scheme',e=>e.id==='wyckoffScheme5'))}
 },
 T18:{
  title:'Остановка и диапазон TSLA',theory:'На отдельном учебном счёте разберём пять этапов от остановки до продолжения. 9 июля 2025 года на M5 TSLA остановка в 11:00 произошла перед отдельным диапазоном 12:10–14:05. Два возврата к верхней и два к нижней области помогают увидеть его границы.',
  task:'Отметьте остановку. Посмотрите на диапазон и четыре касания.',feedback:'Остановка 293,57; диапазон 293,94–296,14, отдельные подходы к обеим границам. До выхода не открываем сделку.',
  init(c){return nMInit(c,nMD.rangeEnd)},allow:nMFreeze,annotations:c=>nMAnn(c,2),
  validate(c){return nMResult(nMReady(c,nMD.rangeEnd)&&nMTouch(c,'stopEvent',nMD.stop)&&nMProofRange(c))}
 },
 T19:{
  title:'Выход из диапазона',theory:'После остановки и диапазона ждём закрытие свечи выше верхней границы. Затем проверяем возврат к этой границе.',
  task:'Откройте следующую свечу. Отметьте выход.',feedback:'14:10 закрылась на 296,49 выше 296,14. Теперь ждём тест.',
  init(c){return nMCarry('T18')},allow(c,e){return nMStageAllow(c,e,nMD.b3)},annotations:c=>nMAnn(c,3),
  validate(c){const f=nMFixture(c),r=nMRow(f,nMD.b3);return nMResult(nMReady(c,nMD.b3)&&nMStageTrace(c,nMD.b3)&&nMTouch(c,'breakId',nMD.b3)&&nMEq(r[4],296.49)&&r[4]>296.14)}
 },
 T20:{
  title:'Тест и продолжение движения',theory:'После выхода тест может кратко зайти внутрь прежнего диапазона. Проверяем, вернулась ли цена выше границы и возобновился ли рост; только затем оцениваем план.',
  task:'Раскройте по одной свече тест и продолжение, не глядя в будущее.',feedback:'14:15 минимум 296,05, закрытие 296,30 выше границы. 14:20 закрытие 296,74. Можно составить план покупки.',
  init(c){return nMCarry('T19')},annotations:c=>nMAnn(c,5),
  allow(c,e){return c.cutoff<nMExpectedIndex[nMD.b4]?nMStageAllow(c,e,nMD.b4):c.cutoff<nMExpectedIndex[nMD.b5]?nMStageAllow(c,e,nMD.b5):nMFreeze(c,e)},
  validate(c){const f=nMFixture(c),a=nMRow(f,nMD.b4),b=nMRow(f,nMD.b5);return nMResult(nMReady(c,nMD.b5)&&nMTouch(c,'pivot4',nMD.b4)&&nMStageTrace(c,nMD.b4)&&nMStageTrace(c,nMD.b5)&&nMReal(c,nMD.b4)&&nMEq(a[3],296.05)&&nMEq(a[4],296.30)&&a[4]>296.14&&nMEq(b[4],296.74)&&b[4]>a[4]&&c.value('direction')==='PLAN_LONG')}
 },
 T21:{
  title:'Защитный стоп за тестом',theory:'Защитный стоп при покупке размещаем ниже минимума отката. Это граница, за которой идея покупки перестаёт работать.',
  task:'Выберите защитный стоп на уже раскрытой модели.',feedback:'Стоп 296,01 находится ниже минимума отката 296,05.',
  init(c){return nMCarry('T20')},allow:nMFreeze,annotations(c){const f=nMFixture(c),a=nMAnn(c,5);a.push({kind:'level',date:nMD.b4,price:296.05,label:'Минимум 4'});return a},
  validate(c){const prior=c.sessions.T20;if(!nMReady(c,nMD.b5)||!prior||prior.form?.pivot4!==nMD.b4||Number(c.value('stopId'))!==296.01)return nMResult(false);c.s.protection={symbol:'TSLA',tf:'M5',pivot4:nMD.b4,S:296.01,cutoff:c.cutoff};return nMResult(true)}
 },
 T22:{
  title:'Цель и допустимый риск',theory:'Для покупки ищу ближайшую встречную область. До цели нужно не меньше трёх расстояний до стопа. Расчёт допустимой денежной потери включает комиссию за обе операции.',
  task:'Выберите ближайшую цель и допустимый лимит риска.',feedback:'Цель 298,93, до стопа 0,73, до цели 2,19 (ровно 3R). Плановый убыток с комиссиями 4,46 USD: лимит 5 USD подходит. Теперь можно отрабатывать исполнение.',
  init(c){return nMCarry('T21',60)},allow:nMFreeze,
  annotations(c){const f=nMFixture(c),a=nMAnn(c,5,true);if(c.view.some(v=>v.row[0]===nMD.target))a.push({kind:'level',date:nMD.target,price:298.93,label:'Ближайшая цель 298,93'});return a},
  validate(c){const p=nMPlan(c),prior=c.sessions.T21?.protection;if(!nMReady(c,nMD.b5)||!p||prior?.S!==296.01||!nMReal(c,nMD.target)||Number(c.value('targetId'))!==298.93||Number(c.value('budget'))!==5)return nMResult(false);c.s.plan=p;return nMResult(true)}
 }
});
Object.assign(MIDDLE_GUIDES,{
 T17:c=>[mgScheme('n17-scheme','wyckoffScheme5','Вспомните пятый этап: продолжение','После выхода и теста движение возобновилось. Для TSLA начнём отдельный учебный счёт. Сделки SPY останутся в журнале.')],
 T18:c=>[nMCap('n18-stop','stopEvent',nMD.stop,'Отметьте остановку в 11:00','Теперь TSLA на отдельном учебном счёте. После минимума 293,57 цена дважды подошла к каждой границе диапазона 293,94–296,14.')],
 T19:c=>[nMAct('n19-reveal','Откройте следующую свечу','Нажмите +1. Проверим, закроется ли свеча выше верхней границы диапазона.','#next1',q=>nMAt(q,nMD.b3)&&nMStageTrace(q,nMD.b3)),nMCap('n19-break','breakId',nMD.b3,'Отметьте фактический выход','В 14:10 цена закрылась на 296,49, выше границы 296,14. Следующий этап: возврат к границе.')],
 T20:c=>[nMAct('n20-reveal4','Проверьте возврат к границе','Нажмите +1 и сравните минимум и закрытие в 14:15 с границей 296,14.','#next1',q=>nMAt(q,nMD.b4)&&nMStageTrace(q,nMD.b4)),nMCap('n20-pivot','pivot4',nMD.b4,'Отметьте минимум теста','Минимум 296,05, закрытие 296,30 выше прежней границы. Теперь проверим продолжение роста.'),nMAct('n20-reveal5','Откройте следующую свечу','Нажмите +1. Сравните закрытие в 14:20 с ценой до отката.','#next1',q=>nMAt(q,nMD.b5)&&nMStageTrace(q,nMD.b5)),nMAsk('n20-direction','direction','PLAN_LONG','Какой план теперь можно оценить?','После теста цена закрылась на 296,74. Составим план сделки.',[['PLAN_LONG','План покупки'],['PLAN_SHORT','План продажи'],['WAIT','Нет направления']],'Продолжение роста подтверждено. Оценим защиту, цель и риск, прежде чем открывать позицию.')],
 T21:c=>[nMAsk('n21-stop','stopId','296.01','Где разместить защитный стоп?','Минимум теста 296,05. Защитный стоп покупки выбираем ниже.',[['296.01','296,01 USD'],['296.05','296,05 USD']],'296,01 ниже минимума 296,05. Фактическое исполнение может отличаться.')],
 T22:c=>[nMAsk('n22-target','targetId','298.93','Где ближайшая цель покупки?','Вход 296,74. На расширенном графике найдите ближайший прежний максимум.',[['296.14','296,14 USD'],['298.93','298,93 USD']],'На 298,93 находится видимый прежний максимум. До цели 2,19, до стопа 0,73: ровно 3R.'),nMAsk('n22-budget','budget','5','Какая допустимая потеря покрывает риск сделки?','До стопа 0,73, до цели 2,19 на акцию (1:3). При покупке на 1 000 USD риск с комиссиями составит 4,46 USD.',[['4','4 USD'],['5','5 USD']],'Лимит 5 USD покрывает 4,46 USD, лимит 4 USD нет. План готов к учебному исполнению.')]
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
const ORDER_IMAGES=["./img/img-9c10537f3c816e25eb9c.png", "./img/img-c73ea8793f9dbfea3ced.png"];
const ORDER_TOPICS=[
 {id:'O01',title:'Стакан заявок: Bid, Ask и спред',theory:'Стакан показывает доступные лимитные заявки на покупку и продажу. Bid показывает лучшую цену покупки, Ask показывает лучшую цену продажи. Разницу между ними называют спредом. Last показывает цену последней сделки.',task:'Рассмотрите авторский пример стакана.'},
 {id:'O02',title:'Рыночный ордер и сведение заявок',theory:'Рыночная заявка исполняется по доступным встречным ценам. Если объёма по лучшей цене не хватает, остаток может исполниться по следующей цене.',task:'Купим 8 единиц в условном стакане из авторского практикума.'},
 {id:'O03',title:'Лимитный ордер и остаток в стакане',theory:'Buy Limit задаёт максимальную цену покупки, а Sell Limit задаёт минимальную цену продажи. Подходящая часть может исполниться сразу, а неисполненный остаток лимитной заявки остаётся в стакане. Остаток заявки ждёт доступного встречного объёма.',task:'Поставим ограничение цены и сравним исполнение.'},
 {id:'O04',title:'Стоп-ордер и стоп-лимит',theory:'Стоп сначала ждёт условие активации. Buy Stop выше текущей цены после активации становится рыночной заявкой. Sell Stop ниже текущей цены после активации становится рыночной заявкой на продажу. Buy Stop Limit создаёт лимитную заявку и может остаться без исполнения.',task:'Сравним два ордера по тем же условным котировкам из авторского практикума.'}
];
const orderFreeze=(c,e)=>!['buy','sell','close','sltp','advance'].includes(e.type);
const orderAction=(key,prompt,hint,target,feedback)=>({key,kind:'action',target:'#'+target,prompt,hint,teach:true,feedback,done:c=>c.trace.some(e=>e.type==='scheme'&&e.id===target)});
const orderSvg=(body,w=520,h=320)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><rect width="'+w+'" height="'+h+'" fill="#ffffff"/>'+body+'</svg>');
const oEsc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const oFmt=(x,d=2)=>Number(x/100).toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d});
const oText=(x,y,t,size=19,color='#193b50',weight=600,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+anchor+'">'+oEsc(t)+'</text>';
const oBox=(x,y,w,h,fill='#eff7fc',stroke='#c4dceb')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+fill+'" stroke="'+stroke+'"/>';
const oImage=(img,w,h,view,hot)=>({src:img,width:w,height:h,viewBox:view,hotspot:hot});
const oSpot=(id,x,y,w,h,label)=>({id,x,y,w,h,label});
const oIsSmall=()=>innerWidth<1000;
function oBook(c,p){
 const res=c.s.orderResult,book=res?res.afterBook:OrderModel.TRAINING_BOOK,limit=c.step.id==='O03',chosen=c.s.limitPrice===10010;
 let body=oText(20,26,'Учебный стакан · '+(res?'после заявки':'до заявки'),19);
 body+=oText(20,52,'Заявки на продажу (Ask)',16,'#ac493d');
 const askRows=book.asks.slice().reverse(),bidRows=book.bids;
 for(let i=0;i<3;i++){const a=askRows[i],b=bidRows[i];if(a){body+=oBox(20,62+i*30,220,26,'#fbedeb','#ebc7c2')+oText(35,81+i*30,oFmt(a.price),18,'#983f34')+oText(220,81+i*30,a.quantity+' ед.',17,'#983f34',600,'end')}
 if(b){body+=oBox(280,62+i*30,220,26,'#edf7f2','#cfebde')+oText(295,81+i*30,oFmt(b.price),18,'#236f55')+oText(480,81+i*30,b.quantity+' ед.',17,'#236f55',600,'end')}}
 body+=oText(280,52,'Заявки на покупку (Bid)',16,'#287a5b');
 body+=oBox(20,163,480,48,'#eef7fc','#c4dceb')+oText(32,182,(limit?'Buy Limit · 8 ед.':'Market Buy · 8 ед.'),17);
 body+=oText(32,201,limit?(chosen?'Лимит 100,10 USD':'Выберите цену 100,10 USD'):'Исполнение по доступным ценам',14,'#497286');
 body+=oBox(352,171,139,32,res?'#dcece4':'#2f835f',res?'#8cb7a4':'#2f835f')+oText(421,193,res?(res.resting?'Исполнено частично':'Исполнено'):'Купить 8',res?.resting?13:16,res?'#22684b':'#ffffff',700,'middle');
 if(res){let y=235;for(const f of res.fills){body+=oText(20,y,f.quantity+' ед. × '+oFmt(f.price)+' USD',17,'#1d566f');y+=23}
 let result=res.resting?'В стакане: '+res.resting+' × '+oFmt(res.limitPrice):'Средняя цена '+oFmt(res.averagePrice)+' USD';body+=oText(270,235,result,16,'#1d566f');if(!res.resting)body+=oText(270,258,'Проскальзывание '+oFmt(res.slippage)+' USD/ед.',15,'#a65d11');body+=oText(20,298,'Исполнено '+res.filled+' из '+res.requested+' · Без комиссии (учебная модель)',15,'#577789')}
 else body+=oText(20,298,'Учебный стакан из практикума',15,'#577789');
 const hot=p==='orderSchemeLimitPrice'?oSpot(p,20,122,220,26,'Цена 100,10'):oSpot(p,352,171,139,32,'Купить 8');
 // TRAINING_BOOK has three asks sorted reverse above; row3 is lowest ask 100.10
 return oImage(orderSvg(body),520,320,[0,0,520,320],hot);
}
function oPending(c,p){
 const scenario=PendingModel.scenarios.find(x=>x.id==='B'),quotes=scenario.quotes,through=c.s.pendingThrough??0,order=c.s.pendingOrder||'stop',state=PendingModel.pendingState(order,quotes,through);
 if(oIsSmall()){
  const W=320,H=268,x=i=>18+i*37,y=v=>154-(v-96)*7.7;
  let body=oText(10,18,'Учебные Ask · ситуация B',15)+oText(10,37,'Текущая: '+quotes[through]+' USD',16,'#176a95',700);
  for(const k of [100,102,103,105,108]){if(k===103&&order==='stop')continue;const yy=y(k),isKey=k===102||k===103,c=k===102?'#a36512':k===103?'#438dad':'#e3edf4';body+='<line x1="18" x2="242" y1="'+yy+'" y2="'+yy+'" stroke="'+c+'" stroke-dasharray="'+(isKey?'4 3':'none')+'"/>';if(isKey){const t=k===102?"Триггер":"Лимит",ly=order==='stop'?yy+4:k===102?yy+10:yy-5;body+='<path d="M242 '+yy+'L246 '+(ly-3)+'" stroke="'+c+'" fill="none"/>'+oText(248,ly,t+' '+k,10,c,700)}else if(k!==105)body+=oText(248,yy+4,k,10,'#587687');}
  body+='<polyline points="'+quotes.slice(0,through+1).map((v,i)=>x(i)+','+y(v)).join(' ')+'" stroke="#1579a7" stroke-width="3" fill="none"/>';
  for(let i=0;i<=through;i++) body+='<circle cx="'+x(i)+'" cy="'+y(quotes[i])+'" r="4.5" fill="#1579a7"/>'+oText(x(i),y(quotes[i])-8,quotes[i],12,'#193b50',700,'middle');
  body+=oText(10,173,order==='stop'?'Buy Stop · триггер 102':'Buy Stop Limit · триггер 102, лимит 103',14);
  if(state.status==='executed')body+=oText(10,193,'Исполнено по '+state.fillPrice,15,'#287654',700);
  else if(state.status==='activatedLimit')body+=oText(10,193,'Активирован лимит. Исполнения нет.',14,'#a36512',700);
  else body+=oText(10,193,'Ожидает активации',15,'#a36512',700);
  const label=p==='orderSchemeBuyStopLimit'?'Buy Stop Limit':p==='orderSchemeRest'?'Оставшиеся котировки':'Следующая Ask';
  if(p==='orderSchemePendingReview')body+=oText(10,216,'После активации все Ask выше 103 USD.',13,'#31576b');
  else body+=oBox(10,207,300,39,'#2a7a9d','#2a7a9d')+oText(160,232,label,15,'white',700,'middle');
  return oImage(orderSvg(body,W,H),W,H,[0,0,W,H],oSpot(p,10,207,300,39,label));
 }
 let body=oText(20,26,'Учебные Ask · ситуация B',20)+oText(20,50,'Текущая: '+quotes[through]+' USD',20,'#176a95',700);
 const x=i=>35+i*64,y=v=>214-(v-96)*10;
 for(const k of [100,102,103,105,108]){if(k===103&&order==='stop')continue;const yy=y(k),isKey=k===102||k===103,c=k===102?'#a36512':k===103?'#438dad':'#e3edf4';body+='<line x1="35" x2="432" y1="'+yy+'" y2="'+yy+'" stroke="'+c+'" stroke-dasharray="'+(isKey?'5 3':'none')+'"/>';if(isKey){const t=k===102?"Триггер":"Лимит",ly=order==='stop'?yy+5:k===102?yy+10:yy-5;body+='<path d="M432 '+yy+'L437 '+(ly-4)+'" stroke="'+c+'" fill="none"/>'+oText(439,ly,t+' '+k,12,c,700)}else if(k!==105)body+=oText(439,yy+5,k,13,'#587687');}
 let pts=quotes.slice(0,through+1).map((v,i)=>x(i)+','+y(v)).join(' ');body+='<polyline points="'+pts+'" stroke="#1579a7" stroke-width="3" fill="none"/>';
 for(let i=0;i<=through;i++)body+='<circle cx="'+x(i)+'" cy="'+y(quotes[i])+'" r="6" fill="#1579a7"/>'+oText(x(i),y(quotes[i])-10,quotes[i],16,'#193b50',700,'middle');
 let activeState=order==='stop'?'Buy Stop · триггер 102':'Buy Stop Limit · триггер 102, лимит 103';
 let stateText=state.status==='executed'?'Исполнено по '+state.fillPrice:state.status==='activatedLimit'?'Активирован лимит. Исполнения нет.':'Ожидает активации';
 body+=oText(20,240,activeState,17)+oText(20,264,stateText,17,state.status==='executed'?'#287654':'#a36512');
 const label=p==='orderSchemeBuyStopLimit'?'Buy Stop Limit':p==='orderSchemeRest'?'Оставшиеся котировки':'Следующая Ask';
 if(p!=='orderSchemePendingReview')body+=oBox(20,274,480,35,'#2a7a9d','#2a7a9d')+oText(260,298,label,18,'white',700,'middle');
 else body+=oText(20,294,'Ни одна Ask после активации не была ≤ 103 USD.',15,'#31576b');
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
 let body=oText(12,21,'Стакан после заявки',17,'#193b50',700)+oText(12,42,'Ask · продажа',14,'#983f34')+oText(172,42,'Bid · покупка',14,'#236f55');
 const asks=book.asks.slice().reverse(),bids=book.bids;
 for(let i=0;i<3;i++){
  const a=asks[i],b=bids[i],y=49+i*23;
  if(a)body+=oBox(12,y,144,20,'#fbedeb','#ebc7c2')+oText(19,y+15,oFmt(a.price),14,'#983f34')+oText(149,y+15,a.quantity+' ед.',13,'#983f34',600,'end');
  if(b)body+=oBox(172,y,136,20,'#edf7f2','#cfebde')+oText(179,y+15,oFmt(b.price),14,'#236f55')+oText(302,y+15,b.quantity+' ед.',13,'#236f55',600,'end');
 }
 body+=oBox(12,123,296,44,'#eef7fc','#c4dceb')+oText(22,140,limit?'Buy Limit · 8 ед.':'Market Buy · 8 ед.',16)+oText(22,157,'Исполнено '+r.filled+' из '+r.requested,16,'#22684b',700);
 let y=188;for(const f of r.fills){body+=oText(20,y,f.quantity+' ед. × '+oFmt(f.price)+' USD',16,'#1d566f');y+=21}
 if(limit){body+=oText(20,234,'Остаток в стакане: '+r.resting+' ед.',16,'#1d566f',700)+oText(20,254,'Лимит '+oFmt(r.limitPrice)+' USD',15,'#1d566f')}
 else{body+=oText(20,234,'Средняя цена '+oFmt(r.averagePrice)+' USD',16,'#1d566f',700)+oText(20,254,'Проскальзывание '+oFmt(r.slippage)+' USD/ед.',14,'#a65d11')}
 body+=oText(12,277,'Условная модель · без комиссии',13,'#577789');
 return {...oImage(orderSvg(body,W,H),W,H,[0,0,W,H],oSpot('orderSchemeReview',0,0,1,1,'Просмотр исполнения')),readOnly:true}
}
const orderGuides={
 O01:c=>[
  orderAction('ask','Нажмите лучшую цену продажи Ask','По 1 440 предлагают 45 единиц. Это первая встречная цена для рыночной покупки.','orderSchemeAsk','Лучшая доступная цена продажи Ask составляет 1 440.'),
  orderAction('bid','Нажмите лучшую цену покупки Bid','По 1 430 готовы купить 10 единиц. Цена последней сделки здесь тоже 1 430.','orderSchemeBid','Спред равен 1 440 − 1 430 = 10. Last показывает цену последней сделки.')
 ],
 O02:c=>[orderAction('marketBuy','Отправьте Market Buy на 8 единиц','По лучшей цене доступно только 4. Купим 8 единиц по существующим встречным заявкам.','orderSchemeMarket','Исполнены 4 по 100,10 и 4 по 100,20. Посмотрите результат.'),orderReview('marketAverage','marketAverage','По какой средней цене куплены 8 единиц?','Посмотрите две строки исполнения и среднюю цену в модели.',q=>String(q.s.orderResult?.averagePrice??''),[[10010,'100,10 USD'],[10015,'100,15 USD'],[10020,'100,20 USD']],'4 по 100,10 и 4 по 100,20: средняя 100,15, проскальзывание 0,05 USD на единицу.')],
 O03:c=>[
  orderAction('limitPrice','Нажмите цену 100,10 в Ask','Buy Limit: дороже указанной цены покупать нельзя.','orderSchemeLimitPrice','Вы выбрали цену лимита 100,10 USD.'),
  orderAction('limitBuy','Нажмите «Купить 8»','В исходном стакане по лимиту доступны только 4 единицы.','orderSchemeLimitBuy','4 единицы куплены по 100,10. Посмотрите результат.'),
  orderReview('limitRest','limitRest','Сколько единиц осталось в нашей заявке?','Лимит 100,10: дороже покупать нельзя. Посмотрите исполненный объём и остаток.',q=>String(q.s.orderResult?.resting??''),[[0,'0 единиц'],[4,'4 единицы'],[8,'8 единиц']],'Исполнено 4 из 8; остальные 4 остаются лимитной заявкой по 100,10.')
 ],
 O04:c=>[
  orderAction('stopSchema','Нажмите Buy Stop на авторской схеме','Выше цены стоят Buy Stop и Sell Limit. Ниже стоят Sell Stop и Buy Limit. Стоп активирует заявку, лимит ограничивает цену.','orderSchemeStop','Стоп ждёт условия активации; после активации Stop становится рыночной заявкой.'),
  orderAction('stop1','Раскройте следующую Ask','Buy Stop сработает, когда Ask достигнет 102 или поднимется выше. Пока Ask равна 100.','orderSchemeStop1','Ask 101: триггер не достигнут.'),
  orderAction('stop2','Раскройте ещё одну Ask','Сравните следующую цену продавца с порогом 102. Рыночная заявка исполняется по доступной цене.','orderSchemeStop2','Ask 105: стоп активирован и покупка исполнена по 105, а не по 102.'),
  orderAction('stopLimit','Повторите с Buy Stop Limit','Порог тот же, 102. После активации покупка возможна только по 103 или дешевле.','orderSchemeBuyStopLimit','Условия нового ордера: активация 102, лимит цены 103.'),

  orderAction('limit2','Откройте следующую Ask','Как и раньше, Ask 101 ниже порога 102. Что произойдёт при скачке выше лимита 103?','orderSchemePending2','Ask 105 активировала ордер. Покупка не исполняется: 105 дороже лимита 103.'),
  orderAction('rest','Покажите оставшиеся котировки','Проверим, появилась ли встречная цена не выше 103.','orderSchemeRest','В ситуации B ни одна последующая Ask не достигла лимита. Ордер остался неисполненным.'),
  {key:'stopLimitReview',kind:'field',field:'stopLimitReview',prompt:'Исполнился ли Buy Stop Limit?',hint:'Сравните котировки после активации с лимитом 103 USD.',expected:c=>c.s.stopLimitResult?.fillPrice===null?'no':'yes',options:[{value:'yes',label:'Да, исполнен по 105 USD'},{value:'no',label:'Нет, ордер активирован, но не исполнен'}],teach:false,feedback:'Триггер 102 активировал лимитную заявку, но ни одна следующая Ask не достигла 103 USD или ниже. Покупки не было.',skipExplain:'Триггер 102 активировал лимитную заявку, но ни одна следующая Ask не достигла 103 USD или ниже. Покупки не было.',done:c=>!!c.s.stopLimitResult&&String(c.value('stopLimitReview'))===(c.s.stopLimitResult.fillPrice===null?'no':'yes')}
 ]
};
for(const o of ORDER_TOPICS){
 configs[o.id]={title:o.title,theory:o.theory,task:o.task,init(c){return{cutoffIndex:c.H.frames.D1.find(r=>r.row[0]==='2018-06-25').end,tf:'D1',mode:'candles',zoom:innerWidth<1000?15:60}},
 allow:orderFreeze,feedback:o.id==='O04'?'Последующие Ask не вернулись к 103 USD или ниже. Stop Limit активирован, но не исполнен. Учебный счёт не изменился.':'Вы выполнили авторскую учебную модель. Она не изменяет реальные котировки или учебные сделки в терминале.',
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
 return {ok:!!ok,message:'Выполните показанные действия учебной модели.'}}
 };
}

const studyPlates={"T02": {"src": "./img/img-545bc10cf7cab3049371.webp", "width": 1448, "height": 814, "viewBox": [0, 0, 1448, 814], "prompt": "Нажмите на синий бар", "hint": "Чёрточка слева показывает открытие, справа закрытие. Концы линии показывают максимум и минимум.", "feedback": "Теперь сменим вид той же свечи на графике.", "asset": "course-bar-anatomy-ru.webp", "hotspot": {"x": 219, "y": 228, "w": 238, "h": 476, "label": "Нажмите на синий бар", "id": "authorSchemeT02"}}, "T04": {"src": "./img/img-f966f44645abdefc1812.webp", "width": 1600, "height": 900, "viewBox": [0, 20, 1600, 560], "prompt": "Нажмите на группу с большим объёмом", "hint": "Сравниваем столбики за одинаковые интервалы. Чем выше столбик, тем больше акций сменило владельца.", "feedback": "На графике столбик стоит под своей свечой.", "asset": "course-volume-context-ru.webp", "hotspot": {"x": 870, "y": 268, "w": 668, "h": 197, "label": "Нажмите на группу с большим объёмом", "id": "authorSchemeT04"}, "mobile": {"prompt": "Нажмите на группу с большим объёмом", "hint": "Сравниваем столбики за одинаковые интервалы. Чем выше столбик, тем больше акций сменило владельца.", "feedback": "На графике столбик стоит под своей свечой.", "asset": "course-volume-context-ru.webp", "src": "./img/img-caac591c47f041f53068.png", "width": 800, "height": 852, "viewBox": [0, 0, 800, 852], "hotspot": {"x": 70, "y": 555, "w": 668, "h": 197, "label": "Нажмите на группу с большим объёмом", "id": "authorSchemeT04"}}}, "T10": {"src": "./img/img-8382795e16608dfc21f3.webp", "width": 1600, "height": 900, "viewBox": [0, 0, 1600, 900], "prompt": "Найдите большой объём при слабом движении", "hint": "В одном примере объём высокий, но цена почти не продвигается. В другом растут и объём, и цена.", "feedback": "Сравним объём и размах двух реальных свечей.", "asset": "course-effort-result-ru.webp", "hotspot": {"x": 38, "y": 279, "w": 721, "h": 487, "label": "Найдите большой объём при слабом движении", "id": "authorSchemeT10"}, "mobile": {"prompt": "Найдите большой объём при слабом движении", "hint": "В одном примере объём высокий, но цена почти не продвигается. В другом растут и объём, и цена.", "feedback": "Сравним объём и размах двух реальных свечей.", "asset": "course-effort-result-ru.webp", "src": "./img/img-0967a09d0d2b577d1a3a.png", "width": 750, "height": 1249, "viewBox": [0, 0, 750, 1249], "hotspot": {"x": 8, "y": 106, "w": 734, "h": 508, "label": "Найдите большой объём при слабом движении", "id": "authorSchemeT10"}}}, "B01": {"src": "./img/img-de6e3eac8c3c16c3097d.webp", "width": 1600, "height": 900, "viewBox": [1065, 65, 535, 790], "prompt": "Нажмите на стрелку роста", "hint": "Покупку называют длинной позицией, или лонгом. Рост цены идёт ей на пользу. У короткой позиции всё наоборот.", "feedback": "Buy открывает покупку. Позже попробуем Sell.", "asset": "course-basic-concepts-ru.webp", "hotspot": {"x": 1152, "y": 191, "w": 387, "h": 262, "label": "Нажмите на стрелку роста", "id": "authorSchemeB01"}}, "T21": {"src": "./img/img-7a7505087588fb8dcf61.webp", "width": 1600, "height": 900, "viewBox": [633, 112, 950, 610], "prompt": "Нажмите на красный пунктир стопа", "hint": "Стоп ставим ниже минимума отката. В нашем примере TSLA вход будет после подтверждения роста.", "feedback": "Проверим, где поставить стоп на графике TSLA.", "asset": "course-exit-plan-ru.webp", "hotspot": {"x": 949, "y": 518, "w": 596, "h": 69, "label": "Нажмите на красный пунктир стопа", "id": "authorSchemeT21"}}, "T27": {"src": "./img/img-99be3be3b66812d7aa9e.webp", "width": 1942, "height": 809, "viewBox": [0, 0, 1150, 809], "prompt": "Нажмите «План и факт»", "hint": "Сравните запланированные условия сделки с её фактическим исполнением.", "feedback": "Проверим исполнение в журнале.", "asset": "course-journal-ru.webp", "hotspot": {"x": 594, "y": 303, "w": 496, "h": 244, "label": "Нажмите «План и факт»", "id": "authorSchemeT27"}}};
Object.assign(studyPlates.T21.hotspot,{y:491,h:74});
studyPlates.T21.viewBox=[610,97,990,610];
// The journal is a complete workflow, not an isolated Plan/Fact panel.
studyPlates.T27.viewBox=[0,0,1942,809];
Object.assign(studyPlates.T27.hotspot,{x:625,y:190,w:445,h:430});
studyPlates.T27.mobile={...studyPlates.T27,viewBox:[610,175,475,460]};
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
   const mark=skipMark(m);if(!mark){fail('Нужные точки должны быть видны на графике.');return false}
   const pts=markPoints(m),labels=pts.map(p=>p.date.replace('T',' ')+' · '+Number(p.price).toLocaleString('ru-RU',{maximumFractionDigits:4})).join(' → ');
   S().microSkipPending={type:'mark',topic:C().step.id,key:m.key,mark,explanation:'На графике показана разметка: '+labels+'.',at:Date.now()};
  }else{
   const want=canonical(m);if(!['number','string'].includes(typeof want)||typeof want==='number'&&!Number.isFinite(want)){fail('Не удалось проверить вариант разбора.');return false}
   const label=opts(m).find(o=>String(o.value)===String(want))?.label??(typeof want==='number'?want.toLocaleString('ru-RU',{maximumFractionDigits:6}):want);
   const explanation=('Ответ: '+label+'. ')+(resolve(m.skipExplain)||resolve(m.feedback)||m.hint||'');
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
  return [...unique.slice(offset),...unique.slice(0,offset)].map(v=>({value:String(v),label:v.toLocaleString('ru-RU',{maximumFractionDigits:6})}));
 };
 const equal=(a,b,m)=>{if(m.accept)return !!m.accept(C(),a);if(Array.isArray(b))return b.some(x=>String(x)===String(a));if(typeof b==='number'){let n=Number(String(a).replace(/\s/g,'').replace(',','.'));return a!==''&&Number.isFinite(n)&&Math.abs(n-b)<= (m.precision!==undefined?Math.pow(10,-m.precision)*.001:Math.max(.00001,Math.abs(b)*1e-8))}return String(a)===String(b)};
 function storeField(m,v){const c=C();if(!m.field)return;const b=c.s.form[m.field];if(m.multiple)c.s.form[m.field]=[...new Set([...(Array.isArray(b)?b:[]),v])];else c.s.form[m.field]=v;}
 function complete(m,answer){
  if(!m||pending()||skipPending()||doneKeys().includes(m.key))return;
  if(m.field&&answer!==undefined)storeField(m,answer);
  S().microPending={key:m.key,prompt:m.prompt,hint:m.feedback||'Верно. Нажмите «Дальше».',optional:false};S().microMark=null;
  bridge.save();
  // Progress is committed once by the shared feedback timer, including modal actions.
 }
 function advancePending(redraw=true){const p=pending();if(!p)return false;if(!doneKeys().includes(p.key))doneKeys().push(p.key);S().microPending=null;S().microAnswer='';S().microNotice='';S().microMark=null;bridge.save();if(redraw)bridge.refresh();return true}
 function fail(msg){S().microNotice=msg||'Попробуйте ещё раз. Посмотрите подсказку.';bridge.save();bridge.guide()}
 function handlePin(e,m=current()){
  if(!m||m.kind!=='capture'||pending())return;
  const value=e.barId||C().selected();if(!value)return;const want=expected(m);if(want!==undefined&&!equal(value,want,m)){fail((C().mode==='bars'?'Выбран другой бар. ':'Выбрана другая свеча. ')+(m.hint||''));return}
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
 const clues={failedDecision:'Если цена закрылась под зоной, покупатели не удержали её.',volRelation:'Первое число относится к остановке, второе к повторному подходу.',decision2:'Внутри диапазона ещё нет выхода за его границу.',decision3:'Выход уже есть. Вернулась ли цена к границе?',decision4:'После возврата проверьте, возобновилось ли движение.',decision5:'Сравните направление пробоя и движения после отката.',direction:C().step.id==='T15'?'Проверьте, остался ли откат ниже бывшей поддержки и обновился ли минимум.':'Сравните закрытия до и после возврата к 296,14.',reason:m.hint.includes('15.12')?'Откат виден на графике. Сравните его вершину 387,39 с уровнем 391,66.':'Сравните минимумы и закрытия трёх последних дневных свечей: они повышаются. Был ли откат к уровню?',marketAverage:'По лучшей цене куплены только 4 единицы. Учтите цену остальных четырёх.',limitRest:'Из 8 единиц вычтите объём покупки по 100,10.',stopLimitReview:'Активация создаёт лимитную заявку. Появлялась ли после этого Ask не выше 103?',structure:'Если и вершины, и впадины поднимаются, цена движется вверх.',comparison:C().step.id==='T06'?'Сравните длину движений по вертикали. Дошёл ли откат до начала роста?':'Высота столбика показывает объём. Расстояние от минимума до максимума показывает размах свечи.',hypothesis:'Большой объём и меньший размах указывают на встречное предложение. Проверим реакцию цены при новом росте.',nextCheck:'Одна зелёная свеча не показывает, удержалась ли цена выше максимума.',changedFields:'Период задаёт число закрытий для расчёта средней. Исторические цены остаются прежними.',process:'Сравните фактическую цену выхода со стопом в плане.',observation:'Сначала сравните закрытие с уровнем. Затем сравните высоту последних столбиков объёма.',budget:'Лимит должен покрывать весь расчётный убыток с комиссиями.',stopId:'При покупке стоп должен быть ниже минимума теста.',targetId:'Нужна вершина выше входа. Найдите её слева на графике.'};
 fail((clues[m.key]||clues[m.field]||m.hint||'Сверьте ответ с графиком.')+' Попробуйте ещё раз.');return}
   storeField(m,typeof want==='number'?String(v):v);bridge.commit({type:'input',key:m.field,value:typeof want==='number'?String(v):v});complete(m);bridge.refresh();
  } else if(m.kind==='custom'){bridge.custom(m.action,m)}
  else if(m.kind==='sltp'){
   const raw=S().microAnswer??'',want=expected(m);if(raw===''||!equal(raw,want,m)){fail('Проверьте цену по сохранённому плану.');return}
   S().microSLTP??={};S().microSLTP[m.field]=Number(String(raw).replace(',','.'));
   if(S().microSLTP.stop!=null&&S().microSLTP.target!=null){if(!bridge.sltp(S().microSLTP.stop,S().microSLTP.target)){fail('Проверьте выбранную позицию и план.');return}}
   complete(m);bridge.refresh()
  }
 }
 function markPoint(m,bar,clickPrice,x,y,meta){
  const points=resolve(m.mark?.points)||[];let progress=S().microMark;if(!progress||progress.key!==m.key)progress=S().microMark={key:m.key,points:[]};
  const at=progress.points.length,p=points[at];if(!p){fail('Выберите отмеченную точку.');return}
  const frame=C().bar(C().tf,resolve(p.date)),index=frame?.end;if(!frame){fail('Нужная точка вне текущего графика. Верните исходный масштаб.');return}
  const px=resolve(p.price),span=meta.hi-meta.lo,tol=Math.max(.0001,span*.055),visible=C().view.findIndex(b=>b.end===index);
  if(visible<0||Math.abs(bar.end-index)>0||Math.abs(clickPrice-px)>tol){fail(m.teach?'Нажмите на оранжевую точку.':'Проверьте выбранный экстремум и цену.');return}
  progress.points.push({index,price:px});bridge.save();
  if(progress.points.length===points.length){
   const a=progress.points[0],b=progress.points[1],mark=m.mark.kind==='level'?{kind:'level',price:a.price}:{kind:m.mark.kind,a,b};
   if(bridge.addMark(mark)){complete(m);bridge.refresh()}
  } else bridge.refresh()
 }
 function chartHit(bar,clickPrice,x,y,meta){const m=current();if(skipPending())return true;if(!m||pending())return false;
  if(m.kind==='sltp'&&m.teach){const want=expected(m),tol=(meta.hi-meta.lo)*15/Math.max(1,meta.bot-meta.top);
   if(y<meta.top||y>meta.bot||Math.abs(clickPrice-want)>tol){fail('Нажмите на оранжевый уровень на графике.');return true}
   S().microAnswer=String(want);bridge.save();submit();return true
  }
  if(m.kind==='mark'){markPoint(m,bar,clickPrice,x,y,meta);return true}
  if(m.kind==='axis'){const t=target(m),ok=t==='timeAxis'?y>=meta.volBot&&y<=meta.height:t==='priceAxis'?x>=meta.right-5&&x<=meta.svgWidth&&y>=meta.top&&y<=meta.bot:false;if(ok){bridge.commit({type:'axis',axis:t});complete(m);bridge.refresh()}else fail('Нажмите на выделенную шкалу.');return true}
  return false;
 }
 function overlay(meta){
  const m=current();if(!m||pending()||skipPending())return null;let targetDate=null,price=null;
  if(m.kind==='sltp'&&m.teach){const v=expected(m);return Number.isFinite(v)?{level:true,price:v,label:(m.field==='stop'?'Стоп-лосс ':'Тейк-профит ')+Number(v).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:4})}:null}
  if(m.kind==='capture'&&m.teach)targetDate=target(m)||expected(m);
  if(m.kind==='mark'&&m.teach){const points=resolve(m.mark?.points)||[],p=points[S().microMark?.key===m.key?S().microMark.points.length:0];if(p){targetDate=resolve(p.date);price=resolve(p.price)}}
  if(m.kind==='axis')return {axis:target(m)};
  if(!targetDate)return null;let frame=C().bar(C().tf,targetDate),i=C().view.findIndex(b=>b.end===frame?.end);if(i<0)return null;if(C().step.id==='T06')price=C().view[i].row[3];return {index:i,price,label:(C().step.id==='T06'?'Минимум':resolve(m.label))||({'n18-stop':'Остановка','n19-break':'Пробой','n20-pivot':'Тест'}[m.key])||(m.kind==='mark'?'Точка':C().mode==='bars'?'Бар':'Свеча')}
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
 function info(){const m=current(),p=pending(),sk=skipPending();if(sk)return {prompt:'Разбор ответа',hint:sk.explanation,ready:true,key:sk.key,skipped:true};if(p)return {prompt:'Отлично!',hint:p.hint,ready:true,key:p.key};if(!m)return {prompt:'Задание готово к проверке',hint:'Сверим все выполненные действия.',ready:true};let prompt=m.prompt,hint=S().microNotice||m.hint||'';if(m.kind==='mark'&&S().microMark?.key===m.key&&S().microMark.points.length){const pts=resolve(m.mark?.points)||[],a=pts[0],b=pts[S().microMark.points.length];prompt=m.mark?.kind==='zone'?(b?.price>=a?.price?'Отметьте верхнюю границу зоны':'Отметьте нижнюю границу зоны'):'Нажмите на вторую отмеченную точку';hint=m.mark?.kind==='zone'&&a?.date===b?.date?'Вторая точка на той же свече. Первая уже отмечена.':'Первая точка уже отмечена на графике.'}
 return {prompt,hint,m,ready:['field','custom','sltp'].includes(m.kind),error:!!S().microNotice}}
 return {plan,current,pending,skipPending,canSkip,beginSkip,finishSkip,expected,target,opts,complete,advancePending,handleEvent,submit,allow,chartHit,overlay,info,fail};
}
