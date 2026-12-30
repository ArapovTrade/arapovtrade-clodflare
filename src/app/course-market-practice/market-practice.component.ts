import { ChangeDetectionStrategy, ViewEncapsulation, Component, ElementRef, Input, OnDestroy, afterNextRender, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { Lang } from '../course-micro-practice/micro-practice.copy';
import type { Candle, Side } from '../course-micro-practice/micro-practice.model';
import { MarketMode, marketCopy } from './market-practice.copy';
import { capital, distances, efforts, limit, pointCost, sizeFor, spreadPips, spreadQuote } from './market-practice.model';

@Component({
 selector:'app-course-market-practice', encapsulation: ViewEncapsulation.None, host: { class: 'micro-practice-scope' }, standalone:true, templateUrl:'./market-practice.component.html',
 styleUrls:['../course-micro-practice/micro-practice.component.scss','./market-practice.component.scss'],
 changeDetection:ChangeDetectionStrategy.OnPush
})
export class MarketPracticeComponent implements OnDestroy {
 @Input() mode:MarketMode='spread';
 @Input() lang:Lang='ru';

 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly spreadValues=spreadPips;
 readonly pip=signal<number>(2);
 readonly side=signal<Side|null>(null);
 readonly closed=signal(false);
 readonly quote=computed(()=>spreadQuote(this.pip(),this.side()??'long'));
 readonly efforts=efforts;
 readonly answer=signal<number|null>(null);
 readonly beforeCount=4;
 readonly distanceValues=distances;
 readonly distance=signal<number>(15);
 readonly size=computed(()=>sizeFor(this.distance()));
 readonly capital=capital;readonly limit=limit;readonly pointCost=pointCost;
 constructor(){afterNextRender(()=>{
  const view=this.doc.defaultView;if(!view)return;
  this.hashListener=()=>{if(this.host.nativeElement.id&&view.location.hash==='#'+this.host.nativeElement.id)this.opened.set(true);};
  view.addEventListener('hashchange',this.hashListener);this.hashListener();
 });}
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return marketCopy[this.lang];}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 formatQuote(ticks:number){const s=(ticks/10_000).toFixed(4);return this.lang==='en'?s:s.replace('.',',');}
 money(n:number){const value=Math.abs(n).toLocaleString(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU');return (n<0?'−':'')+(this.lang==='en'?'$'+value:value+' $');}
 pipLabel(n:number){if(this.lang==='ru')return n===1?'пипс':'пипса';if(this.lang==='uk')return n===1?'піпс':'піпси';return n===1?'pip':'pips';}
 setPip(n:number){if(!this.side()&&spreadPips.some(v=>v===n))this.pip.set(n);}
 open(side:Side){if(!this.side()){this.side.set(side);this.closed.set(false);}}
 close(){if(this.side())this.closed.set(true);}
 resetSpread(){this.side.set(null);this.closed.set(false);}
 get buyActive(){return this.side()==='long'&&!this.closed()||this.side()==='short'&&this.closed();}
 get sellActive(){return this.side()==='short'&&!this.closed()||this.side()==='long'&&this.closed();}
 quoteX(tick:number){return 30+(tick-10846)*(260/4);}
 label(n:number){return this.lang==='en'?(n===0?'A':'B'):(n===0?'А':'Б');}
 choose(n:number){if(this.answer()===null&&(n===0||n===1))this.answer.set(n);}
 resetEffort(){this.answer.set(null);}
 bars(index:number){const s=efforts[index];return this.answer()===null?s.initial:[...s.initial,...s.after];}
 effortX(i:number){return 12+(i+.5)*268/7;}
 effortY(p:number){return 14+(115-p)*126/20;}
 volumeY(v:number){return 220-v*54/1000;}
 bodyY(c:Candle){return Math.min(this.effortY(c[0]),this.effortY(c[3]));}
 bodyH(c:Candle){return Math.max(1.5,Math.abs(this.effortY(c[0])-this.effortY(c[3])));}
 sizeX(v:number){return 25+v*270/150;}
 setDistance(v:number){if(distances.some(d=>d===v))this.distance.set(v);}
}
