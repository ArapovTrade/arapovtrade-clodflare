import { ChangeDetectionStrategy, ViewEncapsulation, Component, ElementRef, Input, OnDestroy, ViewChild, afterNextRender, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Lang, Mode, microCopy } from './micro-practice.copy';
import { Candle, ENTRY, Interval, LevelKind, Side, aggregate, intervals, minuteCandles, planMatches, result, scenarios, touch, validLevel } from './micro-practice.model';

@Component({
 selector:'app-course-micro-practice', encapsulation: ViewEncapsulation.None, host: { class: 'micro-practice-scope' }, standalone:true, templateUrl:'./micro-practice.component.html',
 styleUrl:'./micro-practice.component.scss', changeDetection:ChangeDetectionStrategy.OnPush
})
export class MicroPracticeComponent implements OnDestroy {
 @Input() mode:Mode='timeframes';
 @Input() lang:Lang='ru';

 @ViewChild('plot',{static:true}) plot?:ElementRef<SVGSVGElement>;
 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private observer?:ResizeObserver;
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly width=signal(620);
 readonly interval=signal<Interval>(1);
 readonly candleIndex=signal(0);
 readonly timeCandles=computed(()=>aggregate(minuteCandles,this.interval()));
 readonly side=signal<Side>('long');
 readonly price=signal(100);
 readonly scenarioIndex=signal(0);
 readonly scenario=computed(()=>scenarios[this.scenarioIndex()]);
 readonly stop=signal<number|null>(null);
 readonly target=signal<number|null>(null);
 readonly active=signal<LevelKind>('stop');
 readonly invalid=signal(false);
 readonly started=signal(false);
 readonly revealed=signal(0);
 readonly outcome=signal<'stop'|'target'|'ambiguous'|'end'|null>(null);
 readonly exitCandles=computed(()=>[...this.scenario().before,...this.scenario().after.slice(0,this.revealed())]);
 readonly intervals=intervals;
 readonly situations=scenarios;
 readonly entry=ENTRY;
 readonly sides:readonly Side[]=['long','short'];
 readonly levels:readonly LevelKind[]=['stop','target'];
 constructor(){
  afterNextRender(()=>{
   const view=this.doc.defaultView;if(!view)return;
   this.hashListener=()=>{if(this.host.nativeElement.id&&view.location.hash==='#'+this.host.nativeElement.id)this.opened.set(true);};
   view.addEventListener('hashchange',this.hashListener);this.hashListener();
   const node=this.plot?.nativeElement;
   if(node&&typeof ResizeObserver!=='undefined'){
    this.observer=new ResizeObserver(entries=>{const w=Math.round(entries[0]?.contentRect.width??0);if(w>=170&&w!==this.width())this.width.set(w);});
    this.observer.observe(node);
   }
  });
 }
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);this.observer?.disconnect();}
 get t(){return microCopy[this.lang];}
 get W(){return this.width();}
 get H(){return this.mode==='exit'?(this.W<460?235:280):(this.W<460?210:260);}
 readonly left=13;
 readonly right=37;
 readonly top=19;
 readonly bottom=24;
 get plotW(){return Math.max(100,this.W-this.left-this.right);}
 get plotH(){return this.H-this.top-this.bottom;}
 get min(){return this.mode==='direction'?94:this.mode==='exit'?85:92;}
 get max(){return this.mode==='direction'?106:this.mode==='exit'?115:116;}
 get ticks(){return this.mode==='direction'?[95,100,105]:this.mode==='exit'?[90,95,100,105,110,115]:[95,100,105,110,115];}
 get slots(){return this.mode==='timeframes'?this.timeCandles().length:15;}
 get candles(){return this.mode==='timeframes'?this.timeCandles():this.exitCandles();}
 get candleW(){return Math.max(1.4,Math.min(28,this.plotW/this.slots*.63));}
 X(i:number){return this.left+(i+.5)*this.plotW/this.slots;}
 Y(v:number){return this.top+(this.max-v)/(this.max-this.min)*this.plotH;}
 bodyY(c:Candle){return Math.min(this.Y(c[0]),this.Y(c[3]));}
 bodyH(c:Candle){return Math.max(1.5,Math.abs(this.Y(c[0])-this.Y(c[3])));}
 get selected(){return this.timeCandles()[this.candleIndex()]??this.timeCandles()[0];}
 get selectedTime(){const start=this.candleIndex()*this.interval(),end=start+this.interval();return this.timeLabel(start)+'–'+this.timeLabel(end);}
 timeLabel(minute:number){return minute===60?'10:00':'09:'+String(minute).padStart(2,'0');}
 pickInterval(v:Interval){this.interval.set(v);this.candleIndex.set(0);}
 moveCandle(n:number){this.candleIndex.set(Math.max(0,Math.min(this.timeCandles().length-1,this.candleIndex()+n)));}
 setPrice(v:number){if(Number.isFinite(v))this.price.set(Math.round(Math.max(95,Math.min(105,v))));}
 priceInput(e:Event){this.setPrice((e.target as HTMLInputElement).valueAsNumber);}
 signed(n:number){return n>0?'+'+n:n<0?'−'+Math.abs(n):'0';}
 get pnl(){return result(this.side(),ENTRY,this.price());}
 selectScenario(i:number){if(i>=0&&i<scenarios.length){this.scenarioIndex.set(i);this.resetExit();}}
 resetExit(){this.stop.set(null);this.target.set(null);this.active.set('stop');this.invalid.set(false);this.started.set(false);this.revealed.set(0);this.outcome.set(null);}
 levelOptions(kind:LevelKind){return Array.from({length:21},(_,i)=>90+i).filter(v=>validLevel(this.scenario().side,kind,v));}
 selectLevel(kind:LevelKind,e:Event){const value=(e.target as HTMLSelectElement).value;if(value===''){if(!this.started())(kind==='stop'?this.stop:this.target).set(null);return;}this.setLevel(kind,Number(value));}
 setLevel(kind:LevelKind,v:number){
  if(this.started())return;
  if(!validLevel(this.scenario().side,kind,v)){this.invalid.set(true);return;}
  this.invalid.set(false);
  (kind==='stop'?this.stop:this.target).set(v);
  if(kind==='stop'&&this.target()===null)this.active.set('target');
 }
 get risk(){return this.stop()===null?null:Math.abs(ENTRY-this.stop()!);}
 get reward(){return this.target()===null?null:Math.abs(this.target()!-ENTRY);}
 get ratio(){return this.risk&&this.reward?(this.reward/this.risk).toFixed(2).replace(/\.?0+$/,''):'—';}
 get meetsRatio(){return this.risk!==null&&this.risk>0&&this.reward!==null&&this.reward>=3*this.risk;}
 get ready(){return this.stop()!==null&&this.target()!==null;}
 get planGood(){return this.ready&&planMatches(this.scenario().side,this.stop()!,this.target()!,this.scenario().extreme,this.scenario().opposite);}
 start(){if(this.ready&&!this.started()){this.started.set(true);this.invalid.set(false);}}
 reveal(){
  if(!this.started()||this.outcome()||!this.ready)return;
  const i=this.revealed(),c=this.scenario().after[i];
  if(!c){this.outcome.set('end');return;}
  this.revealed.set(i+1);
  const hit=touch(c,this.stop()!,this.target()!);
  if(hit)this.outcome.set(hit);
  else if(i+1>=this.scenario().after.length)this.outcome.set('end');
 }
 get exitPrice(){const out=this.outcome();return out==='stop'?this.stop():out==='target'?this.target():null;}
 get exitResult(){return this.exitPrice===null?null:result(this.scenario().side,ENTRY,this.exitPrice);}
 get outcomeLabel(){return this.outcome()==='stop'?this.t.stopHit:this.outcome()==='target'?this.t.targetHit:this.outcome()==='ambiguous'?this.t.ambiguous:this.t.end;}
 chartClick(e:MouseEvent){
  const el=e.currentTarget as SVGSVGElement,rect=el.getBoundingClientRect();
  const x=(e.clientX-rect.left)*this.W/rect.width,y=(e.clientY-rect.top)*this.H/rect.height;
  if(x<this.left||x>this.W-this.right||y<this.top||y>this.H-this.bottom)return;
  if(this.mode==='timeframes'){this.candleIndex.set(Math.min(this.timeCandles().length-1,Math.floor((x-this.left)/this.plotW*this.slots)));return;}
  const val=Math.round(this.max-(y-this.top)/this.plotH*(this.max-this.min));
  if(this.mode==='direction')this.setPrice(val);
  else this.setLevel(this.active(),val);
 }
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
}
