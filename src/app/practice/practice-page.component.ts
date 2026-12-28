import { practiceToolIntent, type PracticeToolIntent } from './practice-deep-link';
import { LibraryArticleComponent } from '../library-article/library-article.component';
import { CommonModule } from '@angular/common';
import { Component, Inject, NgZone, OnDestroy, ViewChild, afterNextRender, computed, signal, DOCUMENT } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LearningLanguage, learningRoutes, LearningRoute, routeTokens, unitKey, courseChapterTitles } from '../learning/learning-routes.data';
import { LearningProgressService } from '../learning/learning-progress.service';
import { PracticeTask, practiceTasks } from './practice.data';
import { selfChecks, SelfCheck } from './selfcheck.data';
import { DealBuilderComponent } from '../deal-builder/deal-builder.component';
import { FreeAnalysisComponent } from './free-analysis/free-analysis.component';
import { practiceVisuals } from './practice-visuals.data';
import { materialPracticeGroups, type MaterialPracticeGroup, type MaterialPracticeLink } from './material-practice-catalog.data';
import {STUDY} from './bot-backtest/bot-backtest.study';
import { PRACTICE_TILE_IDS, practiceReloadState, practiceScrollY, savePracticeView, endPracticeReload, restorePracticeReloadUrl, suppressPracticeReloadAnchor } from './practice-view-state';

export const PRACTICE_SLUG = 'trading-practice';
export const PRACTICE_KEY = 'arapov-practice-v1';
const labels = {
 ru:{title:'Практикум по трейдингу',intro:["Закрепляйте теорию в 100 тематических заданиях и тренажёрах из курса и статей, 50 практических заданиях и 64 вопросах самопроверки по десяти учебным маршрутам.", "В торговом тренажёре анализируйте исторические графики биткоина, размечайте уровни и открывайте учебные сделки. В конструкторе сделки составьте собственный торговый план и проверьте его результат.", "В лаборатории сигналов исследуйте точность направления 15 индикаторов и 9 комбинаций, изучайте решения ИИ. Бэктесты торговых ботов, сделок ИИ, усреднения и мартингейла показывают, как стратегии отрабатывали на исторических данных BTC."],library:'Библиотека',routes:'Маршруты обучения',progress:'Мой прогресс',solved:'Практические задания',self:'Самопроверка',save:'Прогресс сохраняется автоматически. Без регистрации.',unavailable:'Сохранение в этом браузере недоступно.',route:'Выберите направление',back:'Вернуться к маршруту',active:'Учебный маршрут',task:'Практическое задание',question:'Вопрос самопроверки',choose:'Выберите один ответ',check:'Проверить ответ',retry:'Попробовать ещё раз',retrySolved:'Повторить без потери зачёта',correct:'Верно!',wrong:'Нужно повторить',answer:'Показать ответ и объяснение',theory:'Повторить теорию',archive:'Исторический разбор',original:'Оригинальная публикация на TradingView',frame:'Кадр из видео',chart:'График из публикации',illustration:'Дополнительный пример из теории. Числа могут отличаться от условия задания.',zoom:'Увеличить',video:'Видео по теме',chapter:'Открыть исходную главу курса',know:'Я знаю ответ',repeat:'Нужно повторить',prev:'Предыдущее',next:'Следующее',of:'из',example:'Учебная ситуация',source:'Исторический источник',done:'Изучено',finish:'Все задания раздела выполнены',empty:'Выберите другое направление.'},
 uk:{title:'Практикум з трейдингу',intro:["Закріплюйте теорію у 100 тематичних завданнях і тренажерах із курсу та статей, 50 практичних завданнях і 64 запитаннях для самоперевірки за десятьма навчальними маршрутами.", "У торговому тренажері аналізуйте історичні графіки біткоїна, позначайте рівні та відкривайте навчальні угоди. У конструкторі угоди складіть власний торговий план і перевірте його результат.", "У лабораторії сигналів досліджуйте точність напрямку 15 індикаторів і 9 комбінацій, вивчайте рішення ШІ. Бектести торгових ботів, угод ШІ, усереднення й мартингейлу показують, як стратегії спрацьовували на історичних даних BTC."],library:'Бібліотека',routes:'Маршрути навчання',progress:'Мій прогрес',solved:'Практичні завдання',self:'Самоперевірка',save:'Прогрес зберігається автоматично. Без реєстрації.',unavailable:'Збереження в цьому браузері недоступне.',route:'Оберіть напрямок',back:'Повернутися до маршруту',active:'Навчальний маршрут',task:'Практичне завдання',question:'Запитання самоперевірки',choose:'Оберіть одну відповідь',check:'Перевірити відповідь',retry:'Спробувати ще раз',retrySolved:'Повторити без втрати зарахування',correct:'Правильно!',wrong:'Потрібно повторити',answer:'Показати відповідь і пояснення',theory:'Повторити теорію',archive:'Історичний розбір',original:'Оригінальна публікація на TradingView',frame:'Кадр із відео',chart:'Графік із публікації',illustration:'Додатковий приклад із теорії. Числа можуть відрізнятися від умови завдання.',zoom:'Збільшити',video:'Відео за темою',chapter:'Відкрити розділ курсу',know:'Я знаю відповідь',repeat:'Потрібно повторити',prev:'Попереднє',next:'Наступне',of:'з',example:'Навчальна ситуація',source:'Історичне джерело',done:'Вивчено',finish:'Усі завдання розділу виконано',empty:'Оберіть інший напрямок.'},
 en:{title:'Trading Practice Workshop',intro:["Reinforce the theory with 100 topic-based exercises and trainers from the course and articles, 50 practical exercises, and 64 self-check questions across ten learning routes.", "In the trading simulator, analyse historical Bitcoin charts, mark levels and open practice trades. In the trade builder, create your own trading plan and check its outcome.", "In the signal laboratory, investigate the directional accuracy of 15 indicators and 9 combinations, and explore AI decisions. Backtests of trading bots, AI trades, averaging and Martingale show how strategies performed on historical BTC data."],library:'Library',routes:'Learning routes',progress:'My progress',solved:'Practical exercises',self:'Self-check',save:'Progress is saved automatically. No registration.',unavailable:'Saving is unavailable in this browser.',route:'Choose a topic',back:'Return to route',active:'Learning route',task:'Practical exercise',question:'Self-check question',choose:'Choose one answer',check:'Check answer',retry:'Try again',retrySolved:'Retry without losing credit',correct:'Correct!',wrong:'Needs review',answer:'Show answer and explanation',theory:'Review the theory',archive:'Historical analysis',original:'Original TradingView publication',frame:'Video frame',chart:'Chart from publication',illustration:'Additional example from the lesson. Its figures may differ from those in the exercise.',zoom:'Enlarge',video:'Related video',chapter:'Open the course chapter',know:'I know the answer',repeat:'Needs review',prev:'Previous',next:'Next',of:'of',example:'Learning scenario',source:'Historical source',done:'Completed',finish:'All exercises in this section are completed',empty:'Choose another topic.'}
} as const;
const catalogLabels = {
 ru:{title:'Практика из курса и статей',subtitle:'Интерактивные задания и тренажёры по темам обучения.',intro:'В разделе «Практика из курса и статей» собраны интерактивные задания и тренажёры по темам. Выберите интересующую тему и переходите непосредственно к практике.'},
 uk:{title:'Практика з курсу та статей',subtitle:'Інтерактивні завдання і тренажери за темами навчання.',intro:'У розділі «Практика з курсу та статей» зібрані інтерактивні завдання і тренажери за темами. Оберіть цікаву для вас тему й переходьте безпосередньо до практики.'},
 en:{title:'Practice from the course and articles',subtitle:'Interactive exercises and trainers by learning topic.',intro:'The “Practice from the course and articles” section brings together interactive exercises and trainers by topic. Choose a topic that interests you and go directly to the practice.'}
} as const;


const backtestTiles={
 ru:[{mode:'bot',title:'Бэктест торговых ботов и сделок ИИ',description:'От сигналов индикаторов и решений ИИ до закрытия сделок на BTC.',count:'24 правила · 47 решений ИИ',icon:'arrows'},{mode:'averaging',title:'Бэктест усреднения и мартингейла',description:'Проверьте усреднение фиксированной суммой и увеличение позиции после убытка.',count:'2 модели · 365 свечей',icon:'sliders'}],
 uk:[{mode:'bot',title:'Бектест торгових ботів і угод ШІ',description:'Від сигналів індикаторів і рішень ШІ до закриття угод на BTC.',count:'24 правила · 47 рішень ШІ',icon:'arrows'},{mode:'averaging',title:'Бектест усереднення та мартингейлу',description:'Перевірте усереднення фіксованою сумою й збільшення позиції після збитку.',count:'2 моделі · 365 свічок',icon:'sliders'}],
 en:[{mode:'bot',title:'Backtest of trading bots and AI trades',description:'From indicator signals and AI decisions to closing trades on BTC.',count:'24 rules · 47 AI decisions',icon:'arrows'},{mode:'averaging',title:'Averaging and Martingale backtest',description:'Test fixed-amount averaging and increasing the next position after a loss.',count:'2 models · 365 candles',icon:'sliders'}]
} as const;
const BACKTEST_IDS=['practice-bot-backtest','practice-averaging-backtest'] as const;
type BacktestMode='bot'|'averaging';
const tileLabels = {
 ru:{materials:'заданий и тренажёров',routesTitle:'Практика по учебным маршрутам',routesDescription:'Задания и самопроверка по десяти направлениям',exercises:'заданий',questions:'вопроса',scenarios:'графиков',freeTitle:'Торговый тренажёр',freeDescription:'Исторические графики BTC, разметка графиков и сделки на учебном счёте.',dealTitle:'Конструктор сделки',dealDescription:'От анализа графика и выбора точки входа до расчёта риска и проверки результата.',dealScenarios:'учебных ситуаций',labTitle:'Лаборатория сигналов индикаторов',labDescription:'Историческая проверка отдельных и комбинированных сигналов на BTC/USD.',labCount:'15 индикаторов · 9 комбинаций',aiTitle:'Трейдинг с ИИ',aiDescription:'Проверьте точность направления, выбранного ИИ, на исторических графиках BTC/USD.',aiCount:'47 реальных решений ИИ'},
 uk:{materials:'завдань і тренажерів',routesTitle:'Практика за навчальними маршрутами',routesDescription:'Завдання й самоперевірка за десятьма напрямками',exercises:'завдань',questions:'запитання',scenarios:'графіків',freeTitle:'Торговий тренажер',freeDescription:'Історичні графіки BTC, розмітка графіків та угоди на навчальному рахунку.',dealTitle:'Конструктор угоди',dealDescription:'Від аналізу графіка й вибору точки входу до розрахунку ризику та перевірки результату.',dealScenarios:'навчальних ситуацій',labTitle:'Лабораторія сигналів індикаторів',labDescription:'Історична перевірка окремих і комбінованих сигналів на BTC/USD.',labCount:'15 індикаторів · 9 комбінацій',aiTitle:'Трейдинг зі ШІ',aiDescription:'Перевірте точність напрямку, обраного ШІ, на історичних графіках BTC/USD.',aiCount:'47 реальних рішень ШІ'},
 en:{materials:'exercises and trainers',routesTitle:'Practice by learning route',routesDescription:'Exercises and self-check across ten topics',exercises:'exercises',questions:'questions',scenarios:'charts',freeTitle:'Trading simulator',freeDescription:'Historical BTC charts, chart markup and trades in a practice account.',dealTitle:'Trade builder',dealDescription:'From chart analysis and choosing an entry point to calculating risk and checking the result.',dealScenarios:'practice scenarios',labTitle:'Indicator signal lab',labDescription:'Historical evaluation of individual and combined signals on BTC/USD.',labCount:'15 indicators · 9 combinations',aiTitle:'AI Trading',aiDescription:'Check the accuracy of AI-selected directions on historical BTC/USD charts.',aiCount:'47 actual AI decisions'}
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
const validPractice = new Map(practiceTasks.map(t=>[t.id,t]));
const validSelf = new Set(selfChecks.map(t=>t.id));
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
      if (!task || typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value >= task.options.length) continue;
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
    selector: 'app-practice-page', imports: [CommonModule, RouterLink, LibraryArticleComponent, FreeAnalysisComponent, DealBuilderComponent], templateUrl: './practice-page.component.html', styleUrl: './practice-page.component.scss'
})
export class PracticePageComponent implements OnDestroy {
  get strategyLink(){return {ru:{prefix:'Правила входа и выхода собраны в разделе ',title:'«Торговые стратегии в трейдинге»'},uk:{prefix:'Правила входу й виходу зібрані в розділі ',title:'«Торгові стратегії в трейдингу»'},en:{prefix:'Explore the entry and exit rules in ',title:'Trading strategies'}}[this.lang];}
 readonly lang: LearningLanguage;
 readonly routes = learningRoutes;
 readonly materialGroups = materialPracticeGroups;
 readonly materialTotal = materialPracticeGroups.reduce((total,group)=>total+group.links.length,0);
 readonly visual = practiceVisuals;
 readonly selectedRoute = signal('beginner');
 readonly mode = signal<'practice'|'self'>('practice');
 readonly currentIndex = signal(0);
 readonly ready = signal(false);
 readonly persistent = signal(true);
 readonly state = signal<PracticeState>(parsePracticeState(null));
 readonly draft = signal<Record<string,number>>({});
 readonly totalPractice = practiceTasks.length;
 readonly totalSelf = selfChecks.length;
 readonly solved = computed(()=>this.state().solved.length);
 readonly known = computed(()=>this.state().known.length);
 readonly tasks = Object.fromEntries(learningRoutes.map(route => [
   route.id, inRouteOrder(route, practiceTasks.filter(task => task.route === route.id), task => task.source)
 ]));
 readonly questions = Object.fromEntries(learningRoutes.map(route => [
   route.id, inRouteOrder(route, selfChecks, selfCheckSource)
 ]));
 private hashListener?:()=>void;
 private storageListener?:(event:StorageEvent)=>void;
 private stopViewState?:()=>void;
 private trainerAlignment?:AbortController;
 private catalogueIntent:PracticeToolIntent|null=null;
 @ViewChild('freeAnalysis') private freeAnalysis?:FreeAnalysisComponent;
 constructor(route:ActivatedRoute,@Inject(DOCUMENT) private document:Document,private zone:NgZone,private learning:LearningProgressService){
   this.lang=route.snapshot.data['practiceLang'] as LearningLanguage;
   afterNextRender(()=>{
     const view=this.document.defaultView;if(!view)return;
     this.learning.init();
     this.load();
     this.hashListener=()=>this.zone.run(()=>this.syncHash());
     this.storageListener=event=>{if(event.key===PRACTICE_KEY||event.key===null)this.zone.run(()=>this.load());};
     view.addEventListener('hashchange',this.hashListener);
     view.addEventListener('storage',this.storageListener);
     restorePracticeReloadUrl(this.document);
     this.syncHash(true);
     this.ready.set(true);
     this.installViewState();
     // A restored terminal can be open before its toggle is delivered.
     if((this.document.getElementById('practice-free-analysis') as HTMLDetailsElement|null)?.open)void this.freeAnalysis?.open();
   });
 }
 private installViewState(){
   const w=this.document.defaultView;if(!w)return;
   const doc=this.document,abort=new AbortController(),signal=abort.signal;
   const snapshot=practiceReloadState(doc);
   const labKey='arapov-practice-lab-view-v1:'+w.location.pathname+w.location.search;
   const aiKey='arapov-practice-ai-view-v1:'+w.location.pathname+w.location.search;
   const labTile=doc.getElementById('practice-signal-lab') as HTMLDetailsElement|null;
   const aiTile=doc.getElementById('practice-ai-trading') as HTMLDetailsElement|null;
   const backtestTiles=BACKTEST_IDS.map(id=>({id,key:'arapov-practice-'+id+'-view-v1:'+w.location.pathname+w.location.search,tile:doc.getElementById(id) as HTMLDetailsElement|null}));
   const savedTool=(key:string)=>{try{const v=JSON.parse(w.sessionStorage.getItem(key)??'null');return v?.hash===w.location.hash&&typeof v.open==='boolean'?v.open:null;}catch{return null;}};
   let restoring=!!snapshot,frame=0;
   const save=()=>{
     if(restoring||signal.aborted)return;
     const tile=PRACTICE_TILE_IDS.find(id=>(doc.getElementById(id) as HTMLDetailsElement|null)?.open)??null;
     const group=tile==='practice-material-catalog'?doc.querySelector<HTMLElement>('.practice-material-group[open]')?.dataset['catalogGroup']??null:null;
     savePracticeView(doc,{hash:w.location.hash,y:practiceScrollY(doc),tile,group,route:this.selectedRoute(),mode:this.mode(),index:this.currentIndex()});
     try{w.sessionStorage.setItem(labKey,JSON.stringify({hash:w.location.hash,open:!!labTile?.open}));w.sessionStorage.setItem(aiKey,JSON.stringify({hash:w.location.hash,open:!!aiTile?.open}));for(const b of backtestTiles)w.sessionStorage.setItem(b.key,JSON.stringify({hash:w.location.hash,open:!!b.tile?.open}));}catch{}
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
     if(labTile){labTile.open=snapshot.tile===null&&(savedTool(labKey)??w.location.hash==='#practice-signal-lab');if(labTile.open)this.mountSignalLab();}
     if(aiTile){aiTile.open=snapshot.tile===null&&(savedTool(aiKey)??w.location.hash==='#practice-ai-trading');if(aiTile.open)this.mountAiTrading();}
     for(const b of backtestTiles){if(b.tile){b.tile.open=snapshot.tile===null&&(savedTool(b.key)??w.location.hash==='#'+b.id);if(b.tile.open)this.mountBacktest(b.id);}}
     if(snapshot.tile==='practice-material-catalog'&&snapshot.group){
       const group=doc.getElementById(this.materialGroupFragment(snapshot.group)) as HTMLDetailsElement|null;if(group)group.open=true;
     }
     if(this.routes.some(r=>r.id===snapshot.route)){
       this.select(snapshot.route,false);this.mode.set(snapshot.mode);
       this.currentIndex.set(Math.min(snapshot.index,this.listLength(snapshot.route,snapshot.mode)-1));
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
 get backtests(){return backtestTiles[this.lang];}
 get study(){return STUDY[this.lang];}
 openFreeAnalysisTile(event:Event,analysis:FreeAnalysisComponent){if((event.currentTarget as HTMLDetailsElement|null)?.open)analysis.open();}
 openSignalLab(event:Event){if((event.currentTarget as HTMLDetailsElement|null)?.open)this.mountSignalLab();}
 private mountSignalLab(){
   const host=this.document.getElementById('signal-lab-host');if(!host||!this.document.defaultView)return;
   let lab=host.querySelector('app-signal-lab');const fresh=!lab;if(!lab)lab=this.document.createElement('app-signal-lab');
   if(lab.getAttribute('lang')!==this.lang)lab.setAttribute('lang',this.lang);
   this.applyCatalogueIntent(lab,'practice-signal-lab');if(fresh)host.appendChild(lab);
   if(!this.document.getElementById('signal-lab-module')){
     const script=this.document.createElement('script');script.id='signal-lab-module';script.type='module';script.src='/assets/signal-lab/lab.js';
     script.onerror=()=>script.remove();this.document.head.appendChild(script);
   }
 }
 openAiTrading(event:Event){if((event.currentTarget as HTMLDetailsElement|null)?.open)this.mountAiTrading();}
 private mountAiTrading(){
   const host=this.document.getElementById('ai-trading-host');if(!host||!this.document.defaultView)return;
   let lab=host.querySelector('app-ai-trading');if(!lab){lab=this.document.createElement('app-ai-trading');host.appendChild(lab);}
   lab.setAttribute('lang',this.lang);
   if(!this.document.getElementById('ai-trading-module')){
     const script=this.document.createElement('script');script.id='ai-trading-module';script.type='module';script.src='/assets/ai-trading/lab.js';
     script.onerror=()=>script.remove();this.document.head.appendChild(script);
   }
 }
 openBacktest(event:Event,mode:BacktestMode){if((event.currentTarget as HTMLDetailsElement|null)?.open)this.mountBacktest('practice-'+mode+'-backtest');}
 private mountBacktest(id:string){
   const mode=BACKTEST_IDS.includes(id as typeof BACKTEST_IDS[number])?id.split('-')[1]:'';
   if(!mode)return;
   const host=this.document.getElementById(mode+'-backtest-host');if(!host||!this.document.defaultView)return;
   let lab=host.querySelector('app-bot-backtest');const fresh=!lab;if(!lab){lab=this.document.createElement('app-bot-backtest');lab.setAttribute('lang',this.lang);lab.setAttribute('mode',mode);}
   this.applyCatalogueIntent(lab,id);if(fresh)host.appendChild(lab);
   if(!this.document.getElementById('bot-backtest-module')){
     const script=this.document.createElement('script');script.id='bot-backtest-module';script.type='module';script.src='/assets/bot-backtest/lab.js';
     script.onerror=()=>script.remove();this.document.head.appendChild(script);
   }
 }
 private applyCatalogueIntent(element:Element,tile:string){
   const intent=this.catalogueIntent;if(!intent||intent.tile!==tile)return;
   this.catalogueIntent=null; // only explicit navigation, not reopen or restore
   element.removeAttribute(intent.attr==='data-rule'?'data-view':'data-rule');
   element.setAttribute(intent.attr,intent.value);
 }
 private expandTile(id:string){const el=this.document.getElementById(id) as HTMLDetailsElement|null;if(el){el.open=true;if(id==='practice-signal-lab')this.mountSignalLab();if(id==='practice-ai-trading')this.mountAiTrading();if(BACKTEST_IDS.includes(id as typeof BACKTEST_IDS[number]))this.mountBacktest(id);}}
 materialHref(link: MaterialPracticeLink){return '/'+this.lang+'/freestudying/'+link.slug+'#'+link.fragment;}
 materialGroupFragment(id:string){return 'practice-catalog-group-'+id;}
 rememberMaterialGroup(group:MaterialPracticeGroup,event:MouseEvent){
   if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
   const view=this.document.defaultView;
   if(view)view.history.replaceState(view.history.state,'',view.location.pathname+view.location.search+'#'+this.materialGroupFragment(group.id));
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
 private load(){try{this.state.set(parsePracticeState(this.document.defaultView?.localStorage.getItem(PRACTICE_KEY)??null));}catch{this.persistent.set(false);}}
 private save(choices:Record<string,number>,known:string[],solved=this.state().solved){this.state.set({choices,known,solved});try{this.document.defaultView?.localStorage.setItem(PRACTICE_KEY,JSON.stringify({...this.state(),optionsVersion}));this.persistent.set(true);}catch{this.persistent.set(false);}}
 private syncHash(initial=false){
   const view=this.document.defaultView;const hash=view?.location.hash??'';
   // A browser reload restores its saved open/closed view first. Fresh
   // catalogue navigation applies an allowlisted rule/view once.
   this.catalogueIntent=initial&&practiceReloadState(this.document)?null:practiceToolIntent(view?.location.search??'',hash);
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
   const builder=hash==='#practice-deal-builder',lab=hash==='#practice-signal-lab',ai=hash==='#practice-ai-trading',bt=BACKTEST_IDS.find(id=>hash==='#'+id);
   if(trainer||builder||lab||ai||bt){
     const tile=bt??(ai?'practice-ai-trading':lab?'practice-signal-lab':builder?'practice-deal-builder':'practice-free-analysis');
     // On an actual reload, let the saved view restore either an explicitly
     // closed lazy tool or its open state before requesting the module.
     if(!((lab||ai||bt)&&initial&&practiceReloadState(this.document)))this.expandTile(tile);
     if(!suppressPracticeReloadAnchor(this.document,hash.slice(1)))this.alignTrainer(hash,tile);
     if(!initial)return;
   }
   else{this.trainerAlignment?.abort();if(hash==='#practice-route-workshop'||hash.startsWith('#practice-route-')||hash.startsWith('#practice-topic-'))this.expandTile('practice-route-workshop');}
   // Legacy route-specific replay bookmarks now open the same unrestricted demo.
   const id=trainer||builder||lab||ai||bt?'':hash.replace(/^#practice-(?:route|topic)-/,'');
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
 check(task:PracticeTask){const i=this.draft()[task.id];if(i===undefined||this.answer(task)!==undefined)return;const solved=new Set(this.state().solved);if(i===task.correct)solved.add(task.id);this.save({...this.state().choices,[task.id]:i},this.state().known,[...solved]);}
 retry(task:PracticeTask){const choices={...this.state().choices};delete choices[task.id];this.draft.update(d=>{const next={...d};delete next[task.id];return next});this.save(choices,this.state().known);}
 markSelf(task:SelfCheck,known:boolean){const next=new Set(this.state().known);if(known)next.add(task.id);else next.delete(task.id);this.save(this.state().choices,[...next]);}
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
