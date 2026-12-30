import {ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, signal} from '@angular/core';
import {FAQ_CATALOG} from './faq-catalog';
import {FaqEntry, formatFaqCount, searchFaq} from './faq-search.model';

const COPY={
 ru:{title:'Найдите ответ на свой вопрос',placeholder:'Например: стоп-лосс, RSI, демосчёт',all:'Все темы',examples:'Например',suggestions:['Демосчёт','Стоп-лосс','RSI','Forex','Smart Money'],results:'Найдено',empty:'Совпадений нет. Попробуйте другой термин или выберите тему.',loading:'Загрузка вопросов…',error:'Не удалось загрузить поиск. Попробуйте ещё раз.',retry:'Повторить',next:'Показать ещё',read:'Перейти к ответу и материалам',clear:'Очистить поиск',browse:'Показать все вопросы',select:'Тема вопросов',searchHint:'Начните вводить термин или выберите тему. Ответы взяты из библиотеки.',practice:'Перейти к практикуму',routes:'Учебные маршруты'},
 uk:{title:'Знайдіть відповідь на своє запитання',placeholder:'Наприклад: стоп-лос, RSI, деморахунок',all:'Усі теми',examples:'Наприклад',suggestions:['Деморахунок','Стоп-лос','RSI','Forex','Smart Money'],results:'Знайдено',empty:'Збігів немає. Спробуйте інший термін або оберіть тему.',loading:'Завантаження запитань…',error:'Не вдалося завантажити пошук. Спробуйте ще раз.',retry:'Повторити',next:'Показати ще',read:'Перейти до відповіді й матеріалів',clear:'Очистити пошук',browse:'Показати всі запитання',select:'Тема запитань',searchHint:'Почніть вводити термін або оберіть тему. Відповіді взято з бібліотеки.',practice:'Перейти до практикуму',routes:'Навчальні маршрути'},
 en:{title:'Find an answer to your question',placeholder:'For example: stop loss, RSI, demo account',all:'All topics',examples:'Try',suggestions:['Demo account','Stop loss','RSI','Forex','Smart Money'],results:'Found',empty:'No matches. Try a different term or choose a topic.',loading:'Loading questions…',error:'Search could not load. Please try again.',retry:'Retry',next:'Show more',read:'Open the answer and learning resources',clear:'Clear search',browse:'Show all questions',select:'Question topic',searchHint:'Enter a term or choose a topic. Answers come from the library.',practice:'Open practice',routes:'Learning routes'}
} as const;

@Component({
 selector:'app-faq-explorer',standalone:true,templateUrl:'./faq-explorer.component.html',styleUrl:'./faq-explorer.component.scss',changeDetection:ChangeDetectionStrategy.OnPush
})
export class FaqExplorerComponent {
 private readonly host=inject(ElementRef<HTMLElement>);
 private pendingIndex?: Promise<void>;
 readonly requested=signal('');
 readonly browsing=signal(false);
 readonly lang=input.required<'ru'|'uk'|'en'>();
 readonly dark=input(false);
 readonly copy=computed(()=>COPY[this.lang()]);
 readonly catalog=computed(()=>FAQ_CATALOG[this.lang()]);
 readonly total=computed(()=>this.catalog().reduce((n,c)=>n+c.count,0));
 readonly query=signal('');
 readonly category=signal('');
 readonly limit=signal(6);
 readonly index=signal<readonly FaqEntry[]|null>(null);
 readonly loading=signal(false);
 readonly error=signal(false);
 readonly searching=computed(()=>this.query().trim().length>=2||this.category()!==''||this.browsing());
 readonly results=computed(()=>{const data=this.index();if(!this.searching()||!data)return [];const key=this.requested();if(key){const exact=data.filter(e=>(!this.category()||e.category===this.category())&&(e.id===key||e.topic===key));if(exact.length)return exact;}return this.browsing()&&!this.query().trim()&&!this.category()?data:searchFaq(data,this.query().trim().length>=2?this.query():'',this.category());});
 readonly visible=computed(()=>this.results().slice(0,this.limit()));
 count(n:number){return formatFaqCount(this.lang(),n);}
 categoryTitle(id:string){return this.catalog().find(c=>c.id===id)?.title??id;}
 constructor(){afterNextRender(()=>{const view=this.host.nativeElement.ownerDocument.defaultView;if(!view)return;const url=new URL(view.location.href);const category=url.searchParams.get('topic')||'';const key=url.hash.slice(1);if(category||key.startsWith('question-')||key.startsWith('topic-')){this.category.set(this.catalog().some(c=>c.id===category)?category:'');this.requested.set(key);this.browsing.set(true);void this.load();}});}
 chooseQuery(q:string){this.requested.set('');this.browsing.set(false);this.query.set(q.slice(0,160));this.limit.set(6);if(this.searching())void this.load();}
 chooseCategory(c:string){this.requested.set('');this.browsing.set(false);this.category.set(this.catalog().some(x=>x.id===c)?c:'');this.limit.set(6);if(this.searching())void this.load();}
 quick(q:string){this.category.set('');this.chooseQuery(q);}
 showMore(){
  const prior=this.limit(),host:HTMLElement=this.host.nativeElement,view=host.ownerDocument.defaultView;
  const top=view?.scrollY??0;
  const active=host.ownerDocument.activeElement as HTMLElement|null;
  if(active?.classList.contains('more'))active.blur();
  this.limit.update(v=>v+6);
  view?.requestAnimationFrame(()=>{
   const next=host.querySelectorAll<HTMLElement>('.faq-result summary')[prior];
   next?.focus({preventScroll:true});
   if(Math.abs(view.scrollY-top)>1)view.scrollTo({top,behavior:'instant'});
  });
 }
 browseAll(){this.requested.set('');this.browsing.set(true);this.query.set('');this.category.set('');this.limit.set(6);void this.load();}
 clear(){this.requested.set('');this.browsing.set(false);this.query.set('');this.category.set('');this.limit.set(6);}
 load(): Promise<void>{
   if(this.index())return Promise.resolve();
   if(this.pendingIndex)return this.pendingIndex;
   this.loading.set(true);this.error.set(false);
   const module=this.lang()==='ru'?import('./faq-index.ru'):this.lang()==='uk'?import('./faq-index.uk'):import('./faq-index.en');
   this.pendingIndex=module.then(m=>{this.index.set(m.FAQ_INDEX);})
    .catch(()=>{this.error.set(true);})
    .finally(()=>{this.loading.set(false);this.pendingIndex=undefined;});
   return this.pendingIndex;
 }
}
