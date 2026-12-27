import { CommonModule } from '@angular/common';
import { Component, DOCUMENT, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ReplayCase, ReplayCaseMeta, ReplayCandle, ReplayLanguage, ReplayControl } from './historical-replay.data';
import { replayFocus, type ReplayFocus } from './replay-focus.data';
import { HISTORY_DAYS } from './replay-model';
import { replayMetadata } from './historical-replay.metadata';
import { categoryLabels } from './replay-categories.labels';
import { evaluateTrade, valueTrade, planFixedPosition, planMarketPosition, TradeSide } from './replay-position';
import { tradeLabels } from './replay-position.labels';
import { learningRoutes } from '../../learning/learning-routes.data';
import { suppressPracticeReloadAnchor } from '../practice-view-state';
import { type ChartWindow, parseChartWindow, chartWindowCount, nextChartWindow } from '../chart-zoom';

export const REPLAY_KEY = 'arapov-replay-coinlore-v3';
const ATTEMPT_KEY = 'arapov-replay-attempt-v1';
const MARKET_END = '2026-12-24';
export type ContinuedTrade={entryIndex:number;closeIndex:number|null;side:TradeSide;equity:number;positionSize:number;feePercent:number};
export function maxStoredReplayIndex(c:Pick<ReplayCaseMeta,'publishedAt'|'cutoffIndex'|'revealIndex'>):number{const days=Math.round((Date.parse(MARKET_END+'T00:00:00Z')-Date.parse((c.publishedAt??'').slice(0,10)+'T00:00:00Z'))/86400000)+1;return Number.isFinite(days)?Math.max(c.revealIndex,c.cutoffIndex+days):c.revealIndex;}
export function continuedReplayCandles(c:ReplayCase,market:readonly ReplayCandle[]):readonly ReplayCandle[]{const extra=market.slice(c.marketStartIndex+c.revealIndex+1);if(!extra.length)return c.candles;return extra[0][0]>c.candles.at(-1)![0]&&Date.parse(extra[0][0])-Date.parse(c.candles.at(-1)![0])===86400000?[...c.candles,...extra]:c.candles;}
export function parseContinuedTrades(raw:unknown,c:Pick<ReplayCaseMeta,'cutoffIndex'|'revealIndex'>,visible:number):ContinuedTrade[]{if(!Array.isArray(raw)||raw.length>1024)return [];const out:ContinuedTrade[]=[];for(const x of raw){const prev=out.at(-1);if(!x||!Number.isInteger(x.entryIndex)||x.entryIndex<c.cutoffIndex||x.entryIndex>visible||(prev&&(prev.closeIndex===null||x.entryIndex<prev.closeIndex))||!(x.closeIndex===null||Number.isInteger(x.closeIndex)&&x.closeIndex>=x.entryIndex&&x.closeIndex<=visible)||!['long','short'].includes(x.side)||![x.equity,x.positionSize,x.feePercent].every(v=>typeof v==='number'&&Number.isFinite(v))||!(x.equity>0&&x.equity<=1e9&&x.positionSize>0&&x.feePercent>=0&&x.feePercent<=5&&x.positionSize*(1+x.feePercent/100)<=x.equity+4*Number.EPSILON*x.equity))return [];out.push({entryIndex:x.entryIndex,closeIndex:x.closeIndex,side:x.side,equity:x.equity,positionSize:x.positionSize,feePercent:x.feePercent});}return out;}

const cases = replayMetadata;
const CASE_IDS = new Set(cases.map(c => c.id));
/** Keep digit groups together even in the narrow numbered mobile key. */
export function keepPriceGroups(text:string):string{return text.replace(/(?<=\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g,'\u00a0');}

const replayNumberFormats = new Map<string, Intl.NumberFormat>();
const replayDateFormats = new Map<string, Intl.DateTimeFormat>();
function replayNumberFormat(locale:string, min:number, max:number):Intl.NumberFormat {
 const key=locale+':'+min+':'+max;
 let formatter=replayNumberFormats.get(key);
 if(!formatter){formatter=new Intl.NumberFormat(locale,{minimumFractionDigits:min,maximumFractionDigits:max});replayNumberFormats.set(key,formatter);}
 return formatter;
}
function replayDateFormat(locale:string):Intl.DateTimeFormat {
 let formatter=replayDateFormats.get(locale);
 if(!formatter){formatter=new Intl.DateTimeFormat(locale,{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'});replayDateFormats.set(locale,formatter);}
 return formatter;
}

const labels = {
 ru: {
  dataSource:'Данные предоставлены CoinLore',
  interim:'Промежуточный итог',
  days:'дней',
  aboutTrainer:'Как работает тренажёр',
  title:'Тренажёр торговых сценариев',
  intro:'Разбирайте 30 последовательных ситуаций по биткоину за 2026 год. Самостоятельно принимайте торговые решения и проверяйте результат, сначала до исходного рубежа 28 дневных свечей, затем при желании до конца доступной истории.',
  start:'Начать тренажёр',
  collapse:'Свернуть тренажёр',
  all:'Выберите учебную ситуацию',
  completed:'Разобрано',
  of:'из',
  save:'Прогресс сохраняется в браузере.',
  unavailable:'Сохранение в браузере недоступно.',
  case:'Учебная ситуация',
  publication:'Дата публикации',
  visible:'Последняя показанная свеча',
  chartLevels:'Уровни',
  chartEvents:'События на свечах',
  manualIncomplete:'Заполните стоп и цель корректно либо очистите оба поля для просмотра без сделки.',
  timeframe:'Дневные свечи BTC/USD (UTC)',
  instruction:'Следующие свечи скрыты.',
  graph:'Дневной свечной график',
  revealDay:'+1 день',
  revealWeek:'+7 дней',
  revealAll:'До конца периода',
  revealAllShort:'До конца',
  again:'Начать заново',
  allCandles:'Весь период',
  recent:'Последние 30 свечей',
  recentShort:'30 свечей',
  fifteen:'15 свечей',
  visibleCandles:'Свечей', zoomIn:'Увеличить масштаб', zoomOut:'Уменьшить масштаб',
  outsideWindow:'За пределами видимого периода',
  result:'Разбор ситуации',
  change:'Изменение цены',
  original:'Исходный сценарий публикации',
  theory:'Повторить теорию',
  nextCase:'Следующее задание →', previousCase:'← Предыдущее задание',
  firstCase:'К первому заданию →',
  nojs:'Для интерактивного раскрытия свечей включите JavaScript. Исходные исторические разборы доступны по ссылкам ниже.',
  observationStatus:'Без позиции',
  dateAfter:'Дней открыто', authorPeriod:'Авторский период', continuation:'Продолжение практики', continueEnd:'До конца истории', continueShort:'До конца', historyEnd:'Последняя свеча истории', closeTrade:'Закрыть сделку', closedManually:'Закрыто вручную', currentPractice:'Учебная позиция', continuedPractice:'Дополнительная учебная позиция', continuationSetup:'Размер и комиссия новой позиции', continuationHint:'Новая позиция по закрытию показанной свечи, без стопа и цели.', originalCheckpoint:'Исходный авторский период', tradeCount:'Дополнительных сделок', invalidContinuation:'Проверьте капитал, размер и комиссию новой позиции.'
 },
 uk: {
  dataSource:'Дані надано CoinLore',
  interim:'Проміжний підсумок',
  days:'днів',
  aboutTrainer:'Як працює тренажер',
  title:'Тренажер торгових сценаріїв',
  intro:'Розбирайте 30 послідовних ситуацій щодо біткоїна за 2026 рік. Самостійно приймайте торгові рішення та перевіряйте результат, спочатку до початкового рубежу 28 денних свічок, потім за бажанням до кінця доступної історії.',
  start:'Почати тренажер',
  collapse:'Згорнути тренажер',
  all:'Оберіть навчальну ситуацію',
  completed:'Розібрано',
  of:'з',
  save:'Прогрес зберігається в браузері.',
  unavailable:'Збереження в браузері недоступне.',
  case:'Навчальна ситуація',
  publication:'Дата публікації',
  visible:'Остання показана свічка',
  chartLevels:'Рівні',
  chartEvents:'Події на свічках',
  manualIncomplete:'Коректно заповніть стоп і ціль або очистіть обидва поля для перегляду без угоди.',
  timeframe:'Денні свічки BTC/USD (UTC)',
  instruction:'Наступні свічки приховані.',
  graph:'Денний свічковий графік',
  revealDay:'+1 день',
  revealWeek:'+7 днів',
  revealAll:'До кінця періоду',
  revealAllShort:'До кінця',
  again:'Почати заново',
  allCandles:'Увесь період',
  recent:'Останні 30 свічок',
  recentShort:'30 свічок',
  fifteen:'15 свічок',
  visibleCandles:'Свічок', zoomIn:'Збільшити масштаб', zoomOut:'Зменшити масштаб',
  outsideWindow:'Поза видимим періодом',
  result:'Розбір ситуації',
  change:'Зміна ціни',
  original:'Початковий сценарій публікації',
  theory:'Повторити теорію',
  nextCase:'Наступне завдання →', previousCase:'← Попереднє завдання',
  firstCase:'До першого завдання →',
  nojs:'Для інтерактивного розкриття свічок увімкніть JavaScript. Початкові історичні розбори доступні за посиланнями нижче.',
  observationStatus:'Без позиції',
  dateAfter:'Днів відкрито', authorPeriod:'Авторський період', continuation:'Продовження практики', continueEnd:'До кінця історії', continueShort:'До кінця', historyEnd:'Остання свічка історії', closeTrade:'Закрити угоду', closedManually:'Закрито вручну', currentPractice:'Навчальна позиція', continuedPractice:'Додаткова навчальна позиція', continuationSetup:'Розмір і комісія нової позиції', continuationHint:'Нова позиція за закриттям показаної свічки, без стопа й цілі.', originalCheckpoint:'Початковий авторський період', tradeCount:'Додаткових угод', invalidContinuation:'Перевірте капітал, розмір і комісію нової позиції.'
 },
 en: {
  dataSource:'Data provided by CoinLore',
  interim:'Interim result',
  days:'days',
  aboutTrainer:'How the trainer works',
  title:'Trading Scenario Trainer',
  intro:'Explore 30 chronological Bitcoin scenarios from 2026. Make your own trading decisions and check the result first through the original 28-day checkpoint, then optionally through the remaining historical candles.',
  start:'Start chart trainer',
  collapse:'Collapse trainer',
  all:'Choose a practice scenario',
  completed:'Reviewed',
  of:'of',
  save:'Progress is saved in your browser.',
  unavailable:'Browser storage is unavailable.',
  case:'Practice scenario',
  publication:'Publication date',
  visible:'Last displayed candle',
  chartLevels:'Levels',
  chartEvents:'Candle events',
  manualIncomplete:'Enter valid stop and target prices, or clear both fields to continue without a trade.',
  timeframe:'Daily BTC/USD candles (UTC)',
  instruction:'Future candles are hidden.',
  graph:'Educational candlestick chart',
  revealDay:'+1 day',
  revealWeek:'+7 days',
  revealAll:'Reveal full period',
  revealAllShort:'To end',
  again:'Start again',
  allCandles:'Full period',
  recent:'Latest 30 candles',
  recentShort:'30 candles',
  fifteen:'15 candles',
  visibleCandles:'Candles', zoomIn:'Zoom in', zoomOut:'Zoom out',
  outsideWindow:'Outside visible period',
  result:'Scenario review',
  change:'Price change',
  original:'Original publication scenario',
  theory:'Review the theory',
  nextCase:'Next exercise →', previousCase:'← Previous exercise',
  firstCase:'Back to the first exercise →',
  nojs:'Enable JavaScript for interactive candle replay. The original historical analyses are linked below.',
  observationStatus:'No position',
  dateAfter:'Days revealed', authorPeriod:'Author period', continuation:'Continued practice', continueEnd:'Reveal remaining history', continueShort:'To end', historyEnd:'Last historical candle', closeTrade:'Close trade', closedManually:'Closed manually', currentPractice:'Practice position', continuedPractice:'Additional practice position', continuationSetup:'New position size and fee', continuationHint:'New position at the displayed close, without stop or target.', originalCheckpoint:'Original author period', tradeCount:'Additional trades', invalidContinuation:'Check the new position equity, size and fee.'
 }
} as const;

export function parseReplayCompleted(raw:string|null):string[] {
 try { const value = JSON.parse(raw || '[]'); return Array.isArray(value) ? [...new Set(value.filter((x:unknown): x is string => typeof x==='string'&&CASE_IDS.has(x)))] : []; }
 catch {return [];}
}
export function replayPrice(text:string):number|null {
 const normalized=text.trim().replace(/\s/g,'').replace(',','.');
 if(!/^\d+(?:\.\d{1,8})?$/.test(normalized))return null;
 const n=Number(normalized);return Number.isFinite(n)&&n>0&&n<1e9?n:null;
}
export function quickChartPrice(x:number,y:number,g:{left:number;top:number;plotW:number;plotH:number;hi:number;span:number},precision:number):number|null {
 if(![x,y].every(Number.isFinite)||x<g.left||x>g.left+g.plotW||y<g.top||y>g.top+g.plotH)return null;
 const price=Number((g.hi-(y-g.top)*g.span/g.plotH).toFixed(precision));
 return Number.isFinite(price)&&price>0?price:null;
}
export function replaySlice(c:ReplayCase,index:number,recent:boolean,marketRows:readonly ReplayCandle[]=c.candles):readonly ReplayCandle[] {
 const rows=[...(c.historyBefore??[]),...marketRows.slice(Math.max(0,c.cutoffIndex+1-HISTORY_DAYS),Math.max(c.cutoffIndex,Math.min(index,marketRows.length-1))+1)];return recent?rows.slice(-30):rows;
}
export type ReplayControlGroup = {kind:ReplayControl['kind'],values:readonly (readonly number[])[]};
export function groupReplayControls(anchors:readonly ReplayControl[]):ReplayControlGroup[] {
 const groups=new Map<ReplayControl['kind'],ReplayControl[]>();
 for(const anchor of anchors){
  // Forecast targets and invalidation zones are author opinions, not chart observations.
  if(anchor.kind==='target'||anchor.kind==='invalidation')continue;
  if(!groups.has(anchor.kind))groups.set(anchor.kind,[]);
  groups.get(anchor.kind)!.push(anchor);
 }
 return Array.from(groups,([kind,entries])=>{
  const evidence=entries.map(a=>a.evidence.replace(/(?<=\d)[\s\u00a0\u202f]+(?=\d)/g,''));
  const ranges=[...entries.flatMap(a=>a.range?[[...a.range]]:[]),...evidence.flatMap(source=>Array.from(source.matchAll(/(?:^|[^\d.,])(\d+(?:[.,]\d+)?)\s*(?:[–—-]|до|to)\s*(\d+(?:[.,]\d+)?)(?![\d.,])/gi),match=>[Number(match[1].replace(',','.')),Number(match[2].replace(',','.'))].sort((a,b)=>a-b)))];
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
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 readonly fullscreen=signal(false);
 private scrollLock?:{x:number;y:number;body:Array<[string,string,string]>;html:Array<[string,string,string]>;focus:HTMLElement|null;details:HTMLDetailsElement|null};
 get fullscreenLabel(){return this.lang==='ru'?(this.fullscreen()?'Выйти из полноэкранного режима':'Полноэкранный режим'):this.lang==='uk'?(this.fullscreen()?'Вийти з повноекранного режиму':'Повноекранний режим'):(this.fullscreen()?'Exit fullscreen':'Fullscreen');}
 readonly cases=cases;readonly routes=learningRoutes;
 readonly selectedId=signal(cases[0].id);readonly expanded=signal(false);readonly ready=signal(false);
 readonly selectedMeta=computed(()=>cases.find(c=>c.id===this.selectedId())??cases[0]);
 readonly market=signal<readonly ReplayCandle[]>([]);
 readonly dataset=signal<readonly ReplayCase[]|null>(null);readonly loadFailed=signal(false);readonly loading=signal(false);
 readonly selected=computed(()=>{const c=this.dataset()?.find(c=>c.id===this.selectedId());if(!c)throw new Error('Historical case data not loaded');return c;});
 readonly playbackCandles=computed(()=>continuedReplayCandles(this.selected(),this.market()));
 readonly playbackEnd=computed(()=>this.dataset()?this.playbackCandles().length-1:this.selectedMeta().revealIndex);
 readonly originalClosedAt=signal<number|null>(null);
 readonly continuedTrades=signal<readonly ContinuedTrade[]>([]);
 readonly continuedEquity=signal('');readonly continuedSize=signal('');readonly continuedFee=signal('');readonly continuedError=signal(false);
 readonly controlGroups=computed(()=>groupReplayControls(this.selected().anchors));
 readonly candidates=computed(()=>cases.slice(cases.indexOf(this.selectedMeta())+1));
 readonly previousCandidate=computed(()=>cases[cases.indexOf(this.selectedMeta())-1]);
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

 readonly visibleIndex=signal(cases[0].cutoffIndex);
 readonly confirmed=signal(false);readonly recent=signal(false);readonly zoom15=signal(false);readonly chartWindow=signal<ChartWindow>('all');
 // Once a replay starts, the attempt is independent of incidental route/hash changes.
 private attemptInProgress(){return this.confirmed()||this.quickTrade()||!!this.tradeStop()||!!this.tradeTarget()||this.chartWindow()!=='all';}
 readonly completed=signal<readonly string[]>([]);readonly persistent=signal(true);readonly width=signal(700);readonly height=signal(330);
 readonly tradeExpanded=signal(false);readonly manualLevelsExpanded=signal(false);readonly tradeSide=signal<TradeSide>('long');
 readonly tradeEquity=signal('10000');readonly tradeSize=signal('1000');readonly tradeFee=signal('0.1');
 readonly tradeStop=signal('');readonly tradeTarget=signal('');
 readonly quickTrade=signal(false);readonly quickStage=signal<'stop'|'target'|null>(null);
 readonly quickError=signal<'area'|'side'|null>(null);

 readonly tradeEntry=computed(()=>this.selected().candles[this.selected().cutoffIndex][4]);
 readonly calculatorPlan=computed(()=>{const n=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(/\s/g,'').replace(',','.'));return planMarketPosition({side:this.tradeSide(),equity:n(this.tradeEquity()),positionSize:n(this.tradeSize()),feePercent:n(this.tradeFee()),entry:this.tradeEntry(),stop:null,target:null});});
 readonly tradePlan=computed(()=>{const n=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(/\s/g,'').replace(',','.'));return planFixedPosition({side:this.tradeSide(),equity:n(this.tradeEquity()),positionSize:n(this.tradeSize()),feePercent:n(this.tradeFee()),entry:this.tradeEntry(),stop:n(this.tradeStop()),target:n(this.tradeTarget())});});
 readonly tradeError=computed(()=>{const n=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(/\s/g,'').replace(',','.'));const eq=n(this.tradeEquity()),size=n(this.tradeSize()),fee=n(this.tradeFee()),stop=n(this.tradeStop()),target=n(this.tradeTarget()),entry=this.tradeEntry(),long=this.tradeSide()==='long';if(!(eq>0&&eq<=1e9))return this.tr.badEquity;if(!(size>0))return this.tr.badPosition;if(!(fee>=0&&fee<=5))return this.tr.badFee;if(size*(1+fee/100)>eq+4*Number.EPSILON*eq)return this.tr.positionTooLarge;if(!(stop>0)||!(long?stop<entry:stop>entry))return long?this.tr.badStopLong:this.tr.badStopShort;if(!(target>0)||!(long?target>entry:target<entry))return long?this.tr.badTargetLong:this.tr.badTargetShort;return this.tr.invalid;});
 readonly activeTradePlan=computed(()=>{
  const fixed=this.tradePlan();if(fixed)return fixed;
  if(!this.quickTrade())return null;
  const n=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(/\s/g,'').replace(',','.'));
  const optional=(s:string)=>s.trim()===''?null:n(s);
  return planMarketPosition({side:this.tradeSide(),equity:n(this.tradeEquity()),positionSize:n(this.tradeSize()),feePercent:n(this.tradeFee()),entry:this.tradeEntry(),stop:optional(this.tradeStop()),target:optional(this.tradeTarget())});
 });
 readonly tradeResult=computed(()=>{const plan=this.activeTradePlan();return plan&&this.confirmed()?evaluateTrade(plan,this.playbackCandles().slice(this.selected().cutoffIndex+1,(this.originalClosedAt()??this.visibleIndex())+1)):null;});
 readonly originalPosition=computed(()=>{
  const plan=this.activeTradePlan();if(!plan)return null;
  const c=this.selected(),result=this.tradeResult()??valueTrade(plan,c.candles[c.cutoffIndex][0],plan.entry),manual=this.originalClosedAt()!==null&&result.reason==='marked';
  return {plan,result,closed:manual||result.reason!=='marked',manual,continuation:false,entryIndex:c.cutoffIndex};
 });
 readonly displayedPosition=computed(()=>{
  const trade=this.continuedTrades().at(-1);
  if(!trade)return this.originalPosition();
  const rows=this.playbackCandles(),entry=rows[trade.entryIndex],exit=rows[trade.closeIndex??this.visibleIndex()];
  if(!entry||!exit)return this.originalPosition();
  const plan=planMarketPosition({side:trade.side,equity:trade.equity,positionSize:trade.positionSize,feePercent:trade.feePercent,entry:entry[4],stop:null,target:null});
  if(!plan)return this.originalPosition();
  const manual=trade.closeIndex!==null;
  return {plan,result:valueTrade(plan,exit[0],exit[4]),closed:manual,manual,continuation:true,entryIndex:trade.entryIndex};
 });
 readonly canClosePractice=computed(()=>!!this.displayedPosition()&&!this.displayedPosition()!.closed);
 readonly canOpenPractice=computed(()=>(this.confirmed()||this.originalClosedAt()!==null)&&this.visibleIndex()<this.playbackEnd()&&!this.canClosePractice()&&this.continuedTrades().length<1024);
 get continuedInputs(){return {equity:this.continuedEquity()||this.tradeEquity(),size:this.continuedSize()||this.tradeSize(),fee:this.continuedFee()||this.tradeFee()};}
 setContinuedInput(field:'equity'|'size'|'fee',value:string){({equity:this.continuedEquity,size:this.continuedSize,fee:this.continuedFee})[field].set(value.slice(0,18));this.continuedError.set(false);this.persistAttempt();}
 openContinuedTrade(side:TradeSide){
  if(!this.canOpenPractice())return;
  const n=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(/\s/g,'').replace(',','.')),i=this.continuedInputs;
  const plan=planMarketPosition({side,equity:n(i.equity),positionSize:n(i.size),feePercent:n(i.fee),entry:this.latest()[4],stop:null,target:null});
  if(!plan){this.continuedError.set(true);return;}
  this.continuedError.set(false);this.continuedTrades.update(list=>[...list,{entryIndex:this.visibleIndex(),closeIndex:null,side,positionSize:plan.notional,equity:plan.equity,feePercent:plan.feePercent}]);this.persistAttempt();
 }
 closePracticeTrade(){
  if(!this.canClosePractice())return;
  if(this.continuedTrades().length)this.continuedTrades.update(list=>[...list.slice(0,-1),{...list.at(-1)!,closeIndex:this.visibleIndex()}]);
  else {this.originalClosedAt.set(this.visibleIndex());this.quickStage.set(null);this.quickError.set(null);}
  this.persistAttempt();
 }
 positionStatus(position:NonNullable<ReturnType<HistoricalReplayComponent['displayedPosition']>>){return position.manual?this.t.closedManually:position.result.reason==='marked'?this.tr.positionOpen:position.result.reason==='ambiguous'?this.tr.ambiguousShort:this.tradeReason(position.result.reason);}


 readonly finished=computed(()=>this.confirmed()&&this.visibleIndex()>=this.selectedMeta().revealIndex);
 readonly daysRevealed=computed(()=>this.visibleIndex()-this.selectedMeta().cutoffIndex);
 readonly originalDays=computed(()=>this.selectedMeta().revealIndex-this.selectedMeta().cutoffIndex);
 readonly revealLimit=computed(()=>this.finished()?this.playbackEnd():this.selectedMeta().revealIndex);
 readonly maxDays=computed(()=>this.revealLimit()-this.selectedMeta().cutoffIndex);
 readonly dataEnd=computed(()=>this.confirmed()&&this.visibleIndex()>=this.playbackEnd());
 readonly canReveal=computed(()=>this.ready()&&!this.dataEnd());
 readonly focus=computed(()=>replayFocus[this.selectedId()]);
 readonly rows=computed(()=>{
  const all=replaySlice(this.selected(),this.visibleIndex(),false,this.playbackCandles());
  return all.slice(-chartWindowCount(this.chartWindow(),all.length));
 });
 readonly authorControls=computed(()=>{
  const source=(this.focus()?.sourceLevels??[]).filter(a=>a.kind!=='target'&&a.kind!=='invalidation');
  const main=this.controlGroups().flatMap(group=>group.values.map(values=>({kind:group.kind,prices:values})))
   .filter(a=>!source.some(s=>s.kind===a.kind&&a.prices.every(p=>s.prices.includes(p))));
  const priorities={support:0,resistance:0,brokenSupport:0,brokenResistance:0,invalidation:1,reference:2,target:3};
  const seen=new Set<string>();
  return [...source,...main.sort((a,b)=>priorities[a.kind]-priorities[b.kind])].filter(a=>{
   const key=a.prices.join(':');if(seen.has(key))return false;seen.add(key);return true;
  });
 });
 readonly latest=computed(()=>this.playbackCandles()[this.visibleIndex()]);
 readonly checkpoint=computed(()=>{
  if(!this.dataset()||!this.confirmed()||this.finished()||this.daysRevealed()<7)return null;
  const c=this.selected(),future=c.candles.slice(c.cutoffIndex+1,this.visibleIndex()+1);
  const end=future.at(-1)![4];
  return {days:future.length,change:(end/c.stats.initialClose-1)*100};
 });
 readonly progress=computed(()=>100*this.completed().length/cases.length);
 readonly graph=computed(()=>{
  const rows=this.rows(),w=this.width(),h=this.height(),compact=w<520,left=8,right=this.axisPrecision()>=6?86:68,top=25,bottom=30;
  const volumeH=Math.max(38,Math.round(h*.18)),volumeBase=h-bottom,plotW=Math.max(110,w-left-right),plotH=Math.max(110,h-top-bottom-volumeH-10);
  const maxVolume=Math.max(1,...rows.map(r=>r[5]));
  const author=this.authorControls();
  const rowLow=Math.min(...rows.map(r=>r[3])),rowHigh=Math.max(...rows.map(r=>r[2]));
  // Fit historical chart levels, even in the 30-candle view; forecasts are excluded.
  // The domain uses revealed candles and original analysis only, never future candles.
  const controlPrices=author.flatMap(a=>a.prices);
  const lower=Math.min(rowLow,...controlPrices),upper=Math.max(rowHigh,...controlPrices);
  const padding=Math.max(1e-10,(upper-lower)*.06,upper*.0005),lo=lower-padding,hi=upper+padding,span=hi-lo;
  const y=(price:number)=>top+(hi-price)*plotH/span;
  const rightGap=Math.min(plotW*.2,Math.max(compact?18:22,plotW*(compact?.12:.2)));
  const spacing=(plotW-rightGap)/rows.length,bodyW=Math.min(compact?12:40,spacing*.65),wickW=Math.min(1.25,bodyW);
  const candles=rows.map((r,i)=>({r,x:left+(i+.5)*spacing,wickTop:y(r[2]),wickBottom:y(r[3]),bodyTop:y(Math.max(r[1],r[4])),bodyHeight:Math.max(1.2,Math.abs(y(r[1])-y(r[4]))),volumeHeight:Math.max(1,volumeH*r[5]/maxVolume),color:r[4]>=r[1]?'var(--replay-up)':'var(--replay-down)'}));
  const ticks=Array.from({length:5},(_,i)=>({price:hi-span*i/4,y:top+plotH*i/4}));
  const count=w<430?3:5,dates=Array.from({length:count},(_,i)=>Math.round((rows.length-1)*i/(count-1))).map(i=>({date:rows[i][0],x:candles[i].x}));
  const levels=[...((!this.continuedTrades().length&&(!this.confirmed()||this.activeTradePlan()))?[{type:'stop' as const,price:replayPrice(this.tradeStop())},{type:'target' as const,price:replayPrice(this.tradeTarget())}]:[]),...(this.showTradeEntry()?[{type:'entry' as const,price:this.chartTradeEntry()}]:[])]
   .filter((x):x is {type:'stop'|'target'|'entry',price:number}=>x.price!==null&&(x.type!=='entry'||(x.price>=lo&&x.price<=hi)))
   .map(x=>({...x,edge:x.price>hi?'above':x.price<lo?'below':null,y:y(Math.max(lo,Math.min(hi,x.price))),labelY:y(Math.max(lo,Math.min(hi,x.price))),color:x.type==='entry'?(this.chartTradeSide()==='long'?'#18775e':'#b64b3c'):x.type==='target'?'var(--replay-support)':'var(--replay-resistance)'})).sort((a,b)=>a.y-b.y);
  for(let i=0;i<levels.length;i++)levels[i].labelY=Math.max(top+9,i?levels[i-1].labelY+19:top+9,levels[i].y);
  if(levels.length&&levels.at(-1)!.labelY>top+plotH-9){levels.at(-1)!.labelY=top+plotH-9;for(let i=levels.length-2;i>=0;i--)levels[i].labelY=Math.min(levels[i].labelY,levels[i+1].labelY-19);}
  // Draw documented historical levels with prices, keeping labels separated.
  const authorLevels=author.map((a,i)=>{
   const ys=a.prices.map(y),y1=Math.min(...ys),y2=Math.max(...ys);
   const label=this.cat[a.kind]+': '+this.controlPrices([a.prices]);
   const marker=String(i+1),displayLabel=compact?marker:label,labelWidth=compact?20:Math.min(plotW-8,Math.max(36,label.length*6.4+12));
   return {...a,i,y1,y2,center:(y1+y2)/2,labelY:(y1+y2)/2,label,marker,displayLabel,labelWidth,labelX:left+4};
  }).sort((a,b)=>a.center-b.center);
  // Mobile legend follows the vertical price order, not the order of the source data.
  authorLevels.forEach((a,index)=>{a.marker=String(index+1);if(compact)a.displayLabel=a.marker;});
  for(let i=0;i<authorLevels.length;i++)authorLevels[i].labelY=Math.max(top+9,i?authorLevels[i-1].labelY+19:top+9,authorLevels[i].center);
  if(authorLevels.length&&authorLevels.at(-1)!.labelY>top+plotH-7){
   authorLevels.at(-1)!.labelY=top+plotH-7;
   for(let i=authorLevels.length-2;i>=0;i--)authorLevels[i].labelY=Math.min(authorLevels[i].labelY,authorLevels[i+1].labelY-19);
  }
  const focusData=this.focus(), regions=focusData?[focusData,...(focusData.extra??[])]:[];
  const highlights=regions.map((f,i)=>{
   const firstIndex=this.visibleIndex()-rows.length+1;
   const items=candles.filter((_,index)=>firstIndex+index>=f.from&&firstIndex+index<=f.to);
   if(!items.length)return null;
   const value=this.focusPointValue(f);
   const point=value===null?null:{x:items[0].x,y:y(value),price:value,date:items[0].r[0],anchor:f.point};
   const x1=point?Math.max(left,point.x-4):Math.max(left,items[0].x-spacing*.52),x2=point?Math.min(left+plotW,point.x+4):Math.min(left+plotW,items.at(-1)!.x+spacing*.52);
   const volume=f.kind==='volume';
   const y1=point?point.y-4:volume?volumeBase-Math.max(...items.map(c=>c.volumeHeight))-3:Math.max(top,Math.min(...items.map(c=>c.wickTop))-5);
   const y2=point?point.y+4:volume?volumeBase:Math.min(top+plotH,Math.max(...items.map(c=>c.wickBottom))+5);
   const label=this.focusLabel(f),marker=String.fromCharCode(65+i),displayLabel=compact?marker:label;
   const labelW=compact?20:Math.min(plotW,Math.max(45,label.length*6.5+16));
   const lx=Math.max(left,Math.min(x1+(x2-x1-labelW)/2,left+plotW-labelW));
   // A low is labeled next to/below the actual wick; a high next to/above it.
   const preferredY=point?f.point==='low'?Math.min(top+plotH-20,point.y+7):Math.max(2,point.y-26):Math.max(top-19,y1-20);
   return {i,kind:f.kind,x:x1,y:y1,width:Math.max(4,x2-x1),height:Math.max(7,y2-y1),label,marker,displayLabel,labelW,lx,ly:preferredY,primary:i===0,volume,point};
  }).filter(x=>x!==null);
  // Position labels near their actual point/region. Avoid other labels, including
  // the leaders themselves, not just the label rectangles.
  type Box={x:number;y:number;w:number;h:number};
  type Segment={x1:number;y1:number;x2:number;y2:number};
  const intersects=(line:Segment,box:Box)=>{
   // Slab clipping, including a small clearance: a leader must not cross text.
   let a=0,b=1;
   for(const [origin,delta,min,max] of [[line.x1,line.x2-line.x1,box.x-1,box.x+box.w+1],[line.y1,line.y2-line.y1,box.y-1,box.y+box.h+1]]){
    if(Math.abs(delta)<1e-9){if(origin<min||origin>max)return false;continue;}
    const t1=(min-origin)/delta,t2=(max-origin)/delta;
    a=Math.max(a,Math.min(t1,t2));b=Math.min(b,Math.max(t1,t2));if(a>b)return false;
   }
   return true;
  };
  // A rolling 30-candle window can put an exact historical mark at its
  // very first candle. Keep the author price tag off that mark.
  for(const a of authorLevels){
   const hitsFocus=(x:number)=>highlights.some(f=>x<f.x+f.width+3&&x+a.labelWidth+3>f.x&&a.labelY-9<f.y+f.height+3&&a.labelY+9>f.y-3);
   if(hitsFocus(a.labelX)){
    const maxX=left+plotW-a.labelWidth-4;
    const choices=[...highlights.flatMap(f=>[f.x+f.width+7,f.x-a.labelWidth-7]),maxX]
      .map(x=>Math.max(left+4,Math.min(x,maxX))).filter(x=>!hitsFocus(x)).sort((x,y)=>x-y);
    if(choices.length)a.labelX=choices[0];
   }
  }
  const authorBoxes=authorLevels.map(a=>({x:a.labelX,y:a.labelY-9,w:a.labelWidth,h:18}));
  const crosses=(a:Segment,b:Segment)=>{
   const orient=(x1:number,y1:number,x2:number,y2:number,x3:number,y3:number)=>(x2-x1)*(y3-y1)-(y2-y1)*(x3-x1);
   return orient(a.x1,a.y1,a.x2,a.y2,b.x1,b.y1)*orient(a.x1,a.y1,a.x2,a.y2,b.x2,b.y2)<0
     &&orient(b.x1,b.y1,b.x2,b.y2,a.x1,a.y1)*orient(b.x1,b.y1,b.x2,b.y2,a.x2,a.y2)<0;
  };
  const leader=(f:typeof highlights[number],x=f.lx,y=f.ly):Segment=>({
   x1:x+f.labelW/2,y1:y+9,x2:f.point?f.point.x:f.x+f.width/2,y2:f.point?f.point.y:y>f.y?f.y+f.height:f.y
  });
  for(let i=0;i<highlights.length;i++){
   const f=highlights[i],prior=highlights.slice(0,i),tagH=18;
   const maxLabelY=f.volume?volumeBase:top+plotH;
   const priorBoxes=prior.map(a=>({x:a.lx,y:a.ly,w:a.labelW,h:tagH}));
   const priorLines=prior.map(a=>leader(a));
   const boxes=[...authorBoxes,...priorBoxes];
   const hits=(x:number,y:number)=>boxes.some(a=>x<a.x+a.w+3&&x+f.labelW+3>a.x&&y<a.y+a.h+3&&y+tagH+3>a.y);
   const overlapsFocus=(x:number,y:number)=>highlights.some(a=>x<a.x+a.width&&x+f.labelW>a.x&&y<a.y+a.height&&y+tagH>a.y);
   const overlapsBar=(x:number,y:number)=>!f.volume&&candles.some(c=>c.x+bodyW/2>=x&&c.x-bodyW/2<=x+f.labelW&&y<c.bodyTop+c.bodyHeight&&y+tagH>c.bodyTop);
   const xs=[f.lx,f.x-f.labelW-5,f.x+f.width+5,left+plotW-f.labelW,left];
   if(!compact)for(const k of [.25,.5,.75,1])xs.push(f.lx-f.labelW*k,f.lx+f.labelW*k);
   const ys=[f.ly,f.y+f.height+3,f.y-tagH-5,top-19,top+3,top+plotH-tagH];
   // Search nearby in both directions, including sufficient room to place a
   // precise low below a crowded cluster and a high above its own candle.
   for(let d=8;d<=(compact?64:maxLabelY);d+=8)ys.push(f.ly-d,f.ly+d);
   const seen=new Set<string>();let winner:{x:number;y:number}|undefined,best=Infinity;
   const candidate=(xx:number,yy:number)=>{
    const x=Math.max(left,Math.min(xx,left+plotW-f.labelW)),y=Math.max(2,Math.min(yy,maxLabelY-tagH));
    const key=x+':'+y;if(seen.has(key))return;seen.add(key);
    if(hits(x,y))return;
    const box={x,y,w:f.labelW,h:tagH},line=leader(f,x,y);
    const crossing=boxes.some(b=>intersects(line,b))||priorLines.some(v=>intersects(v,box)||crosses(v,line));
    const score=(crossing?10000:0)+(overlapsFocus(x,y)?1500:0)+(overlapsBar(x,y)?350:0)
      +Math.hypot(line.x1-line.x2,line.y1-line.y2)*1.7+Math.abs(x-f.lx)*.15+Math.abs(y-f.ly)*.2;
    if(score<best){best=score;winner={x,y};}
   };
   for(const x of xs)for(const y of ys)candidate(x,y);
   // Only for a genuinely congested chart, broaden the search across the plot.
   if(best>=10000&&!compact)for(let x=left;x<=left+plotW-f.labelW;x+=12)for(const y of ys)candidate(x,y);
   if(winner){f.lx=winner.x;f.ly=winner.y;}
  }
  // Rare congested desktop views: relocate a level badge if a precise
  // annotation's leader still crosses it. The horizontal price level stays fixed.
  if(!compact)for(const a of authorLevels){
   const lines=highlights.map(f=>leader(f)),tags=highlights.map(f=>({x:f.lx,y:f.ly,w:f.labelW,h:18}));
   const boxAt=(x:number)=>({x,y:a.labelY-9,w:a.labelWidth,h:18});
   if(!lines.some(l=>intersects(l,boxAt(a.labelX))))continue;
   const maxX=left+plotW-a.labelWidth-4;
   const valid=(x:number)=>{
    const b=boxAt(x);
    return !lines.some(l=>intersects(l,b))&&!tags.some(t=>b.x<t.x+t.w+3&&b.x+b.w+3>t.x&&b.y<t.y+t.h+3&&b.y+b.h+3>t.y)
     &&!highlights.some(f=>b.x<f.x+f.width+3&&b.x+b.w+3>f.x&&b.y<f.y+f.height+3&&b.y+b.h+3>f.y);
   };
   let best=Infinity,xBest=a.labelX;
   for(let x=left+4;x<=maxX;x+=8)if(valid(x)&&Math.abs(x-a.labelX)<best){best=Math.abs(x-a.labelX);xBest=x;}
   if(valid(maxX)&&Math.abs(maxX-a.labelX)<best)xBest=maxX;
   a.labelX=xBest;
  }
  return {w,h,compact,left,right,top,bottom,plotW,plotH,rightGap,volumeBase,volumeH,lo,hi,span,spacing,bodyW,wickW,candles,ticks:ticks.map(t=>({...t,showLabel:!levels.some(l=>Math.abs(l.labelY-t.y)<15)})),dates,levels,authorLevels,highlights};
 });
 // Keep every source annotation's legend slot stable as the 30-candle window
 // advances. Hide the unavailable label without removing its reserved layout slot.
 readonly chartFocusKey=computed(()=>{
  const f=this.focus(),g=this.graph();return f?[f,...(f.extra??[])].map((r,i)=>({marker:String.fromCharCode(65+i),label:this.focusLabel(r),period:this.focusPeriod(r),visible:g.highlights.some(h=>h.i===i)})):[];
 });

 focusPeriod(f:ReplayFocus):string{
  const rows=this.selected().candles,from=rows[f.from]?.[0],to=rows[f.to]?.[0];
  if(!from||!to)return '';
  const format=(s:string)=>this.lang==='en'?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z')):this.shortDate(s);
  return from===to?format(from):format(from)+'–'+format(to);
 }

 /** Explicit point semantics: the annotated candle's own low/high or a real
  * crossed price inside its range. Never position a low label at its top. */
 focusPointValue(f:ReplayFocus):number|null{
  if(f.point===undefined)return null;
  const row=this.selected().candles[f.from];
  if(!row)return null;
  return f.point==='low'?row[3]:f.point==='high'?row[2]:f.point;
 }
 focusLabel(f:ReplayFocus):string{
  const label=keepPriceGroups(f.label[this.lang]),value=this.focusPointValue(f);
  if(value===null)return label;
  const rounded=this.axisPrice(value);
  return typeof f.point==='number'&&label.replace(/[\s,]/g,'').includes(String(value))?label:label+': '+rounded;
 }
 readonly chartTradeEntry=computed(()=>this.displayedPosition()?.plan.entry??this.tradeEntry());
 readonly chartTradeSide=computed(()=>this.displayedPosition()?.plan.side??this.tradeSide());
 readonly quickEntryY=computed(()=>{const g=this.graph();return g.top+(g.hi-this.chartTradeEntry())*g.plotH/g.span;});
 readonly showTradeEntry=computed(()=>!!this.continuedTrades().length||this.quickTrade()||!!this.tradePlan());
 readonly tradeEntryPoint=computed(()=>{
  if(!this.showTradeEntry())return null;
  const c=this.selected(),date=this.playbackCandles()[this.displayedPosition()?.entryIndex??c.cutoffIndex][0],candle=this.graph().candles.find(item=>item.r[0]===date);
  return candle?{x:candle.x,y:this.quickEntryY(),date}:null;
 });


 private observer?:ResizeObserver;private dockObserver?:IntersectionObserver;private hashListener?:()=>void;private storageListener?:(event:StorageEvent)=>void;private scrollFrame=0;private anchorAlignment?:AbortController;
 @ViewChild('chartBlock') set chartBlock(ref:ElementRef<HTMLElement>|undefined){
  this.dockObserver?.disconnect();
  const root=this.document.documentElement;
  root.classList.remove('replay-exercise-visible');
  const panel=ref?.nativeElement.closest('.replay-card');
  if(!panel||typeof IntersectionObserver==='undefined')return;
  this.dockObserver=new IntersectionObserver(([entry])=>root.classList.toggle('replay-exercise-visible',!!entry?.isIntersecting));
  this.dockObserver.observe(panel);
 }
 @ViewChild('chartWrap') set chartWrap(ref:ElementRef<HTMLElement>|undefined){
  this.observer?.disconnect();if(!ref||typeof ResizeObserver==='undefined')return;
  this.observer=new ResizeObserver(entries=>{const r=entries[0]?.contentRect;if(r&&r.width>0&&r.height>0){this.width.set(Math.max(240,Math.round(r.width)));this.height.set(Math.max(200,Math.round(r.height)));}});this.observer.observe(ref.nativeElement);
 }
 constructor(){afterNextRender(()=>{const view=this.document.defaultView;if(!view)return;this.loadProgress();this.restoreAttempt();this.ready.set(true);this.hashListener=()=>this.handleHash();this.storageListener=e=>{if(e.key===REPLAY_KEY||e.key===null)this.loadProgress();};view.addEventListener('hashchange',this.hashListener);view.addEventListener('storage',this.storageListener);this.handleHash();if(this.expanded())void this.loadReplay();});}
 ngOnChanges(changes:SimpleChanges){if(changes['routeId']&&!this.attemptInProgress()){this.chooseCase(this.firstForRoute());}}
 private readonly fullscreenDetails=()=>{if(this.scrollLock?.details&&!this.scrollLock.details.open)this.exitFullscreen();};
 private readonly fullscreenKey=(event:KeyboardEvent)=>{
  if(!this.fullscreen())return;
  if(event.key==='Escape'){event.preventDefault();this.exitFullscreen();return;}
  if(event.key!=='Tab')return;
  const panel=this.host.nativeElement.querySelector<HTMLElement>('.replay-card');if(!panel)return;
  const all=Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]),select,input:not([disabled]),summary,a[href]')).filter(el=>el.getClientRects().length>0);
  if(!all.length)return;const first=all[0],last=all.at(-1)!;
  if(!panel.contains(this.document.activeElement)||event.shiftKey&&this.document.activeElement===first||!event.shiftKey&&this.document.activeElement===last){
   event.preventDefault();(event.shiftKey?last:first).focus({preventScroll:true});
  }
 };
 toggleFullscreen(){
  if(this.fullscreen()){this.exitFullscreen();return;}
  const w=this.document.defaultView,body=this.document.body,html=this.document.documentElement,panel=this.host.nativeElement.querySelector<HTMLElement>('.replay-card');
  if(!w||!body||!html||!panel)return;
  const save=(el:HTMLElement,names:string[])=>names.map(name=>[name,el.style.getPropertyValue(name),el.style.getPropertyPriority(name)] as [string,string,string]);
  this.scrollLock={x:w.scrollX,y:w.scrollY,body:save(body,['position','top','left','right','width','overflow']),html:save(html,['overflow']),focus:this.document.activeElement instanceof HTMLElement?this.document.activeElement:null,details:this.host.nativeElement.closest('details')};
  body.style.setProperty('position','fixed','important');body.style.setProperty('top',-this.scrollLock.y+'px','important');body.style.setProperty('left',-this.scrollLock.x+'px','important');body.style.setProperty('right','0','important');body.style.setProperty('width','100%','important');body.style.setProperty('overflow','hidden','important');html.style.setProperty('overflow','hidden','important');
  this.anchorAlignment?.abort();this.fullscreen.set(true);this.host.nativeElement.setAttribute('data-replay-fullscreen','');
  this.document.addEventListener('keydown',this.fullscreenKey);this.scrollLock.details?.addEventListener('toggle',this.fullscreenDetails);
  w.requestAnimationFrame(()=>{panel.scrollTop=0;panel.querySelector<HTMLElement>('.replay-fullscreen-toggle')?.focus({preventScroll:true});});
 }
 exitFullscreen(restoreScroll=true){
  const lock=this.scrollLock;if(!lock)return;this.scrollLock=undefined;
  this.fullscreen.set(false);this.host.nativeElement.removeAttribute('data-replay-fullscreen');
  this.document.removeEventListener('keydown',this.fullscreenKey);lock.details?.removeEventListener('toggle',this.fullscreenDetails);
  const restore=(el:HTMLElement,values:Array<[string,string,string]>)=>values.forEach(([name,value,priority])=>value?el.style.setProperty(name,value,priority):el.style.removeProperty(name));
  restore(this.document.body,lock.body);restore(this.document.documentElement,lock.html);
  const w=this.document.defaultView;
  if(w&&restoreScroll)w.requestAnimationFrame(()=>{w.scrollTo({left:lock.x,top:lock.y,behavior:'instant'});lock.focus?.focus({preventScroll:true});});
 }
 get t(){return labels[this.lang];}
 get tr(){return tradeLabels[this.lang];}
 get cat(){return categoryLabels[this.lang];}
 firstForRoute(id=this.routeId){const matched=cases.filter(c=>c.routeIds.includes(id));return matched.find(c=>!this.done(c.id))?.id??matched[0]?.id??cases[0].id;}
 newCase(){const next=this.candidates()[0]??cases[0];this.chooseCase(next.id);}
 price(n:number){return this.number(n,this.pricePrecision());}
 controlPrices(values:readonly (readonly number[])[]){
  const formatter=replayNumberFormat(this.locale,0,12);
  return keepPriceGroups(values.map(value=>value.map(n=>formatter.format(n)).join('–')).join(', '));
 }
 quantity(n:number){return this.number(n,n>=1000?0:n>=1?3:6);}
 axisPrice(n:number){return this.number(n,this.axisPrecision());}
 async loadReplay(align=false){
  if(this.dataset()||this.loading())return;
  const view=this.document.defaultView,hash=view?.location.hash;
  const cancel=new AbortController();let interrupted=false;
  if(align&&view)for(const type of ['wheel','touchstart','pointerdown','keydown'])view.addEventListener(type,()=>interrupted=true,{passive:true,signal:cancel.signal});
  this.loading.set(true);this.loadFailed.set(false);
  try{const [{historicalReplay},{coinloreCandles}]=await Promise.all([import('./historical-replay.data'),import('./coinlore-candles.data')]);this.market.set(coinloreCandles);this.dataset.set(historicalReplay.cases);if(this.visibleIndex()>this.playbackEnd())this.visibleIndex.set(this.playbackEnd());
   // A cold lazy load changes document height. Re-measure once after Angular paints it,
   // without overriding a reader who has already scrolled or switched fragments.
   if(align&&!interrupted&&view?.location.hash===hash&&this.expanded())this.alignTrainerFragment();
  }catch{this.loadFailed.set(true);}finally{this.loading.set(false);cancel.abort();}
 }

 get locale(){return this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US';}
 number(n:number, digits=0){return keepPriceGroups(replayNumberFormat(this.locale,digits,digits).format(n));}
 date(s:string){if(s.startsWith('S'))return this.step(s);return replayDateFormat(this.locale).format(new Date(s.slice(0,10)+'T00:00:00Z'));}
 shortDate(s:string){if(s.startsWith('S')){const n=Number(s.slice(1));return n>0?'+'+n:String(n);}return this.lang==='en'?s.slice(5):s.slice(8,10)+'.'+s.slice(5,7);}
 signed(n:number){return (n>0?'+':'')+this.number(n,2)+'%';}
 done(id:string){return this.completed().includes(id);}
 chooseCase(id:string){const c=cases.find(item=>item.id===id);if(!c||c.id===this.selectedId())return;this.selectedId.set(c.id);this.reset();}
 reset(){const c=this.selectedMeta();this.visibleIndex.set(c.cutoffIndex);this.confirmed.set(false);this.recent.set(false);this.zoom15?.set(false);this.chartWindow?.set('all');this.tradeExpanded.set(false);this.manualLevelsExpanded.set(false);this.tradeSide.set('long');this.tradeStop.set('');this.tradeTarget.set('');this.originalClosedAt?.set(null);this.continuedTrades?.set([]);this.continuedEquity?.set('');this.continuedSize?.set('');this.continuedFee?.set('');this.continuedError?.set(false);this.leaveQuickMode();this.persistAttempt();}
 nextCase(){this.newCase();this.scrollToTrainer();}
 previousCase(){const previous=this.previousCandidate();if(!previous)return;this.chooseCase(previous.id);this.scrollToTrainer();}
 toggle(){this.expanded.update(v=>!v);if(this.expanded())void this.loadReplay();else{this.exitFullscreen();this.document.documentElement.classList.remove('replay-direct-load');}}
 private handleHash(){const hash=this.document.defaultView?.location.hash??'';if(hash==='#historical-replay'||hash.startsWith('#replay-route-')){const id=hash.slice('#replay-route-'.length);if(!this.attemptInProgress()){if(hash.startsWith('#replay-route-')&&this.routes.some(r=>r.id===id)){this.chooseCase(this.firstForRoute(id));}else{this.chooseCase(this.firstForRoute());}}this.expanded.set(true);const align=!suppressPracticeReloadAnchor(this.document,hash.slice(1));void this.loadReplay(align);if(align)this.alignTrainerFragment();}else{this.anchorAlignment?.abort();this.document.documentElement.classList.remove('replay-direct-load');}}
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
 private scrollToTrainer(){if(this.fullscreen()){this.host.nativeElement.querySelector<HTMLElement>('.replay-card')?.scrollTo({top:0,behavior:'instant'});return;}const view=this.document.defaultView;if(!view)return;if(this.scrollFrame)view.cancelAnimationFrame(this.scrollFrame);this.scrollFrame=view.requestAnimationFrame(()=>{this.scrollFrame=view.requestAnimationFrame(()=>{this.scrollFrame=0;const target=this.document.getElementById('historical-replay');if(target)view.scrollTo({top:Math.max(0,view.scrollY+target.getBoundingClientRect().top-80),behavior:'instant'});});});}
 // sessionStorage belongs to the current browser tab. Safari may discard/reload
 // the document while switching apps; losing a trade on that reload is avoidable.
 private persistAttempt(){
  if(!this.ready())return;
  try{const storage=this.document.defaultView?.sessionStorage;if(!storage)return;
   if(!this.attemptInProgress()){storage.removeItem(ATTEMPT_KEY);return;}
   storage.setItem(ATTEMPT_KEY,JSON.stringify({id:this.selectedId(),index:this.visibleIndex(),confirmed:this.confirmed(),recent:this.recent(),zoom15:this.zoom15?.()??false,side:this.tradeSide(),quick:this.quickTrade(),stage:this.quickStage(),equity:this.tradeEquity(),size:this.tradeSize(),fee:this.tradeFee(),stop:this.tradeStop(),target:this.tradeTarget(),window:this.chartWindow?.()??'all',marketEnd:MARKET_END,originalClosedAt:this.originalClosedAt?.()??null,continuedTrades:this.continuedTrades?.()??[],continuedEquity:this.continuedEquity?.()??'',continuedSize:this.continuedSize?.()??'',continuedFee:this.continuedFee?.()??''}));
  }catch{/* Storage can be denied; in-memory replay still works. */}
 }
 private restoreAttempt(){
  try{const raw=this.document.defaultView?.sessionStorage.getItem(ATTEMPT_KEY);if(!raw)return;
   const a=JSON.parse(raw),c=cases.find(x=>x.id===a?.id);
   if(!c||!Number.isInteger(a.index)||a.index<c.cutoffIndex||a.index>(a.marketEnd===MARKET_END?maxStoredReplayIndex(c):c.revealIndex)||typeof a.confirmed!=='boolean'||a.confirmed!==(a.index>c.cutoffIndex)||typeof a.recent!=='boolean'||typeof a.quick!=='boolean'||!['long','short'].includes(a.side)||![null,'stop','target'].includes(a.stage)||![a.equity,a.size,a.fee,a.stop,a.target].every(x=>typeof x==='string'&&x.length<=18))return;
   const window=parseChartWindow(a.window??(a.recent?(a.zoom15?'15':'30'):'all'));
   if(!a.confirmed&&!a.quick&&!a.stop&&!a.target&&window==='all')return;
   this.selectedId.set(c.id);this.visibleIndex.set(a.index);this.confirmed.set(a.confirmed);this.setChartWindow(window);this.tradeSide.set(a.side);this.tradeEquity.set(a.equity);this.tradeSize.set(a.size);this.tradeFee.set(a.fee);this.tradeStop.set(a.stop);this.tradeTarget.set(a.target);this.quickTrade.set(a.quick);this.quickStage.set(a.confirmed?null:a.stage);
   const originalClosed=a.originalClosedAt;this.originalClosedAt?.set(Number.isInteger(originalClosed)&&originalClosed>=c.cutoffIndex&&originalClosed<=a.index?originalClosed:null);
   this.continuedTrades?.set(parseContinuedTrades(a.continuedTrades,c,a.index).filter(x=>a.confirmed||this.originalClosedAt()!==null));
   for(const [key,target] of [['continuedEquity',this.continuedEquity],['continuedSize',this.continuedSize],['continuedFee',this.continuedFee]] as const){const value=a[key];if(typeof value==='string'&&value.length<=18)target?.set(value);}
   this.expanded.set(true);
  }catch{/* Ignore malformed or unavailable storage. */}
 }
 setChartWindow(window:ChartWindow){this.chartWindow.set(window);this.recent.set(window!=='all');this.zoom15.set(window==='15');}
 toggleRecent(){this.setChartWindow(this.recent()?'all':'30');this.persistAttempt();}
 readonly totalVisibleCandles=computed(()=>replaySlice(this.selected(),this.visibleIndex(),false,this.playbackCandles()).length);
 zoomChartIn(){this.zoomChart('in');}
 zoomChartOut(){this.zoomChart('out');}
 zoomChart(direction:'in'|'out'){const next=nextChartWindow(this.chartWindow(),this.totalVisibleCandles(),direction);if(next===this.chartWindow())return;this.setChartWindow(next);this.persistAttempt();}
 private loadProgress(){try{this.completed.set(parseReplayCompleted(this.document.defaultView?.localStorage.getItem(REPLAY_KEY)??null));this.persistent.set(true);}catch{this.persistent.set(false);}}
 private storeCompletion(){const done=[...new Set([...this.completed(),this.selectedId()])];this.completed.set(done);try{this.document.defaultView?.localStorage.setItem(REPLAY_KEY,JSON.stringify(done));this.persistent.set(true);}catch{this.persistent.set(false);}}
 leaveQuickMode(){this.quickTrade.set(false);this.quickStage.set(null);this.quickError.set(null);}
 startQuickTrade(side:TradeSide){
  if(this.confirmed()||this.originalClosedAt()!==null)return;
  this.tradeSide.set(side);this.tradeStop.set('');this.tradeTarget.set('');
  this.quickTrade.set(true);this.quickStage.set('stop');this.quickError.set(null);this.persistAttempt();
 }
 cancelQuickTrade(){
  if(this.confirmed()||this.originalClosedAt()!==null)return;
  this.tradeStop.set('');this.tradeTarget.set('');this.leaveQuickMode();this.persistAttempt();
 }
 get quickHint(){
  const stage=this.quickStage(),long=this.tradeSide()==='long';
  if(this.quickError()==='area')return this.tr.quickArea;
  if(this.quickError()==='side')return stage==='stop'?(long?this.tr.badStopLong:this.tr.badStopShort):(long?this.tr.badTargetLong:this.tr.badTargetShort);
  return stage==='stop'?this.tr.quickStop:this.tr.quickTarget;
 }
 acceptQuickPrice(price:number|null){
  const stage=this.quickStage();
  if(!stage||this.confirmed())return;
  if(price===null||!Number.isFinite(price)||price<=0){this.quickError.set('area');return;}
  const entry=this.tradeEntry(),long=this.tradeSide()==='long';
  if((stage==='stop'?(long?price>=entry:price<=entry):(long?price<=entry:price>=entry))){this.quickError.set('side');return;}
  this.quickError.set(null);
  if(stage==='stop'){this.tradeStop.set(String(price));this.quickStage.set('target');}
  else{this.tradeTarget.set(String(price));this.quickStage.set(null);}
  this.persistAttempt();
 }
 placeQuickLevel(event:MouseEvent){
  if(!this.quickStage()||this.confirmed())return;
  const svg=event.currentTarget as SVGSVGElement, matrix=svg.getScreenCTM();
  if(!matrix)return;
  const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
  const local=point.matrixTransform(matrix.inverse());
  this.acceptQuickPrice(quickChartPrice(local.x,local.y,this.graph(),this.pricePrecision()));
 }
 setTradeSide(side:TradeSide){if(!this.confirmed()&&this.originalClosedAt()===null&&side!==this.tradeSide()){this.leaveQuickMode();this.tradeSide.set(side);this.tradeStop.set('');this.tradeTarget.set('');this.persistAttempt();}}
 setTradeValue(field:'equity'|'size'|'fee'|'stop'|'target',value:string){if(this.confirmed()||this.originalClosedAt()!==null)return;if(field==='stop'||field==='target'){this.quickStage.set(null);this.quickError.set(null);}({equity:this.tradeEquity,size:this.tradeSize,fee:this.tradeFee,stop:this.tradeStop,target:this.tradeTarget})[field].set(value.slice(0,18));this.persistAttempt();}
 tradeReason(reason:'stop'|'target'|'ambiguous'|'marked'){return reason==='stop'?this.tr.stopHit:reason==='target'?this.tr.targetHit:reason==='ambiguous'?this.tr.ambiguous:this.tr.marked;}

 reveal(step:number){
  if(!this.canReveal()||!Number.isFinite(step)||step<=0)return;
  if(!this.confirmed()){
   // Never silently turn an invalid but explicitly requested position into observation.
   if(!this.activeTradePlan()&&(this.quickTrade()||this.tradeStop().trim()||this.tradeTarget().trim())){
    this.tradeExpanded.set(true);this.quickStage.set(null);
    if(!this.quickTrade())this.manualLevelsExpanded.set(true);
    this.persistAttempt();return;
   }
   // A Buy/Sell click fixes the direction even if no exit levels were supplied.
   this.quickStage.set(null);this.quickError.set(null);this.confirmed.set(true);
  }
  const original=this.selected().revealIndex,previous=this.visibleIndex(),to=Math.min(this.revealLimit(),previous+step);
  this.visibleIndex.set(to);this.persistAttempt();
  if(previous<original&&to>=original)this.storeCompletion();
 }
 ngOnDestroy(){this.exitFullscreen(false);this.anchorAlignment?.abort();this.document.documentElement.classList.remove('replay-direct-load');const view=this.document.defaultView;if(this.hashListener)view?.removeEventListener('hashchange',this.hashListener);if(this.storageListener)view?.removeEventListener('storage',this.storageListener);if(this.scrollFrame)view?.cancelAnimationFrame(this.scrollFrame);this.observer?.disconnect();this.dockObserver?.disconnect();this.document.documentElement.classList.remove('replay-exercise-visible');}
}
