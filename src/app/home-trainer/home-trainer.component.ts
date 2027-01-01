import {Component, Input, ViewChild, ViewContainerRef, ElementRef, inject, signal, OnDestroy, ComponentRef} from '@angular/core';
import type {FreeAnalysisComponent} from '../practice/free-analysis/free-analysis.component';

type Lang='ru'|'uk'|'en';
const copy={
 ru:{title:'Торговый тренажёр',preview:'Предпросмотр',activate:'Открыть торговый тренажёр',loading:'Загружаем торговый тренажёр…',error:'Не удалось загрузить тренажёр. Повторите попытку.',close:'Закрыть сделку',one:'+1 день',seven:'+7 дней',balance:'Начальный учебный счёт',future:'Будущие свечи скрыты',price:'Цена',volume:'Объём IEX',journal:'Торговый журнал'},
 uk:{title:'Торговий тренажер',preview:'Попередній перегляд',activate:'Відкрити торговий тренажер',loading:'Завантажуємо торговий тренажер…',error:'Не вдалося завантажити тренажер. Спробуйте ще раз.',close:'Закрити угоду',one:'+1 день',seven:'+7 днів',balance:'Початковий навчальний рахунок',future:'Майбутні свічки приховані',price:'Ціна',volume:'Обсяг IEX',journal:'Торговий журнал'},
 en:{title:'Trading simulator',preview:'Preview',activate:'Open trading simulator',loading:'Loading trading simulator…',error:'Could not load the simulator. Try again.',close:'Close trade',one:'+1 day',seven:'+7 days',balance:'Starting practice account',future:'Future candles are hidden',price:'Price',volume:'IEX volume',journal:'Trading journal'}
} as const;

@Component({selector:'app-home-trainer',standalone:true,templateUrl:'./home-trainer.component.html',styleUrl:'./home-trainer.component.scss'})
export class HomeTrainerComponent implements OnDestroy {
 @Input() lang:Lang='ru';
 @ViewChild('outlet',{read:ViewContainerRef,static:true}) private outlet!:ViewContainerRef;
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private ref:ComponentRef<FreeAnalysisComponent>|null=null;
 private disposed=false;
 readonly active=signal(false);
 readonly loading=signal(false);
 readonly failed=signal(false);
 get t(){return copy[this.lang];}
 get journalHref(){return '/'+this.lang+'/freestudying/trading-practice#practice-trade-journal';}
 start(event:MouseEvent){if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();void this.activate();}
 async activate(){
  if(this.disposed||this.loading())return;
  if(this.ref){this.host.nativeElement.scrollIntoView({block:'nearest',behavior:'smooth'});return;}
  this.loading.set(true);this.failed.set(false);
  try{
   const [{FreeAnalysisComponent},{freeLabels}]=await Promise.all([import('../practice/free-analysis/free-analysis.component'),import('../practice/free-analysis/free-analysis.labels')]);
   if(this.disposed)return;
   const ref=this.outlet.createComponent(FreeAnalysisComponent);
   this.ref=ref;ref.setInput('lang',this.lang);ref.setInput('labels',freeLabels[this.lang]);
   ref.changeDetectorRef.detectChanges();this.active.set(true);
   await ref.instance.open();
   if(!this.disposed&&this.host.nativeElement.ownerDocument.defaultView?.matchMedia('(max-width: 1000px)').matches)this.host.nativeElement.scrollIntoView({block:'start',behavior:'smooth'});
  }catch{if(!this.disposed){this.outlet.clear();this.ref=null;this.active.set(false);this.failed.set(true);}}
  finally{if(!this.disposed)this.loading.set(false);}
 }
 ngOnDestroy(){this.disposed=true;}
}
