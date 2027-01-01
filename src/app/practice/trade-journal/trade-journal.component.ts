import {Component, DOCUMENT, inject, input, output, signal, computed, afterNextRender, OnDestroy} from '@angular/core';
import {INTRADAY_STORAGE_KEY} from '../free-analysis/intraday-history.model';
import {FREE_ANALYSIS_KEY,LEGACY_FREE_ANALYSIS_KEY,FREE_EQUITY,journalSymbol,parseJournal,journalStats,type FreeState,type JournalTrade} from '../free-analysis/free-analysis.model';
import {JOURNAL_REVIEW_PREFIX as PREFIX,readJournalReviews,updateJournalReview,type JournalReview as Review} from './journal-review-storage';
type Lang='ru'|'uk'|'en';
const COPY={
 ru:{title:'Личный торговый журнал',description:'Статистика учебных сделок, график баланса и разбор торговых ошибок.',count:'Автосохранение',intro:'Закрытые сделки из торгового тренажёра попадают сюда автоматически. Анализируйте свои решения и результаты.',empty:'Пока нет закрытых сделок в этой серии.',start:'Перейти к торговому тренажёру',series:'Серия сделок',current:'Текущая серия',archive:'Предыдущая серия',newSeries:'Начать новую серию',confirmSeries:'Начать новую серию? Предыдущие сделки и заметки останутся в архиве. Баланс учебного счёта и открытые позиции не изменятся.',confirm:'Начать',cancel:'Отмена',seriesFailed:'Не удалось начать новую серию. Попробуйте ещё раз.',progress:'Закрыто сделок',balance:'Баланс серии',net:'Чистый результат',win:'Винрейт',avgWin:'Средняя прибыль',avgLoss:'Средний убыток',dd:'Макс. просадка баланса',chart:'Изменение баланса после закрытия сделок',history:'История сделок',instrument:'Инструмент',allInstruments:'Все инструменты',noMatches:'Нет сделок по выбранным фильтрам.',all:'Все',profitable:'Прибыльные',losing:'Убыточные',flat:'Нулевые',date:'Дата закрытия',side:'Направление',entry:'Вход',exit:'Выход',result:'Результат',fee:'Комиссия',reason:'Закрытие',review:'Разбор',followed:'План соблюдён',violation:'Ошибка в плане',unreviewed:'Не разобрана',note:'Что получилось и что исправить?',save:'Сохранить разбор',saved:'Разбор сохранён',unavailable:'Сохранение в браузере недоступно.',export:'Скачать CSV',info:'Статистика учитывает только сделки, записанные в журнал; просадка рассчитывается по балансу закрытых сделок. При сбросе учебного счёта прежние записи остаются в журнале.',local:'Данные и заметки сохраняются в этом браузере. Без регистрации.',reasons:{stop:'Стоп-лосс',target:'Тейк-профит',ambiguous:'Неопределённый порядок',manual:'Вручную',forced:'Смена или сброс графика',end:'Конец истории'}},
 uk:{title:'Особистий торговий журнал',description:'Статистика навчальних угод, графік балансу та розбір торгових помилок.',count:'Автозбереження',intro:'Закриті угоди з торгового тренажера потрапляють сюди автоматично. Аналізуйте свої рішення та результати.',empty:'Поки немає закритих угод у цій серії.',start:'Перейти до торгового тренажера',series:'Серія угод',current:'Поточна серія',archive:'Попередня серія',newSeries:'Почати нову серію',confirmSeries:'Почати нову серію? Попередні угоди й нотатки залишаться в архіві. Баланс навчального рахунку та відкриті позиції не зміняться.',confirm:'Почати',cancel:'Скасувати',seriesFailed:'Не вдалося почати нову серію. Спробуйте ще раз.',progress:'Закрито угод',balance:'Баланс серії',net:'Чистий результат',win:'Вінрейт',avgWin:'Середній прибуток',avgLoss:'Середній збиток',dd:'Макс. просідання балансу',chart:'Зміна балансу після закриття угод',history:'Історія угод',instrument:'Інструмент',allInstruments:'Усі інструменти',noMatches:'Немає угод за вибраними фільтрами.',all:'Усі',profitable:'Прибуткові',losing:'Збиткові',flat:'Нульові',date:'Дата закриття',side:'Напрямок',entry:'Вхід',exit:'Вихід',result:'Результат',fee:'Комісія',reason:'Закриття',review:'Розбір',followed:'План дотримано',violation:'Помилка в плані',unreviewed:'Не розібрано',note:'Що вдалося і що виправити?',save:'Зберегти розбір',saved:'Розбір збережено',unavailable:'Збереження в браузері недоступне.',export:'Завантажити CSV',info:'Статистика враховує лише угоди, записані в журнал; просідання розраховується за балансом закритих угод. Після скидання навчального рахунку попередні записи залишаються в журналі.',local:'Дані й нотатки зберігаються в цьому браузері. Без реєстрації.',reasons:{stop:'Стоп-лос',target:'Тейк-профіт',ambiguous:'Невизначений порядок',manual:'Вручну',forced:'Зміна або скидання графіка',end:'Кінець історії'}},
 en:{title:'Personal trading journal',description:'Practice trade statistics, balance chart and review of trading mistakes.',count:'Autosave',intro:'Closed trades from the trading simulator appear here automatically. Review your decisions and results.',empty:'No closed trades in this series yet.',start:'Go to the trading simulator',series:'Trade series',current:'Current series',archive:'Previous series',newSeries:'Start a new series',confirmSeries:'Start a new series? Previous trades and notes remain in the archive. Your practice account balance and open positions stay unchanged.',confirm:'Start',cancel:'Cancel',seriesFailed:'Could not start a new series. Please try again.',progress:'Closed trades',balance:'Series balance',net:'Net result',win:'Win rate',avgWin:'Average gain',avgLoss:'Average loss',dd:'Max. balance drawdown',chart:'Balance after each closed trade',history:'Trade history',instrument:'Instrument',allInstruments:'All instruments',noMatches:'No trades match the selected filters.',all:'All',profitable:'Winning',losing:'Losing',flat:'Breakeven',date:'Closed date',side:'Direction',entry:'Entry',exit:'Exit',result:'Result',fee:'Fee',reason:'Exit reason',review:'Review',followed:'Plan followed',violation:'Plan violation',unreviewed:'Not reviewed',note:'What worked and what should change?',save:'Save review',saved:'Review saved',unavailable:'Browser storage is unavailable.',export:'Download CSV',info:'Statistics cover only trades recorded in the journal; drawdown uses closed-trade balance. Previous records remain in the journal after resetting the practice account.',local:'Data and notes are saved in this browser. No registration.',reasons:{stop:'Stop-loss',target:'Take-profit',ambiguous:'Ambiguous order',manual:'Manual',forced:'Chart switch or reset',end:'End of history'}}
} as const;

@Component({selector:'app-trade-journal',standalone:true,templateUrl:'./trade-journal.component.html',styleUrl:'./trade-journal.component.scss'})
export class TradeJournalComponent implements OnDestroy {
 readonly openTrainer=output<MouseEvent>();readonly startSeries=input.required<()=>Promise<boolean>>();readonly confirmReset=signal(false);readonly resetting=signal(false);readonly resetFailed=signal(false);readonly lang=input.required<Lang>();readonly state=input.required<FreeState>();readonly ready=input(false);
 private readonly doc=inject(DOCUMENT);
 readonly mirror=signal<{journal:JournalTrade[];journalSeries:string;realizedNet:number}>({journal:[],journalSeries:'initial',realizedNet:0});
 private readonly moneyFormat=computed(()=>new Intl.NumberFormat(this.lang(),{minimumFractionDigits:2,maximumFractionDigits:2}));
 private readonly percentFormat=computed(()=>new Intl.NumberFormat(this.lang(),{maximumFractionDigits:2}));
 readonly initialized=signal(false);readonly unavailable=signal(false);readonly saved=signal(false);
 readonly selected=signal<string|null>(null);readonly filter=signal<'all'|'win'|'loss'|'flat'>('all');
 readonly instrumentFilter=signal('all');
 readonly instruments=computed(()=>Array.from(new Set(this.rows().map(r=>journalSymbol(r.caseId)))).sort());
 readonly activeInstrument=computed(()=>this.instruments().includes(this.instrumentFilter())?this.instrumentFilter():'all');
 readonly reviewing=signal<string|null>(null);readonly status=signal<Review['status']>('unreviewed');readonly note=signal('');
 readonly reviews=signal<Record<string,Review>>({});
 get t(){return COPY[this.lang()];}
 readonly current=computed(()=>this.ready()?this.state().journalSeries??'initial':this.mirror().journalSeries);
 readonly allRows=computed(()=>this.ready()?this.state().journal??[]:this.mirror().journal);
 readonly series=computed(()=>[this.current(),...Array.from(new Set(this.allRows().map(r=>r.series))).reverse().filter(s=>s!==this.current())]);
 readonly activeSeries=computed(()=>this.series().includes(this.selected()??'')?this.selected()!:this.current());
 readonly rows=computed(()=>this.allRows().filter(r=>r.series===this.activeSeries()));
 readonly canReset=computed(()=>this.allRows().some(r=>r.series===this.current()));
 readonly statistics=computed(()=>journalStats(this.rows()));
 readonly balance=computed(()=>this.rows().length?this.statistics().end:this.activeSeries()===this.current()?FREE_EQUITY+(this.ready()?this.state().realizedNet??0:this.mirror().realizedNet):null);
 readonly shown=computed(()=>[...this.rows()].filter(r=>(this.activeInstrument()==='all'||journalSymbol(r.caseId)===this.activeInstrument())&&(this.filter()==='all'||this.filter()==='win'&&r.net>0||this.filter()==='loss'&&r.net<0||this.filter()==='flat'&&r.net===0)).reverse());
 readonly breakdown=computed(()=>{const r=this.reviews(),rows=this.rows();let followed=0,violation=0;for(const x of rows){const status=r[this.key(x)]?.status;if(status==='followed')followed++;else if(status==='violation')violation++;}return {followed,violation,unreviewed:rows.length-followed-violation};});
 readonly chart=computed(()=>{const rows=this.rows();if(!rows.length)return null;const values=[rows[0].balanceBefore,...rows.map(r=>r.balanceAfter)],min=Math.min(...values),max=Math.max(...values),pad=Math.max((max-min)*.10,1),lo=min-pad,hi=max+pad;return {points:values.map((v,i)=>(12+i*576/(values.length-1)).toFixed(2)+','+(116-(v-lo)/(hi-lo)*104).toFixed(2)).join(' '),min,max,lo,hi,mid:(lo+hi)/2,count:rows.length};});
 private storageListener=(e:StorageEvent)=>{if(e.key===FREE_ANALYSIS_KEY||e.key===INTRADAY_STORAGE_KEY||e.key===null||e.key.startsWith(PREFIX))this.load(e.key);};
 constructor(){afterNextRender(()=>{this.load();this.doc.defaultView?.addEventListener('storage',this.storageListener);this.initialized.set(true);});}
 ngOnDestroy(){this.doc.defaultView?.removeEventListener('storage',this.storageListener);}
 private load(key:string|null=null){
  try{
   const store=this.doc.defaultView?.localStorage;if(!store)return;
   // Initialization/clear refresh everything. A simulator event updates the
   // journal mirror only; a review event reads only its own changed record.
   if(key===null||key===FREE_ANALYSIS_KEY||key===INTRADAY_STORAGE_KEY){
    const raw=JSON.parse(store.getItem(INTRADAY_STORAGE_KEY)??store.getItem(FREE_ANALYSIS_KEY)??store.getItem(LEGACY_FREE_ANALYSIS_KEY)??'{}');
    this.mirror.set({journal:parseJournal(raw.journal),journalSeries:typeof raw.journalSeries==='string'?raw.journalSeries:'initial',realizedNet:Number.isFinite(raw.realizedNet)?raw.realizedNet:0});
   }
   if(key===null)this.reviews.set(readJournalReviews(store));
   else if(key.startsWith(PREFIX))this.reviews.update(reviews=>updateJournalReview(store,key,reviews));
  }catch{this.unavailable.set(true);}
 }
 symbol=journalSymbol;
 key(r:JournalTrade){return encodeURIComponent(r.series)+':'+encodeURIComponent(r.id);}
 async newSeries(){
  if(this.resetting()||!this.canReset())return;
  this.resetting.set(true);this.resetFailed.set(false);
  try{if(await this.startSeries()()){this.selected.set(null);this.reviewing.set(null);this.filter.set('all');this.instrumentFilter.set('all');this.confirmReset.set(false);}else this.resetFailed.set(true);}
  catch{this.resetFailed.set(true);}finally{this.resetting.set(false);}
 }
 selectSeries(event:Event){this.selected.set((event.target as HTMLSelectElement).value);this.instrumentFilter.set('all');this.reviewing.set(null);}
 selectInstrumentFilter(event:Event){this.instrumentFilter.set((event.target as HTMLSelectElement).value);this.reviewing.set(null);}
 selectFilter(event:Event){this.filter.set((event.target as HTMLSelectElement).value as 'all'|'win'|'loss'|'flat');this.reviewing.set(null);}
 beginReview(row:JournalTrade){const key=this.key(row);if(this.reviewing()===key){this.reviewing.set(null);return;}const review=this.reviews()[key];this.reviewing.set(key);this.status.set(review?.status??'unreviewed');this.note.set(review?.note??'');this.saved.set(false);}
 reviewStatus(event:Event){this.status.set((event.target as HTMLSelectElement).value as Review['status']);this.saved.set(false);}
 reviewNote(event:Event){this.note.set((event.target as HTMLTextAreaElement).value.slice(0,1000));this.saved.set(false);}
 saveReview(row:JournalTrade){const key=this.key(row),value={status:this.status(),note:this.note()};this.reviews.update(r=>({...r,[key]:value}));try{this.doc.defaultView?.localStorage.setItem(PREFIX+key,JSON.stringify(value));this.saved.set(true);}catch{this.unavailable.set(true);}}
 money(n:number|null,signed=false){if(n===null)return '—';return (signed&&n>0?'+':'')+this.moneyFormat().format(n)+' USD';}
 percent(n:number|null){return n===null?'—':this.percentFormat().format(n)+'%';}
 exportCsv(){const view=this.doc.defaultView;if(!view)return;const esc=(v:unknown)=>{let str=String(v??'');if(typeof v==='string'&&/^[=+@\-\t\r]/.test(str))str="'"+str;return '"'+str.replace(/"/g,'""')+'"';};const data=[['id','symbol','entry_date','exit_date','side','entry','exit','net_usd','fees_usd','balance_usd','reason','review','note'],...this.rows().map(r=>[r.id,journalSymbol(r.caseId),r.entryDate,r.exitDate,r.side,r.entry,r.exit,r.net,r.fees,r.balanceAfter,r.reason,this.reviews()[this.key(r)]?.status??'unreviewed',this.reviews()[this.key(r)]?.note??''])].map(r=>r.map(esc).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));const a=this.doc.createElement('a');a.href=url;a.download='arapovtrade-journal.csv';a.click();view.setTimeout(()=>URL.revokeObjectURL(url),1000);}
}
