import {Component, input, signal, effect, afterNextRender, ViewChild, ViewContainerRef, ElementRef, ComponentRef, OnDestroy} from '@angular/core';
import type {HomeTrainerComponent} from './home-trainer.component';
import type {TradeJournalComponent} from '../practice/trade-journal/trade-journal.component';
import {JOURNAL_CARD_COPY} from '../practice/trade-journal/trade-journal.copy';
type Lang='ru'|'uk'|'en';
const labels={ru:{loading:'Загружаем журнал…',error:'Не удалось загрузить журнал. Повторить'},uk:{loading:'Завантажуємо журнал…',error:'Не вдалося завантажити журнал. Спробувати ще раз'},en:{loading:'Loading journal…',error:'Could not load journal. Retry'}} as const;
@Component({selector:'app-home-journal',standalone:true,templateUrl:'./home-journal.component.html',styleUrl:'./home-journal.component.scss'})
export class HomeJournalComponent implements OnDestroy {
 readonly lang=input.required<Lang>();
 readonly trainer=input.required<HomeTrainerComponent>();
 @ViewChild('panel',{static:true}) private panel!:ElementRef<HTMLDetailsElement>;
 @ViewChild('outlet',{read:ViewContainerRef,static:true}) private outlet!:ViewContainerRef;
 private readonly ref=signal<ComponentRef<TradeJournalComponent>|null>(null);
 private disposed=false;
 readonly loading=signal(false);
 readonly failed=signal(false);
 get t(){return JOURNAL_CARD_COPY[this.lang()];}
 get status(){return labels[this.lang()];}
 constructor(){
  effect(()=>{const ref=this.ref();if(ref){const trainer=this.trainer();ref.setInput('state',trainer.journalState());ref.setInput('ready',trainer.journalReady());}});
  afterNextRender(()=>{const panel=this.panel.nativeElement;if(panel.ownerDocument.defaultView?.location.hash==='#home-journal')panel.open=true;if(panel.open)void this.load();});
 }
 onToggle(){if(this.panel.nativeElement.open)void this.load();}
 async load(){
  if(this.disposed||this.ref()||this.loading())return;
  this.loading.set(true);this.failed.set(false);
  try{
   const {TradeJournalComponent}=await import('../practice/trade-journal/trade-journal.component');
   if(this.disposed)return;
   const trainer=this.trainer(),ref=this.outlet.createComponent(TradeJournalComponent);
   ref.setInput('lang',this.lang());ref.setInput('state',trainer.journalState());ref.setInput('ready',trainer.journalReady());
   ref.setInput('startSeries',trainer.startJournalSeries);
   ref.instance.openTrainer.subscribe(event=>trainer.fromJournal(event));
   this.ref.set(ref);
  }catch{if(!this.disposed){this.outlet.clear();this.ref.set(null);this.failed.set(true);}}
  finally{if(!this.disposed)this.loading.set(false);}
 }
 ngOnDestroy(){this.disposed=true;}
}
