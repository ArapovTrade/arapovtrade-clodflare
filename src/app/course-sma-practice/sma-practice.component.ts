import { ChangeDetectionStrategy, ViewEncapsulation, Component, ElementRef, Input, OnDestroy, afterNextRender, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { Lang } from '../course-micro-practice/micro-practice.copy';
import { smaCopy } from './sma-practice.copy';
import { closes, periods, firstBar, startBar, graph, ticks, xAt, yAt, smaAt, closePath, meanPath, type SmaPeriod } from './sma-practice.model';
@Component({
 selector:'app-course-sma-practice', encapsulation: ViewEncapsulation.None, host: { class: 'micro-practice-scope' },standalone:true,templateUrl:'./sma-practice.component.html',
 styleUrls:['../course-micro-practice/micro-practice.component.scss','./sma-practice.component.scss'],
 changeDetection:ChangeDetectionStrategy.OnPush
})
export class SmaPracticeComponent implements OnDestroy {
 @Input() lang:Lang='ru';

 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly period=signal<SmaPeriod>(10);
 readonly selected=signal(startBar);
 readonly current=computed(()=>smaAt(closes,this.selected(),this.period())!);
 readonly priceLine=computed(()=>closePath(this.selected()));
 readonly meanLine=computed(()=>meanPath(this.period(),this.selected()));
 readonly prices=closes;readonly periods=periods;readonly firstBar=firstBar;
 readonly ticks=ticks;readonly graph=graph;readonly x=xAt;readonly y=yAt;
 constructor(){afterNextRender(()=>{
  const view=this.doc.defaultView;if(!view)return;
  this.hashListener=()=>{const host=this.host.nativeElement;if(host.id&&view.location.hash==='#'+host.id)this.opened.set(true);};
  view.addEventListener('hashchange',this.hashListener);this.hashListener();
 });}
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return smaCopy[this.lang]??smaCopy.ru;}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 setPeriod(period:SmaPeriod){if(periods.includes(period))this.period.set(period);}
 step(delta:number){this.selected.update(i=>Math.max(firstBar,Math.min(closes.length-1,i+delta)));}
 number(n:number){return n.toLocaleString(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU',{maximumFractionDigits:2});}
}
