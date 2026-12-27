import {Component,Input,ElementRef,inject,signal,computed,OnDestroy} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import type {ReplayCase,ReplayLanguage} from '../replay/historical-replay.data';
import type {TradeSide} from '../replay/replay-position';
import {freeLabels} from './free-analysis.labels';
import {FREE_ANALYSIS_KEY,MAX_MARKS,appendBrushSample,emptyAttempt,restoreFreeState,mergeAttemptChanges,clippedRayEnd,planFor,stepFor,withPrice,removeBoundary,undoTrade,noTrade,canReveal,hasDecision,advanceAttempt,chartGeometry,brushPointFromPlot,evaluateFree,completedCases,nextIncompleteCase,startIndex,visibleRows,visibleWindow,windowStart,chartRange,type FreeState,type FreeAttempt,type Point} from './free-analysis.model';

@Component({selector:'app-free-analysis',standalone:true,templateUrl:'./free-analysis.component.html',styleUrl:'./free-analysis.component.scss'})
export class FreeAnalysisComponent implements OnDestroy {
 @Input() lang:ReplayLanguage='ru';
 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 readonly cases=signal<readonly ReplayCase[]>([]);
 readonly loading=signal(false);readonly failed=signal(false);readonly ready=signal(false);
 readonly storageAvailable=signal(true);
 readonly state=signal<FreeState>({id:'',attempts:{}});
 readonly current=computed(()=>this.cases().find(c=>c.id===this.state().id)??this.cases()[0]);
 readonly attempt=computed(()=>this.state().attempts[this.state().id]??emptyAttempt());
 readonly mode=signal<'analysis'|'trade'>('analysis');

 readonly tool=signal<'level'|'trend'|'brush'|'zone'|'crosshair'>('level');
 readonly first=signal<Point|null>(null);
 readonly cursor=signal<Point|null>(null);
 readonly brushDraft=signal<Point[]>([]);private brushPointer:number|null=null;private brushLastScreen:{x:number;y:number}|null=null;
 readonly error=signal<keyof typeof freeLabels.ru|null>(null);
 readonly resetAsk=signal(false);
 readonly editingMark=signal<number|null>(null);readonly editingTrade=signal<'entry'|'stop'|'target'|null>(null);
 readonly width=signal(600);
 private resize?:ResizeObserver;private dockObserver?:IntersectionObserver;private disposed=false;
 private readonly storageListener=(event:StorageEvent)=>{if(event.key!==FREE_ANALYSIS_KEY||event.newValue===null||this.disposed)return;const latest=this.readStored();if(!latest)return;const local=this.state();const attempts={...local.attempts,...latest.attempts};const changed=JSON.stringify(local.attempts[local.id]??null)!==JSON.stringify(attempts[local.id]??null);
  if(Object.keys(local.attempts).some(id=>!(id in latest.attempts)))this.writeStored({id:latest.id,attempts});
  this.state.set({id:local.id,attempts});if(changed){this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);}};
 readonly allRows=computed(()=>{const c=this.current();return c?visibleRows(c,this.attempt().days):[]});
 readonly rows=computed(()=>{const c=this.current();return c?visibleWindow(c,this.attempt()):[]});
 readonly viewStart=computed(()=>{const c=this.current();return c?windowStart(c,this.attempt()):0;});
 readonly range=computed(()=>this.rows().length?chartRange(this.rows(),this.attempt().marks,this.attempt()):{lo:0,hi:100,step:20});
 readonly plan=computed(()=>{const c=this.current();return c?planFor(this.attempt(),c):null});
 readonly step=computed(()=>stepFor(this.attempt()));
 readonly maxDays=computed(()=>{const c=this.current();return c?c.revealIndex-c.cutoffIndex:0});
 readonly result=computed(()=>{const c=this.current(),p=this.plan();return c&&p?evaluateFree(p,c,this.attempt().days,this.attempt().closedAtDay):null});
 readonly decisionMade=computed(()=>{const c=this.current();return !!c&&hasDecision(this.attempt(),c);});
 readonly revealAllowed=computed(()=>{const c=this.current();return !!c&&canReveal(this.attempt(),c)});
 readonly completedCount=computed(()=>completedCases(this.state(),this.cases()));
 readonly nextCase=computed(()=>nextIncompleteCase(this.state(),this.cases()));
 readonly locked=computed(()=>{const a=this.attempt(),p=this.plan();return !!p&&(a.days>(p.tradeStartDay??0)||a.closedAtDay!==null);});
 readonly canEditBoundary=computed(()=>{const r=this.result();return this.attempt().days<this.maxDays()&&r?.status==='filled'&&!r.closed&&!r.entryBarUncertain;});
 readonly activeBoundary=computed(()=>this.editingTrade()==='stop'||this.editingTrade()==='target');
 readonly caseNumber=computed(()=>this.cases().findIndex(c=>c.id===this.state().id)+1);
 readonly ticks=computed(()=>{const {lo,hi,step}=this.range();return Array.from({length:Math.min(12,Math.round((hi-lo)/step)+1)},(_,i)=>lo+i*step);});
 readonly dateTicks=computed(()=>{const n=this.rows().length;return [...new Set(this.svgWidth<350?[0,Math.floor((n-1)/2),n-1]:[0,Math.floor((n-1)/3),Math.floor(2*(n-1)/3),n-1])];});
 readonly volumeMax=computed(()=>Math.max(1,...this.rows().map(r=>r[5])));
 readonly tradeLines=computed(()=>{const a=this.attempt(),o=this.result();if(o?.status==='cancelled'||o?.status==='pending'&&a.days===this.maxDays()||o?.status==='filled'&&(o.closed||o.entryBarUncertain))return [];return [{kind:'entry',price:o?.status==='filled'?o.fill:a.entry},{kind:'stop',price:a.stop},{kind:'target',price:a.target}].filter((v):v is {kind:string;price:number}=>v.price!==null);});
 readonly boundaryLines=computed(()=>this.tradeLines().filter(l=>l.kind!=='entry'));
 readonly executionMarkers=computed(()=>{const c=this.current(),o=this.result(),p=this.plan();if(!c||!p||o?.status!=='filled')return [];const list=[{kind:p.side==='long'?'buy':'sell',date:o.date,price:o.fill,text:p.side==='long'?'Buy':'Sell'}];if(o.closed&&!o.entryBarUncertain&&o.result.reason!=='ambiguous')list.push({kind:'exit',date:o.result.date,price:o.result.exit,text:'Close'});const markers=list.map(m=>({...m,index:c.candles.findIndex(r=>r[0]===m.date)})).filter(m=>m.index>=this.viewStart()&&m.index<=c.cutoffIndex+this.attempt().days).map(m=>{const x=this.xIndex(m.index),y=this.y(m.price);const label=m.text+' '+this.fmt(m.price),w=Math.min(120,Math.max(45,label.length*6.1+8));return {...m,x,y,label,w,lx:Math.max(12,Math.min(this.plotRight-w,x-w/2)),ly:Math.max(14,Math.min(212,y-18))};});
  if(markers.length===2){const [a,b]=markers;if(Math.abs(a.ly-b.ly)<16&&a.lx<b.lx+b.w&&b.lx<a.lx+a.w)b.ly=a.ly+17<=212?a.ly+17:a.ly-17;}return markers;});
 get t(){return freeLabels[this.lang];}
 labelWidth(text:string){return Math.min(130,Math.max(19,text.length*6.1+8));}
 get svgWidth(){return Math.max(205,this.width()-57);}
 get geometry(){return chartGeometry(this.svgWidth);}
 get plotRight(){return this.geometry.right;}
 get candleRight(){return this.geometry.candleRight;}
 readonly graphLabels=computed(()=>{
  const labels:Array<{kind:string;text:string;price:number;anchor:number;y:number}>=this.attempt().marks.flatMap((m,i)=>m.kind==='brush'?[]:[{kind:m.kind,text:this.width()<500||this.mode()==='trade'?'#'+(i+1):(i+1)+': '+this.fmt(m.kind==='level'?m.price:m.b.price),price:m.kind==='level'?m.price:m.b.price,anchor:m.kind==='level'?12:this.xIndex(m.b.index),y:0}]);
  for(const l of this.tradeLines()){if(l.kind==='entry'&&this.executionMarkers().some(m=>m.kind!=='exit'))continue;labels.push({kind:l.kind,text:this.width()<500?this.lineLabel(l.kind):this.lineLabel(l.kind)+' '+this.fmt(l.price),price:l.price,anchor:12,y:0});}
  labels.sort((a,b)=>b.price-a.price);const spacing=13;let last=-2;for(const l of labels){l.y=Math.max(10,this.y(l.price),last+spacing);last=l.y;}
  if(last>226){let ceiling=226;for(const l of [...labels].reverse()){l.y=Math.min(l.y,ceiling);ceiling=l.y-spacing;}}return labels;
 });
 get plotWidth(){return this.geometry.candleWidth;}
 get candleWidth(){return Math.max(1,Math.min(11,this.plotWidth/Math.max(1,this.rows().length)*.65));}
 async open(){
  if(this.ready()||this.loading()||this.disposed)return;
  this.loading.set(true);this.failed.set(false);
  try{
   const {historicalReplay}=await import('../replay/historical-replay.data');
   if(this.disposed)return;
   this.cases.set(historicalReplay.cases);
   let raw:string|null=null;
   try{raw=this.doc.defaultView?.localStorage.getItem(FREE_ANALYSIS_KEY)??null;}catch{this.storageAvailable.set(false);}
   this.state.set(restoreFreeState(raw,this.cases()));this.doc.defaultView?.addEventListener('storage',this.storageListener);this.ready.set(true);
   if(typeof ResizeObserver!=='undefined') {this.resize??=new ResizeObserver(e=>{const width=e[0]?.contentRect.width??0;if(width>100)this.width.set(Math.max(230,Math.round(width)));});
   this.resize.observe(this.host.nativeElement);}
   if(typeof IntersectionObserver!=='undefined'){this.dockObserver=new IntersectionObserver(([entry])=>this.host.nativeElement.toggleAttribute('data-free-analysis-visible',!!entry?.isIntersecting&&this.host.nativeElement.closest('details')?.open!==false));this.dockObserver.observe(this.host.nativeElement);}
  }catch{if(!this.disposed)this.failed.set(true);}finally{if(!this.disposed)this.loading.set(false);}
 }
 ngOnDestroy(){this.disposed=true;this.doc.defaultView?.removeEventListener('storage',this.storageListener);this.resize?.disconnect();this.dockObserver?.disconnect();this.host.nativeElement.removeAttribute('data-free-analysis-visible');}
 private readStored():FreeState|null{try{const raw=this.doc.defaultView?.localStorage.getItem(FREE_ANALYSIS_KEY);return raw?restoreFreeState(raw,this.cases()):null;}catch{this.storageAvailable.set(false);return null;}}
 private writeStored(state:FreeState){try{this.doc.defaultView?.localStorage.setItem(FREE_ANALYSIS_KEY,JSON.stringify(state));}catch{this.storageAvailable.set(false);}}
 private update(a:FreeAttempt,reset=false){
  const local=this.state(),c=this.current();if(!c)return;
  const latest=this.readStored()??local,base=local.attempts[local.id]??emptyAttempt(),stored=latest.attempts[local.id]??base;
  const attempt=mergeAttemptChanges(base,a,stored,c,reset),attempts={...local.attempts,...latest.attempts,[local.id]:attempt};
  // The most recent explicit navigation owns the saved id. Other open tabs retain their own selection.
  this.writeStored({id:latest.id,attempts});this.state.set({id:local.id,attempts});
 }
 selectCase(id:string){if(!this.cases().some(c=>c.id===id))return;const latest=this.readStored()??this.state();const next={id,attempts:{...this.state().attempts,...latest.attempts}};this.writeStored(next);this.state.set(next);this.mode.set('analysis');this.tool.set('level');this.first.set(null);this.cursor.set(null);this.error.set(null);this.resetAsk.set(false);this.cancelEdit();}
 changeMode(mode:'analysis'|'trade'){this.cancelEdit();this.mode.set(mode);this.first.set(null);this.cursor.set(null);this.error.set(null);}
 changeTool(tool:'level'|'trend'|'brush'|'zone'|'crosshair'){if(this.mode()!=='analysis')this.changeMode('analysis');this.cancelEdit();this.tool.set(tool);this.first.set(null);this.cursor.set(null);this.error.set(null);}
 side(s:TradeSide){if(this.plan())return;this.cancelEdit();const a={...noTrade(this.attempt()),side:s},c=this.current();if(c){const next=withPrice(a,c.candles[c.cutoffIndex+a.days][4],'entry');if(next)this.update(next);}this.error.set(null);}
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
 cancelEdit(){this.abortBrush();this.editingMark.set(null);this.editingTrade.set(null);}
 editMark(i:number){const m=this.attempt().marks[i];if(!m)return;this.changeMode('analysis');this.changeTool(m.kind==='level'?'level':m.kind==='brush'?'brush':m.kind==='zone'?'zone':'trend');this.editingMark.set(i);}
 editTrade(kind:string){if(!this.canEditBoundary()||(kind!=='stop'&&kind!=='target'))return;this.changeMode('trade');this.editingTrade.set(kind);}
 nextSituation(){const c=this.nextCase();if(c&&this.attempt().days===this.maxDays()){this.selectCase(c.id);const w=this.doc.defaultView;w?.requestAnimationFrame(()=>this.host.nativeElement.querySelector('.chart-area')?.scrollIntoView({block:'center',behavior:w.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));}}
 reveal(days:number){if(!this.revealAllowed())return;this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);const c=this.current();if(c)this.update(advanceAttempt(this.attempt(),c,days));}
 closePosition(){const r=this.result(),a=this.attempt();if(r?.status==='filled'&&!r.closed&&!r.entryBarUncertain&&a.days>=(this.plan()?.tradeStartDay??0)){this.cancelEdit();this.first.set(null);this.cursor.set(null);this.error.set(null);this.update({...a,closedAtDay:a.days});}}
 reset(){this.update(emptyAttempt(),true);this.resetAsk.set(false);this.changeMode('analysis');this.changeTool('level');}
 x(i:number){return 12+(i+.5)*this.plotWidth/Math.max(1,this.rows().length);}
 rayEnd(a:Point,b:Point){const maxIndex=this.viewStart()+(this.plotRight-12)/this.plotWidth*this.rows().length-.5;const end=clippedRayEnd(a,b,maxIndex,this.range());return {x:this.xIndex(end.index),y:this.y(end.price)};}
 xIndex(i:number){return this.x(i-this.viewStart());}
 minPrice(a:number,b:number){return Math.min(a,b);}
 maxPrice(a:number,b:number){return Math.max(a,b);}
 zoneRect(a:Point,b:Point){return {x:Math.min(this.xIndex(a.index),this.xIndex(b.index)),y:Math.min(this.y(a.price),this.y(b.price)),width:Math.abs(this.xIndex(a.index)-this.xIndex(b.index)),height:Math.abs(this.y(a.price)-this.y(b.price))};}
 zoomIn(){if(this.rows().length<=15)return;this.cancelEdit();this.first.set(null);this.cursor.set(null);this.update({...this.attempt(),viewWindow:this.rows().length>30?'30':'15'});}
 zoomOut(){if(this.attempt().viewWindow==='all')return;this.cancelEdit();this.first.set(null);this.cursor.set(null);this.update({...this.attempt(),viewWindow:this.attempt().viewWindow==='15'&&this.allRows().length>30?'30':'all'});}
 get crosshairActive(){return this.mode()==='analysis'&&this.tool()==='crosshair';}
 crosshairDate(){const c=this.current(),p=this.cursor();return c&&p?c.candles[p.index]?.[0]??'':'';}
 pointerLeave(event:PointerEvent){if(this.first()&&this.geometricTool&&event.pointerType==='mouse'){this.cursor.set(this.screenPoint(event,true));return;}if(event.pointerType==='mouse'||!this.crosshairActive)this.cursor.set(null);}
 y(price:number){const {lo,hi}=this.range();return 12+(hi-price)/Math.max(1,hi-lo)*214;}
 bar(v:number){return 43*v/this.volumeMax();}
 fmt(n:number){return new Intl.NumberFormat(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU',{maximumFractionDigits:2}).format(n);}
 signed(n:number){return (n>0?'+':'')+this.fmt(n);}
 shortDate(d:string){return this.lang==='en'?d.slice(5):d.slice(8)+'.'+d.slice(5,7);}
 get geometricTool(){return this.mode()==='analysis'&&(this.tool()==='zone'||this.tool()==='trend');}
 private point(x:number,y:number,preview=false):Point|null{
  const c=this.current();if(!c||(this.mode()==='trade'&&!this.activeBoundary()))return null;
  const outside=x<12||x>this.plotRight||y<12||y>226;
  if(this.geometricTool){if(outside&&!preview)return null;return brushPointFromPlot(x,y,this.svgWidth,this.rows().length,this.viewStart(),this.range());}
  if(outside)return null;
  if(x>this.candleRight&&this.mode()==='analysis'&&this.tool()!=='level')return null;
  const ix=Math.min(this.rows().length-1,Math.max(0,Math.floor((x-12)/this.plotWidth*this.rows().length)));
  const {lo,hi}=this.range();const p=Math.max(1,Math.round(hi-(y-12)/214*(hi-lo)));
  return {index:this.viewStart()+ix,price:p};
 }
 get brushActive(){return this.mode()==='analysis'&&this.tool()==='brush';}
 brushPath(points:readonly Point[]){return points.map((p,i)=>(i?'L':'M')+this.xIndex(p.index)+' '+this.y(p.price)).join(' ');}
 private plotPoint(event:MouseEvent){const svg=event.currentTarget as SVGSVGElement;const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;return p.matrixTransform(m.inverse());}
 private getBrushPoint(event:PointerEvent){const c=this.current(),p=this.plotPoint(event);if(!c||!p)return null;return brushPointFromPlot(p.x,p.y,this.svgWidth,this.rows().length,this.viewStart(),this.range());}
 brushDown(event:PointerEvent){
  if(!this.brushActive||this.brushPointer!==null||!event.isPrimary||event.button!==0)return;
  const screen=this.plotPoint(event);if(!screen||screen.x<12||screen.x>this.plotRight||screen.y<12||screen.y>226)return;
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
  if(event.pointerType==='mouse'&&(this.mode()==='analysis'||this.activeBoundary())&&!this.brushActive)this.cursor.set(this.screenPoint(event,!!this.first()&&this.geometricTool));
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

 screenPoint(event:MouseEvent,preview=false){const svg=event.currentTarget as SVGSVGElement;const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;const at=p.matrixTransform(m.inverse());return this.point(at.x,at.y,preview);}
 tap(event:MouseEvent){if(this.brushActive)return;const point=this.screenPoint(event);if(point){this.cursor.set(point);if(!this.crosshairActive)this.place(point);}}
 key(event:KeyboardEvent){
  if(this.brushActive||(this.mode()==='trade'&&!this.activeBoundary())||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(event.key))return;
  const c=this.current();if(!c)return;event.preventDefault();
  const latest=c.cutoffIndex+this.attempt().days;let p=this.cursor()??{index:latest,price:c.candles[latest][4]};
  if(event.key==='Enter'||event.key===' '){if(!this.crosshairActive)this.place(p);return;}
  const {lo,hi,step}=this.range();
  p={index:Math.min(latest,Math.max(this.viewStart(),p.index+(event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0))),price:Math.max(1,Math.min(hi,Math.max(lo,p.price+(event.key==='ArrowUp'?step/10:event.key==='ArrowDown'?-step/10:0))))};
  this.cursor.set(p);
 }
 private place(p:Point){if(this.mode()==='trade'&&!this.activeBoundary())return;this.error.set(null);
  if(this.mode()==='trade'){this.tradePrice(p.price);return;}if(this.brushActive||this.crosshairActive)return;
  const a=this.attempt();const editing=this.editingMark();if(a.marks.length>=MAX_MARKS&&editing===null){this.error.set('maxMarks');return;}
  if(this.tool()==='level'){const mark={kind:'level' as const,price:p.price,createdDays:a.days};this.update({...a,marks:editing===null?[...a.marks,mark]:a.marks.map((m,i)=>i===editing?mark:m)});this.cancelEdit();return;}
  const first=this.first();if(!first){this.first.set(p);return;}if(Math.abs(first.index-p.index)<.02){this.error.set('trendSame');return;}
  if(this.tool()==='zone'&&first.price===p.price){this.error.set('zoneDifferent');return;}
  const kind=this.tool()==='zone'?'zone' as const:editing!==null&&a.marks[editing]?.kind==='trend'?'trend' as const:'ray' as const;
  const mark={kind,a:first,b:p,createdDays:a.days,geometry:true as const};this.update({...a,marks:editing===null?[...a.marks,mark]:a.marks.map((m,i)=>i===editing?mark:m)});this.cancelEdit();this.first.set(null);
 }
 get hint(){if(this.mode()==='trade'&&!this.activeBoundary())return !this.plan()?this.t.chooseSide:this.canEditBoundary()?this.t.optional:this.attempt().days===this.maxDays()?this.t.noFutureBoundary:this.t.tradeDone;if(this.editingTrade()==='stop')return this.t.stopHint;if(this.editingTrade()==='target')return this.t.targetHint;if(this.editingTrade()==='entry')return this.t.editHint;if(this.brushActive)return this.t.brushHint;if(this.crosshairActive)return this.t.crosshairHint;if(this.mode()==='analysis'&&this.tool()==='zone')return this.first()?this.t.zoneSecond:this.t.zoneHint;if(this.mode()==='analysis')return this.tool()==='level'?this.t.levelHint:this.first()?this.t.trendSecond:this.t.trendHint;
  switch(this.step()){case 'side':return this.t.chooseSide;case 'entry':return this.t.chooseSide;default:return this.t.optional;}}
 kindLabel(kind:string){return kind==='market'?this.t.marketKind:kind==='limit'?this.t.limitKind:this.t.stopKind;}
 lineLabel(kind:string){return kind==='entry'?(this.result()?.status==='filled'?(this.attempt().side==='long'?'Buy':'Sell'):this.t.pendingEntry):kind==='stop'?this.t.stop:this.t.target;}
}
