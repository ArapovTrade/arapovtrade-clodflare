import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Inject, Input, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

type CourseLanguage = 'ru' | 'uk' | 'en';
type PreviewIntent = 'candle' | 'skip' | 'author' | 'menu';
type Hit = readonly [number,number,number,number];
// Coordinates of the actual compact Retina screenshots (CSS pixels).
// Replay semantic actions, never the screenshot's raw coordinates in the iframe.
const PREVIEW_DESKTOP:Record<CourseLanguage,{detail:Hit;author:Hit}> = {
  ru:{detail:[960,331,189,107],author:[955,233,198,25]},
  uk:{detail:[960,312,189,107],author:[955,214,198,25]},
  en:{detail:[960,292,189,107],author:[955,194,198,25]}
};
const PREVIEW_MOBILE:Record<CourseLanguage,{candle:Hit;label:Hit;detail:Hit;skip:Hit;menu:Hit}> = {
  ru:{candle:[192,472,30,63],label:[222,492,65,24],detail:[82,291,259,68],skip:[137,632,116,34],menu:[301,4,83,30]},
  uk:{candle:[192,456,30,63],label:[222,476,65,24],detail:[82,275,259,68],skip:[137,617,116,34],menu:[309,4,75,30]},
  en:{candle:[192,456,30,63],label:[222,476,65,24],detail:[82,275,259,68],skip:[137,617,116,34],menu:[325,4,59,30]}
};
const hit=(x:number,y:number,r:Hit)=>x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];
export function coursePreviewIntent(lang:CourseLanguage,mobile:boolean,x:number,y:number):PreviewIntent|undefined {
  if(mobile){
    const h=PREVIEW_MOBILE[lang]??PREVIEW_MOBILE.ru;
    if(hit(x,y,h.candle)||hit(x,y,h.label)||hit(x,y,h.detail))return 'candle';
    if(hit(x,y,h.skip))return 'skip';
    if(hit(x,y,h.menu))return 'menu';
    return undefined;
  }
  const h=PREVIEW_DESKTOP[lang]??PREVIEW_DESKTOP.ru;
  if(hit(x,y,[695,272,30,77])||hit(x,y,[726,299,65,24])||hit(x,y,h.detail))return 'candle';
  if(hit(x,y,[484,554,150,30]))return 'skip';
  if(hit(x,y,h.author))return 'author';
  return undefined;
}
const COPY = {
  ru: {
    title:'Бесплатный интерактивный курс по трейдингу для начинающих',
    lead:'Выполняйте задания на реальных исторических графиках, открывайте учебные сделки и анализируйте их результаты. 53 шага, прогресс сохраняется без регистрации.',
    terminal:'Учебный терминал',start:'Начать обучение',resume:'Продолжить обучение',full:'На весь экран',close:'Закрыть полноэкранный режим',loading:'Загружаем учебный терминал',slow:'Загрузка занимает больше времени',retry:'Повторить загрузку',preview:'Первое задание на реальном графике',direct:'Открыть курс в отдельной вкладке'
  },
  uk: {
    title:'Безкоштовний інтерактивний курс трейдингу для початківців',
    lead:'Виконуйте завдання на реальних історичних графіках, відкривайте навчальні угоди й аналізуйте їхні результати. 53 кроки, прогрес зберігається без реєстрації.',
    terminal:'Навчальний термінал',start:'Почати навчання',resume:'Продовжити навчання',full:'На весь екран',close:'Закрити повноекранний режим',loading:'Завантажуємо навчальний термінал',slow:'Завантаження триває довше',retry:'Повторити завантаження',preview:'Перше завдання на реальному графіку',direct:'Відкрити курс в окремій вкладці'
  },
  en: {
    title:'Free interactive trading course for beginners',
    lead:'Complete exercises on real historical charts, open practice trades and analyze their results. 53 steps, with progress saved without registration.',
    terminal:'Practice terminal',start:'Start learning',resume:'Continue learning',full:'Full screen',close:'Exit full screen',loading:'Loading the practice terminal',slow:'Loading is taking longer than expected',retry:'Retry loading',preview:'The first exercise on a real chart',direct:'Open course in a separate tab'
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
  slow=false;
  private loadingTimer?:number;
  private readinessTimer?:number;
  started=false;
  compact=false;
  frameUrl?:SafeResourceUrl;
  private oldOverflow?:{html:string;body:string};
  private beforeScroll=0;
  private frameDocument?:Document;
  private firstIntent?:Exclude<PreviewIntent,'author'>;
  private readonly frameKey=(e:KeyboardEvent)=>{if(e.key==='Escape'&&this.expanded)this.close()};
  constructor(@Inject(DOCUMENT) private document:Document,@Inject(PLATFORM_ID) private platformId:object,private sanitizer:DomSanitizer,private changeDetector:ChangeDetectorRef){}
  get copy(){return COPY[this.lang]??COPY.ru}
  get url(){const lang=Object.hasOwn(COPY,this.lang)?this.lang:'ru';return '/assets/interactive-course/'+lang+'.html'}
  get preview(){const lang=Object.hasOwn(COPY,this.lang)?this.lang:'ru';return '/assets/interactive-course/preview-v3-'+lang}
  ngAfterViewInit(){if(!isPlatformBrowser(this.platformId))return;const w=this.document.defaultView;if(!w)return;
    // Do not touch storage or fetch course assets during SSR.
    w.queueMicrotask(()=>{try{this.started=!!(w.localStorage.getItem('arapov-v11-1-intro-ru')||w.localStorage.getItem('arapov-terminal-course-v11-1-ru'))}catch{}
      this.compact=w.matchMedia('(max-width:999px)').matches;this.changeDetector.markForCheck();});
  }
  previewClick(event:MouseEvent){
    const w=this.document.defaultView;
    if(!w)return;
    // A resumed lesson may no longer match the static first-lesson image.
    // Never apply a stale screenshot action to saved progress or a keyboard/CTA launch.
    if(!this.loaded&&!this.started&&event.detail!==0&&!(event.target as Element|null)?.closest('.course-preview-cta')){
      let fresh=false;try{fresh=!['arapov-v11-1-intro-ru','arapov-terminal-course-v11-1-ru','arapov-v11-1-navigation-ru'].some(k=>w.localStorage.getItem(k))}catch{}
      const img=(event.currentTarget as HTMLElement)?.querySelector('img');
      const r=img?.getBoundingClientRect();
      if(fresh&&r&&r.width&&r.height){
        const mobile=w.matchMedia('(max-width:766px)').matches;
        const intent=coursePreviewIntent(this.lang,mobile,(event.clientX-r.left)/r.width*(mobile?390:1180),(event.clientY-r.top)/r.height*(mobile?760:720));
        if(intent==='author'){
          // Open while the real click still grants browser popup permission.
          w.open('/'+this.lang+'/freestudying/freeeducation#terminal','_blank','noopener,noreferrer');
        }else this.firstIntent=intent;
      }
    }
    this.start();
  }
  start(){const w=this.document.defaultView;if(!w)return;
    this.compact=w.matchMedia('(max-width:999px)').matches;
    if(!this.loaded){
      this.frameUrl=this.sanitizer.bypassSecurityTrustResourceUrl(this.url);
      this.loaded=true;this.beginLoading();
    }
    this.started=true;
    if(this.compact)this.expand();
  }
  expand(){const w=this.document.defaultView;if(!w||this.expanded)return;
    if(!this.loaded){this.frameUrl=this.sanitizer.bypassSecurityTrustResourceUrl(this.url);this.loaded=true;this.beginLoading();this.started=true}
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
  private beginLoading(){
    const w=this.document.defaultView;if(!w)return;
    this.ready=false;this.slow=false;
    if(this.loadingTimer!==undefined)w.clearTimeout(this.loadingTimer);
    this.loadingTimer=w.setTimeout(()=>{if(!this.ready){this.slow=true;this.changeDetector.markForCheck()}},12000);
    if(this.readinessTimer!==undefined)w.clearInterval(this.readinessTimer);
    this.readinessTimer=w.setInterval(()=>this.checkFrameReady(),250);
  }
  retry(){
    this.beginLoading();
    const f=this.frame?.nativeElement;if(!f)return;
    try{f.contentWindow?.location.reload()}catch{f.src=this.url}
  }
  onFrameLoad(){this.checkFrameReady()}
  @HostListener('window:message',['$event']) onCourseMessage(event:MessageEvent){
    if(event.origin!==this.document.defaultView?.location.origin||event.source!==this.frame?.nativeElement.contentWindow)return;
    if(event.data?.type==='arapov-course-ready')this.checkFrameReady();
    if(event.data?.type==='arapov-course-error'&&!this.ready){this.slow=true;this.changeDetector.markForCheck()}
  }
  private checkFrameReady(){
    if(this.ready)return;
    this.frameDocument?.removeEventListener('keydown',this.frameKey);
    try{
      this.frameDocument=this.frame?.nativeElement.contentDocument??undefined;
      const doc=this.frameDocument;
      doc?.addEventListener('keydown',this.frameKey);
      // The iframe's load event alone is not sufficient: it can also fire for a
      // blank/error page. Keep the placeholder until the course actually rendered.
      const phase=doc?.getElementById('phaseLabel')?.textContent?.trim();
      const task=doc?.getElementById('task')?.textContent?.trim();
      const modal=doc?.getElementById('modalBody')?.textContent?.trim();
      if(!phase||(!task&&!modal)||doc?.documentElement.dataset['courseBoot']==='error'||doc?.documentElement.dataset['courseBoot']==='loading')return;
      this.ready=true;this.slow=false;
      if(this.loadingTimer!==undefined){this.document.defaultView?.clearTimeout(this.loadingTimer);this.loadingTimer=undefined}
      if(this.readinessTimer!==undefined){this.document.defaultView?.clearInterval(this.readinessTimer);this.readinessTimer=undefined}
      this.changeDetector.markForCheck();
      if(this.firstIntent&&doc?.querySelector('.guidePrompt')){
        const intent=this.firstIntent;this.firstIntent=undefined;
        const workspace=doc.querySelector<HTMLElement>('.workspace');
        const firstLabel={ru:'Свеча',uk:'Свічка',en:'Candle'}[this.lang];
        const target=doc.getElementById('teachTarget');
        // Consume once, only when the actual first lesson is live and still unfinished.
        if(workspace?.dataset['intro']==='true'&&workspace.dataset['lessonDone']==='false'&&target?.getAttribute('aria-label')===firstLabel){
          if(intent==='skip'||intent==='menu'){
            const button=doc.querySelector<HTMLButtonElement>(intent==='skip'?'#courseSkip':'#menu');
            if(button&&!button.disabled)button.click();
          }else target.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        }
      }
    }catch{}
  }
  @HostListener('document:keydown.escape') escape(){this.close()}
  @HostListener('window:resize') resize(){const w=this.document.defaultView;if(w)this.compact=w.matchMedia('(max-width:999px)').matches}
  ngOnDestroy(){if(this.readinessTimer!==undefined)this.document.defaultView?.clearInterval(this.readinessTimer);if(this.loadingTimer!==undefined)this.document.defaultView?.clearTimeout(this.loadingTimer);this.frameDocument?.removeEventListener('keydown',this.frameKey);if(this.oldOverflow){this.document.documentElement.style.overflow=this.oldOverflow.html;this.document.body.style.overflow=this.oldOverflow.body;this.oldOverflow=undefined}}
}
