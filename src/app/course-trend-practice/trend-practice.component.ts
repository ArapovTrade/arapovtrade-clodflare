import {cachedNumberFormat} from '../servises/cached-number-format';
import { ChangeDetectionStrategy, Component, ElementRef, Input, OnDestroy, afterNextRender, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Lang, trendCopy } from './trend-practice.copy';
import { ExampleId, Point, examples, measure, strongerExample, TIME_MAX, PRICE_MAX, PRICE_MIN } from './trend-practice.model';

@Component({
 selector:'app-course-trend-practice',standalone:true,templateUrl:'./trend-practice.component.html',
 styleUrl:'./trend-practice.component.scss',changeDetection:ChangeDetectionStrategy.OnPush
})
export class TrendPracticeComponent implements OnDestroy {
 @Input() lang:Lang='ru';

 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly choice=signal<ExampleId|null>(null);
 readonly examples=examples.map(e=>({...e,impulses:measure(e.points).filter(w=>w.kind==='impulse'),pullbacks:measure(e.points).filter(w=>w.kind==='pullback')}));
 readonly priceTicks=[100,110,120,130,140];
 readonly timeTicks=[0,3,6,9,12,15];
 readonly stronger=strongerExample;
 constructor(){
  afterNextRender(()=>{
   const view=this.doc.defaultView;if(!view)return;
   this.hashListener=()=>{const id=this.host.nativeElement.id;if(id&&view.location.hash==='#'+id)this.opened.set(true);};
   view.addEventListener('hashchange',this.hashListener);this.hashListener();
  });
 }
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return trendCopy[this.lang];}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 select(id:ExampleId){this.choice.set(id);}
 reset(){this.choice.set(null);}
 X(time:number){return 38+time/TIME_MAX*258;}
 Y(price:number){return 12+(PRICE_MAX-price)/(PRICE_MAX-PRICE_MIN)*142;}
 poly(points:readonly Point[]){return points.map(p=>this.X(p.time)+','+this.Y(p.price)).join(' ');}
 description(points:readonly Point[]){return this.t.desc+': '+points.map(p=>'('+p.time+'; '+p.price+')').join(', ');}
 times(points:readonly Point[]){return [...new Set(points.map(p=>p.time))];}
 periods(n:number){return this.lang==='en'?(n===1?'period':'periods'):this.lang==='uk'?(n===1?'період':n>=2&&n<=4?'періоди':'періодів'):(n===1?'период':n>=2&&n<=4?'периода':'периодов');}
 speed(n:number){return cachedNumberFormat(this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US',{maximumFractionDigits:1}).format(n);}
}
