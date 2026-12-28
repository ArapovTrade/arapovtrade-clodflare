import { Component, inject, signal, computed, afterNextRender } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { LibraryArticleComponent } from '../library-article/library-article.component';
import { ThemeservService } from '../servises/themeserv.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { COPY, EXIT_COPY, DESCRIPTIONS, FULL_SELL, SECTION_ICONS, scheme } from './strategy-catalog.copy';
import { STRATEGIES } from './strategy-catalog.data';
import { THEORY, THEORY_LABELS, OTHER_THEORY, theoryDiagram, PRACTICE, QUIZ_LABELS, practiceDiagram } from './strategy-theory.data';
import { PATTERNS,PATTERN_LABELS,patternDiagram } from './strategy-patterns.data';
import { CANDLESTICKS,CANDLE_LABELS,candlestickDiagram } from './strategy-candlestick.data';
import { FIBONACCI,FIB_LABELS,fibonacciDiagram } from './strategy-fibonacci.data';

type Lang='ru'|'uk'|'en';
@Component({
 selector:'app-strategy-catalog',standalone:true,imports:[LibraryArticleComponent,RouterLink],
 templateUrl:'./strategy-catalog.component.html',styleUrl:'./strategy-catalog.component.scss'
})
export class StrategyCatalogComponent {
 readonly lang=inject(ActivatedRoute).snapshot.data['strategyLang'] as Lang;
 readonly dark=toSignal(inject(ThemeservService).getTheme(),{initialValue:false});
 private readonly sanitizer=inject(DomSanitizer);
 private readonly doc=inject(DOCUMENT);
 constructor(){afterNextRender(()=>{
  const win=this.doc.defaultView;if(!win)return;const old=win.history.state?.strategyCatalog;
  if(old?.path===win.location.pathname&&Number.isInteger(old.section)&&old.section>=-1&&old.section<this.tabNames.length){this.section.set(old.section);if(Number.isFinite(old.scrollY)&&old.scrollY>=0)win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>win.scrollTo(0,old.scrollY)));return;}
  // An explicit direct anchor selects the containing module. A plain entry
  // stays closed, just like the course and workshop dashboards.
  const anchor=win.location.hash.slice(1);if(!anchor)return;const target=this.doc.getElementById(anchor);const panel=target?.closest<HTMLElement>('.catalog-module');const index=panel?Number(panel.id.slice('catalog-module-'.length)):-1;
  if(Number.isInteger(index)&&index>=0&&index<this.tabNames.length){this.section.set(index);if(target&&target!==panel&&target.tagName==='DETAILS')(target as HTMLDetailsElement).open=true;win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>target?.scrollIntoView({block:'start',behavior:'instant'})));}
 });}

 private saveSection(scrollY?:number){const win=this.doc.defaultView;if(!win)return;try{win.history.replaceState({...win.history.state,strategyCatalog:{path:win.location.pathname,section:this.section(),scrollY}},'');}catch{/* navigation remains available if history is restricted */}}
 toggleSection(index:number,event:MouseEvent){event.preventDefault();if(this.section()===index){this.section.set(-1);this.saveSection();return;}this.setSection(index);}
 setSection(index:number){
  if(!Number.isInteger(index)||index<0||index>=this.tabNames.length)return;
  this.section.set(index);this.saveSection();
  const view=this.doc.defaultView;if(!view)return;
  // Only deliberate tile activation scrolls. History restoration sets the
  // signal directly, so Back/reload retains the recorded position.
  view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
   if(this.section()!==index)return;
   const heading=this.doc.getElementById('strategy-section-'+index)?.querySelector<HTMLElement>('h2');
   if(!heading||!heading.getClientRects().length)return;
   const topBar=Math.max(0,...Array.from(this.doc.querySelectorAll<HTMLElement>('.header,.b-top')).filter(e=>view.getComputedStyle(e).position==='fixed'&&e.getClientRects().length).map(e=>e.getBoundingClientRect().bottom));
   const margin=Math.max(80,topBar+16);
   view.scrollTo({top:Math.max(0,view.scrollY+heading.getBoundingClientRect().top-margin),behavior:view.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
 }
 rememberNavigation(event:MouseEvent){const target=event.target as Element|null;const anchor=target?.closest?.('a[href]') as HTMLAnchorElement|null;if(!anchor||anchor.target==='_blank'||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const win=this.doc.defaultView;if(win&&anchor.href&&new URL(anchor.href).origin===win.location.origin)this.saveSection(win.scrollY);}
 readonly t=COPY[this.lang]; readonly exit=EXIT_COPY[this.lang];
 readonly categoryHref='/'+this.lang+'/freestudying#group-trade-examples';
 readonly section=signal(-1);readonly filter=signal<'all'|'single'|'combo'>('all');readonly query=signal('');
 // Only trusted, generated SVG from the checked-in artifact; never user text or URL input.
 readonly theoryLabels=THEORY_LABELS[this.lang];readonly otherTheory=OTHER_THEORY;
 readonly theory=THEORY.map(x=>({...x,entrySvg:this.sanitizer.bypassSecurityTrustHtml(theoryDiagram(x.id,'entry')),exitSvg:this.sanitizer.bypassSecurityTrustHtml(theoryDiagram(x.id,'exit'))}));
 readonly quizLabels=QUIZ_LABELS[this.lang];
 readonly quizzes=Object.fromEntries(Object.entries(PRACTICE).map(([id,questions])=>[id,questions.map(q=>({...q,chart:this.sanitizer.bypassSecurityTrustHtml(practiceDiagram(q))}))]));
 readonly quizState=signal<Record<string,{step:number;choice:number|null}>>({});
 quiz(id:string){return this.quizState()[id]??{step:0,choice:null};}
 question(id:string){return this.quizzes[id][this.quiz(id).step];}
 choose(id:string,choice:number){if(choice<0||choice>=this.question(id).choices.length)return;this.quizState.update(s=>({...s,[id]:{...this.quiz(id),choice}}));}
 nextQuiz(id:string){const state=this.quiz(id);if(state.step===0&&state.choice===this.question(id).correct)this.quizState.update(s=>({...s,[id]:{step:1,choice:null}}));}
 resetQuiz(id:string){this.quizState.update(s=>({...s,[id]:{step:0,choice:null}}));}
 readonly studySections=[
  {section:6,prefix:'pattern',slug:'chart-patterns',labels:PATTERN_LABELS[this.lang],cards:PATTERNS.map(x=>({...x,svg:this.sanitizer.bypassSecurityTrustHtml(patternDiagram(x.chart))}))},
  {section:7,prefix:'candle-pattern',slug:'candlestick-patterns',labels:CANDLE_LABELS[this.lang],cards:CANDLESTICKS.map(x=>({...x,svg:this.sanitizer.bypassSecurityTrustHtml(candlestickDiagram(x.chart))}))},
  {section:8,prefix:'fib',slug:'fibonacci-levels',labels:FIB_LABELS[this.lang],cards:FIBONACCI.map(x=>({...x,svg:this.sanitizer.bypassSecurityTrustHtml(fibonacciDiagram(x.chart))}))},
 ];
 readonly patternAnswers=signal<Record<string,number>>({});
 choosePattern(id:string,index:number){if(index===0||index===1)this.patternAnswers.update(s=>({...s,[id]:index}));}
 resetPattern(id:string){this.patternAnswers.update(s=>Object.fromEntries(Object.entries(s).filter(([key])=>key!==id)));}
 readonly tabNames=[...{ru:['Как торговать по индикаторам','Как торговать сеткой и мартингейлом','Как торговать с помощью ботов и ИИ','Как торговать по Smart Money','Как торговать по Price Action','Как торговать по методу Вайкоффа'],uk:['Як торгувати за індикаторами','Як торгувати сіткою та мартингейлом','Як торгувати за допомогою ботів і ШІ','Як торгувати за Smart Money','Як торгувати за Price Action','Як торгувати за методом Вайкоффа'],en:['How to trade with indicators','How to trade with grids and Martingale','How to trade with bots and AI','How to trade with Smart Money','How to trade with Price Action','How to trade using the Wyckoff method']}[this.lang],...this.studySections.map(x=>x.labels.title)];
 readonly tabSubtitles=[...this.t.sub,...this.theory.map(x=>x.subtitle[this.lang]),...this.studySections.map(x=>x.labels.subtitle)];
 readonly icons=SECTION_ICONS.map(x=>this.sanitizer.bypassSecurityTrustHtml(x));
 readonly methodIcons=['/assets/img/content/course-module-sliders.svg','/assets/img/content/course-module-target.svg','/assets/img/content/course-module-volume.svg','/assets/img/content/course-module-chart.svg','/assets/img/content/course-module-arrows.svg','/assets/img/content/course-module-sliders.svg'];
 readonly schemes=Object.fromEntries(['grid','martin','bot','ai'].map(k=>[k,this.sanitizer.bypassSecurityTrustHtml(scheme(k))]));
 readonly rows=STRATEGIES.map((r,index)=> {
  const rule=[...r.rules[this.lang]];
  const full=(FULL_SELL[this.lang] as Record<string,string>)[r.id];if(full)rule[3]=full;
  return {...r,index:index+1,rule,description:(DESCRIPTIONS[this.lang] as Record<string,string>)[r.id],buySvg:this.sanitizer.bypassSecurityTrustHtml(r.buy.svg),sellSvg:this.sanitizer.bypassSecurityTrustHtml(r.sell.svg)};
 });
 readonly singles=this.rows.filter(r=>r.group==='single');readonly combinations=this.rows.filter(r=>r.group==='combo');
 readonly visibleTotal=computed(()=>this.rows.filter(r=>this.matches(r)).length);
 readonly groups=[{id:'single',name:this.t.single,rows:this.singles},{id:'combo',name:this.t.combo,rows:this.combinations}] as const;
 matches(r:typeof this.rows[number]){return (this.filter()==='all'||this.filter()===r.group)&&(!this.query().trim()||[r.id,...r.rule,r.description].join(' ').toLocaleLowerCase().includes(this.query().trim().toLocaleLowerCase()));}
 count(group:typeof this.groups[number]){return group.rows.filter(r=>this.matches(r)).length;}
 setQuery(event:Event){this.query.set((event.target as HTMLInputElement).value);}
 percentage(n:number|null,signed=false){return n===null?'—':(signed&&n>0?'+':'')+n.toLocaleString(this.lang==='en'?'en-US':this.lang,{minimumFractionDigits:2,maximumFractionDigits:2})+'%';}
 ratio(n:number,total:number){return total?this.percentage(n/total*100):'—';}
 date(date:string|null){if(!date)return this.t.scheme;const [y,m,d]=date.split('-');return this.lang==='en'?date:d+'.'+m+'.'+y;}
 work(tile:string,param?:{key:'rule'|'view';value:string}){return '/'+this.lang+'/freestudying/trading-practice'+(param?'?'+param.key+'='+encodeURIComponent(param.value):'')+'#'+tile;}
 theoryHref(slug:string,fragment:string){return '/'+this.lang+'/freestudying/'+slug+(fragment?'#'+fragment:'');}
 legendText(id:string){const names:Record<string,Record<Lang,string>>={upper:{ru:'Верхняя граница',uk:'Верхня межа',en:'Upper band'},lower:{ru:'Нижняя граница',uk:'Нижня межа',en:'Lower band'},high20:{ru:'Макс. 20 дней',uk:'Макс. 20 днів',en:'20-day high'},low20:{ru:'Мин. 20 дней',uk:'Мін. 20 днів',en:'20-day low'},Signal:{ru:'Сигнальная',uk:'Сигнальна',en:'Signal'},Histogram:{ru:'Гистограмма',uk:'Гістограма',en:'Histogram'},rsi:{ru:'RSI',uk:'RSI',en:'RSI'},macd:{ru:'MACD',uk:'MACD',en:'MACD'},stoch:{ru:'Stochastic',uk:'Stochastic',en:'Stochastic'},stochrsi:{ru:'Stochastic RSI',uk:'Stochastic RSI',en:'Stochastic RSI'},cci:{ru:'CCI',uk:'CCI',en:'CCI'},dmi:{ru:'DMI / ADX',uk:'DMI / ADX',en:'DMI / ADX'},williams:{ru:'Williams %R',uk:'Williams %R',en:'Williams %R'},ao:{ru:'AO',uk:'AO',en:'AO'}};return names[id]?.[this.lang]??id;}
 get legendLabels(){return {ru:{price:'На цене',levels:'Пунктир — уровни'},uk:{price:'На ціні',levels:'Пунктир — рівні'},en:{price:'On price',levels:'Dashed — levels'}}[this.lang];}
 get martinExample(){return {ru:'Открыть пример SMA Long-only (+1,21%)',uk:'Відкрити приклад SMA Long-only (+1,21%)',en:'Open SMA Long-only example (+1.21%)'}[this.lang];}
 get martinRisk(){return {ru:'Среднее рассчитано по 24 отдельным счетам, не по одному бэктесту. В Long/Short без лимита худший результат −40,60%, в 2 из 24 прогонов не хватило капитала.',uk:'Середнє розраховано за 24 окремими рахунками, не за одним бектестом. У Long/Short без ліміту найгірший результат −40,60%, у 2 із 24 прогонів не вистачило капіталу.',en:'The mean is across 24 separate accounts, not one backtest. In Long/Short without a step limit the worst return was −40.60%; 2 of 24 runs could not fund the next entry.'}[this.lang];}
 get sampleNote(){return this.lang==='ru'?'Условия определяются на закрытой свече. Мини-графики показывают первые архивные Buy и Sell, если сигналы были, а не лучшие сделки. Треугольник на свече сигнала; сделка исполняется на следующем открытии.':this.lang==='uk'?'Умови визначаються на закритій свічці. Мініграфіки показують перші архівні Buy і Sell, якщо сигнали були, а не найкращі угоди. Трикутник на свічці сигналу; угода виконується на наступному відкритті.':'Conditions are evaluated on the completed candle. Mini charts show the first archival Buy and Sell, when signals occurred, not the best trades. A triangle marks the signal candle; trade execution is at the next open.';}
 get faqTitle(){return {ru:'Часто задаваемые вопросы',uk:'Поширені запитання',en:'Frequently asked questions'}[this.lang];}
}
