import {ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, signal} from '@angular/core';
import {readClientLinkState} from '../servises/client-link-state';
import {FAQ_CATALOG} from './faq-catalog';
import {FAQ_INDEX_ASSETS} from './faq-index-assets';
import {FaqEntry, LibrarySearchEntry, formatFaqCount, searchFaq, searchLibrary, decodeLibrarySearch} from './faq-search.model';

const COPY={
 ru:{title:'Поиск по библиотеке',placeholder:'Введите вопрос или термин',all:'Все темы',examples:'Например',suggestions:['Демосчёт','Стоп-лосс','RSI','Forex','Smart Money'],results:'Найдено',empty:'Совпадений нет. Попробуйте другой термин или выберите тему.',loading:'Загрузка вопросов…',error:'Не удалось загрузить поиск. Попробуйте ещё раз.',retry:'Повторить',next:'Показать ещё',read:'Перейти к ответу и материалам',clear:'Очистить поиск',browse:'Показать все вопросы',select:'Тема вопросов',searchHint:'Найдите быстрые ответы, статьи и практические исследования по всей библиотеке.',articles:'Статьи и исследования',questions:'Вопросы и ответы',article:'Статья библиотеки',study:'Практическое исследование',moreArticles:'Показать ещё статьи',articleLoading:'Поиск по статьям…',articleError:'Не удалось загрузить поиск по статьям.',practice:'Перейти к практикуму',routes:'Учебные маршруты'},
 uk:{title:'Пошук у бібліотеці',placeholder:'Введіть запитання або термін',all:'Усі теми',examples:'Наприклад',suggestions:['Деморахунок','Стоп-лос','RSI','Forex','Smart Money'],results:'Знайдено',empty:'Збігів немає. Спробуйте інший термін або оберіть тему.',loading:'Завантаження запитань…',error:'Не вдалося завантажити пошук. Спробуйте ще раз.',retry:'Повторити',next:'Показати ще',read:'Перейти до відповіді й матеріалів',clear:'Очистити пошук',browse:'Показати всі запитання',select:'Тема запитань',searchHint:'Знайдіть короткі відповіді, статті та практичні дослідження в усій бібліотеці.',articles:'Статті й дослідження',questions:'Запитання та відповіді',article:'Стаття бібліотеки',study:'Практичне дослідження',moreArticles:'Показати ще статті',articleLoading:'Пошук у статтях…',articleError:'Не вдалося завантажити пошук у статтях.',practice:'Перейти до практикуму',routes:'Навчальні маршрути'},
 en:{title:'Search the library',placeholder:'Enter a question or term',all:'All topics',examples:'Try',suggestions:['Demo account','Stop loss','RSI','Forex','Smart Money'],results:'Found',empty:'No matches. Try a different term or choose a topic.',loading:'Loading questions…',error:'Search could not load. Please try again.',retry:'Retry',next:'Show more',read:'Open the answer and learning resources',clear:'Clear search',browse:'Show all questions',select:'Question topic',searchHint:'Find quick answers, articles and practical studies across the library.',articles:'Articles and studies',questions:'Questions and answers',article:'Library article',study:'Practical study',moreArticles:'Show more articles',articleLoading:'Searching articles…',articleError:'Article search could not load.',practice:'Open practice',routes:'Learning routes'}
} as const;

@Component({
 selector:'app-faq-explorer',standalone:true,templateUrl:'./faq-explorer.component.html',styleUrl:'./faq-explorer.component.scss',changeDetection:ChangeDetectionStrategy.OnPush
})
export class FaqExplorerComponent {
 private readonly host=inject(ElementRef<HTMLElement>);
 private pendingIndex?: Promise<void>;
 private pendingArticles?: Promise<void>;
 readonly requested=signal('');
 readonly browsing=signal(false);
 readonly lang=input.required<'ru'|'uk'|'en'>();
 readonly copy=computed(()=>COPY[this.lang()]);
 readonly catalog=computed(()=>FAQ_CATALOG[this.lang()]);
 readonly total=computed(()=>this.catalog().reduce((n,c)=>n+c.count,0));
 readonly query=signal('');
 readonly category=signal('');
 readonly limit=signal(6);
 readonly articleLimit=signal(3);
 readonly articleIndex=signal<readonly LibrarySearchEntry[]|null>(null);
 readonly articleLoading=signal(false);
 readonly articleError=signal(false);
 readonly index=signal<readonly FaqEntry[]|null>(null);
 readonly loading=signal(false);
 readonly error=signal(false);
 readonly searching=computed(()=>this.query().trim().length>=2||this.category()!==''||this.browsing());
 readonly results=computed(()=>{const data=this.index();if(!this.searching()||!data)return [];const key=this.requested();if(key){const exact=data.filter(e=>(!this.category()||e.category===this.category())&&(e.id===key||e.topic===key));if(exact.length)return exact;}return this.browsing()&&!this.query().trim()&&!this.category()?data:searchFaq(data,this.query().trim().length>=2?this.query():'',this.category());});
 readonly visible=computed(()=>this.results().slice(0,this.limit()));
 readonly articleSearchActive=computed(()=>!this.requested()&&(this.query().trim().length>=2||!!this.category()));
 readonly articleResults=computed(()=>this.articleSearchActive()&&this.articleIndex()?searchLibrary(this.articleIndex()!,this.query().trim().length>=2?this.query():'',this.category()):[]);
 readonly visibleArticles=computed(()=>this.articleResults().slice(0,this.articleLimit()));
 count(n:number){return formatFaqCount(this.lang(),n);}
 categoryTitle(id:string){return this.catalog().find(c=>c.id===id)?.title??id;}
 constructor(){afterNextRender(()=>{
  const view:Window|null=this.host.nativeElement.ownerDocument.defaultView;if(!view)return;
  const url=new URL(view.location.href),state=readClientLinkState(url.search,url.hash),category=state.params.get('topic')||'',key=state.anchor,q=(state.params.get('q')||'').slice(0,160);
  if(q||category||key.startsWith('question-')||key.startsWith('topic-')){
   this.category.set(this.catalog().some(c=>c.id===category)?category:'');this.query.set(q);
   this.requested.set(!q&&(key.startsWith('question-')||key.startsWith('topic-'))?key:'');this.browsing.set(!q);void this.load();
   if(this.articleSearchActive())void this.loadArticles();
  }
 });}
 private rememberSearch(){
  const view:Window|null=this.host.nativeElement.ownerDocument.defaultView;if(!view)return;
  const url=new URL(view.location.href),q=this.query().trim(),category=this.category();
  const anchor=readClientLinkState(url.search,url.hash).anchor;if(url.hash.includes('?'))url.hash=anchor;
  if(q)url.searchParams.set('q',q);else url.searchParams.delete('q');
  if(category)url.searchParams.set('topic',category);else url.searchParams.delete('topic');
  if(!this.requested()&&(url.hash.startsWith('#question-')||url.hash.startsWith('#topic-')))url.hash='library-search';
  // Replace, never push or navigate on keystrokes. Back from an article restores this exact search.
  try{view.history.replaceState(view.history.state,'',url.pathname+url.search+url.hash);}catch{}
 }
 chooseQuery(q:string){this.requested.set('');this.browsing.set(false);this.query.set(q.slice(0,160));this.limit.set(6);this.articleLimit.set(3);if(this.searching())void this.load();if(this.articleSearchActive())void this.loadArticles();this.rememberSearch();}
 chooseCategory(c:string){this.requested.set('');this.browsing.set(false);this.category.set(this.catalog().some(x=>x.id===c)?c:'');this.limit.set(6);this.articleLimit.set(3);if(this.searching())void this.load();if(this.articleSearchActive())void this.loadArticles();this.rememberSearch();}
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
 showMoreArticles(){const prior=this.articleLimit(),host:HTMLElement=this.host.nativeElement,view=host.ownerDocument.defaultView;const top=view?.scrollY??0;const active=host.ownerDocument.activeElement as HTMLElement|null;if(active?.classList.contains('more-articles'))active.blur();this.articleLimit.update(v=>v+3);view?.requestAnimationFrame(()=>{host.querySelectorAll<HTMLElement>('.library-search-result')[prior]?.focus({preventScroll:true});if(Math.abs(view.scrollY-top)>1)view.scrollTo({top,behavior:'instant'});});}
 articleHref(entry:LibrarySearchEntry){return '/'+this.lang()+'/freestudying/'+entry.slug;}
 browseAll(){this.requested.set('');this.browsing.set(true);this.query.set('');this.category.set('');this.limit.set(6);void this.load();this.rememberSearch();}
 clear(){this.requested.set('');this.browsing.set(false);this.query.set('');this.category.set('');this.limit.set(6);this.articleLimit.set(3);this.rememberSearch();}
 loadArticles():Promise<void>{
  if(this.articleIndex())return Promise.resolve();if(this.pendingArticles)return this.pendingArticles;
  const view:Window|null=this.host.nativeElement.ownerDocument.defaultView;if(!view)return Promise.resolve();
  this.articleLoading.set(true);this.articleError.set(false);
  const pending:Promise<void>=view.fetch('/assets/library-search/v2/'+this.lang()+'.json',{cache:'no-cache'}).then(async res=>{if(res.status===404)res=await view.fetch('/assets/library-search/'+this.lang()+'.json',{cache:'no-cache'});if(!res.ok)throw Error('Library search');this.articleIndex.set(decodeLibrarySearch(await res.json()));}).catch(()=>this.articleError.set(true)).finally(()=>{this.articleLoading.set(false);this.pendingArticles=undefined;});
  this.pendingArticles=pending;return pending;
 }
 load(): Promise<void>{
   if(this.index())return Promise.resolve();
   if(this.pendingIndex)return this.pendingIndex;
   const view:Window|null=this.host.nativeElement.ownerDocument.defaultView;if(!view)return Promise.resolve();
   const lang=this.lang(),expected=FAQ_CATALOG[lang].reduce((n,c)=>n+c.count,0);
   this.loading.set(true);this.error.set(false);
   const pending:Promise<void>=view.fetch(FAQ_INDEX_ASSETS[lang]).then(async response=>{
    if(!response.ok)throw Error('FAQ index');
    const data=await response.json() as FaqEntry[];
    if(!Array.isArray(data)||data.length!==expected)throw Error('Incomplete FAQ index');
    this.index.set(data);
   })
    .catch(()=>{this.error.set(true);})
    .finally(()=>{this.loading.set(false);this.pendingIndex=undefined;});
   this.pendingIndex=pending;return pending;
 }
}
