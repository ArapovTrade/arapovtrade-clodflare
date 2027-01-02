import {candleGlyph} from '../market-chart-core';
import {TERMINAL_INDICATORS,INDICATOR_NAMES,INDICATOR_COPY,INDICATOR_KEY,LEGACY_INDICATOR_KEY,defaultIndicatorSettings,restoreIndicatorPreferences,changeIndicatorParam,canEnableIndicator,oscillatorCount,MAX_OSCILLATORS,type TerminalIndicator,type IndicatorParam,type IndicatorSettings} from './terminal-indicators.config';
import type * as IndicatorEngine from './terminal-indicators.model';
import {TIMEFRAMES,INTRADAY_STORAGE_KEY,TIMEFRAME_KEY,normalizeTimeframe,framePrefix,framePrefixWindow,frameAdvance,groupIndex,migrateDailyToIntraday,buildIntradayHistory,buildInstrumentHistory,type Timeframe,type IntradayHistory} from './intraday-history.model';
import {MARKET_INSTRUMENTS,MARKET_CASE_IDS,SPY_INTRADAY_ID,instrumentById,instrumentBySymbol} from './market-instruments.config';
import {cachedNumberFormat} from '../../servises/cached-number-format';
import {Component,Input,ElementRef,ViewChild,viewChildren,effect,inject,signal,computed,OnDestroy,output} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {FormsModule} from '@angular/forms';
import type {ReplayCase,ReplayLanguage} from '../replay/historical-replay.data';
import type {TradeSide} from '../replay/replay-position';
import type {FreeAnalysisLabels} from '../practice-localized-content';
import { chartWindowCount,nextChartWindow,type ChartWindow } from '../chart-zoom';
import {preserveChartViewport} from '../chart-navigation-scroll';
import {FREE_ANALYSIS_KEY,LEGACY_FREE_ANALYSIS_KEY,migrateLegacyFreeState,MAX_MARKS,appendBrushSample,emptyAttempt,restoreFreeState,randomCasePool,randomCaseId,applyDemoAttempt,demoBarrier,migrateDemoContext,switchDemoCase,resetDemoAccount,resetJournalSeries,mergeObsoleteChartEdit,demoAccount,hasDemoFunds,canOpenDemoTrade,openDemoTrade,selectDemoPosition,activeCasePositions,plottedCasePositions,closeDemoPosition,clippedRayEnd,planFor,canOpenPosition,openMarketTrade,stepFor,withPrice,removeBoundary,undoTrade,canReveal,hasDecision,advanceAttempt,chartGeometry,chartCandleSlot,brushPointFromPlot,evaluateFree,completedCases,adjacentCase,nextIncompleteCase,startIndex,visibleRows,effectiveWindow,chartRange,type FreeState,type FreeAttempt,type Point} from './free-analysis.model';

class HistoryRequired extends Error {constructor(readonly caseId:string){super('History required: '+caseId);}}
type StorageBatch={state:FreeState;ids:string[];more:boolean;failed:boolean;changed:boolean;committedToIndexedDB?:true};
type StorageOperation={id:string;created:number;caseId:string;barrier:string;kind:'navigation';sourceId:string}|{id:string;created:number;caseId:string;barrier:string;kind:'account-reset'}|{id:string;created:number;caseId:string;barrier:string;kind:'journal-reset';series:string}|{id:string;created:number;caseId:string;barrier:string;kind:'attempt';base:FreeAttempt;next:FreeAttempt;reset:boolean};
@Component({selector:'app-free-analysis',standalone:true,imports:[FormsModule],templateUrl:'./free-analysis.component.html',styleUrl:'./free-analysis.component.scss'})
export class FreeAnalysisComponent implements OnDestroy {
 @Input() lang:ReplayLanguage='ru';
 @Input() compact=false;
 @Input({required:true}) labels!:FreeAnalysisLabels;
 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 readonly cases=signal<readonly ReplayCase[]>([]);
 readonly timeframes=[...TIMEFRAMES].reverse();readonly timeframe=signal<Timeframe>('D1');
 private readonly intradayMode=signal(false);
 private readonly marketHistories=signal<Record<string,IntradayHistory>>({});
 private readonly marketLoads=new Map<string,Promise<IntradayHistory>>();
 readonly intraday=computed(()=>this.marketHistories()[this.state().id]??null);
 readonly instruments=MARKET_INSTRUMENTS;
 get fullscreenDetailsLabel(){return this.lang==='ru'?'Детали сделки и разметка':this.lang==='uk'?'Деталі угоди та розмітка':'Trade details and drawings';}
 get instrumentLabel(){return this.lang==='ru'?'Инструмент':this.lang==='uk'?'Інструмент':'Instrument';}
 get switchSymbolHint(){return this.lang==='ru'?'При смене инструмента открытые сделки закрываются по текущей цене.':this.lang==='uk'?'При зміні інструмента відкриті угоди закриваються за поточною ціною.':'Changing instrument closes open trades at the current price.';}
 readonly timeframeError=signal(false);private dailyCase:ReplayCase|null=null;
 private get storageKey(){return this.intradayMode()?INTRADAY_STORAGE_KEY:FREE_ANALYSIS_KEY;}
 private get opPrefix(){return this.storageKey+'::op:';}private get lockKey(){return this.storageKey+'::lock';}
 private get dbKey(){return this.intradayMode()?'state-v3':'state-v2';}
 get timeframeText(){return this.lang==='ru'?'Таймфрейм':this.lang==='uk'?'Таймфрейм':'Timeframe';}
 get timeframeFailedText(){return this.lang==='ru'?'Не удалось загрузить младшие таймфреймы. Попробуйте ещё раз.':this.lang==='uk'?'Не вдалося завантажити молодші таймфрейми. Спробуйте ще раз.':'Could not load intraday history. Try again.';}
 get stepDay(){return this.timeframe()==='D1'?this.t.day:this.lang==='ru'?'+1 свеча':this.lang==='uk'?'+1 свічка':'+1 candle';}
 get stepWeek(){return this.timeframe()==='D1'?this.t.week:this.lang==='ru'?'+7 свечей':this.lang==='uk'?'+7 свічок':'+7 candles';}
 get currentStamp(){const c=this.current();const d=c?.candles[c.cutoffIndex+this.attempt().days]?.[0]??'';return this.timeframe()==='D1'?d.slice(0,10):d.replace('T',' ');}

 readonly loading=signal(false);readonly failed=signal(false);readonly ready=signal(false);
 readonly storageAvailable=signal(true);
 readonly state=signal<FreeState>({id:'',attempts:{}});
 readonly current=computed(()=>this.cases().find(c=>c.id===this.state().id)??this.cases()[0]);
 readonly attempt=computed(()=>this.state().attempts[this.state().id]??emptyAttempt());
 readonly mode=signal<'analysis'|'trade'>('analysis');
 readonly indicatorIds=TERMINAL_INDICATORS;readonly indicatorNames=INDICATOR_NAMES;
 readonly indicatorMenu=signal(false);
 readonly indicatorSettings=signal<IndicatorSettings>(defaultIndicatorSettings());
 readonly indicatorEngine=signal<typeof IndicatorEngine|null>(null);
 readonly indicatorLoading=signal(false);readonly indicatorFailed=signal(false);
 get indicatorCopy(){return INDICATOR_COPY[this.lang];}
 readonly activeIndicatorCount=computed(()=>this.indicatorIds.filter(id=>this.indicatorSettings()[id].enabled).length);
 readonly oscillatorLimitReached=computed(()=>oscillatorCount(this.indicatorSettings())>=MAX_OSCILLATORS);
 indicatorCanToggle(id:TerminalIndicator){return canEnableIndicator(this.indicatorSettings(),id); }
 private async loadIndicatorEngine(){
  if(this.indicatorEngine()||this.indicatorLoading()||this.disposed)return;
  this.indicatorLoading.set(true);this.indicatorFailed.set(false);
  try{const m=await import('./terminal-indicators.model');if(!this.disposed)this.indicatorEngine.set(m);}
  catch{if(!this.disposed)this.indicatorFailed.set(true);}finally{if(!this.disposed)this.indicatorLoading.set(false);}
 }
 retryIndicators(){void this.loadIndicatorEngine();}
 toggleIndicatorMenu(){this.indicatorMenu.update(v=>!v);}
 toggleIndicator(id:TerminalIndicator){
  if(!this.indicatorCanToggle(id))return;
  this.indicatorSettings.update(s=>({...s,[id]:{...s[id],enabled:!s[id].enabled}}));this.saveIndicators();
  if(this.activeIndicatorCount())void this.loadIndicatorEngine();
 }
 disableIndicators(){this.indicatorSettings.update(s=>Object.fromEntries(this.indicatorIds.map(id=>[id,{...s[id],enabled:false}])) as IndicatorSettings);this.saveIndicators();}
 setIndicatorParam(id:TerminalIndicator,param:IndicatorParam,event:Event){
  const t=event.target as HTMLInputElement,value=t.valueAsNumber;
  this.indicatorSettings.update(s=>changeIndicatorParam(s,id,param,value));t.value=String(this.indicatorSettings()[id][param]);this.saveIndicators();
 }
 private saveIndicators(){try{this.doc.defaultView?.localStorage.setItem(INDICATOR_KEY,JSON.stringify(this.indicatorSettings()));}catch{}}
 private restoreIndicators(){
  this.indicatorSettings.set(defaultIndicatorSettings(true));
  try{const store=this.doc.defaultView?.localStorage;const parse=(key:string)=>{try{return JSON.parse(store?.getItem(key)??'null');}catch{return null;}};this.indicatorSettings.set(restoreIndicatorPreferences(parse(INDICATOR_KEY),parse(LEGACY_INDICATOR_KEY)));this.saveIndicators();}catch{}
  if(this.activeIndicatorCount())void this.loadIndicatorEngine();
 }
 readonly indicatorResults=computed(()=>{const m=this.indicatorEngine();return m&&this.activeIndicatorCount()?m.terminalIndicators(this.allRows(),this.indicatorSettings()):[];});
 readonly visibleIndicators=computed(()=>{const m=this.indicatorEngine(),r=this.indicatorResults();return m&&r.length?m.indicatorVisible(r,this.rows().length):[];});
 readonly overlayPrices=computed(()=>this.visibleIndicators().filter(r=>r.overlay).flatMap(r=>r.lines.flatMap(l=>l.values.filter((v):v is number=>v!==null))));
 readonly indicatorOverlays=computed(()=>{const m=this.indicatorEngine();return m?this.visibleIndicators().filter(r=>r.overlay).map(r=>({...r,lines:r.lines.map(l=>({...l,path:m.indicatorPath(l.values,i=>this.x(i),v=>this.y(v)),last:l.values.at(-1)??null}))})):[];});
 // The oscillator SVG receives the actual allocated height, while sharing the
 // price chart's x-coordinates. Labels are rendered without letterbox shrinkage.
 private readonly indicatorPlotRefs=viewChildren<ElementRef<SVGSVGElement>>('indicatorPlot');
 private readonly indicatorPlotHeights=signal<Record<string,number>>({});
 private readonly observeIndicatorPlots=effect(onCleanup=>{
  const refs=this.indicatorPlotRefs();if(!refs.length||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(entries=>{
   if(this.disposed)return;
   const current=this.indicatorPlotHeights();let next=current;
   for(const entry of entries){const id=entry.target.getAttribute('data-panel-id'),height=Math.round(entry.contentRect.height);if(id&&height>12&&current[id]!==height){if(next===current)next={...current};next[id]=height;}}
   if(next!==current)this.indicatorPlotHeights.set(next);
  });
  refs.forEach(ref=>observer.observe(ref.nativeElement));onCleanup(()=>observer.disconnect());
 });
 readonly indicatorPanels=computed(()=>{const m=this.indicatorEngine();if(!m)return [];
  return this.visibleIndicators().filter(r=>!r.overlay).map(r=>{
   const height=this.indicatorPlotHeights()[r.id]??110,pad=Math.min(10,Math.max(3,height*.09)),axisFontSize=height<35?8.5:10;
   const [lo,hi]=m.indicatorPanelRange(r),y=(v:number)=>pad+(hi-v)/Math.max(1e-12,hi-lo)*Math.max(1,height-2*pad);
   const levels=m.indicatorPanelTicks(r,lo,hi,height);
   return {...r,height,axisFontSize,noData:r.lines.every(l=>(l.values.at(-1)??null)===null),ticks:levels.map(value=>({value,reference:r.id==='rsi'&&r.levels.includes(value),y:y(value),labelY:Math.max(axisFontSize,Math.min(height-1,y(value)+axisFontSize*.35))})),
    lines:r.lines.map(l=>({...l,last:l.values.at(-1)??null,path:l.histogram?'':m.indicatorPath(l.values,i=>this.x(i),y),
     positive:l.histogram?m.histogramPath(l.values,true,i=>this.x(i),y):'',negative:l.histogram?m.histogramPath(l.values,false,i=>this.x(i),y):''}))};
  });
 });

 readonly tool=signal<'level'|'trend'|'brush'|'zone'|'crosshair'>('crosshair');
 readonly first=signal<Point|null>(null);
 readonly cursor=signal<Point|null>(null);
 readonly brushDraft=signal<Point[]>([]);private hoverFrame:number|null=null;private hoverPoint:{svg:SVGSVGElement;x:number;y:number}|null=null;private brushPointer:number|null=null;private brushLastScreen:{x:number;y:number}|null=null;
 readonly error=signal<keyof FreeAnalysisLabels|null>(null);
 readonly resetAsk=signal(false);
 readonly accountResetAsk=signal(false);
 readonly sltpOpen=signal<string|null>(null);
 readonly editingMark=signal<number|null>(null);readonly editingTrade=signal<'entry'|'stop'|'target'|null>(null);
 readonly width=signal(600);
 private readonly defaultWindow=signal<ChartWindow>('30');
 // A desktop fullscreen session owns its zoom. Enter at 85; changes never
 // leak into the compact/mobile view or overwrite its saved chart preference.
 private readonly desktopFullscreenWindow=signal<ChartWindow|null>(null);
 private readonly viewAttempt=computed(()=>{const a=this.attempt(),fullscreen=this.desktopFullscreenWindow();return fullscreen===null?a:{...a,viewWindow:fullscreen};});
 readonly fullscreenExited=output<void>();
 readonly fullscreen=signal(false);readonly viewportHeight=signal(800);readonly viewportTop=signal(0);
 private scrollLock:{x:number;y:number;body:Array<[string,string,string]>;html:Array<[string,string,string]>;focus:HTMLElement|null;details:HTMLDetailsElement|null;dockWasVisible:boolean}|null=null;
 private readonly fullscreenDetails=()=>{if(this.scrollLock?.details&&!this.scrollLock.details.open)this.exitFullscreen();};
 private readonly onViewportResize=()=>{
  const w=this.doc.defaultView;if(!w)return;
  const visual=w.visualViewport,height=visual?.height??w.innerHeight;
  this.viewportHeight.set(Math.max(1,Math.floor(Math.min(height,w.innerHeight))));
  this.viewportTop.set(Math.max(0,Math.round(visual?.offsetTop??0)));
 };
 private fullscreenFrame:number|null=null;
 private refreshFullscreenViewport=()=>{
  const w=this.doc.defaultView;if(!w||!this.fullscreen())return;
  this.onViewportResize();
  if(this.fullscreenFrame!==null)w.cancelAnimationFrame(this.fullscreenFrame);
  this.fullscreenFrame=w.requestAnimationFrame(()=>{this.fullscreenFrame=null;this.onViewportResize();});
 };
 private enterFullscreenLayer(shell:HTMLElement){
  // The native top layer bypasses overflow/stacking contexts that otherwise
  // clip fixed descendants on mobile Safari (notably the compact home card).
  if(typeof shell.showPopover==='function'){
   try{shell.setAttribute('popover','manual');shell.showPopover();}
   catch{shell.removeAttribute('popover');}
  }
 }
 private leaveFullscreenLayer(shell:HTMLElement|null){
  if(shell?.hasAttribute('popover')){
   try{if(shell.matches(':popover-open'))shell.hidePopover();}catch{}
   shell.removeAttribute('popover');
  }
 }
 private readonly fullscreenKey=(event:KeyboardEvent)=>{if(!this.fullscreen())return;if(event.key==='Escape'){event.preventDefault();this.exitFullscreen();return;}if(event.key!=='Tab')return;const shell=this.host.nativeElement.querySelector<HTMLElement>('.analysis-shell');if(!shell)return;const focusable=Array.from(shell.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select,summary,a[href],svg[tabindex="0"]')).filter(e=>e.getClientRects().length>0);if(!focusable.length)return;const first=focusable[0],last=focusable.at(-1)!;if(!shell.contains(this.doc.activeElement)||event.shiftKey&&this.doc.activeElement===first||!event.shiftKey&&this.doc.activeElement===last){event.preventDefault();(event.shiftKey?last:first).focus({preventScroll:true});}};
 private navigationAlignment?:AbortController;private resize?:ResizeObserver;private dockObserver?:IntersectionObserver;private dockInView=false;private disposed=false;
 private readonly tabId=Math.random().toString(36).slice(2)+Date.now().toString(36);
 private operationSeq=0;private pendingOps:StorageOperation[]=[];private draining=false;private canonicalAvailable=false;private retryStorage:number|undefined;private storageChannel?:BroadcastChannel;
 private readonly storageListener=(event:StorageEvent)=>{
  if(this.disposed||!event.key)return;
  if(event.key===INTRADAY_STORAGE_KEY&&event.newValue!==null&&!this.intradayMode()&&this.ready()&&!this.loading()){void this.joinIntraday();return;}
  if(event.key.startsWith(this.opPrefix)&&event.newValue!==null){void this.drainStorage();return;}
  if(event.key!==this.storageKey||event.newValue===null)return;
  // The storage event is a wake-up only, never an authoritative snapshot.
  void this.drainStorage();
 };
 readonly revealedDays=computed(()=>this.attempt().days);
 readonly selectedWindow=computed(()=>effectiveWindow(this.viewAttempt(),this.defaultWindow()));
 readonly revealedIndex=computed(()=> (this.current()?.cutoffIndex??0)+this.revealedDays());
 readonly frameBars=computed(()=>{const h=this.intraday();return h?framePrefix(h,this.timeframe(),this.revealedIndex()):null;});
 readonly revealedFrameCount=computed(()=>{const h=this.intraday();return h?groupIndex(h.frames[this.timeframe()],this.revealedIndex())+1:this.allRows().length;});
 readonly visibleFrame=computed(()=>{const h=this.intraday();if(!h)return null;const n=chartWindowCount(this.selectedWindow(),this.revealedFrameCount());return framePrefixWindow(h,this.timeframe(),this.revealedIndex(),Math.min(500,n));});
 readonly allRows=computed(()=>{const b=this.frameBars();if(b)return b.map(x=>x.row);const c=this.current();return c?visibleRows(c,this.revealedDays()):[]});
 readonly rows=computed(()=>{const b=this.visibleFrame();if(b)return b.map(x=>x.row);const rows=this.allRows(),count=chartWindowCount(this.selectedWindow(),rows.length);return rows.slice(-count)});
 readonly viewStart=computed(()=>{const b=this.visibleFrame();if(b)return b[0]?.start??0;const c=this.current();return c?startIndex(c)+this.allRows().length-this.rows().length:0;});
 readonly range=computed(()=>this.rows().length?chartRange(this.rows(),this.attempt().marks,this.attempt(),this.current(),this.overlayPrices(),this.timeframe()!=='D1',true):{lo:0,hi:100,step:20});
 readonly plan=computed(()=>{const c=this.current();return c?planFor(this.attempt(),c):null});
 readonly step=computed(()=>stepFor(this.attempt()));
 readonly maxDays=computed(()=>{const c=this.current();return c?c.revealIndex-c.cutoffIndex:0});
 readonly frameProgress=computed(()=>{const h=this.intraday();if(!h)return [this.attempt().days,this.maxDays()] as const;const b=h.frames[this.timeframe()],start=groupIndex(b,h.master.cutoffIndex),now=groupIndex(b,h.master.cutoffIndex+this.attempt().days);return [now-start,b.length-1-start] as const;});
 readonly result=computed(()=>{const c=this.current(),p=this.plan();return c&&p?evaluateFree(p,c,this.attempt().days,this.attempt().closedAtDay):null});
 readonly decisionMade=computed(()=>{const c=this.current();return !!c&&hasDecision(this.attempt(),c);});
 readonly revealAllowed=computed(()=>{const c=this.current();return !!c&&canReveal(this.attempt(),c)});
 readonly completedCount=computed(()=>completedCases(this.state(),this.cases()));
 readonly nextCase=computed(()=>adjacentCase(this.state(),this.cases(),'next'));
 readonly previousCase=computed(()=>adjacentCase(this.state(),this.cases(),'previous'));
 readonly remainingCase=computed(()=>nextIncompleteCase(this.state(),this.cases()));
 readonly randomFresh=computed(()=>randomCasePool(this.state(),this.cases()).fresh);
 readonly locked=computed(()=>{const a=this.attempt(),p=this.plan();return !!p&&(a.days>(p.tradeStartDay??0)||a.closedAtDay!==null);});
 readonly account=computed(()=>demoAccount(this.state(),this.cases()));
 readonly accountCanOpen=computed(()=>hasDemoFunds(this.state(),this.cases()));
 readonly canOpenTrade=computed(()=>!!this.current()&&canOpenDemoTrade(this.state(),this.cases()));
 readonly casePositions=computed(()=>{const c=this.current();return c?activeCasePositions(this.attempt(),c):[]});
 readonly plottedPositions=computed(()=>{const c=this.current();return c?plottedCasePositions(this.attempt(),c):[]});
 readonly canCloseTrade=computed(()=>{const r=this.result(),a=this.attempt();return r?.status==='filled'&&!r.closed&&!r.entryBarUncertain&&a.days>=(this.plan()?.tradeStartDay??0);});
 readonly canEditBoundary=computed(()=>{const r=this.result();return this.attempt().days<this.maxDays()&&r?.status==='filled'&&!r.closed&&!r.entryBarUncertain;});
 readonly activeBoundary=computed(()=>this.editingTrade()==='stop'||this.editingTrade()==='target');
 readonly caseNumber=computed(()=>this.cases().findIndex(c=>c.id===this.state().id)+1);
 readonly ticks=computed(()=>{const {lo,hi,step}=this.range(),first=Math.ceil(lo/step-1e-8)*step;return Array.from({length:Math.max(0,Math.min(12,Math.floor((hi-first)/step+1e-8)+1))},(_,i)=>first+i*step);});
 readonly dateTicks=computed(()=>{const n=this.rows().length;return [...new Set(this.timeframe()!=='D1'&&this.svgWidth<420?[0,n-1]:this.svgWidth<350?[0,Math.floor((n-1)/2),n-1]:[0,Math.floor((n-1)/3),Math.floor(2*(n-1)/3),n-1])];});
 readonly volumeMax=computed(()=>Math.max(1,...this.rows().map(r=>r[5])));
 readonly tradeLines=computed(()=>{const a=this.attempt(),p=this.plottedPositions().find(v=>v.position.tradeEpoch===a.tradeEpoch);if(!p)return [];return [{kind:'entry',price:p.outcome.fill},{kind:'stop',price:a.stop},{kind:'target',price:a.target}].filter((v):v is {kind:string;price:number}=>v.price!==null);});
 readonly boundaryLines=computed(()=>this.tradeLines().filter(l=>l.kind!=='entry'));
 readonly otherTradeLines=computed(()=>this.plottedPositions().filter(p=>p.position.tradeEpoch!==this.attempt().tradeEpoch).map(p=>({id:p.position.tradeEpoch,side:p.position.side,price:p.outcome.fill})));
 readonly executionMarkers=computed(()=>{
  const c=this.current();if(!c)return [];
  const positions=this.plottedPositions(),active=this.casePositions();
  const list=positions.map(v=>{const number=active.findIndex(p=>p.position.tradeEpoch===v.position.tradeEpoch)+1;return {id:v.position.tradeEpoch,kind:v.position.side==='long'?'buy':'sell',date:v.outcome.date,price:v.outcome.fill,number,text:(active.length>1?'#'+number+' ':'')+(v.position.side==='long'?'Buy':'Sell')};});
  const markers=list.map(m=>({...m,index:c.candles.findIndex(r=>r[0]===m.date)})).filter(m=>m.index>=0&&m.index>=this.viewStart()&&m.index<=c.cutoffIndex+this.attempt().days&&(m.price>=this.range().lo&&m.price<=this.range().hi)).map(m=>{const x=this.xIndex(m.index),y=this.y(m.price);const label=m.text+' '+this.fmt(m.price),w=Math.min(140,Math.max(45,label.length*6.1+8));return {...m,x,y,label,w,lx:Math.max(12,Math.min(this.plotRight-w,x-w/2)),ly:Math.max(14,Math.min(this.plotBottom-14,y-18))};});
  markers.sort((a,b)=>a.ly-b.ly);let bottom=-4;for(const m of markers){m.ly=Math.max(m.ly,bottom+17);bottom=m.ly;}if(bottom>this.plotBottom-14){let ceiling=this.plotBottom-14;for(const m of [...markers].reverse()){m.ly=Math.min(m.ly,ceiling);ceiling=m.ly-17;}}
  return markers;
 });
 // Preserve exact execution coordinates; consolidate only coincident open
 // entries. Detailed numbered positions remain available in the account.
 readonly compactExecutionMarkers=computed(()=>{
  const markers=this.executionMarkers();if(markers.length<2)return [];
  const groups=new Map<string,typeof markers>();
  for(const marker of markers){const key=marker.date+':'+marker.price;const group=groups.get(key);if(group)group.push(marker);else groups.set(key,[marker]);}
  return [...groups].map(([key,group])=>({key,markers:group,x:group[0].x,y:group[0].y,kind:group.every(m=>m.kind===group[0].kind)?group[0].kind:'mixed',label:group.map(m=>m.label).join(' · ')}));
 });
 readonly compactPositionChoices=computed(()=>this.compactExecutionMarkers().length?[...this.executionMarkers()].sort((a,b)=>a.number-b.number):[]);
 get t(){return this.labels;}
 labelWidth(text:string){return Math.min(130,Math.max(19,text.length*6.1+8));}
 canCloseCompactPosition(id:string){return this.plottedPositions().some(p=>p.position.tradeEpoch===id);}
 closeCompactPosition(id:string){if(!this.accountContextCurrent())return;const c=this.current();if(!c||!id)return;const next=closeDemoPosition(this.attempt(),c,id);if(!next)return;this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);this.sltpOpen.set(null);this.update(next);}
 get compactTotalText(){return this.lang==='ru'?'Итого':this.lang==='uk'?'Разом':'Total';}
 get compactResult(){const account=this.account();if(account.positions.length)return account.openNet;const r=this.result();return r?.status==='filled'&&r.closed?r.result.net:0;}
 private compactPlotResize?:ResizeObserver;
 private readonly compactPlotSize=signal<{width:number;height:number}|null>(null);
 @ViewChild('mainPlot') set observeMainPlot(ref:ElementRef<SVGSVGElement>|undefined){
  this.compactPlotResize?.disconnect();
  if(!ref||typeof ResizeObserver==='undefined')return;
  this.compactPlotResize=new ResizeObserver(([entry])=>{
   if(this.disposed||(!this.fullscreen()&&!this.compact)||!entry)return;
   const {width,height}=entry.contentRect;
   if(width<90||height<45)return;
   const next={width:Math.round(width),height:Math.round(height)},old=this.compactPlotSize();
   if(!old||old.width!==next.width||old.height!==next.height)this.compactPlotSize.set(next);
  });
  this.compactPlotResize.observe(ref.nativeElement);
 }
 get svgWidth(){return this.compact||this.fullscreen()?Math.max(180,this.compactPlotSize()?.width??this.width()-36):Math.max(205,this.width()-57);}
 get svgHeight(){if(!this.fullscreen())return this.compact?Math.max(96,this.compactPlotSize()?.height??220):300;return Math.max(105,this.compactPlotSize()?.height??Math.min(440,Math.round(this.viewportHeight()*.43)));}
 get plotBottom(){return this.svgHeight-(this.compact&&!this.fullscreen()?Math.min(74,Math.max(34,Math.round(this.svgHeight*.29))):this.fullscreen()?Math.min(74,Math.max(34,Math.round(this.svgHeight*.22))):74);}
 get volumeBase(){return this.svgHeight-14;}
 get dateY(){return this.svgHeight-2;}
 get pricePlotHeight(){return this.plotBottom-12;}
 private readonly chartLayout=computed(()=>chartGeometry(this.svgWidth));
 get geometry(){return this.chartLayout();}
 get plotRight(){return this.geometry.right;}
 get candleRight(){return this.geometry.candleRight;}
 readonly graphLabels=computed(()=>{
  const labels:Array<{kind:string;text:string;price:number;anchor:number;y:number;lineY:number;markIndex:number|null}>=this.attempt().marks.flatMap((m,i)=>m.kind==='brush'?[]:[{kind:m.kind,text:m.kind==='zone'?this.fmt(Math.min(m.a.price,m.b.price))+'–'+this.fmt(Math.max(m.a.price,m.b.price)):this.fmt(m.kind==='level'?m.price:m.b.price),price:m.kind==='level'?m.price:m.b.price,anchor:m.kind==='level'?12:this.xIndex(m.b.index),y:0,lineY:0,markIndex:i}]);
  for(const l of this.tradeLines()){if(l.kind==='entry')continue;labels.push({kind:l.kind,text:this.width()<500?this.lineLabel(l.kind):this.lineLabel(l.kind)+' '+this.fmt(l.price),price:l.price,anchor:12,y:0,lineY:0,markIndex:null});}
  const {lo,hi}=this.range();for(const l of labels){const arrow=l.price>hi?'▲ ':l.price<lo?'▼ ':'';l.text=arrow+l.text;l.lineY=Math.max(12,Math.min(this.plotBottom,this.y(l.price)));}
  labels.sort((a,b)=>b.price-a.price);const top=14,bottom=Math.max(top,this.plotBottom-9),spacing=labels.some(l=>l.markIndex!==null)?Math.min(19,Math.max(12,(bottom-top)/Math.max(1,labels.length-1))):13;let last=top-spacing;for(const l of labels){l.y=Math.max(top,l.lineY,last+spacing);last=l.y;}
  if(last>bottom){let ceiling=bottom;for(const l of [...labels].reverse()){l.y=Math.min(l.y,ceiling);ceiling=l.y-spacing;}}return labels;
 });
 /** An entry whose candle is no longer in view still has a named price line. */
 readonly positionLineLabels=computed(()=>{
  const visible=new Set(this.executionMarkers().map(m=>m.id)),grouped=this.compactExecutionMarkers().length>0,active=this.casePositions(),{lo,hi}=this.range();
  const top=12,bottom=Math.max(top+14,this.plotBottom-8),labels=this.plottedPositions().filter(p=>grouped||!visible.has(p.position.tradeEpoch)).map(p=>{
   const id=p.position.tradeEpoch,price=p.outcome.fill,side=p.position.side,number=active.findIndex(x=>x.position.tradeEpoch===id)+1;
   const arrow=price>hi?'▲ ':price<lo?'▼ ':'',text=arrow+(active.length>1?'#'+number+' ':'')+(side==='long'?'Buy':'Sell')+' '+this.fmt(price);
   const w=Math.min(this.plotRight-12,Math.max(48,text.length*6.1+8)),lineY=Math.max(top,Math.min(bottom,this.y(price)));
   return {id,side,price,text,w,x:Math.max(12,this.plotRight-w-2),y:lineY,lineY};
  }).sort((a,b)=>a.y-b.y);
  const spacing=17;let last=top-spacing;for(const b of labels){b.y=Math.max(b.y,last+spacing);last=b.y;}
  if(last>bottom){let ceiling=bottom;for(const b of [...labels].reverse()){b.y=Math.min(b.y,ceiling);ceiling=b.y-spacing;}}
  return labels;
 });
 get plotWidth(){return this.geometry.candleWidth;}
 get candleSlot(){return chartCandleSlot(this.svgWidth,this.rows().length);}
 get candleWidth(){
  // Zoom controls describe the number of candles, not a stretching of their
  // bodies. On an ultrawide, shallow plot keep bodies proportionate to height.
  const cap=this.svgWidth<500?11:Math.min(18,Math.max(9,this.pricePlotHeight*.085));
  return Math.max(.15,Math.min(cap,this.candleSlot*.65));
 }
 get candleStroke(){return Math.max(.12,Math.min(1,this.candleSlot*.35));}
 // Cursor movement and draft drawing do not change candle geometry. Cache the
 // exact SVG values until candle data, axis range, zoom or viewport changes.
 readonly candleRenderRows=computed(()=>this.rows().map((row,i)=>{
  const glyph=candleGlyph(row,this.x(i),this.candleWidth,p=>this.y(p),this.bar(row[5]),this.volumeBase);
  return {...glyph,stroke:this.candleStroke};
 }));

 private async ensureMarket(id:string):Promise<IntradayHistory>{
  const cached=this.marketHistories()[id];if(cached)return cached;
  const pending=this.marketLoads.get(id);if(pending)return pending;
  const instrument=instrumentById(id),daily=this.dailyCase;if(!instrument||!daily)throw Error('Unknown instrument');
  const promise=(async()=>{
   const load=async(url:string)=>{const response=await fetch(url);if(!response.ok)throw Error('History unavailable');const pack=await response.json();return id===SPY_INTRADAY_ID?buildIntradayHistory(pack,daily):buildInstrumentHistory(pack,instrument,daily);};
   // The original immutable JSON remains available if a packed download fails.
   let h:IntradayHistory;try{h=await load(instrument.packedUrl);}catch{if(this.disposed)throw Error('Disposed');h=await load(instrument.url);}
   if(!this.disposed){this.marketHistories.update(m=>({...m,[id]:h}));this.cases.update(c=>[...c.filter(x=>x.id!==id),h.master]);}
   return h;
  })().finally(()=>this.marketLoads.delete(id));
  this.marketLoads.set(id,promise);return promise;
 }
 private decodeState(raw:string|null):FreeState{
  if(this.intradayMode()&&raw){
   const data=JSON.parse(raw);const id=data?.id;
   if(typeof id==='string'&&MARKET_CASE_IDS.includes(id)&&!this.cases().some(c=>c.id===id))throw new HistoryRequired(id);
  }
  return restoreFreeState(raw,this.cases(),this.intradayMode()?MARKET_CASE_IDS:[]);
 }
 private async prepareStoredMarkets(){
  if(!this.intradayMode())return;
  const store=this.doc.defaultView?.localStorage;if(!store)return;
  const required=new Set<string>();
  try{const raw=store.getItem(INTRADAY_STORAGE_KEY);if(raw){const id=JSON.parse(raw)?.id;if(MARKET_CASE_IDS.includes(id))required.add(id);}
   for(let i=0;i<store.length;i++){const key=store.key(i);if(!key?.startsWith(this.opPrefix))continue;try{const op=JSON.parse(store.getItem(key)??'null');if(MARKET_CASE_IDS.includes(op?.caseId))required.add(op.caseId);if(MARKET_CASE_IDS.includes(op?.sourceId))required.add(op.sourceId);}catch{}}
  }catch{}
  for(const id of required)await this.ensureMarket(id);
 }
 private saveTimeframe(){try{this.doc.defaultView?.localStorage.setItem(TIMEFRAME_KEY,this.timeframe());}catch{}}
 private async promoteToIntraday(tf:Timeframe){
  const daily=this.dailyCase;if(!daily)throw Error('History unavailable');
  const h=await this.ensureMarket(SPY_INTRADAY_ID);if(this.disposed)return;
  await this.drainStorage();while(this.draining)await new Promise<void>(r=>setTimeout(r,10));
  const migrated=migrateDailyToIntraday(this.state(),daily,h),store=this.doc.defaultView?.localStorage;
  const existing=store?.getItem(INTRADAY_STORAGE_KEY);if(!existing&&store)store.setItem(INTRADAY_STORAGE_KEY,JSON.stringify(migrated));
  this.storageChannel?.close();this.canonicalAvailable=false;this.intradayMode.set(true);this.cases.set(Object.values(this.marketHistories()).map(x=>x.master));await this.prepareStoredMarkets();
  let stored:FreeState|null=null;for(let retry=0;retry<MARKET_CASE_IDS.length+1;retry++){
   try{stored=this.readStored();break;}catch(e){if(!(e instanceof HistoryRequired))throw e;await this.ensureMarket(e.caseId);}
  }
  this.state.set(stored??migrated);
  this.timeframe.set(tf);this.saveTimeframe();
  try{if(typeof BroadcastChannel!=='undefined'){this.storageChannel=new BroadcastChannel(this.lockKey);this.storageChannel.onmessage=()=>void this.drainStorage();}}catch{}
  await this.drainStorage();if(!this.disposed)this.resetChartZoom();
 }
 private async joinIntraday(){
  if(this.loading()||this.intradayMode()||this.disposed)return;
  this.loading.set(true);this.ready.set(false);
  try{await this.promoteToIntraday(this.timeframe());}catch{this.timeframeError.set(true);}finally{if(!this.disposed){this.loading.set(false);this.ready.set(true);}}
 }
 async selectTimeframe(tf:Timeframe){
  if(this.loading()||tf===this.timeframe()||this.disposed)return;
  this.timeframeError.set(false);this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);
  if(this.intraday()){this.timeframe.set(tf);this.saveTimeframe();this.resetChartZoom();return;}
  if(!this.dailyCase||tf==='D1')return;
  this.loading.set(true);this.ready.set(false);
  try{await this.promoteToIntraday(tf);}catch{this.timeframeError.set(true);}finally{if(!this.disposed){this.loading.set(false);this.ready.set(true);}}
 }
 async selectInstrument(symbol:string){
  const instrument=instrumentBySymbol(symbol);if(!instrument||this.current()?.symbol===symbol||this.loading()||this.disposed)return;
  this.saveIndicators();
  this.timeframeError.set(false);this.loading.set(true);this.ready.set(false);
  try{
   // Fetch the destination first: a failed download must not close any trades.
   await this.ensureMarket(instrument.id);if(this.disposed)return;
   if(!this.intradayMode())await this.promoteToIntraday(this.timeframe());
   await this.drainStorage();while(this.draining)await new Promise<void>(r=>setTimeout(r,10));
   this.state.set(this.decodeState(JSON.stringify(this.state())));
   this.selectCase(instrument.id);await this.drainStorage();this.resetChartZoom();
  }catch{this.timeframeError.set(true);}finally{if(!this.disposed){this.loading.set(false);this.ready.set(true);}}
 }
 async open(){
  if(this.ready()||this.loading()||this.disposed)return;
  this.loading.set(true);this.failed.set(false);
  try{
   const {continuousCase}=await import('./continuous-history.data');
   if(this.disposed)return;
   this.dailyCase=continuousCase;this.cases.set([continuousCase]);
   const store=this.doc.defaultView?.localStorage;
   if(store?.getItem(INTRADAY_STORAGE_KEY)){
    this.intradayMode.set(true);this.cases.set([]);await this.prepareStoredMarkets();if(!this.cases().length)await this.ensureMarket(SPY_INTRADAY_ID);if(this.disposed)return;this.timeframe.set(normalizeTimeframe(store.getItem(TIMEFRAME_KEY)));
   }
   this.restoreIndicators();
   this.state.set(this.readStored()??migrateLegacyFreeState(null,this.cases()[0].id));await this.drainStorage();if(this.disposed)return;this.resetChartZoom();this.doc.defaultView?.addEventListener('storage',this.storageListener);try{if(typeof BroadcastChannel!=='undefined'){this.storageChannel=new BroadcastChannel(this.lockKey);this.storageChannel.onmessage=()=>void this.drainStorage();}}catch{}this.ready.set(true);
   if(typeof ResizeObserver!=='undefined') {this.resize??=new ResizeObserver(e=>{const width=e[0]?.contentRect.width??0;if(width>100)this.width.set(Math.max(230,Math.round(width)));});
   this.resize.observe(this.host.nativeElement.querySelector<HTMLElement>('.analysis-shell')??this.host.nativeElement);}
   if(typeof IntersectionObserver!=='undefined'){this.dockObserver=new IntersectionObserver(([entry])=>{this.dockInView=!!entry?.isIntersecting&&this.host.nativeElement.closest('details')?.open!==false;this.syncDockVisibility();});this.dockObserver.observe(this.host.nativeElement);}
  }catch{if(!this.disposed)this.failed.set(true);}finally{if(!this.disposed)this.loading.set(false);}
 }
 /** WebKit can cache a failed dynamic import until a new document is loaded. */
 async retryLoad(){
  await this.open();
  const w=this.doc.defaultView;
  if(this.failed()&&!this.disposed&&w&&w.navigator.onLine!==false&&this.host.nativeElement.closest('details')?.open!==false)this.reloadAfterFailedImport(w);
 }
 private reloadAfterFailedImport(w:Window){
  try{w.history.replaceState(w.history.state,'',w.location.pathname+w.location.search+'#practice-free-analysis');}catch{/* the saved open tile still restores on reload */}
  w.location.reload();
 }
 ngOnDestroy(){this.cancelHoverFrame();this.navigationAlignment?.abort();this.disposed=true;this.storageChannel?.close();if(this.retryStorage!==undefined)this.doc.defaultView?.clearTimeout(this.retryStorage);this.exitFullscreen(false);this.doc.defaultView?.removeEventListener('storage',this.storageListener);this.resize?.disconnect();this.compactPlotResize?.disconnect();this.dockObserver?.disconnect();this.host.nativeElement.removeAttribute('data-free-analysis-visible');}
 private syncDockVisibility(){this.host.nativeElement.toggleAttribute('data-free-analysis-visible',this.fullscreen()||this.dockInView);}
 private readStored():FreeState|null{try{const store=this.doc.defaultView?.localStorage,raw=store?.getItem(this.storageKey);if(raw)return this.decodeState(raw);const old=store?.getItem(LEGACY_FREE_ANALYSIS_KEY);return old?migrateLegacyFreeState(JSON.parse(old),this.cases()[0]?.id??''):null;}catch(e){if(e instanceof HistoryRequired)throw e;this.storageAvailable.set(false);return null;}}
 private hasCurrentMirror():boolean{try{return this.doc.defaultView?.localStorage.getItem(this.storageKey)!==null;}catch{return false;}}
 private writeStored(state:FreeState):boolean{try{this.doc.defaultView?.localStorage.setItem(this.storageKey,JSON.stringify(state));return true;}catch{this.storageAvailable.set(false);return false;}}
 private opId(){return this.tabId+'-'+String(++this.operationSeq).padStart(8,'0');}
 private applyOperation(state:FreeState,op:StorageOperation):FreeState{
  const c=this.cases().find(c=>c.id===op.caseId);if(!c)return state;
  if(op.kind==='navigation')return switchDemoCase(state,this.cases(),op.caseId,op.id,op.barrier,op.sourceId);
  if(op.kind==='account-reset')return resetDemoAccount(state,this.cases(),op.id,op.barrier);
  if(op.kind==='journal-reset')return resetJournalSeries(state,op.id,op.series);
  if(demoBarrier(state)!==op.barrier)return mergeObsoleteChartEdit(state,this.cases(),op.caseId,op.base,op.next,op.reset);
  // A tab must never open a position on a graph different from the canonical
  // account context. Chart-only edits can still be merged independently.
  if(op.caseId!==state.id)return mergeObsoleteChartEdit(state,this.cases(),op.caseId,op.base,op.next,op.reset);
  return applyDemoAttempt(state,this.cases(),op.caseId,op.base,op.next,op.reset);
 }
 private syncStorage(latest:FreeState,external=false){
  if(this.disposed)return;const local=this.state();let optimistic=latest;
  for(const op of this.pendingOps)if(!latest.appliedOps?.includes(op.id))optimistic=this.applyOperation(optimistic,op);
  const changedBarrier=demoBarrier(local)!==demoBarrier(optimistic);
  const next={...optimistic,id:!this.intradayMode()&&this.ready()&&!changedBarrier?local.id:optimistic.id};
  const changed=JSON.stringify(local.attempts[local.id]??null)!==JSON.stringify(next.attempts[local.id]??null);
  this.state.set(next);if(external&&next.id!==local.id){this.mode.set('analysis');this.tool.set('crosshair');}if(external&&(changed||changedBarrier)){this.accountResetAsk.set(false);this.sltpOpen.set(null);this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);}
 }
 private enqueueOperation(op:StorageOperation){
  this.pendingOps.push(op);
  // Unique, transient operation records make rapid input durable even if a page reloads
  // before the cross-tab lock is acquired. They are removed after the committed state.
  try{this.doc.defaultView?.localStorage.setItem(this.opPrefix+op.id,JSON.stringify(op));}catch{this.storageAvailable.set(false);}
  void this.drainStorage();
 }
 private readJournal():StorageOperation[]{
  try{
   const store=this.doc.defaultView?.localStorage;if(!store)return [];
   const ops:StorageOperation[]=[];
   for(let i=0;i<store.length;i++){
    const key=store.key(i);if(!key?.startsWith(this.opPrefix))continue;
    try{
     const raw=JSON.parse(store.getItem(key)??'null');if(!raw||typeof raw.id!=='string'||key!==this.opPrefix+raw.id||raw.id.length>120||!Number.isFinite(raw.created)||!this.cases().some(c=>c.id===raw.caseId))continue;
     const barrier=typeof raw.barrier==='string'&&raw.barrier.length<=120?raw.barrier:'initial';
     if(raw.kind==='navigation'){ops.push({...raw,barrier,sourceId:typeof raw.sourceId==='string'?raw.sourceId:''});continue;}
     if(raw.kind==='account-reset'){ops.push({...raw,barrier});continue;}
     if(raw.kind==='journal-reset'){if(typeof raw.series==='string'&&raw.series.length<=120)ops.push({...raw,barrier});continue;}
     if(raw.kind!=='attempt')continue;
     const decode=(a:unknown)=>restoreFreeState(JSON.stringify({id:raw.caseId,attempts:{[raw.caseId]:a}}),this.cases()).attempts[raw.caseId];
     const base=decode(raw.base),next=decode(raw.next);if(base&&next)ops.push({...raw,barrier,base,next,reset:raw.reset===true});
    }catch{}
   }
   return ops;
  }catch{this.storageAvailable.set(false);return [];}
 }
 private databaseBatch(w:Window,action:(authority?:FreeState)=>StorageBatch):Promise<StorageBatch>{
  return new Promise<StorageBatch>((resolve,reject)=>{
   const open=w.indexedDB.open('arapov-free-analysis-mutex',1);
   open.onupgradeneeded=()=>{if(!open.result.objectStoreNames.contains('lock'))open.result.createObjectStore('lock');};
   open.onerror=()=>reject(open.error);open.onblocked=()=>reject(new Error('lock unavailable'));
   open.onsuccess=()=>{const db=open.result,tx=db.transaction('lock','readwrite'),store=tx.objectStore('lock'),request=store.get(this.dbKey);let value:StorageBatch;
    const commit=(authority?:FreeState)=>{try{value=action(authority);store.put(value.state,this.dbKey);}catch(e){tx.abort();reject(e);}};
    request.onsuccess=()=>{try{
     if(request.result){commit(this.decodeState(JSON.stringify(request.result)));return;}
     // Retain the old canonical record. If it exists, transfer only settled
     // journal and balance; v2 operations never touch the old generation.
     let newMirror=false;try{newMirror=!!w.localStorage.getItem(this.storageKey);}catch{}
     if(newMirror||this.intradayMode()){commit();return;}
     const legacy=store.get('state');
     legacy.onsuccess=()=>commit(legacy.result?migrateLegacyFreeState(legacy.result,this.cases()[0]?.id??''):undefined);
     legacy.onerror=()=>{tx.abort();reject(legacy.error);};
    }catch(e){tx.abort();reject(e);}};
    tx.oncomplete=()=>{this.canonicalAvailable=true;db.close();resolve({...value!,committedToIndexedDB:true});};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error);};
   };
  });
 }
 private async serialized(action:(authority?:FreeState)=>StorageBatch):Promise<StorageBatch>{
  const w=this.doc.defaultView;if(!w)return action();
  // Both normal and fallback tabs share the same authoritative transaction database.
  // Web Locks additionally serializes the common case before database access.
  if(w.navigator.locks?.request){try{return await w.navigator.locks.request(this.lockKey,{mode:'exclusive'},async()=>{if(w.indexedDB)try{return await this.databaseBatch(w,action);}catch(e){if(e instanceof HistoryRequired||this.canonicalAvailable)throw e;}return action();});}catch(e){if(e instanceof HistoryRequired||this.canonicalAvailable)throw e;}}
  if(w.indexedDB){try{return await this.databaseBatch(w,action);}catch(e){if(e instanceof HistoryRequired||this.canonicalAvailable)throw e;}}
  // Last-resort lease for restricted browsers; unique journal keys still reconcile.
  try{
   const store=w.localStorage,token=this.opId();
   for(let i=0;i<80;i++){
    const raw=store.getItem(this.lockKey);let expires=0;try{expires=JSON.parse(raw??'null')?.expires??0;}catch{}
    if(expires<Date.now()){
     store.setItem(this.lockKey,JSON.stringify({token,expires:Date.now()+2000}));
     await new Promise<void>(r=>w.setTimeout(r,20+Math.random()*15));
     if(JSON.parse(store.getItem(this.lockKey)??'null')?.token===token){try{return action();}finally{if(JSON.parse(store.getItem(this.lockKey)??'null')?.token===token)store.removeItem(this.lockKey);}}
    }
    await new Promise<void>(r=>w.setTimeout(r,20+Math.random()*30));
   }
  }catch{}
  return action();
 }
 private async drainStorage(){
  if(this.draining)return;this.draining=true;let failed=false;
  try{
   for(let rounds=0;rounds<60;rounds++){
    await this.prepareStoredMarkets();
    const batch=await this.serialized(authority=>{
     const mirror=this.readStored(),latest=migrateDemoContext(authority??mirror??{id:this.state().id,attempts:{}},this.cases());
     const unique=new Map<string,StorageOperation>();for(const op of this.readJournal())unique.set(op.id,op);for(const op of this.pendingOps)unique.set(op.id,op);
     const ordered=[...unique.values()].sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id));
     const done=new Set(latest.appliedOps??[]),work=ordered.filter(op=>!done.has(op.id)).slice(0,32);
     let state=latest;for(const op of work){state=this.applyOperation(state,op);done.add(op.id);}
     const ids=ordered.filter(op=>done.has(op.id)).map(op=>op.id);
     if(work.length)state={...state,appliedOps:[...done].slice(-128),revision:(latest.revision??0)+1};
     // Mirror while the authoritative transaction still holds its write lock. Journal
     // records are removed only after the transaction has actually committed.
     const failed=(work.length>0||!this.hasCurrentMirror()||JSON.stringify(mirror)!==JSON.stringify(state))&&!this.writeStored(state);
     return {state,ids,more:ordered.some(op=>!done.has(op.id)),failed,changed:work.length>0};
    });
    const ids=new Set(batch.ids);this.pendingOps=this.pendingOps.filter(op=>!ids.has(op.id));
    failed=batch.failed;
    if(!failed){
     try{
      const storage=this.doc.defaultView?.localStorage;
      for(const id of ids)storage?.removeItem(this.opPrefix+id);
      if(!this.storageAvailable()&&storage?.getItem(this.storageKey)===JSON.stringify(batch.state))this.storageAvailable.set(true);
     }catch{this.storageAvailable.set(false);}
     this.syncStorage(batch.state,true);if(batch.changed)try{this.storageChannel?.postMessage(batch.state.revision??0);}catch{}
    }else if(batch.committedToIndexedDB){
     // The current authoritative transaction succeeded even though the local
     // mirror is unavailable. Display its actual state, without clearing the
     // journal, claiming storage success or announcing a mirrored update.
     this.syncStorage(batch.state,true);
    }
    if(failed||(!batch.more&&!this.pendingOps.length))break;
   }
  }catch(e){failed=true;this.storageAvailable.set(false);if(e instanceof HistoryRequired)try{await this.ensureMarket(e.caseId);}catch{}if(!this.disposed&&this.retryStorage===undefined){this.retryStorage=this.doc.defaultView?.setTimeout(()=>{this.retryStorage=undefined;void this.drainStorage();},120);}}finally{this.draining=false;if(!failed&&!this.disposed&&(this.pendingOps.length||this.readJournal().length))void this.drainStorage();}
 }
 private update(a:FreeAttempt,reset=false){
  const local=this.state(),c=this.current();if(!c)return;
  const id=this.opId(),base=local.attempts[local.id]??emptyAttempt(),next=reset?{...a,resetEpoch:id}:a;
  const op:StorageOperation={id,created:Date.now(),caseId:local.id,barrier:demoBarrier(local),kind:'attempt',base,next,reset};
  this.state.set(this.applyOperation(local,op));this.enqueueOperation(op);
 }
 selectCase(id:string){const local=this.state();if(local.id===id||!this.cases().some(c=>c.id===id))return;const op:StorageOperation={id:this.opId(),created:Date.now(),caseId:id,sourceId:local.id,barrier:demoBarrier(local),kind:'navigation'};this.state.set(this.applyOperation(local,op));this.mode.set('analysis');this.tool.set('crosshair');this.first.set(null);this.cursor.set(null);this.error.set(null);this.resetAsk.set(false);this.accountResetAsk.set(false);this.sltpOpen.set(null);this.cancelEdit();this.enqueueOperation(op);}
 readonly startJournalSeries=async():Promise<boolean>=>{
  await this.open();
  if(!this.ready()||this.disposed)return false;
  const local=this.state(),series=local.journalSeries??'initial';
  if(!local.journal?.some(row=>row.series===series))return false;
  const op:StorageOperation={id:this.opId(),created:Date.now(),caseId:local.id,barrier:demoBarrier(local),kind:'journal-reset',series};
  this.state.set(this.applyOperation(local,op));this.enqueueOperation(op);return true;
 };
 resetAccount(){const local=this.state();const op:StorageOperation={id:this.opId(),created:Date.now(),caseId:local.id,barrier:demoBarrier(local),kind:'account-reset'};this.state.set(this.applyOperation(local,op));this.accountResetAsk.set(false);this.sltpOpen.set(null);this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);this.enqueueOperation(op);}
 randomSituation(){const id=randomCaseId(this.state(),this.cases());if(id)this.selectCase(id);}
 toggleFullscreen(){this.navigationAlignment?.abort();if(this.fullscreen()){this.exitFullscreen();return;}const w=this.doc.defaultView,body=this.doc.body,html=this.doc.documentElement;if(!w||!body||!html)return;
  const save=(el:HTMLElement,names:string[])=>names.map(name=>[name,el.style.getPropertyValue(name),el.style.getPropertyPriority(name)] as [string,string,string]);
  this.scrollLock={x:w.scrollX,y:w.scrollY,body:save(body,['position','top','left','right','width','overflow']),html:save(html,['overflow']),focus:this.doc.activeElement instanceof HTMLElement?this.doc.activeElement:null,details:this.host.nativeElement.closest('details'),dockWasVisible:this.dockInView};
  body.style.setProperty('position','fixed','important');body.style.setProperty('top',-this.scrollLock.y+'px','important');body.style.setProperty('left',-this.scrollLock.x+'px','important');body.style.setProperty('right','0','important');body.style.setProperty('width','100%','important');body.style.setProperty('overflow','hidden','important');html.style.setProperty('overflow','hidden','important');
  this.onViewportResize();w.addEventListener('resize',this.refreshFullscreenViewport);w.visualViewport?.addEventListener('resize',this.refreshFullscreenViewport);w.visualViewport?.addEventListener('scroll',this.refreshFullscreenViewport);this.doc.addEventListener('keydown',this.fullscreenKey);this.scrollLock.details?.addEventListener('toggle',this.fullscreenDetails);
  this.desktopFullscreenWindow.set(w.matchMedia('(min-width:800px) and (pointer:fine)').matches?'85':null);this.fullscreen.set(true);this.host.nativeElement.setAttribute('data-free-analysis-fullscreen','');this.syncDockVisibility();w.requestAnimationFrame(()=>{const shell=this.host.nativeElement.querySelector<HTMLElement>('.analysis-shell');if(shell&&this.fullscreen()){this.enterFullscreenLayer(shell);shell.scrollTop=0;this.refreshFullscreenViewport();if(!w.matchMedia('(pointer:coarse)').matches)shell.querySelector<HTMLElement>('.fullscreen-toggle')?.focus({preventScroll:true});}});
 }
 exitFullscreen(restoreScroll=true){this.navigationAlignment?.abort();const lock=this.scrollLock;if(!lock)return;this.scrollLock=null;const w=this.doc.defaultView;
  this.leaveFullscreenLayer(this.host.nativeElement.querySelector<HTMLElement>('.analysis-shell'));if(w&&this.fullscreenFrame!==null)w.cancelAnimationFrame(this.fullscreenFrame);this.fullscreenFrame=null;this.desktopFullscreenWindow.set(null);this.fullscreen.set(false);this.host.nativeElement.removeAttribute('data-free-analysis-fullscreen');this.dockInView=lock.dockWasVisible;this.syncDockVisibility();w?.removeEventListener('resize',this.refreshFullscreenViewport);w?.visualViewport?.removeEventListener('resize',this.refreshFullscreenViewport);w?.visualViewport?.removeEventListener('scroll',this.refreshFullscreenViewport);this.doc.removeEventListener('keydown',this.fullscreenKey);lock.details?.removeEventListener('toggle',this.fullscreenDetails);
  const restore=(el:HTMLElement,values:Array<[string,string,string]>)=>values.forEach(([name,value,priority])=>value?el.style.setProperty(name,value,priority):el.style.removeProperty(name));
  restore(this.doc.body,lock.body);restore(this.doc.documentElement,lock.html);
  if(w&&restoreScroll)w.requestAnimationFrame(()=>{w.scrollTo({left:lock.x,top:lock.y,behavior:'instant'});lock.focus?.focus({preventScroll:true});this.fullscreenExited.emit();});
 }
 changeMode(mode:'analysis'|'trade'){this.cancelEdit();this.mode.set(mode);this.first.set(null);this.cursor.set(null);this.error.set(null);}
 changeTool(tool:'level'|'trend'|'brush'|'zone'|'crosshair'){this.cancelHoverFrame();if(this.mode()!=='analysis')this.changeMode('analysis');this.cancelEdit();this.tool.set(tool);this.first.set(null);this.cursor.set(null);this.error.set(null);}
 private accountContextCurrent(){
  if(this.loading()||!this.ready())return false;
  try{const store=this.doc.defaultView?.localStorage,raw=store?.getItem(INTRADAY_STORAGE_KEY);if(raw){if(!this.intradayMode()){void this.joinIntraday();return false;}const latest=JSON.parse(raw);if(latest.id!==this.state().id&&MARKET_CASE_IDS.includes(latest.id)){void this.drainStorage();return false;}}}catch{}
  return true;
 }
 side(s:TradeSide){if(!this.accountContextCurrent())return;const c=this.current();if(!c||!this.canOpenTrade())return;const next=openDemoTrade(this.attempt(),c,s,this.opId());if(!next)return;this.sltpOpen.set(null);this.changeMode('trade');this.update(next);this.error.set(null);}
 selectPosition(caseId:string,id:string,showBoundaries=false){if(this.state().id!==caseId)this.selectCase(caseId);const c=this.current();if(!c)return;const next=selectDemoPosition(this.attempt(),c,id);if(!next)return;this.changeMode('trade');this.update(next);this.sltpOpen.set(showBoundaries&&this.sltpOpen()!==id?id:null);}
 positionNet(o:ReturnType<typeof evaluateFree>){return o?.status==='filled'&&!o.entryBarUncertain?o.result.net:null;}
 private tradePrice(price:number){
  const edit=this.editingTrade(),c=this.current();if(!this.canEditBoundary()||!c||(edit!=='stop'&&edit!=='target'))return;
  const a=withPrice(this.attempt(),price,edit,c.candles[c.cutoffIndex+this.attempt().days][4]);
  if(a){this.update(a);this.error.set(null);this.cancelEdit();}
  else this.error.set(edit==='stop'?'stopWrong':'targetWrong');
 }
 removeTradeBoundary(kind:string){if(this.canEditBoundary()&&(kind==='stop'||kind==='target')){this.cancelEdit();this.error.set(null);this.update(removeBoundary(this.attempt(),kind));}}
 undo(){if(this.mode()==='trade'&&!this.activeBoundary())return;this.error.set(null);if(this.editingMark()!==null||this.editingTrade()!==null){this.cancelEdit();this.first.set(null);return;}if(this.mode()==='trade'){this.update(undoTrade(this.attempt()));return;}if(this.first()){this.first.set(null);return;}this.update({...this.attempt(),marks:this.attempt().marks.slice(0,-1)});}
 undoDrawing(){if(this.mode()!=='analysis')this.changeMode('analysis');this.undo();}
 clear(){if(this.mode()!=='analysis')this.changeMode('analysis');this.cancelEdit();this.first.set(null);this.error.set(null);this.update({...this.attempt(),marks:[]});}
 removeMark(i:number){this.cancelEdit();this.first.set(null);this.update({...this.attempt(),marks:this.attempt().marks.filter((_,index)=>index!==i)});}
 removeGraphMark(event:Event,i:number|null){event.preventDefault();event.stopPropagation();if(i!==null&&i>=0&&i<this.attempt().marks.length)this.removeMark(i); }
 cancelEdit(){this.abortBrush();this.editingMark.set(null);this.editingTrade.set(null);}
 editMark(i:number){const m=this.attempt().marks[i];if(!m)return;this.changeMode('analysis');this.changeTool(m.kind==='level'?'level':m.kind==='brush'?'brush':m.kind==='zone'?'zone':'trend');this.editingMark.set(i);}
 editTrade(kind:string){if(!this.canEditBoundary()||(kind!=='stop'&&kind!=='target'))return;this.changeMode('trade');this.editingTrade.set(kind);}
 private navigateSituation(c:ReplayCase|undefined){if(!c)return;this.navigationAlignment?.abort();this.navigationAlignment=preserveChartViewport(this.host.nativeElement,'.chart > svg',this.fullscreen()?'.analysis-shell':null,()=>this.selectCase(c.id));}
 nextSituation(){this.navigateSituation(this.nextCase());}
 previousSituation(){this.navigateSituation(this.previousCase());}
 reveal(days:number){if(!this.accountContextCurrent()||!this.revealAllowed())return;this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);const c=this.current();if(c){const h=this.intraday(),index=c.cutoffIndex+this.attempt().days;const step=h?frameAdvance(h,this.timeframe(),index,days)-index:days;this.update(advanceAttempt(this.attempt(),c,step));}}
 closePosition(){if(!this.accountContextCurrent())return;const r=this.result(),a=this.attempt();if(r?.status==='filled'&&!r.closed&&!r.entryBarUncertain&&a.days>=(this.plan()?.tradeStartDay??0)){this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);this.sltpOpen.set(null);this.update({...a,closedAtDay:a.days});}}
 reset(){this.sltpOpen.set(null);this.update(emptyAttempt(),true);this.resetAsk.set(false);this.changeMode('analysis');this.changeTool('crosshair');}
 x(i:number){return 12+(i+.5)*this.candleSlot;}
 rayEnd(a:Point,b:Point){const maxIndex=this.canonicalIndex((this.plotRight-12)/this.candleSlot-.5);const end=clippedRayEnd(a,b,maxIndex,this.range());return {x:this.xIndex(end.index),y:this.y(end.price)};}
 private canonicalIndex(display:number){const b=this.visibleFrame();if(!b?.length)return this.viewStart()+display;
  const i=Math.max(0,Math.min(b.length-1,Math.floor(display))),bar=b[i],next=b[Math.min(i+1,b.length-1)];return bar.end+(display-i)*(next===bar?Math.max(1,bar.end-bar.start+1):next.end-bar.end);}
 private displayIndex(index:number){const b=this.visibleFrame();if(!b?.length)return index-this.viewStart();
  if(index<=b[0].end)return (index-b[0].end)/Math.max(1,b[0].end-b[0].start+1);
  const i=groupIndex(b,index);if(index>b.at(-1)!.end)return b.length-1+(index-b.at(-1)!.end)/Math.max(1,b.at(-1)!.end-b.at(-1)!.start+1);
  const prev=b[i-1];return i-1+(index-prev.end)/Math.max(1,b[i].end-prev.end);}
 xIndex(i:number){return this.x(this.displayIndex(i));}
 minPrice(a:number,b:number){return Math.min(a,b);}
 maxPrice(a:number,b:number){return Math.max(a,b);}
 zoneRect(a:Point,b:Point){return {x:Math.min(this.xIndex(a.index),this.xIndex(b.index)),y:Math.min(this.y(a.price),this.y(b.price)),width:Math.abs(this.xIndex(a.index)-this.xIndex(b.index)),height:Math.abs(this.y(a.price)-this.y(b.price))};}
 readonly canZoomIn=computed(()=>this.rows().length>15);
 readonly canZoomOut=computed(()=>chartWindowCount(effectiveWindow(this.viewAttempt(),this.defaultWindow()),Math.min(this.intraday()?500:Infinity,this.revealedFrameCount()))<Math.min(this.intraday()?500:Infinity,this.revealedFrameCount()));
 zoomIn(){this.changeZoom('in');}
 zoomOut(){this.changeZoom('out');}
 private resetChartZoom(){if(this.desktopFullscreenWindow()!==null)this.desktopFullscreenWindow.set('85');const a=this.attempt();if(a.viewWindow!=='30'&&a.viewWindow!=='auto')this.update({...a,viewWindow:'30'});}
 private changeZoom(direction:'in'|'out'){if(direction==='in'?!this.canZoomIn():!this.canZoomOut())return;const a=this.attempt(),current=this.viewAttempt(),viewWindow=nextChartWindow(effectiveWindow(current,this.defaultWindow()),Math.min(this.intraday()?500:Infinity,this.revealedFrameCount()),direction,true);if(viewWindow===current.viewWindow)return;this.cancelEdit();this.first.set(null);this.cursor.set(null);if(this.desktopFullscreenWindow()!==null)this.desktopFullscreenWindow.set(viewWindow);else this.update({...a,viewWindow});}
 get crosshairActive(){return this.mode()==='analysis'&&this.tool()==='crosshair';}
 crosshairDate(){const p=this.cursor();if(!p)return '';const row=this.current()?.candles[Math.round(p.index)];return row?.[0].replace('T',' ')??'';}
 pointerLeave(event:PointerEvent){this.cancelHoverFrame();if(this.first()&&this.geometricTool&&event.pointerType==='mouse'){this.cursor.set(this.screenPoint(event,true));return;}if(event.pointerType==='mouse'||!this.crosshairActive)this.cursor.set(null);}
 y(price:number){const {lo,hi}=this.range();return 12+(hi-price)/Math.max(1e-8,hi-lo)*this.pricePlotHeight;}
 bar(v:number){return 43*v/this.volumeMax();}
 fmt(n:number){return cachedNumberFormat(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU',{maximumFractionDigits:2}).format(n);}
 money(n:number){return cachedNumberFormat(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);}
 signed(n:number){return (n>0?'+':'')+this.fmt(n);}
 shortDate(d:string){
  const date=this.lang==='en'?d.slice(5,10):d.slice(8,10)+'.'+d.slice(5,7);
  if(!d.includes('T'))return date;
  // Two complete timestamps cannot fit between the candles on the narrowest
  // embedded charts. Keep time within one day, otherwise show dates; the
  // exact date and time remain available in crosshair and trade information.
  if(this.svgWidth<260){
   const rows=this.rows(),sameDay=rows[0]?.[0].slice(0,10)===rows.at(-1)?.[0].slice(0,10);
   return sameDay?d.slice(11,16):date;
  }
  return date+' '+d.slice(11,16);
 }
 get geometricTool(){return this.mode()==='analysis'&&(this.tool()==='zone'||this.tool()==='trend');}
 private point(x:number,y:number,preview=false):Point|null{
  const c=this.current();if(!c||(this.mode()==='trade'&&!this.activeBoundary()))return null;
  const outside=x<12||x>this.plotRight||y<12||y>this.plotBottom;
  if(this.geometricTool){if(outside&&!preview)return null;const p=brushPointFromPlot(x,y,this.svgWidth,this.rows().length,0,this.range(),this.plotBottom);return p?{...p,index:this.canonicalIndex(p.index)}:null;}
  if(outside)return null;
  if(x>this.candleRight&&this.mode()==='analysis'&&this.tool()!=='level')return null;
  const ix=Math.min(this.rows().length-1,Math.max(0,Math.floor((x-12)/this.candleSlot)));
  const {lo,hi}=this.range();const scale=this.timeframe()==='D1'?1:100;const p=Math.max(.01,Math.round((hi-(y-12)/this.pricePlotHeight*(hi-lo))*scale)/scale);
  return {index:Math.round(this.canonicalIndex(ix)),price:p};
 }
 get brushActive(){return this.mode()==='analysis'&&this.tool()==='brush';}
 brushPath(points:readonly Point[]){return points.map((p,i)=>(i?'L':'M')+this.xIndex(p.index)+' '+this.y(p.price)).join(' ');}
 private plotPoint(event:MouseEvent){const svg=event.currentTarget as SVGSVGElement;const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(m.inverse());}
 private getBrushPoint(event:PointerEvent){const c=this.current(),p=this.plotPoint(event);if(!c||!p)return null;const pt=brushPointFromPlot(p.x,p.y,this.svgWidth,this.rows().length,0,this.range(),this.plotBottom);return pt?{...pt,index:this.canonicalIndex(pt.index)}:null;}
 brushDown(event:PointerEvent){
  this.cancelHoverFrame();
  if(!this.brushActive||this.brushPointer!==null||!event.isPrimary||event.button!==0)return;
  const screen=this.plotPoint(event);if(!screen||screen.x<12||screen.x>this.plotRight||screen.y<12||screen.y>this.plotBottom)return;
  if(this.attempt().marks.length>=MAX_MARKS&&this.editingMark()===null){this.error.set('maxMarks');return;}
  const p=this.getBrushPoint(event);if(!p)return;event.preventDefault();this.error.set(null);this.cursor.set(null);
  this.brushPointer=event.pointerId;this.brushLastScreen={x:event.clientX,y:event.clientY};this.brushDraft.set([p]);
  try{(event.currentTarget as SVGSVGElement).setPointerCapture(event.pointerId);}catch{}
 }
 hover(event:PointerEvent){
  if(this.brushPointer===event.pointerId){
   event.preventDefault();const previous=this.brushLastScreen;
   if(previous&&Math.hypot(event.clientX-previous.x,event.clientY-previous.y)<2)return;
   const p=this.getBrushPoint(event);if(!p)return;this.brushLastScreen={x:event.clientX,y:event.clientY};
   this.brushDraft.update(points=>appendBrushSample(points,p));return;
  }
  if(event.pointerType==='mouse'&&(this.mode()==='analysis'||this.activeBoundary())&&!this.brushActive){
   const w=this.doc.defaultView,svg=event.currentTarget as SVGSVGElement;
   if(!w||typeof w.requestAnimationFrame!=='function'){this.cursor.set(this.screenPoint(event,!!this.first()&&this.geometricTool));return;}
   // Paint only the latest mouse coordinate in each display frame. Freehand
   // brush samples above, clicks and keyboard actions remain synchronous.
   this.hoverPoint={svg,x:event.clientX,y:event.clientY};
   if(this.hoverFrame!==null)return;
   this.hoverFrame=w.requestAnimationFrame(()=>{
    const p=this.hoverPoint;this.hoverFrame=null;this.hoverPoint=null;
    if(p&&!this.disposed&&p.svg.isConnected&&!this.brushActive&&(this.mode()==='analysis'||this.activeBoundary()))
     this.cursor.set(this.screenPointAt(p.svg,p.x,p.y,!!this.first()&&this.geometricTool));
   });
  }
 }
 brushUp(event:PointerEvent){
  if(this.brushPointer!==event.pointerId)return;event.preventDefault();
  this.hover(event);const points=this.brushDraft();const editing=this.editingMark(),a=this.attempt();
  this.abortBrush();
  try{(event.currentTarget as SVGSVGElement).releasePointerCapture(event.pointerId);}catch{}
  if(points.length<2)return;
  const mark={kind:'brush' as const,points,createdDays:a.days};
  this.update({...a,marks:editing===null?[...a.marks,mark]:a.marks.map((m,i)=>i===editing?mark:m)});this.cancelEdit();
 }
 brushCancel(event:PointerEvent){if(this.brushPointer===event.pointerId)this.abortBrush();}
 private abortBrush(){this.brushPointer=null;this.brushLastScreen=null;this.brushDraft.set([]);}

 private cancelHoverFrame(){if(this.hoverFrame!==null)this.doc.defaultView?.cancelAnimationFrame(this.hoverFrame);this.hoverFrame=null;this.hoverPoint=null;}
 private screenPointAt(svg:SVGSVGElement,x:number,y:number,preview=false){const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=x;p.y=y;const at=p.matrixTransform(m.inverse());return this.point(at.x,at.y,preview);}
 screenPoint(event:MouseEvent,preview=false){return this.screenPointAt(event.currentTarget as SVGSVGElement,event.clientX,event.clientY,preview);}
 tap(event:MouseEvent){this.cancelHoverFrame();if(this.brushActive)return;const point=this.screenPoint(event);if(point){this.cursor.set(point);if(!this.crosshairActive)this.place(point);}}
 key(event:KeyboardEvent){
  this.cancelHoverFrame();
  if(this.brushActive||(this.mode()==='trade'&&!this.activeBoundary())||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(event.key))return;
  const c=this.current();if(!c)return;event.preventDefault();
  const latest=c.cutoffIndex+this.attempt().days;let p=this.cursor()??{index:latest,price:c.candles[latest][4]};
  if(event.key==='Enter'||event.key===' '){if(!this.crosshairActive)this.place(p);return;}
  const {lo,hi,step}=this.range();
  p={index:Math.min(latest,Math.max(this.viewStart(),Math.round(this.canonicalIndex(Math.round(this.displayIndex(p.index))+(event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0))))),price:Math.max(1,Math.min(hi,Math.max(lo,p.price+(event.key==='ArrowUp'?step/10:event.key==='ArrowDown'?-step/10:0))))};
  this.cursor.set(p);
 }
 private finishDrawing(p:Point){this.cancelEdit();this.first.set(null);this.tool.set('crosshair');this.cursor.set({index:Math.max(this.viewStart(),Math.min(this.current()!.cutoffIndex+this.attempt().days,Math.round(p.index))),price:p.price});}
 private place(p:Point){if(this.mode()==='trade'&&!this.activeBoundary())return;this.error.set(null);
  if(this.mode()==='trade'){this.tradePrice(p.price);return;}if(this.brushActive||this.crosshairActive)return;
  const a=this.attempt();const editing=this.editingMark();if(a.marks.length>=MAX_MARKS&&editing===null){this.error.set('maxMarks');return;}
  if(this.tool()==='level'){const mark={kind:'level' as const,price:p.price,createdDays:a.days};this.update({...a,marks:editing===null?[...a.marks,mark]:a.marks.map((m,i)=>i===editing?mark:m)});this.finishDrawing(p);return;}
  const first=this.first();if(!first){this.first.set(p);return;}if(Math.abs(first.index-p.index)<.02){this.error.set('trendSame');return;}
  if(this.tool()==='zone'&&first.price===p.price){this.error.set('zoneDifferent');return;}
  const kind=this.tool()==='zone'?'zone' as const:editing!==null&&a.marks[editing]?.kind==='trend'?'trend' as const:'ray' as const;
  const mark={kind,a:first,b:p,createdDays:a.days,geometry:true as const};this.update({...a,marks:editing===null?[...a.marks,mark]:a.marks.map((m,i)=>i===editing?mark:m)});this.finishDrawing(p);
 }
 get hint(){if(this.mode()==='trade'&&!this.activeBoundary())return this.canEditBoundary()?this.t.optional:this.canOpenTrade()&&!this.plan()?this.t.chooseSide:this.attempt().days===this.maxDays()?this.t.noFutureBoundary:this.t.tradeDone;if(this.editingTrade()==='stop')return this.t.stopHint;if(this.editingTrade()==='target')return this.t.targetHint;if(this.editingTrade()==='entry')return this.t.editHint;if(this.brushActive)return this.t.brushHint;if(this.crosshairActive)return this.t.crosshairHint;if(this.mode()==='analysis'&&this.tool()==='zone')return this.first()?this.t.zoneSecond:this.t.zoneHint;if(this.mode()==='analysis')return this.tool()==='level'?this.t.levelHint:this.first()?this.t.trendSecond:this.t.trendHint;
  switch(this.step()){case 'side':return this.t.chooseSide;case 'entry':return this.t.chooseSide;default:return this.t.optional;}}
 kindLabel(kind:string){return kind==='market'?this.t.marketKind:kind==='limit'?this.t.limitKind:this.t.stopKind;}
 lineLabel(kind:string){return kind==='entry'?(this.result()?.status==='filled'?(this.attempt().side==='long'?'Buy':'Sell'):this.t.pendingEntry):kind==='stop'?this.t.stop:this.t.target;}
}
