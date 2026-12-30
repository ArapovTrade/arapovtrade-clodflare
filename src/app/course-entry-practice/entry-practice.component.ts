import {cachedNumberFormat} from '../servises/cached-number-format';
import { ChangeDetectionStrategy, Component, ElementRef, Input, OnDestroy, ViewChild, afterNextRender, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { entryCopy, Lang } from './entry-practice.copy';
import { Candle, Choice, Decision, LEVEL, before, decisionAt, scenarios, visibleCandles } from './entry-practice.model';

@Component({
 selector:'app-course-entry-practice',standalone:true,templateUrl:'./entry-practice.component.html',
 styleUrl:'./entry-practice.component.scss',changeDetection:ChangeDetectionStrategy.OnPush,
})
export class EntryPracticeComponent implements OnDestroy{
 @Input() lang:Lang='ru';

 @ViewChild('plot',{static:true}) plot?:ElementRef<SVGSVGElement>;
 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private observer?:ResizeObserver;
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly width=signal(620);
 readonly scenarioIndex=signal(0);
 readonly revealed=signal(0);
 readonly done=signal(false);
 readonly feedback=signal<{decision:Decision;correct:boolean}|null>(null);
 readonly situations=scenarios;
 readonly choices:readonly Choice[]=['enter','wait','skip'];
 readonly selected=computed(()=>scenarios[this.scenarioIndex()]);
 readonly candles=computed(()=>visibleCandles(this.selected(),this.revealed()));
 readonly level=LEVEL;
 readonly ticks=[94,96,98,100,102,104];
 readonly left=12;readonly right=38;readonly top=14;readonly bottom=24;
 readonly slots=before.length+3;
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
 get t(){return entryCopy[this.lang];}
 get W(){return this.width();}
 get H(){return this.W<460?208:250;}
 get plotW(){return Math.max(100,this.W-this.left-this.right);}
 get plotH(){return this.H-this.top-this.bottom;}
 get candleW(){return Math.max(2,Math.min(26,this.plotW/this.slots*.64));}
 get last(){return this.candles().at(-1)!;}
 X(i:number){return this.left+(i+.5)*this.plotW/this.slots;}
 Y(v:number){return this.top+(104-v)/10*this.plotH;}
 bodyY(c:Candle){return Math.min(this.Y(c[0]),this.Y(c[3]));}
 bodyH(c:Candle){return Math.max(1.4,Math.abs(this.Y(c[0])-this.Y(c[3])));}
 number(v:number){return cachedNumberFormat(this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US',{maximumFractionDigits:1}).format(v);}
 get chartDescription(){return this.t.chart+'. '+this.t.level+' '+LEVEL+'. '+this.candles().slice(before.length-1).map((c,i)=>i+': '+[this.t.open,this.t.high,this.t.low,this.t.close].map((label,j)=>label+' '+this.number(c[j])).join(', ')).join('. ');}
 selectScenario(i:number){if(i>=0&&i<scenarios.length){this.scenarioIndex.set(i);this.reset();}}
 reset(){this.revealed.set(0);this.done.set(false);this.feedback.set(null);}
 choose(choice:Choice){
  if(this.done())return;
  const decision=decisionAt(this.selected(),this.revealed()),correct=choice===decision.choice;
  this.feedback.set({decision,correct});
  if(!correct)return;
  if(choice==='wait')this.revealed.update(n=>n+1);
  else this.done.set(true);
 }
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
}
