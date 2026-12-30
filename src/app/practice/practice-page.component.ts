import { ResearchLearningListComponent } from '../learning/research-learning-list.component';
import { LibraryArticleComponent } from '../library-article/library-article.component';
import { CommonModule } from '@angular/common';
import { Component, Inject, NgZone, OnDestroy, ViewChild, afterNextRender, computed, signal, DOCUMENT } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LearningLanguage, learningRoutes, LearningRoute, routeTokens, unitKey, courseChapterTitles } from '../learning/learning-routes.data';
import { LearningProgressService } from '../learning/learning-progress.service';
import type { PracticeTask } from './practice.data';
import type { SelfCheck } from './selfcheck.data';
import type { PracticeContent } from './practice-localized-content';
import { practiceValidation, selfValidation } from './practice-validation.data';
import { DealBuilderComponent } from '../deal-builder/deal-builder.component';
import { DEAL_BUILDER_PREVIEW } from '../deal-builder/deal-builder-preview.copy';
import { FreeAnalysisComponent } from './free-analysis/free-analysis.component';
import { practiceVisuals } from './practice-visuals.data';
import { materialPracticeGroups, type MaterialPracticeGroup, type MaterialPracticeLink } from './material-practice-catalog.data';
import {TradeJournalComponent} from './trade-journal/trade-journal.component';
import {JOURNAL_CARD_COPY} from './trade-journal/trade-journal.copy';
import {researchAi,researchBacktests,researchLab} from '../strategy-catalog/research-tiles.data';
import { PRACTICE_TILE_IDS, practiceReloadState, practiceScrollY, savePracticeView, endPracticeReload, restorePracticeReloadUrl, suppressPracticeReloadAnchor } from './practice-view-state';

export const PRACTICE_SLUG = 'trading-practice';
export const PRACTICE_KEY = 'arapov-practice-v1';
// Separate mutable answers, permanent credit and self-check marks so two
// tabs cannot overwrite each other's independent entries.
export const PRACTICE_FIELD_PREFIX=PRACTICE_KEY+':field:';
const choiceField=(id:string)=>PRACTICE_FIELD_PREFIX+'choice-v'+optionsVersion+':'+id;
const solvedField=(id:string)=>PRACTICE_FIELD_PREFIX+'solved:'+id;
const knownField=(id:string)=>PRACTICE_FIELD_PREFIX+'known:'+id;
const labels = {
 ru:{title:'Практикум по трейдингу',introLead:'Выполняйте учебные задания, анализируйте исторические графики биткоина и проверяйте торговые решения в тренажёрах. Закрытые учебные сделки сохраняются в торговом журнале.',introMore:'Что доступно в практикуме',intro:["Закрепляйте теорию в 100 тематических заданиях и тренажёрах, 50 заданиях и 64 вопросах самопроверки по десяти учебным маршрутам. В этих же маршрутах доступны 46 практических статей с исследованиями на исторических данных и 138 самостоятельными заданиями.", "В торговом тренажёре анализируйте исторические графики биткоина, размечайте уровни и открывайте учебные сделки. Закрытые учебные сделки автоматически сохраняются в торговом журнале в этом браузере, чтобы вы могли анализировать результаты и ошибки. В конструкторе сделки составьте собственный торговый план и проверьте его результат."],library:'Библиотека',routes:'Маршруты обучения',progress:'Мой прогресс',solved:'Практические задания',self:'Самопроверка',save:'Прогресс сохраняется автоматически. Без регистрации.',unavailable:'Сохранение в этом браузере недоступно.',route:'Выберите направление',back:'Вернуться к маршруту',active:'Учебный маршрут',task:'Практическое задание',question:'Вопрос самопроверки',choose:'Выберите один ответ',check:'Проверить ответ',retry:'Попробовать ещё раз',retrySolved:'Повторить без потери зачёта',correct:'Верно!',wrong:'Нужно повторить',answer:'Показать ответ и объяснение',theory:'Повторить теорию',archive:'Исторический разбор',original:'Оригинальная публикация на TradingView',frame:'Кадр из видео',chart:'График из публикации',illustration:'Дополнительный пример из теории. Числа могут отличаться от условия задания.',zoom:'Увеличить',video:'Видео по теме',chapter:'Открыть исходную главу курса',know:'Я знаю ответ',repeat:'Нужно повторить',prev:'Предыдущее',next:'Следующее',of:'из',example:'Учебная ситуация',source:'Исторический источник',done:'Изучено',finish:'Все задания раздела выполнены',empty:'Выберите другое направление.'},
 uk:{title:'Практикум з трейдингу',introLead:'Виконуйте навчальні завдання, аналізуйте історичні графіки біткоїна й перевіряйте торгові рішення у тренажерах. Закриті навчальні угоди зберігаються в торговому журналі.',introMore:'Що доступно в практикумі',intro:["Закріплюйте теорію за допомогою 100 тематичних завдань і тренажерів, 50 завдань і 64 запитань для самоперевірки за десятьма навчальними маршрутами. У цих маршрутах також є 46 практичних статей із дослідженнями на історичних даних і 138 самостійними завданнями.", "У торговому тренажері аналізуйте історичні графіки біткоїна, позначайте рівні та відкривайте навчальні угоди. Закриті навчальні угоди автоматично зберігаються в торговому журналі в цьому браузері, щоб ви могли аналізувати результати й помилки. У конструкторі угоди складіть власний торговий план і перевірте його результат."],library:'Бібліотека',routes:'Маршрути навчання',progress:'Мій прогрес',solved:'Практичні завдання',self:'Самоперевірка',save:'Прогрес зберігається автоматично. Без реєстрації.',unavailable:'Збереження в цьому браузері недоступне.',route:'Оберіть напрямок',back:'Повернутися до маршруту',active:'Навчальний маршрут',task:'Практичне завдання',question:'Запитання самоперевірки',choose:'Оберіть одну відповідь',check:'Перевірити відповідь',retry:'Спробувати ще раз',retrySolved:'Повторити без втрати зарахування',correct:'Правильно!',wrong:'Потрібно повторити',answer:'Показати відповідь і пояснення',theory:'Повторити теорію',archive:'Історичний розбір',original:'Оригінальна публікація на TradingView',frame:'Кадр із відео',chart:'Графік із публікації',illustration:'Додатковий приклад із теорії. Числа можуть відрізнятися від умови завдання.',zoom:'Збільшити',video:'Відео за темою',chapter:'Відкрити розділ курсу',know:'Я знаю відповідь',repeat:'Потрібно повторити',prev:'Попереднє',next:'Наступне',of:'з',example:'Навчальна ситуація',source:'Історичне джерело',done:'Вивчено',finish:'Усі завдання розділу виконано',empty:'Оберіть інший напрямок.'},
 en:{title:'Trading Practice Workshop',introLead:'Complete practice exercises, analyse historical Bitcoin charts and test your trading decisions in the simulators. Closed practice trades are saved in the trading journal.',introMore:'What the workshop includes',intro:["Reinforce the theory with 100 topic-based exercises and trainers, plus 50 exercises and 64 self-check questions across ten learning routes. The routes also include 46 practical articles with historical backtests and 138 exercises to try on your own.", "In the trading simulator, analyse historical Bitcoin charts, mark levels and open practice trades. Closed practice trades are automatically saved in the trading journal in your browser, so you can review your results and mistakes. In the trade builder, create your own trading plan and check its outcome."],library:'Library',routes:'Learning routes',progress:'My progress',solved:'Practical exercises',self:'Self-check',save:'Progress is saved automatically. No registration.',unavailable:'Saving is unavailable in this browser.',route:'Choose a topic',back:'Return to route',active:'Learning route',task:'Practical exercise',question:'Self-check question',choose:'Choose one answer',check:'Check answer',retry:'Try again',retrySolved:'Retry without losing credit',correct:'Correct!',wrong:'Needs review',answer:'Show answer and explanation',theory:'Review the theory',archive:'Historical analysis',original:'Original TradingView publication',frame:'Video frame',chart:'Chart from publication',illustration:'Additional example from the lesson. Its figures may differ from those in the exercise.',zoom:'Enlarge',video:'Related video',chapter:'Open the course chapter',know:'I know the answer',repeat:'Needs review',prev:'Previous',next:'Next',of:'of',example:'Learning scenario',source:'Historical source',done:'Completed',finish:'All exercises in this section are completed',empty:'Choose another topic.'}
} as const;
const MANUAL={
 ru:{title:'Дорожная карта самостоятельного обучения',note:'Все сделки учебные, без реальных денег. Прогресс и журнал сохраняются в браузере без регистрации.',steps:[
  {id:'practice-material-catalog',title:'Закрепление теории',text:'100 интерактивных заданий и тренажёров по темам курса и статей. Они помогают лучше понять теорию и закрепить её на практике.'},
  {id:'practice-route-workshop',title:'Систематизация знаний',text:'50 практических заданий и 64 вопроса по десяти учебным маршрутам. Дополняйте их практическими статьями с бэктестами и самостоятельными заданиями по выбранной теме.'},
  {id:'practice-deal-builder',title:'Формирование торгового плана',text:'В пяти учебных ситуациях Вы учитесь анализировать график, выбирать точку входа, определять стоп-лосс, тейк-профит и рассчитывать риск до открытия сделки.'},
  {id:'practice-free-analysis',title:'Самостоятельная торговая практика',text:'30 исторических графиков BTC/USD и учебный счёт с балансом 10 000 USD. Вы самостоятельно анализируете рынок, открываете сделки и проверяете свою торговую систему на исторических данных.'},
  {id:'practice-trade-journal',title:'Серия сделок и анализ результатов',text:'Журнал автоматически сохраняет закрытые сделки из тренажёра. Серия из 40 сделок позволяет оценить винрейт, прибыль, убытки и просадку, выявить ошибки и понять, над чем нужно работать дальше.'}]},
 uk:{title:'Дорожня карта самостійного навчання',note:'Усі угоди навчальні, без реальних грошей. Прогрес і журнал зберігаються в браузері без реєстрації.',steps:[
  {id:'practice-material-catalog',title:'Закріплення теорії',text:'100 інтерактивних завдань і тренажерів за темами курсу та статей. Вони допомагають краще зрозуміти теорію й закріпити її на практиці.'},
  {id:'practice-route-workshop',title:'Систематизація знань',text:'50 практичних завдань і 64 запитання за десятьма навчальними маршрутами. Доповнюйте їх практичними статтями з бектестами й самостійними завданнями за обраною темою.'},
  {id:'practice-deal-builder',title:'Формування торгового плану',text:'У п’яти навчальних ситуаціях Ви вчитеся аналізувати графік, обирати точку входу, визначати стоп-лос, тейк-профіт і розраховувати ризик до відкриття угоди.'},
  {id:'practice-free-analysis',title:'Самостійна торгова практика',text:'30 історичних графіків BTC/USD і навчальний рахунок із балансом 10 000 USD. Ви самостійно аналізуєте ринок, відкриваєте угоди та перевіряєте свою торгову систему на історичних даних.'},
  {id:'practice-trade-journal',title:'Серія угод та аналіз результатів',text:'Журнал автоматично зберігає закриті угоди з тренажера. Серія з 40 угод дає змогу оцінити вінрейт, прибуток, збитки та просідання, виявити помилки й зрозуміти, над чим потрібно працювати далі.'}]},
 en:{title:'Roadmap for independent learning',note:'All trades are educational, without real money. Progress and the journal are saved in your browser without registration.',steps:[
  {id:'practice-material-catalog',title:'Reinforcing the theory',text:'100 interactive exercises and trainers based on the course and articles. They help you understand the theory and reinforce it through practice.'},
  {id:'practice-route-workshop',title:'Organising your knowledge',text:'50 practical exercises and 64 questions across ten learning routes. Explore the practical articles, compare backtests and try the exercises for your chosen topic.'},
  {id:'practice-deal-builder',title:'Building a trading plan',text:'In five educational scenarios, learn to analyse the chart, choose an entry, set a stop-loss and take-profit, and calculate risk before opening a trade.'},
  {id:'practice-free-analysis',title:'Independent trading practice',text:'30 historical BTC/USD charts and a practice account with a USD 10,000 balance. Analyse the market independently, open trades and test your trading system on historical data.'},
  {id:'practice-trade-journal',title:'A series of trades and performance review',text:'The journal automatically records closed trades from the simulator. A series of 40 trades helps you assess win rate, profits, losses and drawdown, identify mistakes and understand what to work on next.'}]}
} as const;

const catalogLabels = {
 ru:{title:'Практика из курса и статей',subtitle:'Интерактивные задания и тренажёры по темам обучения.',intro:'В разделе «Практика из курса и статей» собраны интерактивные задания и тренажёры по темам. Выберите интересующую тему и переходите непосредственно к практике.'},
 uk:{title:'Практика з курсу та статей',subtitle:'Інтерактивні завдання і тренажери за темами навчання.',intro:'У розділі «Практика з курсу та статей» зібрані інтерактивні завдання і тренажери за темами. Оберіть цікаву для вас тему й переходьте безпосередньо до практики.'},
 en:{title:'Practice from the course and articles',subtitle:'Interactive exercises and trainers by learning topic.',intro:'The “Practice from the course and articles” section brings together interactive exercises and trainers by topic. Choose a topic that interests you and go directly to the practice.'}
} as const;


const tileLabels = {
 ru:{materials:'заданий и тренажёров',routesTitle:'Практика по учебным маршрутам',routesDescription:'Задания и самопроверка по десяти направлениям',exercises:'заданий',questions:'вопроса',scenarios:'графиков',freeTitle:'Торговый тренажёр',freeDescription:'Исторические графики BTC, разметка графиков и сделки на учебном счёте.',dealTitle:'Конструктор сделки',dealDescription:'От анализа графика и выбора точки входа до расчёта риска и проверки результата.',dealScenarios:'учебных ситуаций'},
 uk:{materials:'завдань і тренажерів',routesTitle:'Практика за навчальними маршрутами',routesDescription:'Завдання й самоперевірка за десятьма напрямками',exercises:'завдань',questions:'запитання',scenarios:'графіків',freeTitle:'Торговий тренажер',freeDescription:'Історичні графіки BTC, розмітка графіків та угоди на навчальному рахунку.',dealTitle:'Конструктор угоди',dealDescription:'Від аналізу графіка й вибору точки входу до розрахунку ризику та перевірки результату.',dealScenarios:'навчальних ситуацій'},
 en:{materials:'exercises and trainers',routesTitle:'Practice by learning route',routesDescription:'Exercises and self-check across ten topics',exercises:'exercises',questions:'questions',scenarios:'charts',freeTitle:'Trading simulator',freeDescription:'Historical BTC charts, chart markup and trades in a practice account.',dealTitle:'Trade builder',dealDescription:'From chart analysis and choosing an entry point to calculating risk and checking the result.',dealScenarios:'practice scenarios'}
} as const;

const workshopFaq = {
 ru:{title:'Часто задаваемые вопросы',items:[
  {question:'С какого раздела начать новичку?',answer:'Начните с практики по маршрутам и выберите направление «С нуля до демосчёта». Если уже знакомы с основами, откройте практику из курса и статей и выберите нужную тему.'},
  {question:'Как сохраняется прогресс без регистрации?',answer:'Прогресс сохраняется в этом браузере автоматически. При возвращении с того же устройства и браузера выполненные задания доступны, если данные сайта не были очищены. Регистрация не нужна.'},
  {question:'Чем учебные схемы отличаются от исторических графиков?',answer:'Учебные схемы иллюстрируют конкретное правило на условных значениях. Исторические графики BTC/USD построены на дневных данных CoinLore. В торговом тренажёре можно нанести свою разметку и проверить идею, раскрывая последующие свечи. Все сделки учебные, без реальных денег.'}
 ]},
 uk:{title:'Часті запитання',items:[
  {question:'З якого розділу почати новачкові?',answer:'Почніть із практики за маршрутами та оберіть напрямок «З нуля до деморахунку». Якщо вже знайомі з основами, відкрийте практику з курсу та статей і оберіть потрібну тему.'},
  {question:'Як зберігається прогрес без реєстрації?',answer:'Прогрес автоматично зберігається в цьому браузері. Після повернення з того самого пристрою та браузера виконані завдання доступні, якщо дані сайту не було очищено. Реєстрація не потрібна.'},
  {question:'Чим навчальні схеми відрізняються від історичних графіків?',answer:'Навчальні схеми ілюструють конкретне правило на умовних значеннях. Історичні графіки BTC/USD побудовані за денними даними CoinLore. У торговому тренажері можна зробити власну розмітку та перевірити ідею, відкриваючи наступні свічки. Усі угоди навчальні, без реальних грошей.'}
 ]},
 en:{title:'Frequently asked questions',items:[
  {question:'Which section should a beginner start with?',answer:'Start with practice by learning route and choose the route from scratch to a demo account. If you know the basics, open the course and article practice and choose the topic you want to review.'},
  {question:'How is my progress saved without registration?',answer:'Progress is saved automatically in this browser. When you return on the same device and browser, completed exercises remain available if the site data has not been cleared. No registration is required.'},
  {question:'How do illustrative charts differ from historical charts?',answer:'Illustrative charts explain a specific rule using hypothetical values. Historical BTC/USD charts use daily CoinLore data. In the trading simulator, you can mark up the chart and test your idea as subsequent candles are revealed. All trades are educational and use no real money.'}
 ]}
} as const;

export interface PracticeState { choices: Record<string, number>; known: string[]; solved: string[]; }
const validPractice = new Map<string,(typeof practiceValidation)[number]>(practiceValidation.map(t=>[t.id,t]));
const validSelf = new Set<string>(selfValidation);
// Correct indices for retained tasks are stable. A previous wrong answer must
// not appear as a newly written alternative that the learner never selected.
const optionsVersion = 2;
const unchangedOptions = new Set([
  'begin-fill','begin-candle','market-spread','ind-sma','ind-atr','ind-vwap','sys-expectancy',
  'risk-size','risk-leverage','risk-averaging','crypto-dominance','crypto-funding','crypto-arb',
  'expect-copy','expect-withdrawal'
]);
export function parsePracticeState(raw: string|null): PracticeState {
  try {
    const saved = raw ? JSON.parse(raw) : {};
    const choices: Record<string, number> = {};
    for (const [id,value] of Object.entries(saved?.choices ?? {})) {
      const task = validPractice.get(id);
      if (!task || typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value >= task.optionCount) continue;
      if (saved.optionsVersion === optionsVersion || value === task.correct || unchangedOptions.has(id)) choices[id] = value;
    }
    const known = Array.isArray(saved?.known)
      ? [...new Set<string>(saved.known.filter((id:unknown): id is string => typeof id === 'string' && validSelf.has(id)))]
      : [];
    // Legacy v1 progress counted correct saved choices. Preserve that credit
    // separately from the learner's current (repeatable) attempt.
    const solved = new Set<string>(Array.isArray(saved?.solved)
      ? saved.solved.filter((id:unknown): id is string => typeof id === 'string' && validPractice.has(id))
      : []);
    for (const [id,value] of Object.entries(choices)) {
      if (value === validPractice.get(id)?.correct) solved.add(id);
    }
    return {choices,known,solved:[...solved]};
  } catch { return {choices:{},known:[],solved:[]}; }
}

export function readPracticeStorage(store:Pick<Storage,'getItem'>,pending:ReadonlyMap<string,string>=new Map()):PracticeState{
 const base=parsePracticeState(store.getItem(PRACTICE_KEY)),choices={...base.choices},solved=new Set(base.solved),known=new Set(base.known);
 const field=(key:string)=>pending.get(key)??store.getItem(key);
 for(const [id,task] of validPractice){
  const value=field(choiceField(id));
  if(value==='none')delete choices[id];
  else if(value!==null&&/^\d+$/.test(value)&&Number(value)<task.optionCount)choices[id]=Number(value);
  if(field(solvedField(id))==='1'||choices[id]===task.correct)solved.add(id);
 }
 for(const id of validSelf){const value=field(knownField(id));if(value==='1')known.add(id);else if(value==='0')known.delete(id);}
 return {choices:Object.fromEntries(Object.entries(choices).sort(([a],[b])=>a.localeCompare(b))),known:[...known].sort(),solved:[...solved].sort()};
}

// Order both tabs by the required lessons. A fragment locates the example
// within an article, while each course chapter is a separate learning unit.
function inRouteOrder<T>(route: LearningRoute, items: readonly T[], source: (item:T) => string): T[] {
  const lessons = new Map<string, T[]>();
  for (const item of items) {
    const [slug, anchor] = source(item).split('#');
    const key = unitKey(slug === 'freeeducation' ? '#' + anchor : slug);
    const list = lessons.get(key) ?? [];
    list.push(item);
    lessons.set(key, list);
  }
  return routeTokens(route).flatMap(token => lessons.get(unitKey(token)) ?? []);
}

function selfCheckSource(task: SelfCheck): string {
  return task.article ?? 'freeeducation#' + task.chapter;
}

@Component({
    selector: 'app-practice-page', imports: [CommonModule, RouterLink, LibraryArticleComponent, FreeAnalysisComponent, DealBuilderComponent, TradeJournalComponent, ResearchLearningListComponent], templateUrl: './practice-page.component.html', styleUrl: './practice-page.component.scss'
})
export class PracticePageComponent implements OnDestroy {
  get strategyLink(){return {ru:{prefix:'Правила входа и выхода разных торговых систем собраны в разделе ',title:'«Торговые стратегии в трейдинге»'},uk:{prefix:'Правила входу й виходу різних торгових систем зібрані в розділі ',title:'«Торгові стратегії в трейдингу»'},en:{prefix:'Entry and exit rules for different trading systems are collected in ',title:'Trading strategies'}}[this.lang];}
 readonly lang: LearningLanguage;
 readonly routes = learningRoutes;
 readonly materialGroups = materialPracticeGroups;
 readonly materialTotal = materialPracticeGroups.reduce((total,group)=>total+group.links.length,0);
 readonly visual = practiceVisuals;
 readonly selectedRoute = signal('beginner');
 readonly mode = signal<'practice'|'self'>('practice');
 readonly currentIndex = signal(0);
 readonly ready = signal(false);
 readonly dealOpened = signal(false);
 readonly journalOpened = signal(false);
 readonly persistent = signal(true);
 readonly state = signal<PracticeState>(parsePracticeState(null));
 readonly draft = signal<Record<string,number>>({});
 readonly totalPractice = practiceValidation.length;
 readonly totalSelf = selfValidation.length;
 readonly solved = computed(()=>this.state().solved.length);
 readonly known = computed(()=>this.state().known.length);
 readonly tasks:Record<string,PracticeTask[]>;
 readonly questions:Record<string,SelfCheck[]>;
 private hashListener?:()=>void;
 private storageListener?:(event:StorageEvent)=>void;
 private readonly pendingFields=new Map<string,string>();
 private stopViewState?:()=>void;
 private trainerAlignment?:AbortController;
 @ViewChild('freeAnalysis') private freeAnalysis?:FreeAnalysisComponent;
 constructor(route:ActivatedRoute,@Inject(DOCUMENT) private document:Document,private zone:NgZone,private learning:LearningProgressService){
   this.lang=route.snapshot.data['practiceLang'] as LearningLanguage;
   const content=route.snapshot.data['practiceContent'] as PracticeContent;
   if(content.lang!==this.lang) throw new Error('Workshop content locale mismatch');
   this.tasks=Object.fromEntries(learningRoutes.map(r=>[
     r.id,inRouteOrder(r,content.practice.filter(task=>task.route===r.id),task=>task.source)
   ]));
   this.questions=Object.fromEntries(learningRoutes.map(r=>[
     r.id,inRouteOrder(r,content.checks,selfCheckSource)
   ]));
   afterNextRender(()=>{
     const view=this.document.defaultView;if(!view)return;
     this.learning.init();
     this.load();
     this.hashListener=()=>this.zone.run(()=>this.syncHash());
     this.storageListener=event=>{
       if(event.key!==PRACTICE_KEY&&event.key!==null&&!event.key.startsWith(PRACTICE_FIELD_PREFIX))return;
       this.zone.run(()=>{
         if(event.key===null)this.pendingFields.clear();
         this.load();
         if(event.key!==null&&(event.key!==PRACTICE_KEY||event.newValue!==null))this.mirror();
       });
     };
     view.addEventListener('hashchange',this.hashListener);
     view.addEventListener('storage',this.storageListener);
     restorePracticeReloadUrl(this.document);
     this.syncHash(true);
     this.ready.set(true);
     this.installViewState();
     // A restored terminal can be open before its toggle is delivered.
     if((this.document.getElementById('practice-free-analysis') as HTMLDetailsElement|null)?.open)void this.freeAnalysis?.open();
     if((this.document.getElementById('practice-deal-builder') as HTMLDetailsElement|null)?.open)this.dealOpened.set(true);
     if((this.document.getElementById('practice-trade-journal') as HTMLDetailsElement|null)?.open)this.journalOpened.set(true);
   });
 }
 private installViewState(){
   const w=this.document.defaultView;if(!w)return;
   const doc=this.document,abort=new AbortController(),signal=abort.signal;
   const snapshot=practiceReloadState(doc);
   let restoring=!!snapshot,frame=0;
   const save=()=>{
     if(restoring||signal.aborted)return;
     const tile=PRACTICE_TILE_IDS.find(id=>(doc.getElementById(id) as HTMLDetailsElement|null)?.open)??null;
     const group=tile==='practice-material-catalog'?doc.querySelector<HTMLElement>('.practice-material-group[open]')?.dataset['catalogGroup']??null:null;
     const selfOpen=tile==='practice-route-workshop'&&this.mode()==='self'&&!!doc.querySelector('.practice-current-exercise .practice-feedback[open]');
     savePracticeView(doc,{hash:w.location.hash,y:practiceScrollY(doc),tile,group,route:this.selectedRoute(),mode:this.mode(),index:this.currentIndex(),selfOpen});
   };
   const scheduleSave=()=>{if(restoring||frame||signal.aborted)return;frame=w.requestAnimationFrame(()=>{frame=0;save();});};
   let resize:ResizeObserver|undefined;
   const timers:number[]=[];
   const finish=()=>{
     if(!restoring){endPracticeReload(doc);return;}
     restoring=false;resize?.disconnect();for(const timer of timers)w.clearTimeout(timer);
     endPracticeReload(doc);scheduleSave();
   };
   const align=()=>{
     if(!restoring||!snapshot||signal.aborted)return;
     if(w.location.hash!==snapshot.hash){finish();return;}
     const max=Math.max(0,doc.documentElement.scrollHeight-w.innerHeight);
     const y=Math.min(snapshot.y,max);
     if(Math.abs(w.scrollY-y)>1)w.scrollTo({top:y,behavior:'instant'});
   };
   if(snapshot){
     // Persisted explicit closure overrides the stale URL fragment, and restore
     // the route's exact mode/index before measuring its rendered height.
     for(const id of PRACTICE_TILE_IDS){const tile=doc.getElementById(id) as HTMLDetailsElement|null;if(tile)tile.open=id===snapshot.tile;}
     if(snapshot.tile==='practice-material-catalog'&&snapshot.group){
       const group=doc.getElementById(this.materialGroupFragment(snapshot.group)) as HTMLDetailsElement|null;if(group)group.open=true;
     }
     if(this.routes.some(r=>r.id===snapshot.route)){
       this.select(snapshot.route,false);this.mode.set(snapshot.mode);
       this.currentIndex.set(Math.min(snapshot.index,this.listLength(snapshot.route,snapshot.mode)-1));
       if(snapshot.tile==='practice-route-workshop'&&snapshot.mode==='self'&&snapshot.selfOpen===true){
         const q=this.questions[snapshot.route][snapshot.index];
         const feedback=q&&doc.getElementById('question-'+snapshot.route+'-'+q.id)?.querySelector<HTMLDetailsElement>('.practice-feedback');
         if(feedback)feedback.open=true;
       }
     }
     for(const type of ['wheel','touchstart','pointerdown','keydown','hashchange'])w.addEventListener(type,finish,{passive:true,signal});
     // Native Safari anchor positioning, fonts and lazy historical charts can
     // settle at different times. Re-align only while restoring, never after
     // the learner's first deliberate interaction.
     w.requestAnimationFrame(align);
     for(const delay of [0,80,220,500,1100,2200,3500])timers.push(w.setTimeout(()=>{align();if(delay===3500)finish();},delay));
     void doc.fonts?.ready.then(align);
     if(typeof ResizeObserver!=='undefined'){resize=new ResizeObserver(align);resize.observe(doc.body);}
   }else{
     // On the first refresh from an old release there may be no saved view.
     // Suppress initial programmatic fragment scroll, but let the native link
     // and scroll restoration do their normal job.
     timers.push(w.setTimeout(()=>endPracticeReload(doc),3500));
     scheduleSave();
   }
   w.addEventListener('scroll',scheduleSave,{passive:true,signal});
   w.addEventListener('pagehide',()=>{if(!restoring)save();},{signal});
   doc.addEventListener('toggle',scheduleSave,{capture:true,signal});
   this.stopViewState=()=>{if(!restoring)save();abort.abort();resize?.disconnect();for(const timer of timers)w.clearTimeout(timer);if(frame)w.cancelAnimationFrame(frame);endPracticeReload(doc);};
 }
 get t(){return labels[this.lang];}
 get catalog(){return catalogLabels[this.lang];}
 get tiles(){return tileLabels[this.lang];}
 get faq(){return workshopFaq[this.lang];}
 get researchLinks(){return [{id:'practice-signal-lab',title:researchLab[this.lang].title},{id:'practice-ai-trading',title:researchAi[this.lang].title},...researchBacktests[this.lang].map(c=>({id:'practice-'+c.mode+'-backtest',title:c.title}))];}
 researchQuery(){return this.document.defaultView?.location.search??'';}
 get manual(){return MANUAL[this.lang];}
 get journalCopy(){return JOURNAL_CARD_COPY[this.lang];}
 get dealPreview(){return DEAL_BUILDER_PREVIEW[this.lang];}
 get toolStatus(){return {ru:{loading:'Загрузка тренажёра…',error:'Не удалось загрузить инструмент. Обновите страницу и попробуйте ещё раз.'},uk:{loading:'Завантаження тренажера…',error:'Не вдалося завантажити інструмент. Оновіть сторінку та спробуйте ще раз.'},en:{loading:'Loading simulator…',error:'The tool could not load. Refresh the page and try again.'}}[this.lang];}
 goToPractice(id:string,event:MouseEvent){
   if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const view=this.document.defaultView;if(!view)return;
   event.preventDefault();
   if(view.location.hash!=='#'+id)view.history.pushState(view.history.state,'',view.location.pathname+view.location.search+'#'+id);
   this.syncHash();
   if(id==='practice-material-catalog'||id==='practice-route-workshop')view.requestAnimationFrame(()=>this.document.getElementById(id)?.scrollIntoView({block:'start',behavior:'instant'}));
 }
 openFreeAnalysisTile(event:Event,analysis:FreeAnalysisComponent){if((event.currentTarget as HTMLDetailsElement|null)?.open)analysis.open();}
 openToolTile(event:Event,tool:'deal'|'journal'){if((event.currentTarget as HTMLDetailsElement|null)?.open)(tool==='deal'?this.dealOpened:this.journalOpened).set(true);}
 private expandTile(id:string){const el=this.document.getElementById(id) as HTMLDetailsElement|null;if(el)el.open=true;}
 materialHref(link: MaterialPracticeLink){return '/'+this.lang+'/freestudying/'+link.slug+'#'+link.fragment;}
 materialGroupFragment(id:string){return 'practice-catalog-group-'+id;}
 rememberMaterialGroup(group:MaterialPracticeGroup,event:MouseEvent){
   this.rememberPracticeReturn(event,group.id);
 }
 rememberPracticeReturn(event:MouseEvent,group:string|null=null){
   if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
   const view=this.document.defaultView;
   if(!view)return;
   const route=this.selectedRoute(),mode=this.mode();
   const hash=group?'#'+this.materialGroupFragment(group):'#practice-topic-'+route;
   const practiceReturn=JSON.stringify({hash,y:practiceScrollY(this.document),tile:group?'practice-material-catalog':'practice-route-workshop',group,route,mode,index:this.currentIndex(),selfOpen:!group&&mode==='self'});
   view.history.replaceState({...view.history.state,practiceReturn},'',view.location.pathname+view.location.search+hash);
 }
 materialCount(group: MaterialPracticeGroup){
   const n=group.links.length, trainer=group.id==='trainers';
   if(this.lang==='en')return n+' '+(trainer?(n===1?'trainer':'trainers'):(n===1?'exercise':'exercises'));
   const last=n%10, teen=n%100>=11&&n%100<=14, index=teen?2:last===1?0:last>=2&&last<=4?1:2;
   const words=this.lang==='ru'?(trainer?['тренажёр','тренажёра','тренажёров']:['задание','задания','заданий']):(trainer?['тренажер','тренажери','тренажерів']:['завдання','завдання','завдань']);
   return n+' '+words[index];
 }
 get active(){return this.routes.find(r=>r.id===this.selectedRoute())??this.routes[0];}
 practiceDone(id:string){return this.tasks[id].filter(t=>this.state().solved.includes(t.id)).length;}
 selfDone(id:string){return this.questions[id].filter(t=>this.state().known.includes(t.id)).length;}
 private load(){try{const store=this.document.defaultView?.localStorage;if(store)this.state.set(readPracticeStorage(store,this.pendingFields));}catch{this.persistent.set(false);}}
 private mirror(){try{const store=this.document.defaultView?.localStorage;if(!store)return;const raw=JSON.stringify({...this.state(),optionsVersion});if(store.getItem(PRACTICE_KEY)!==raw)store.setItem(PRACTICE_KEY,raw);}catch{this.persistent.set(false);}}
 private saveFields(fields:Record<string,string>,state:PracticeState){
   this.state.set(state);for(const [key,value]of Object.entries(fields))this.pendingFields.set(key,value);
   try{
     const store=this.document.defaultView?.localStorage;if(!store)throw new Error('Storage unavailable');
     for(const [key,value]of this.pendingFields){store.setItem(key,value);this.pendingFields.delete(key);}
     this.state.set(readPracticeStorage(store));this.persistent.set(true);this.mirror();
   }catch{this.persistent.set(false);}
 }
 private syncHash(initial=false){
   const view=this.document.defaultView;const hash=view?.location.hash??'';
   // These anchors reveal a catalogue or the simulator rather than choosing
   // another route. A same-page visit must keep the current exercise and mode.
   const group=this.materialGroups.find(item=>hash==='#'+this.materialGroupFragment(item.id));
   if(hash==='#practice-material-catalog'||group){
     const catalogue=this.document.getElementById('practice-material-catalog') as HTMLDetailsElement|null;
     if(catalogue)catalogue.open=true;
     if(group){
       const detail=this.document.getElementById(this.materialGroupFragment(group.id)) as HTMLDetailsElement|null;
       if(detail)detail.open=true;
     }
     if(!initial)return;
   }
   const trainer=hash==='#practice-free-analysis'||hash==='#practice-replay-workshop'||hash==='#historical-replay'||this.routes.some(r=>hash==='#replay-route-'+r.id);
   if(this.researchLinks.some(item=>'#'+item.id===hash)&&/\/trading-practice\/?$/.test(view?.location.pathname??'')&&view){view.location.replace('/'+this.lang+'/freestudying/trading-strategies'+view.location.search+hash);return;}
   const builder=hash==='#practice-deal-builder',journal=hash==='#practice-trade-journal';
   if(trainer||builder||journal){
     const tile=journal?'practice-trade-journal':builder?'practice-deal-builder':'practice-free-analysis';
     // On an actual reload, let the saved view restore either an explicitly
     // closed lazy tool or its open state before requesting the module.
     this.expandTile(tile);
     if(!suppressPracticeReloadAnchor(this.document,hash.slice(1)))this.alignTrainer(hash,tile);
     if(!initial)return;
   }
   else{this.trainerAlignment?.abort();if(hash==='#practice-route-workshop'||hash.startsWith('#practice-route-')||hash.startsWith('#practice-topic-'))this.expandTile('practice-route-workshop');}
   // Legacy route-specific replay bookmarks now open the same unrestricted demo.
   const id=trainer||builder||journal?'':hash.replace(/^#practice-(?:route|topic)-/,'');
   const route=this.routes.find(r=>r.id===id)??this.routes.find(r=>r.id===this.learning.active())??this.routes[0];
   this.select(route.id,false);
 }
 /** Legacy and canonical links share the terminal. Align while lazy content
  * settles, never during a reload or after a reader's deliberate scroll. */
 private alignTrainer(hash:string,tileId='practice-free-analysis'){
   const view=this.document.defaultView;if(!view)return;this.trainerAlignment?.abort();
   const cancel=this.trainerAlignment=new AbortController(),stop=()=>cancel.abort();
   for(const type of ['wheel','touchstart','pointerdown','keydown','hashchange'])view.addEventListener(type,stop,{passive:true,signal:cancel.signal});
   const align=()=>{if(cancel.signal.aborted||view.location.hash!==hash)return;const tile=this.document.getElementById(tileId) as HTMLDetailsElement|null;if(!tile?.open)return;const delta=tile.getBoundingClientRect().top-95;if(Math.abs(delta)>2)view.scrollTo({top:Math.max(0,view.scrollY+delta),behavior:'instant'});};
   for(const delay of [0,80,220,500,1100,2200]){const timer=view.setTimeout(()=>{align();if(delay===2200)stop();},delay);cancel.signal.addEventListener('abort',()=>view.clearTimeout(timer),{once:true});}
   void this.document.fonts?.ready.then(align);
 }
 select(id: string, changeHash = true) {
   if (!this.routes.some(r => r.id === id)) return;
   this.learning.choose(id);
   this.selectedRoute.set(id);
   this.mode.set('practice');
   this.currentIndex.set(this.firstIncomplete(id,'practice'));
   const view = this.document.defaultView;
   if (changeHash && view) view.history.replaceState(view.history.state,'',view.location.pathname+view.location.search+'#practice-topic-'+id);
 }
 chooseRoute(route:LearningRoute,event:MouseEvent){if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;event.preventDefault();this.select(route.id);const view=this.document.defaultView;view?.requestAnimationFrame(()=>{const el=this.document.getElementById('practice-topic-'+route.id);if(el&&el.getBoundingClientRect().top>view.innerHeight*.8)view.scrollTo({top:Math.max(0,view.scrollY+el.getBoundingClientRect().top-70),behavior:view.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});}
 firstIncomplete(id:string,kind:'practice'|'self'){const list=kind==='practice'?this.tasks[id]:this.questions[id];const index=list.findIndex(t=>kind==='practice'?!this.state().solved.includes(t.id):!this.state().known.includes(t.id));return Math.max(0,index);}
 switchMode(kind:'practice'|'self'){this.mode.set(kind);this.currentIndex.set(this.firstIncomplete(this.selectedRoute(),kind));}
 isVisible(id:string,kind:'practice'|'self',index:number){return !this.ready()||(this.selectedRoute()===id&&this.mode()===kind&&this.currentIndex()===index);}
 listLength(id:string,kind:'practice'|'self'){return kind==='practice'?this.tasks[id].length:this.questions[id].length;}
 step(change:number){this.currentIndex.update(i=>Math.max(0,Math.min(this.listLength(this.selectedRoute(),this.mode())-1,i+change)));const view=this.document.defaultView;view?.requestAnimationFrame(()=>{const el=this.document.querySelector<HTMLElement>('.practice-current-route .practice-stage');if(el&&el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start',behavior:view.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});}
 answer(task:PracticeTask){return this.state().choices[task.id];}
 selected(task:PracticeTask){return this.answer(task)??this.draft()[task.id];}
 chooseOption(task:PracticeTask,i:number){if(this.answer(task)===undefined)this.draft.update(d=>({...d,[task.id]:i}));}
 hasCredit(task:PracticeTask){return this.state().solved.includes(task.id);}
 check(task:PracticeTask){
   const i=this.draft()[task.id];if(i===undefined||this.answer(task)!==undefined)return;
   const solved=new Set(this.state().solved);if(i===task.correct)solved.add(task.id);
   const fields:Record<string,string>={};if(solved.has(task.id))fields[solvedField(task.id)]='1';fields[choiceField(task.id)]=String(i);
   this.saveFields(fields,{choices:{...this.state().choices,[task.id]:i},known:this.state().known,solved:[...solved]});
 }
 retry(task:PracticeTask){
   const choices={...this.state().choices};delete choices[task.id];
   this.draft.update(d=>{const next={...d};delete next[task.id];return next});
   const fields:Record<string,string>={};if(this.hasCredit(task))fields[solvedField(task.id)]='1';fields[choiceField(task.id)]='none';
   this.saveFields(fields,{...this.state(),choices});
 }
 markSelf(task:SelfCheck,known:boolean){
   const next=new Set(this.state().known);if(known)next.add(task.id);else next.delete(task.id);
   this.saveFields({[knownField(task.id)]:known?'1':'0'},{...this.state(),known:[...next]});
 }
 theoryHref(task: PracticeTask | SelfCheck) {
   return '/' + this.lang + '/freestudying/' + ('source' in task ? task.source : selfCheckSource(task));
 }
 returnHref(id:string){return '/'+this.lang+'/freestudying/library-knowledge-map#learning-route-'+id;}
 routeHref(id:string){return '/'+this.lang+'/freestudying/'+PRACTICE_SLUG+'#practice-topic-'+id;}
 archiveHref(id:string){return '/'+this.lang+'/freestudying/arapov-tradingview-ideas-6-years#idea-'+id;}
 chapterTitle(task: SelfCheck) {
   return (task.title ?? courseChapterTitles[task.chapter])[this.lang];
 }
 timestamp(sec:number){return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}
 videoTimestamp(url:string){const seconds=Number(new URL(url).searchParams.get('t')?.replace(/s$/,''));return this.timestamp(seconds);}
 ngOnDestroy(){this.trainerAlignment?.abort();this.stopViewState?.();const view=this.document.defaultView;if(this.hashListener)view?.removeEventListener('hashchange',this.hashListener);if(this.storageListener)view?.removeEventListener('storage',this.storageListener);}
}
