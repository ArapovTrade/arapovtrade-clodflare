import { CommonModule } from '@angular/common';
import { Component, DOCUMENT, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ReplayCase, ReplayCaseMeta, ReplayCandle, ReplayCategory, ReplayLanguage, ReplayControl } from './historical-replay.data';
import { replayMetadata } from './historical-replay.metadata';
import { categoryLabels } from './replay-categories.labels';
import { evaluateTrade, planTrade, TradeSide } from './replay-position';
import { tradeLabels } from './replay-position.labels';
import { learningRoutes } from '../../learning/learning-routes.data';

export const REPLAY_KEY = 'arapov-replay-model-v2';
const cases = replayMetadata;
const categoryIds = ['trend','levels','volume','scenarios','risk','psychology'] as const;
type CategoryFilter = 'all' | ReplayCategory;
const CASE_IDS = new Set(cases.map(c => c.id));
const labels = {
 ru: {aboutTrainer:'Как работает тренажёр',title:'Тренажёр торговых сценариев',sourceChart:'График из исходного обзора',outcomeChart:'График из последующего обзора',outcomeSource:'Последующий обзор на TradingView',intro:'Принимайте решения на учебных графиках по авторским обзорам. Раскрывайте следующие свечи, сравнивайте итог с последующим обзором и рассчитывайте результат учебной сделки с учётом стопа, цели и комиссии.',start:'Начать тренажёр',collapse:'Свернуть тренажёр',all:'Выберите учебную ситуацию',recommended:'Для этого учебного маршрута',completed:'Разобрано',of:'из',save:'Прогресс сохраняется в браузере.',unavailable:'Сохранение в браузере недоступно.',case:'Учебная ситуация',publication:'Дата публикации',visible:'Последняя открытая свеча',timeframe:'Учебный график по историческому разбору',instruction:'Следующие свечи скрыты.',graph:'Учебный свечной график',selectDirection:'Какой сценарий вы рассматриваете?',up:'Рост',down:'Снижение',range:'Диапазон',wait:'Ожидание',support:'Поддержка, USDT',resistance:'Сопротивление, USDT',markSupport:'Поставить поддержку на графике',markResistance:'Поставить сопротивление на графике',cancelLevel:'Отменить выбор уровня',levelHint:'Выберите уровень и нажмите на график или введите цену вручную.',levelError:'Поддержка должна быть ниже сопротивления. Укажите две положительные цены.',condition:'При каком условии вы пересмотрите сценарий?',conditionPlaceholder:'Например, закрепление цены за уровнем…',confirm:'Зафиксировать сценарий',confirmed:'Сценарий зафиксирован',revealDay:'+1 шаг',revealWeek:'+7 шагов',revealAll:'До конца периода',again:'Начать заново',allCandles:'Весь период',recent:'Последние 30 свечей',open:'Открытие',high:'Максимум',low:'Минимум',close:'Закрытие',volume:'Условная активность',result:'Разбор ситуации',your:'Ваш сценарий',observed:'Движение модели',startClose:'Начальная цена',endClose:'Итоговая цена',periodLow:'Минимум периода',periodHigh:'Максимум периода',change:'Изменение цены',supportReached:'Цена достигла поддержки или опустилась ниже.',supportNot:'Цена не достигла указанной поддержки.',resistanceReached:'Цена достигла сопротивления или поднялась выше.',resistanceNot:'Цена не достигла указанного сопротивления.',original:'Исходный сценарий публикации',conclusion:'Разбор учебной ситуации',tradingview:'Оригинальная публикация на TradingView',theory:'Повторить теорию',candles:'Материалы автора',nextCase:'Следующее задание →',nojs:'Для интерактивного раскрытия свечей включите JavaScript. Исходные исторические разборы доступны по ссылкам ниже.',dateBefore:'Показано',dateAfter:'Шагов открыто',invalidCondition:'Укажите условие пересмотра сценария.'},
 uk: {aboutTrainer:'Як працює тренажер',title:'Тренажер торгових сценаріїв',sourceChart:'Графік із початкового огляду',outcomeChart:'Графік із наступного огляду',outcomeSource:'Наступний огляд на TradingView',intro:'Ухвалюйте рішення на навчальних графіках за авторськими оглядами. Відкривайте наступні свічки, порівнюйте підсумок з наступним оглядом і розраховуйте результат навчальної угоди з урахуванням стопа, цілі й комісії.',start:'Почати тренажер',collapse:'Згорнути тренажер',all:'Оберіть навчальну ситуацію',recommended:'Для цього навчального маршруту',completed:'Розібрано',of:'з',save:'Прогрес зберігається в браузері.',unavailable:'Збереження в браузері недоступне.',case:'Навчальна ситуація',publication:'Дата публікації',visible:'Остання відкрита свічка',timeframe:'Навчальний графік за історичним розбором',instruction:'Наступні свічки приховані.',graph:'Навчальний свічковий графік',selectDirection:'Який сценарій ви розглядаєте?',up:'Зростання',down:'Зниження',range:'Діапазон',wait:'Очікування',support:'Підтримка, USDT',resistance:'Опір, USDT',markSupport:'Позначити підтримку на графіку',markResistance:'Позначити опір на графіку',cancelLevel:'Скасувати вибір рівня',levelHint:'Оберіть рівень і натисніть на графік або введіть ціну вручну.',levelError:'Підтримка має бути нижчою за опір. Вкажіть дві додатні ціни.',condition:'За якої умови ви переглянете сценарій?',conditionPlaceholder:'Наприклад, закріплення ціни за рівнем…',confirm:'Зафіксувати сценарій',confirmed:'Сценарій зафіксовано',revealDay:'+1 крок',revealWeek:'+7 кроків',revealAll:'До кінця періоду',again:'Почати заново',allCandles:'Увесь період',recent:'Останні 30 свічок',open:'Відкриття',high:'Максимум',low:'Мінімум',close:'Закриття',volume:'Умовна активність',result:'Розбір ситуації',your:'Ваш сценарій',observed:'Рух моделі',startClose:'Початкова ціна',endClose:'Підсумкова ціна',periodLow:'Мінімум періоду',periodHigh:'Максимум періоду',change:'Зміна ціни',supportReached:'Ціна досягла підтримки або опустилася нижче.',supportNot:'Ціна не досягла зазначеної підтримки.',resistanceReached:'Ціна досягла опору або піднялася вище.',resistanceNot:'Ціна не досягла зазначеного опору.',original:'Початковий сценарій публікації',conclusion:'Розбір навчальної ситуації',tradingview:'Оригінальна публікація на TradingView',theory:'Повторити теорію',candles:'Матеріали автора',nextCase:'Наступне завдання →',nojs:'Для інтерактивного розкриття свічок увімкніть JavaScript. Початкові історичні розбори доступні за посиланнями нижче.',dateBefore:'Показано',dateAfter:'Кроків відкрито',invalidCondition:'Вкажіть умову перегляду сценарію.'},
 en: {aboutTrainer:'How the trainer works',title:'Trading Scenario Trainer',sourceChart:'Chart from the original review',outcomeChart:'Chart from the subsequent review',outcomeSource:'Subsequent review on TradingView',intro:'Make decisions on educational charts based on the author’s analyses. Reveal the next candles, compare the result with the subsequent review and calculate practice trade outcomes with a stop, target and fees.',start:'Start chart trainer',collapse:'Collapse trainer',all:'Choose a practice scenario',recommended:'For this learning route',completed:'Reviewed',of:'of',save:'Progress is saved in your browser.',unavailable:'Browser storage is unavailable.',case:'Practice scenario',publication:'Publication date',visible:'Last revealed candle',timeframe:'Educational chart based on a historical analysis',instruction:'Future candles are hidden.',graph:'Educational candlestick chart',selectDirection:'Which scenario do you consider?',up:'Rise',down:'Decline',range:'Range',wait:'Wait',support:'Support, USDT',resistance:'Resistance, USDT',markSupport:'Mark support on the chart',markResistance:'Mark resistance on the chart',cancelLevel:'Cancel level selection',levelHint:'Select a level and tap the chart, or enter a price manually.',levelError:'Support must be below resistance. Enter two positive prices.',condition:'What would make you revise your scenario?',conditionPlaceholder:'For example, a close beyond the level…',confirm:'Lock in scenario',confirmed:'Scenario locked',revealDay:'+1 step',revealWeek:'+7 steps',revealAll:'Reveal full period',again:'Start again',allCandles:'Full period',recent:'Latest 30 candles',open:'Open',high:'High',low:'Low',close:'Close',volume:'Simulated activity',result:'Scenario review',your:'Your scenario',observed:'Modeled price movement',startClose:'Starting price',endClose:'Ending price',periodLow:'Period low',periodHigh:'Period high',change:'Price change',supportReached:'Price reached or fell below your support level.',supportNot:'Price did not reach your support level.',resistanceReached:'Price reached or rose above your resistance level.',resistanceNot:'Price did not reach your resistance level.',original:'Original publication scenario',conclusion:'Practice scenario review',tradingview:'Original TradingView publication',theory:'Review the theory',candles:'Author materials',nextCase:'Next exercise →',nojs:'Enable JavaScript for interactive candle replay. The original historical analyses are linked below.',dateBefore:'Visible',dateAfter:'Steps revealed',invalidCondition:'Enter a condition for revising your scenario.'}
} as const;

type Scenario = ''|'up'|'down'|'range'|'wait';
type Level = 'support'|'resistance';
export function parseReplayCompleted(raw:string|null):string[] {
 try { const value = JSON.parse(raw || '[]'); return Array.isArray(value) ? [...new Set(value.filter((x:unknown): x is string => typeof x==='string'&&CASE_IDS.has(x)))] : []; }
 catch {return [];}
}
export function replayPrice(text:string):number|null {
 const normalized=text.trim().replace(/\s/g,'').replace(',','.');
 if(!/^\d+(?:\.\d{1,8})?$/.test(normalized))return null;
 const n=Number(normalized);return Number.isFinite(n)&&n>0&&n<1e9?n:null;
}
export function replaySlice(c:ReplayCase,index:number, recent:boolean):readonly ReplayCandle[] {
 const rows=c.candles.slice(0,Math.max(c.cutoffIndex,Math.min(index,c.revealIndex))+1);return recent?rows.slice(-30):rows;
}
export type ReplayControlGroup = {kind:ReplayControl['kind'],values:readonly (readonly number[])[]};
export function groupReplayControls(anchors:readonly ReplayControl[]):ReplayControlGroup[] {
 const groups=new Map<ReplayControl['kind'],ReplayControl[]>();
 for(const anchor of anchors){
  if(!groups.has(anchor.kind))groups.set(anchor.kind,[]);
  groups.get(anchor.kind)!.push(anchor);
 }
 return Array.from(groups,([kind,entries])=>{
  const evidence=entries.map(a=>a.evidence.replace(/(?<=\d)[\s\u00a0\u202f]+(?=\d)/g,''));
  const ranges=evidence.flatMap(source=>Array.from(source.matchAll(/(?:^|[^\d.,])(\d+(?:[.,]\d+)?)\s*(?:[–—-]|до|to)\s*(\d+(?:[.,]\d+)?)(?![\d.,])/gi),match=>[Number(match[1].replace(',','.')),Number(match[2].replace(',','.'))].sort((a,b)=>a-b)));
  const prices=[...new Set(entries.map(a=>a.price))];
  const used=new Set<number>();
  const values:number[][]=[];
  for(const price of prices){
   if(used.has(price))continue;
   const range=ranges.find(pair=>pair[0]!==pair[1]&&pair.includes(price)&&pair.every(n=>prices.includes(n)&&!used.has(n)));
   const item=range??[price];
   values.push(item);item.forEach(n=>used.add(n));
  }
  return {kind,values};
 });
}
@Component({selector:'app-historical-replay',standalone:true,imports:[CommonModule,RouterLink],templateUrl:'./historical-replay.component.html',styleUrl:'./historical-replay.component.scss'})
export class HistoricalReplayComponent implements OnChanges,OnDestroy {
 @Input({required:true}) lang:ReplayLanguage='ru';
 @Input({required:true}) routeId='beginner';
 private readonly document=inject(DOCUMENT);
 readonly cases=cases;readonly routes=learningRoutes;readonly scenarios=['up','down','range','wait'] as const;
 readonly selectedId=signal(cases[0].id);readonly expanded=signal(false);readonly ready=signal(false);
 readonly selectedMeta=computed(()=>cases.find(c=>c.id===this.selectedId())??cases[0]);
 readonly dataset=signal<readonly ReplayCase[]|null>(null);readonly loadFailed=signal(false);readonly loading=signal(false);
 readonly selected=computed(()=>{const c=this.dataset()?.find(c=>c.id===this.selectedId());if(!c)throw new Error('Historical case data not loaded');return c;});
 readonly controlGroups=computed(()=>groupReplayControls(this.selected().anchors));
 readonly mobileFiltersExpanded=signal(false);
 readonly category=signal<CategoryFilter>('all');readonly onlyIncomplete=signal(false);readonly categoryIds=categoryIds;
 readonly filtered=computed(()=>cases.filter(c=>(this.category()==='all'||c.primaryCategory===this.category())&&(!this.onlyIncomplete()||!this.done(c.id)||c.id===this.selectedId())));
 readonly candidates=computed(()=>cases.filter(c=>(this.category()==='all'||c.primaryCategory===this.category())&&!this.done(c.id)&&c.id!==this.selectedId()));
 readonly pricePrecision=computed(()=>{const p=this.selected().stats.initialClose;return p<.001?8:p<.1?6:p<2?5:p<100?3:2;});
 readonly axisPrecision=computed(()=>this.selected().stats.initialClose>=1000?0:this.pricePrecision());
 readonly symbol=computed(()=>this.selectedMeta().symbol.split(':').at(-1)??this.selectedMeta().symbol);
 readonly quoteAsset=computed(()=>this.selectedMeta().quoteAsset);
 readonly baseAsset=computed(()=>{const ticker=this.symbol();if(!ticker.includes('!')&&!ticker.includes('.P')&&ticker.endsWith(this.quoteAsset()))return ticker.slice(0,-this.quoteAsset().length);return this.cat.modelUnits;});
 get quoteDisplay(){return this.quoteAsset()==='POINTS'?this.cat.points:this.quoteAsset();}
 get moneyUnit(){return this.quoteAsset()==='POINTS'?this.cat.modelMoney:this.quoteAsset();}
 quoteLabel(label:string){return label.replace('USDT',this.quoteDisplay);}
 moneyLabel(label:string){return label.replace('USDT',this.moneyUnit);}
 step(s:string){const n=Number(s.slice(1));return this.cat.step+' '+(n>0?'+'+n:n);}
 archiveHref(){const raw=this.selected().authorArchiveUrl;return raw?raw.replace('/ru/','/'+this.lang+'/'):'';}

 readonly missingRequirement=computed(()=>!this.scenario()?this.cat.chooseScenario:!this.levelsValid()?this.cat.chooseLevels:!this.condition().trim()?this.cat.chooseCondition:this.tradeEnabled()&&!this.tradePlan()?this.cat.checkTrade:'');
 readonly visibleIndex=signal(cases[0].cutoffIndex);readonly scenario=signal<Scenario>('');
 readonly support=signal('');readonly resistance=signal('');readonly condition=signal('');
 readonly armed=signal<Level|null>(null);readonly confirmed=signal(false);readonly recent=signal(false);
 readonly completed=signal<readonly string[]>([]);readonly persistent=signal(true);readonly width=signal(700);readonly height=signal(330);
 readonly hovered=signal<number|null>(null);
 readonly tradeEnabled=signal(false);readonly tradeSide=signal<TradeSide>('long');
 readonly tradeEquity=signal('10000');readonly tradeRisk=signal('1');readonly tradeFee=signal('0.1');
 readonly tradeStop=signal('');readonly tradeTarget=signal('');
 readonly tradeEntry=computed(()=>this.selected().candles[this.selected().cutoffIndex][4]);
 readonly tradePlan=computed(()=>{if(!this.tradeEnabled())return null;const n=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(/\s/g,'').replace(',','.'));return planTrade({side:this.tradeSide(),equity:n(this.tradeEquity()),riskPercent:n(this.tradeRisk()),feePercent:n(this.tradeFee()),entry:this.tradeEntry(),stop:n(this.tradeStop()),target:n(this.tradeTarget())});});
 readonly tradeError=computed(()=>{const n=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(/\s/g,'').replace(',','.'));const eq=n(this.tradeEquity()),risk=n(this.tradeRisk()),fee=n(this.tradeFee()),stop=n(this.tradeStop()),target=n(this.tradeTarget()),entry=this.tradeEntry(),long=this.tradeSide()==='long';if(!(eq>0&&eq<=1e9))return this.tr.badEquity;if(!(risk>0&&risk<=100))return this.tr.badRisk;if(!(fee>=0&&fee<=5))return this.tr.badFee;if(!(stop>0)||!(long?stop<entry:stop>entry))return long?this.tr.badStopLong:this.tr.badStopShort;if(!(target>0)||!(long?target>entry:target<entry))return long?this.tr.badTargetLong:this.tr.badTargetShort;return this.tr.invalid;});
 readonly tradeResult=computed(()=>{const plan=this.tradePlan();return plan&&this.confirmed()?evaluateTrade(plan,this.selected().candles.slice(this.selected().cutoffIndex+1,this.visibleIndex()+1)):null;});
 readonly finished=computed(()=>this.confirmed()&&this.visibleIndex()>=this.selectedMeta().revealIndex);
 readonly daysRevealed=computed(()=>this.visibleIndex()-this.selectedMeta().cutoffIndex);
 readonly maxDays=computed(()=>this.selectedMeta().revealIndex-this.selectedMeta().cutoffIndex);
 readonly supportPrice=computed(()=>replayPrice(this.support()));readonly resistancePrice=computed(()=>replayPrice(this.resistance()));
 readonly levelsValid=computed(()=>{const a=this.supportPrice(),b=this.resistancePrice();return a!==null&&b!==null&&a<b;});
 readonly canConfirm=computed(()=>this.ready()&&!this.confirmed()&&this.scenario()!==''&&this.levelsValid()&&this.condition().trim().length>0&&(!this.tradeEnabled()||this.tradePlan()!==null));
 readonly rows=computed(()=>replaySlice(this.selected(),this.visibleIndex(),this.recent()));
 readonly latest=computed(()=>this.selected().candles[this.visibleIndex()]);
 readonly activeCandle=computed(()=>this.rows()[this.hovered()??this.rows().length-1]??this.latest());
 readonly progress=computed(()=>100*this.completed().length/cases.length);
 readonly graph=computed(()=>{
  const rows=this.rows(),w=this.width(),h=this.height(),left=8,right=this.axisPrecision()>=6?86:68,top=10,bottom=30;
  const volumeH=Math.max(38,Math.round(h*.18)),volumeBase=h-bottom,plotW=Math.max(110,w-left-right),plotH=Math.max(110,h-top-bottom-volumeH-10);
  const maxVolume=Math.max(1,...rows.map(r=>r[5]));
  const lower=Math.min(...rows.map(r=>r[3])),upper=Math.max(...rows.map(r=>r[2]));
  const padding=Math.max(1e-10,(upper-lower)*.06,upper*.0005),lo=lower-padding,hi=upper+padding,span=hi-lo;
  const y=(price:number)=>top+(hi-price)*plotH/span;
  const spacing=plotW/rows.length,bodyW=Math.max(1.5,Math.min(12,spacing*.64));
  const candles=rows.map((r,i)=>({r,x:left+(i+.5)*spacing,wickTop:y(r[2]),wickBottom:y(r[3]),bodyTop:y(Math.max(r[1],r[4])),bodyHeight:Math.max(1.2,Math.abs(y(r[1])-y(r[4]))),volumeHeight:Math.max(1,volumeH*r[5]/maxVolume),color:r[4]>=r[1]?'var(--replay-up)':'var(--replay-down)'}));
  const ticks=Array.from({length:5},(_,i)=>({price:hi-span*i/4,y:top+plotH*i/4}));
  const count=w<430?3:5,dates=Array.from({length:count},(_,i)=>Math.round((rows.length-1)*i/(count-1))).map(i=>({date:rows[i][0],x:candles[i].x}));
  const levels=[{type:'support' as const,price:this.supportPrice()},{type:'resistance' as const,price:this.resistancePrice()}].filter((x):x is {type:Level,price:number}=>x.price!==null&&x.price>=lo&&x.price<=hi).map(x=>({...x,y:y(x.price),labelY:y(x.price)})).sort((a,b)=>a.y-b.y);
  if(levels.length===2&&levels[1].y-levels[0].y<20){const center=Math.max(top+20,Math.min(top+plotH-20,(levels[0].y+levels[1].y)/2));levels[0].labelY=center-10;levels[1].labelY=center+10;}
  return {w,h,left,right,top,bottom,plotW,plotH,volumeBase,volumeH,lo,hi,span,spacing,bodyW,candles,ticks,dates,levels};
 });
 private observer?:ResizeObserver;private hashListener?:()=>void;private storageListener?:(event:StorageEvent)=>void;private scrollFrame=0;private revealScrollFrame=0;private anchorAlignment?:AbortController;
 @ViewChild('chartBlock') private chartBlock?:ElementRef<HTMLElement>;
 @ViewChild('revealControls') private revealControls?:ElementRef<HTMLElement>;
 @ViewChild('chartWrap') set chartWrap(ref:ElementRef<HTMLElement>|undefined){
  this.observer?.disconnect();if(!ref||typeof ResizeObserver==='undefined')return;
  this.observer=new ResizeObserver(entries=>{const r=entries[0]?.contentRect;if(r&&r.width>0&&r.height>0){this.width.set(Math.max(240,Math.round(r.width)));this.height.set(Math.max(200,Math.round(r.height)));}});this.observer.observe(ref.nativeElement);
 }
 constructor(){afterNextRender(()=>{const view=this.document.defaultView;if(!view)return;this.loadProgress();this.ready.set(true);this.hashListener=()=>this.handleHash();this.storageListener=e=>{if(e.key===REPLAY_KEY||e.key===null)this.loadProgress();};view.addEventListener('hashchange',this.hashListener);view.addEventListener('storage',this.storageListener);this.handleHash();});}
 ngOnChanges(changes:SimpleChanges){if(changes['routeId']){this.mobileFiltersExpanded.set(false);this.category.set('all');this.chooseCase(this.firstForRoute());}}
 get t(){return labels[this.lang];}
 get tr(){return tradeLabels[this.lang];}
 get cat(){return categoryLabels[this.lang];}
 get routeCases(){return cases.filter(c=>c.routeIds.includes(this.routeId));}
 get recommended(){return this.routeCases.filter(c=>(this.category()==='all'||c.primaryCategory===this.category())&&(!this.onlyIncomplete()||!this.done(c.id)||c.id===this.selectedId())).slice(0,5);}
 firstForRoute(id=this.routeId){const matched=cases.filter(c=>c.routeIds.includes(id));return matched.find(c=>!this.done(c.id))?.id??matched[0]?.id??cases[0].id;}
 countCategory(id:CategoryFilter){return cases.filter(c=>(id==='all'||c.primaryCategory===id)&&this.done(c.id)).length;}
 totalCategory(id:CategoryFilter){return cases.filter(c=>id==='all'||c.primaryCategory===id).length;}
 setCategory(id:CategoryFilter){this.category.set(id);const options=cases.filter(c=>id==='all'||c.primaryCategory===id);if(!options.some(c=>c.id===this.selectedId())||(this.onlyIncomplete()&&this.done(this.selectedId()))){const c=options.find(c=>!this.done(c.id))??options[0];if(c)this.chooseCase(c.id);}}
 setIncomplete(value:boolean){this.onlyIncomplete.set(value);if(value&&this.done(this.selectedId())){const c=this.candidates()[0];if(c)this.chooseCase(c.id);}}
 newCase(){const pool=this.candidates();if(!pool.length)return;const c=pool[Math.floor(Math.random()*pool.length)];this.chooseCase(c.id);}
 price(n:number){return this.number(n,this.pricePrecision());}
 controlPrices(values:readonly (readonly number[])[]){
  const formatter=new Intl.NumberFormat(this.locale,{maximumFractionDigits:12});
  return values.map(value=>value.map(n=>formatter.format(n)).join('–')).join(', ');
 }
 quantity(n:number){return this.number(n,n>=1000?0:n>=1?3:6);}
 axisPrice(n:number){return this.number(n,this.axisPrecision());}
 async loadReplay(align=false){
  if(this.dataset()||this.loading())return;
  const view=this.document.defaultView,hash=view?.location.hash;
  const cancel=new AbortController();let interrupted=false;
  if(align&&view)for(const type of ['wheel','touchstart','pointerdown','keydown'])view.addEventListener(type,()=>interrupted=true,{passive:true,signal:cancel.signal});
  this.loading.set(true);this.loadFailed.set(false);
  try{const {historicalReplay}=await import('./historical-replay.data');this.dataset.set(historicalReplay.cases);
   // A cold lazy load changes document height. Re-measure once after Angular paints it,
   // without overriding a reader who has already scrolled or switched fragments.
   if(align&&!interrupted&&view?.location.hash===hash&&this.expanded())this.alignTrainerFragment();
  }catch{this.loadFailed.set(true);}finally{this.loading.set(false);cancel.abort();}
 }

 get selectedRouteTitle(){return this.routes.find(r=>r.id===this.routeId)?.title[this.lang]??'';}
 get locale(){return this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US';}
 number(n:number, digits=0){return new Intl.NumberFormat(this.locale,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(n);}
 date(s:string){if(s.startsWith('S'))return this.step(s);return new Intl.DateTimeFormat(this.locale,{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(s.slice(0,10)+'T00:00:00Z'));}
 shortDate(s:string){if(s.startsWith('S')){const n=Number(s.slice(1));return n>0?'+'+n:String(n);}return this.lang==='en'?s.slice(5):s.slice(8,10)+'.'+s.slice(5,7);}
 signed(n:number){return (n>0?'+':'')+this.number(n,2)+'%';}
 done(id:string){return this.completed().includes(id);}
 chooseCase(id:string){const c=cases.find(item=>item.id===id);if(!c)return;this.selectedId.set(c.id);this.reset();}
 reset(){const c=this.selectedMeta();this.visibleIndex.set(c.cutoffIndex);this.scenario.set('');this.support.set('');this.resistance.set('');this.condition.set('');this.armed.set(null);this.confirmed.set(false);this.recent.set(false);this.hovered.set(null);this.tradeEnabled.set(false);this.tradeSide.set('long');this.tradeStop.set('');this.tradeTarget.set('');}
 nextCase(){const pool=this.candidates();if(pool.length){this.newCase();this.scrollToTrainer();}}
 toggle(){this.expanded.update(v=>!v);if(this.expanded())void this.loadReplay();}
 private handleHash(){const hash=this.document.defaultView?.location.hash??'';if(hash==='#historical-replay'||hash.startsWith('#replay-route-')){const id=hash.slice('#replay-route-'.length);if(hash.startsWith('#replay-route-')&&this.routes.some(r=>r.id===id)){this.category.set('all');this.chooseCase(this.firstForRoute(id));}else{this.chooseCase(this.firstForRoute());}this.expanded.set(true);void this.loadReplay(true);this.alignTrainerFragment();}else{this.anchorAlignment?.abort();}}
 /** The trainer is below server-rendered exercises whose height changes on
  * hydration. Only this component owns its anchors. Re-align while layout
  * settles, including Safari's late native hash positioning, and immediately
  * relinquish control on any deliberate reader interaction. */
 private alignTrainerFragment(){
  const view=this.document.defaultView;if(!view)return;
  this.anchorAlignment?.abort();
  const abort=this.anchorAlignment=new AbortController(),hash=view.location.hash;
  const stop=()=>abort.abort();
  for(const type of ['wheel','touchstart','pointerdown','keydown'])view.addEventListener(type,stop,{passive:true,signal:abort.signal});
  const align=()=>{
   if(abort.signal.aborted||view.location.hash!==hash||!this.expanded())return;
   const el=this.document.getElementById('historical-replay');if(!el)return;
   const delta=el.getBoundingClientRect().top-80;
   if(Math.abs(delta)>2)view.scrollTo({top:Math.max(0,view.scrollY+delta),behavior:'instant'});
  };
  for(const delay of [0,80,220,500,1100,2200,3500]){
   const timer=view.setTimeout(()=>{align();if(delay===3500)abort.abort();},delay);
   abort.signal.addEventListener('abort',()=>view.clearTimeout(timer),{once:true});
  }
  void this.document.fonts?.ready.then(align);
 }
 private scrollToTrainer(){const view=this.document.defaultView;if(!view)return;if(this.scrollFrame)view.cancelAnimationFrame(this.scrollFrame);this.scrollFrame=view.requestAnimationFrame(()=>{this.scrollFrame=view.requestAnimationFrame(()=>{this.scrollFrame=0;const target=this.document.getElementById('historical-replay');if(target)view.scrollTo({top:Math.max(0,view.scrollY+target.getBoundingClientRect().top-80),behavior:'instant'});});});}
 private loadProgress(){try{this.completed.set(parseReplayCompleted(this.document.defaultView?.localStorage.getItem(REPLAY_KEY)??null));this.persistent.set(true);}catch{this.persistent.set(false);}}
 private storeCompletion(){const done=[...new Set([...this.completed(),this.selectedId()])];this.completed.set(done);try{this.document.defaultView?.localStorage.setItem(REPLAY_KEY,JSON.stringify(done));this.persistent.set(true);}catch{this.persistent.set(false);}}
 chooseScenario(value:Scenario){if(!this.confirmed())this.scenario.set(value);}
 toggleTrade(){if(this.confirmed())return;this.tradeEnabled.update(v=>!v);if(this.tradeEnabled()){this.tradeSide.set(this.scenario()==='down'?'short':'long');this.useTradeLevels();}}
 setTradeSide(side:TradeSide){if(!this.confirmed()){this.tradeSide.set(side);this.useTradeLevels();}}
 useTradeLevels(){if(this.confirmed())return;const long=this.tradeSide()==='long';this.tradeStop.set(long?this.support():this.resistance());this.tradeTarget.set(long?this.resistance():this.support());}
 setTradeValue(field:'equity'|'risk'|'fee'|'stop'|'target',value:string){if(this.confirmed())return;({equity:this.tradeEquity,risk:this.tradeRisk,fee:this.tradeFee,stop:this.tradeStop,target:this.tradeTarget})[field].set(value.slice(0,18));}
 tradeReason(reason:'stop'|'target'|'ambiguous'|'marked'){return reason==='stop'?this.tr.stopHit:reason==='target'?this.tr.targetHit:reason==='ambiguous'?this.tr.ambiguous:this.tr.marked;}

 setLevel(type:Level,value:string){if(this.confirmed())return;(type==='support'?this.support:this.resistance).set(value);}
 setCondition(value:string){if(!this.confirmed())this.condition.set(value.slice(0,220));}
 arm(type:Level){if(!this.confirmed())this.armed.update(v=>v===type?null:type);}
 chartPointer(event:PointerEvent){const el=event.currentTarget as SVGSVGElement,rect=el.getBoundingClientRect(),g=this.graph();if(!rect.width)return;const x=(event.clientX-rect.left)*g.w/rect.width;this.hovered.set(Math.max(0,Math.min(g.candles.length-1,Math.floor((x-g.left)/g.spacing))));}
 chartClick(event:MouseEvent){const level=this.armed();if(!level||this.confirmed())return;const rect=(event.currentTarget as SVGSVGElement).getBoundingClientRect(),g=this.graph();if(!rect.width||!rect.height)return;const y=(event.clientY-rect.top)*g.h/rect.height,x=(event.clientX-rect.left)*g.w/rect.width;if(y<g.top||y>g.top+g.plotH||x<g.left||x>g.left+g.plotW)return;const price=g.hi-(y-g.top)*g.span/g.plotH;this.setLevel(level,price.toFixed(this.pricePrecision()));this.armed.set(null);}
 confirm(){if(this.canConfirm()){this.confirmed.set(true);this.armed.set(null);this.scrollToReveal();}}
 private scrollToReveal(){
  const view=this.document.defaultView;if(!view)return;
  if(this.revealScrollFrame)view.cancelAnimationFrame(this.revealScrollFrame);
  const id=this.selectedId();
  this.revealScrollFrame=view.requestAnimationFrame(()=>{
   this.revealScrollFrame=view.requestAnimationFrame(()=>{
    this.revealScrollFrame=0;
    if(!this.confirmed()||!this.expanded()||id!==this.selectedId())return;
    const controls=this.revealControls?.nativeElement,chart=this.chartBlock?.nativeElement;
    if(!controls||!chart)return;
    const rect=controls.getBoundingClientRect(),chartRect=chart.getBoundingClientRect();
    const top=80,bottom=view.innerHeight-16;
    // Keep the entire chart visible with the buttons whenever the viewport allows it.
    if(rect.top<top||rect.bottom>bottom||chartRect.top<top&&rect.bottom-chartRect.top<=bottom-top){
     const available=bottom-top;
     const target=rect.bottom-chartRect.top<=available?chartRect.top-top:rect.bottom-bottom;
     view.scrollTo({top:Math.max(0,view.scrollY+target),behavior:view.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
    controls.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({preventScroll:true});
   });
  });
 }
 reveal(step:number){if(!this.confirmed()||this.finished())return;const to=Math.min(this.selected().revealIndex,this.visibleIndex()+step);this.visibleIndex.set(to);this.hovered.set(null);if(to===this.selected().revealIndex)this.storeCompletion();}
 get supportReached(){const n=this.supportPrice();return n!==null&&this.selected().stats.windowLow<=n;}
 get resistanceReached(){const n=this.resistancePrice();return n!==null&&this.selected().stats.windowHigh>=n;}
 ngOnDestroy(){this.anchorAlignment?.abort();const view=this.document.defaultView;if(this.hashListener)view?.removeEventListener('hashchange',this.hashListener);if(this.storageListener)view?.removeEventListener('storage',this.storageListener);if(this.scrollFrame)view?.cancelAnimationFrame(this.scrollFrame);if(this.revealScrollFrame)view?.cancelAnimationFrame(this.revealScrollFrame);this.observer?.disconnect();}
}
