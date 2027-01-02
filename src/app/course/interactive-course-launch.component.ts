import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Inject, Input, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

type CourseLanguage = 'ru' | 'uk' | 'en';
const COPY = {
  ru: {
    title:'Бесплатный интерактивный курс по трейдингу для начинающих',
    lead:'Выполняйте задания на реальных исторических графиках, открывайте учебные сделки и анализируйте их результаты. 53 шага, прогресс сохраняется без регистрации.',
    terminal:'Учебный терминал',start:'Начать обучение',resume:'Продолжить обучение',full:'На весь экран',close:'Закрыть полноэкранный режим',loading:'Загружаем учебный терминал',preview:'Первое задание на реальном графике',direct:'Открыть курс в отдельной вкладке'
  },
  uk: {
    title:'Безкоштовний інтерактивний курс трейдингу для початківців',
    lead:'Виконуйте завдання на реальних історичних графіках, відкривайте навчальні угоди й аналізуйте їхні результати. 53 кроки, прогрес зберігається без реєстрації.',
    terminal:'Навчальний термінал',start:'Почати навчання',resume:'Продовжити навчання',full:'На весь екран',close:'Закрити повноекранний режим',loading:'Завантажуємо навчальний термінал',preview:'Перше завдання на реальному графіку',direct:'Відкрити курс в окремій вкладці'
  },
  en: {
    title:'Free interactive trading course for beginners',
    lead:'Complete exercises on real historical charts, open practice trades and analyze their results. 53 steps, with progress saved without registration.',
    terminal:'Practice terminal',start:'Start learning',resume:'Continue learning',full:'Full screen',close:'Exit full screen',loading:'Loading the practice terminal',preview:'The first exercise on a real chart',direct:'Open course in a separate tab'
  }
} as const;
@Component({
  selector:'app-interactive-course-launch',
  standalone:true,
  templateUrl:'./interactive-course-launch.component.html',
  styleUrl:'./interactive-course-launch.component.scss'
})
export class InteractiveCourseLaunchComponent implements AfterViewInit, OnDestroy {
  @Input({required:true}) lang:CourseLanguage='ru';
  @ViewChild('frame') frame?:ElementRef<HTMLIFrameElement>;
  @ViewChild('primary') primary?:ElementRef<HTMLButtonElement>;
  @ViewChild('collapse') collapse?:ElementRef<HTMLButtonElement>;
  loaded=false;
  expanded=false;
  ready=false;
  started=false;
  compact=false;
  frameUrl?:SafeResourceUrl;
  private oldOverflow?:{html:string;body:string};
  private beforeScroll=0;
  private frameDocument?:Document;
  private readonly frameKey=(e:KeyboardEvent)=>{if(e.key==='Escape'&&this.expanded)this.close()};
  constructor(@Inject(DOCUMENT) private document:Document,@Inject(PLATFORM_ID) private platformId:object,private sanitizer:DomSanitizer,private changeDetector:ChangeDetectorRef){}
  get copy(){return COPY[this.lang]??COPY.ru}
  get url(){const lang=Object.hasOwn(COPY,this.lang)?this.lang:'ru';return '/assets/interactive-course/'+lang+'.html'}
  get preview(){const lang=Object.hasOwn(COPY,this.lang)?this.lang:'ru';return '/assets/interactive-course/preview-v2-'+lang}
  ngAfterViewInit(){if(!isPlatformBrowser(this.platformId))return;const w=this.document.defaultView;if(!w)return;
    // Do not touch storage or fetch course assets during SSR.
    w.queueMicrotask(()=>{try{this.started=!!(w.localStorage.getItem('arapov-v11-1-intro-ru')||w.localStorage.getItem('arapov-terminal-course-v11-1-ru'))}catch{}
      this.compact=w.matchMedia('(max-width:999px)').matches;this.changeDetector.markForCheck();});
  }
  start(){const w=this.document.defaultView;if(!w)return;
    this.compact=w.matchMedia('(max-width:999px)').matches;
    if(!this.loaded){
      this.frameUrl=this.sanitizer.bypassSecurityTrustResourceUrl(this.url);
      this.loaded=true;this.ready=false;
    }
    this.started=true;
    if(this.compact)this.expand();
  }
  expand(){const w=this.document.defaultView;if(!w||this.expanded)return;
    if(!this.loaded){this.frameUrl=this.sanitizer.bypassSecurityTrustResourceUrl(this.url);this.loaded=true;this.ready=false;this.started=true}
    this.beforeScroll=w.scrollY;
    const root=this.document.documentElement,body=this.document.body;
    this.oldOverflow={html:root.style.overflow,body:body.style.overflow};
    root.style.overflow='hidden';body.style.overflow='hidden';
    this.expanded=true;
    w.requestAnimationFrame(()=>this.collapse?.nativeElement.focus({preventScroll:true}));
  }
  close(){const w=this.document.defaultView;if(!this.expanded||!w)return;
    this.expanded=false;
    if(this.oldOverflow){this.document.documentElement.style.overflow=this.oldOverflow.html;this.document.body.style.overflow=this.oldOverflow.body;this.oldOverflow=undefined}
    w.requestAnimationFrame(()=>{w.scrollTo(0,this.beforeScroll);this.primary?.nativeElement.focus({preventScroll:true})});
  }
  onFrameLoad(){this.ready=true;
    this.frameDocument?.removeEventListener('keydown',this.frameKey);
    try{this.frameDocument=this.frame?.nativeElement.contentDocument??undefined;this.frameDocument?.addEventListener('keydown',this.frameKey)}catch{}
  }
  @HostListener('document:keydown.escape') escape(){this.close()}
  @HostListener('window:resize') resize(){const w=this.document.defaultView;if(w)this.compact=w.matchMedia('(max-width:999px)').matches}
  ngOnDestroy(){this.frameDocument?.removeEventListener('keydown',this.frameKey);if(this.oldOverflow){this.document.documentElement.style.overflow=this.oldOverflow.html;this.document.body.style.overflow=this.oldOverflow.body;this.oldOverflow=undefined}}
}
