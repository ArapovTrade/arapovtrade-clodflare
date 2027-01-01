import {Component, Input, ViewChild, ViewContainerRef, ElementRef, inject, signal, computed, afterNextRender, OnDestroy, ComponentRef} from '@angular/core';
import type {FreeAnalysisComponent} from '../practice/free-analysis/free-analysis.component';

import {MARKET_INSTRUMENTS} from '../practice/free-analysis/market-instruments.config';
import type {FreeState} from '../practice/free-analysis/free-analysis.model';
type Lang='ru'|'uk'|'en';
const emptyState:FreeState={id:'',attempts:{}};
const copy={
 ru:{title:'Торговый тренажёр',preview:'Предпросмотр',activate:'Открыть торговый тренажёр',loading:'Загружаем торговый тренажёр…',error:'Не удалось загрузить тренажёр. Повторите попытку.',close:'Закрыть сделку',one:'+1 день',seven:'+7 дней',balance:'Начальный учебный счёт',future:'Будущие свечи скрыты',price:'Цена',volume:'Объём IEX',journal:'Торговый журнал'},
 uk:{title:'Торговий тренажер',preview:'Попередній перегляд',activate:'Відкрити торговий тренажер',loading:'Завантажуємо торговий тренажер…',error:'Не вдалося завантажити тренажер. Спробуйте ще раз.',close:'Закрити угоду',one:'+1 день',seven:'+7 днів',balance:'Початковий навчальний рахунок',future:'Майбутні свічки приховані',price:'Ціна',volume:'Обсяг IEX',journal:'Торговий журнал'},
 en:{title:'Trading simulator',preview:'Preview',activate:'Open trading simulator',loading:'Loading trading simulator…',error:'Could not load the simulator. Try again.',close:'Close trade',one:'+1 day',seven:'+7 days',balance:'Starting practice account',future:'Future candles are hidden',price:'Price',volume:'IEX volume',journal:'Trading journal'}
} as const;

@Component({selector:'app-home-trainer',standalone:true,templateUrl:'./home-trainer.component.html',styleUrl:'./home-trainer.component.scss',host:{'[class.trainer-fullscreen]':'isFullscreen()'}})
export class HomeTrainerComponent implements OnDestroy {
 @Input() lang:Lang='ru';
 @ViewChild('outlet',{read:ViewContainerRef,static:true}) private outlet!:ViewContainerRef;
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private ref:ComponentRef<FreeAnalysisComponent>|null=null;
 private disposed=false;
 private readonly instance=signal<FreeAnalysisComponent|null>(null);
 private pending:Promise<void>|null=null;
 readonly journalState=computed(()=>this.instance()?.state()??emptyState);
 readonly journalReady=computed(()=>this.instance()?.ready()??false);
 readonly isFullscreen=computed(()=>this.instance()?.fullscreen()??false);
 readonly startJournalSeries=async():Promise<boolean>=>{await this.activate(false);return await this.instance()?.startJournalSeries()??false;};
 readonly instruments=MARKET_INSTRUMENTS;
 readonly active=signal(false);
 readonly hydrated=signal(false);
 constructor(){afterNextRender(()=>this.hydrated.set(true));}
 readonly frameHeight=signal<number|null>(null);
 readonly loading=signal(false);
 readonly failed=signal(false);
 get t(){return copy[this.lang];}
 get instrumentLabel(){return this.lang==='ru'?'Инструмент':this.lang==='uk'?'Інструмент':'Instrument';}
 get previewCandleCount(){return this.lang==='ru'?'Свечей: 30':this.lang==='uk'?'Свічок: 30':'Candles: 30';}
 async previewInstrument(event:Event){const symbol=(event.target as HTMLSelectElement).value;this.host.nativeElement.querySelector<HTMLElement>('.home-trainer-frame')?.focus({preventScroll:true});await this.activate(false);await this.instance()?.selectInstrument(symbol);}
 get journalHref(){return '#home-journal';}
 openJournal(event:MouseEvent){if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const journal=this.host.nativeElement.ownerDocument.querySelector<HTMLDetailsElement>('#home-journal');if(journal){event.preventDefault();journal.open=true;journal.scrollIntoView({block:'start',behavior:'smooth'});}}
 fromJournal(event:MouseEvent){if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();void this.activate(false).then(()=>this.host.nativeElement.scrollIntoView({block:'start',behavior:'smooth'}));}
 start(event:MouseEvent){if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();void this.activate();}
 async previewClick(event:MouseEvent){
  const step=(event.target as HTMLElement|null)?.closest<HTMLElement>('[data-preview-step]')?.dataset['previewStep'];
  // Keep focus on an element that survives replacing the preview.
  this.host.nativeElement.querySelector<HTMLElement>('.home-trainer-frame')?.focus({preventScroll:true});
  await this.activate(false);
  const instance=this.instance();
  if(instance?.ready()&&(step==='1'||step==='7'))instance.reveal(Number(step));
 }
 activate(scroll=false):Promise<void>{
  if(this.disposed)return Promise.resolve();
  if(this.pending)return this.pending;
  if(!this.ref&&!this.frameHeight()){
   const height=this.host.nativeElement.querySelector<HTMLElement>('.home-trainer-frame')?.getBoundingClientRect().height;
   if(height&&height>0)this.frameHeight.set(height);
  }
  this.pending=this.loadTrainer().finally(()=>{this.pending=null;});
  return this.pending;
 }
 private async loadTrainer(){
  if(this.ref){await this.ref.instance.open();return;}
  this.loading.set(true);this.failed.set(false);
  try{
   const [{FreeAnalysisComponent},{freeLabels}]=await Promise.all([import('../practice/free-analysis/free-analysis.component'),import('../practice/free-analysis/free-analysis.labels')]);
   if(this.disposed)return;
   const ref=this.outlet.createComponent(FreeAnalysisComponent);
   this.ref=ref;this.instance.set(ref.instance);ref.setInput('compact',true);ref.setInput('lang',this.lang);ref.setInput('labels',freeLabels[this.lang]);
   ref.changeDetectorRef.detectChanges();this.active.set(true);
   await ref.instance.open();
  }catch{if(!this.disposed){this.outlet.clear();this.ref=null;this.instance.set(null);this.active.set(false);this.frameHeight.set(null);this.failed.set(true);}}
  finally{if(!this.disposed)this.loading.set(false);}
 }
 ngOnDestroy(){this.disposed=true;}
}
