import {cachedNumberFormat} from '../servises/cached-number-format';
import {ChangeDetectionStrategy,Component,ElementRef,Input,OnDestroy,afterNextRender,inject,signal,computed} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {Lang,journalCopy} from './journal-practice.copy';
import {FILTERS,Filter,trades,filterTrades,netCents,summarize} from './journal-practice.model';

@Component({
 selector:'app-course-journal-practice',standalone:true,templateUrl:'./journal-practice.component.html',
 styleUrl:'./journal-practice.component.scss',changeDetection:ChangeDetectionStrategy.OnPush
})
export class JournalPracticeComponent implements OnDestroy{
 @Input() lang:Lang='ru';

 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly filter=signal<Filter>('all');
 readonly filters=FILTERS;
 readonly overall=summarize(trades);
 readonly visible=computed(()=>filterTrades(trades,this.filter()));
 readonly metrics=computed(()=>summarize(this.visible()));
 readonly netCents=netCents;
 constructor(){
  afterNextRender(()=>{
   const view=this.doc.defaultView;if(!view)return;
   this.hashListener=()=>{const id=this.host.nativeElement.id;if(id&&view.location.hash==='#'+id)this.opened.set(true);};
   view.addEventListener('hashchange',this.hashListener);this.hashListener();
  });
 }
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return journalCopy[this.lang];}
 get locale(){return this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US';}
 money(cents:number){return cachedNumberFormat(this.locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(Math.abs(cents)/100)+' USD';}
 signed(cents:number){return (cents>0?'+':cents<0?'−':'')+this.money(cents);}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 choose(filter:Filter){this.filter.set(filter);}
}
