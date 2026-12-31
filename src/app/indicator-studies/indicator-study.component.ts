import { Component, Input, inject, ElementRef, afterNextRender, OnDestroy, ViewEncapsulation } from '@angular/core';
import { LibraryArticleComponent } from '../library-article/library-article.component';
import { sameStudyView } from '../servises/study-view-state';

/** Native, server-rendered research article. All results and text are available
 * before hydration; the controls only switch the displayed precomputed views. */
@Component({
  selector: 'app-indicator-study', standalone: true,
  imports: [LibraryArticleComponent], encapsulation: ViewEncapsulation.None,
  template: '<app-library-article [lang]="lang" [research]="true" published="2026-12-29"><ng-content /></app-library-article>',
  styleUrl: './indicator-study.component.scss',
  host: { '(click)': 'select($event)' },
})
export class IndicatorStudyComponent implements OnDestroy {
  @Input({required:true}) lang!: 'ru'|'uk'|'en';
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private setting = '1';
  private mode = 'reverse';
  private scale = '85';
  private cleanup?: () => void;
  private remember?: () => void;
  private controls?: {
    panels: readonly HTMLElement[]; comparisons: readonly HTMLElement[];
    windows: readonly HTMLElement[]; tabs: readonly HTMLButtonElement[];
  };
  private get viewControls() {
    if(this.controls)return this.controls;
    const article=this.host.nativeElement.querySelector('article.new-practical');
    if(!article)return;
    return this.controls={
      panels:Array.from(article.querySelectorAll<HTMLElement>('[data-panel]')),
      comparisons:Array.from(article.querySelectorAll<HTMLElement>('[data-compare]')),
      windows:Array.from(article.querySelectorAll<HTMLElement>('[data-window]')),
      tabs:Array.from(article.querySelectorAll<HTMLButtonElement>('button.tab')),
    };
  }
  constructor(){
    afterNextRender(() => {
      const win = this.host.nativeElement.ownerDocument.defaultView;
      if (!win) return;
      this.scale = win.matchMedia('(max-width:600px)').matches ? '45' : '85';
      this.render();
      const host=this.host.nativeElement;
      const doc=host.ownerDocument;
      const details=Array.from(host.querySelectorAll<HTMLDetailsElement>('article.new-practical details'));
      const cases=Array.from(host.querySelectorAll<HTMLElement>('[data-practice-case]'));
      const article=host.querySelector('article.new-practical');
      const choicesByCase=cases.map(card=>Array.from(card.querySelectorAll<HTMLButtonElement>('[data-decision]')));
      const base=win.location.pathname+win.location.search;
      let url=win.location.href, navId=win.history.state?.navigationId;
      let disposed=false, timer:number|undefined;
      const anchor = () => {
        let hash='';try{hash=decodeURIComponent(win.location.hash.slice(1));}catch{return;}
        if (!hash) return;
        const target = Array.from(article?.querySelectorAll<HTMLElement>('[id]') ?? []).find(n=>n.id===hash);
        if (!target) return;
        const detail = target.closest<HTMLDetailsElement>('details');
        if (detail) detail.open = true;
        const expected=url;
        win.requestAnimationFrame(()=>{if(!disposed&&win.location.href===expected)target.scrollIntoView({block:'start'});});
      };
      const restore=()=>{
        const saved=win.history.state?.indicatorStudy;
        if(saved?.url!==url||!Array.isArray(saved.open)||!Array.isArray(saved.answers))return false;
        if(['0','1','2'].includes(saved.setting))this.setting=saved.setting;
        if(['long','reverse'].includes(saved.mode))this.mode=saved.mode;
        if(['45','85','365'].includes(saved.scale))this.scale=saved.scale;
        this.render();
        // Divergence studies gained a separate sixth accordion before practice.
        // Keep existing saved reading state aligned after the content release.
        const divergenceIndex = details.findIndex(d=>!!d.querySelector('summary #divergence-backtest'));
        const migrateDivergence = divergenceIndex>=0 && details.length===saved.open.length+1;
        details.forEach((d,i)=>{
          if (migrateDivergence && i===divergenceIndex) d.open=win.location.hash==='#divergence-backtest';
          else d.open=saved.open[migrateDivergence && i>divergenceIndex?i-1:i]===true;
        });
        cases.forEach((card,i)=>{
          const choices=choicesByCase[i];
          const choice=choices.find(b=>b.dataset['decision']===saved.answers[i]);
          if(choice)this.answer(choice);
          else {
            choices.forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
            const feedback=card.querySelector<HTMLElement>('[data-decision-feedback]');if(feedback)feedback.hidden=true;
          }
        });
        const expected=url;
        if(migrateDivergence && win.location.hash==='#divergence-backtest')anchor();
        else if(Number.isFinite(saved.y))win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>{
          if(!disposed&&win.location.href===expected)win.scrollTo({top:saved.y,behavior:'instant'});
        }));
        return true;
      };
      if(!restore())anchor();
      // A fresh history entry needs its own snapshot immediately; only save
      // while this component still owns the location and navigation entry.
      this.remember=()=>{
        const state=win.history.state;
        if(disposed||win.location.href!==url||state?.navigationId!==navId)return;
        const indicatorStudy={url,setting:this.setting,mode:this.mode,scale:this.scale,
          open:details.map(d=>d.open),answers:choicesByCase.map(choices=>choices.find(b=>b.classList.contains('active'))?.dataset['decision']??null),
          y:win.scrollY};
        if(sameStudyView(state?.indicatorStudy,indicatorStudy))return;
        try{win.history.replaceState({...state,indicatorStudy},'');}catch{/* restricted history must not prevent navigation */}
      };
      const changed=()=>{if(timer!==undefined)win.clearTimeout(timer);timer=win.setTimeout(()=>this.remember?.(),175);};
      const hashChanged=()=>{
        if(disposed||win.location.pathname+win.location.search!==base)return;
        url=win.location.href;navId=win.history.state?.navigationId;
        // A native fragment navigation creates a new entry. Back to a
        // previously visited fragment restores that entry rather than the last controls.
        if(!restore())anchor();
        const expected=url;
        win.requestAnimationFrame(()=>{
          if(!disposed&&win.location.href===expected){navId=win.history.state?.navigationId;changed();}
        });
      };
      const leaving=(e:MouseEvent)=>{
        const a=(e.target as Element|null)?.closest<HTMLAnchorElement>('a[href]');
        if(a&&a.target!=='_blank'&&a.origin===win.location.origin&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)this.remember?.();
      };
      const hide=()=>this.remember?.();
      const first=win.setTimeout(()=>this.remember?.(),350);
      doc.addEventListener('click',leaving,true);
      win.addEventListener('scroll',changed,{passive:true});
      win.addEventListener('pagehide',hide);
      win.addEventListener('hashchange',hashChanged);
      article?.addEventListener('toggle',changed,true);
      this.cleanup=()=>{
        disposed=true;win.clearTimeout(first);if(timer!==undefined)win.clearTimeout(timer);
        win.removeEventListener('scroll',changed);win.removeEventListener('hashchange',hashChanged);
        win.removeEventListener('pagehide',hide);doc.removeEventListener('click',leaving,true);
        article?.removeEventListener('toggle',changed,true);this.remember=undefined;
      };
    });
  }
  ngOnDestroy(){this.cleanup?.();}
  select(event:MouseEvent){
    const target=event.target as Element|null;
    const decision=target?.closest<HTMLButtonElement>('button[data-decision]');
    if(decision && this.host.nativeElement.contains(decision)){
      this.answer(decision);
      this.remember?.();
      return;
    }
    const button=target?.closest<HTMLButtonElement>('button.tab');
    if(!button || !this.host.nativeElement.contains(button))return;
    const {n,mode,scale}=button.dataset;
    if(n && ['0','1','2'].includes(n))this.setting=n;
    if(mode && ['long','reverse'].includes(mode))this.mode=mode;
    if(scale && ['45','85','365'].includes(scale))this.scale=scale;
    this.render();
    this.remember?.();
  }
  private answer(decision:HTMLButtonElement){
    const card=decision.closest<HTMLElement>('[data-practice-case]');
    const feedback=card?.querySelector<HTMLElement>('[data-decision-feedback]');
    const status=feedback?.querySelector<HTMLElement>('[data-feedback-status]');
    if(!card||!feedback||!status)return;
    for(const b of card.querySelectorAll<HTMLButtonElement>('button[data-decision]')){
      b.classList.toggle('active',b===decision);
      b.setAttribute('aria-pressed',String(b===decision));
    }
    const correct=decision.dataset['decision']===card.dataset['answerKey'];
    status.textContent=correct?{ru:'Верно',uk:'Правильно',en:'Correct'}[this.lang]:{ru:'Проверьте условие сигнала',uk:'Перевірте умову сигналу',en:'Check the signal condition'}[this.lang];
    feedback.hidden=false;
  }
  private render(){
    const controls=this.viewControls;
    if(!controls)return;
    const key=this.setting+'-'+this.mode;
    for(const panel of controls.panels){const hidden=panel.dataset['panel']!==key;if(panel.hidden!==hidden)panel.hidden=hidden;}
    for(const comparison of controls.comparisons){const hidden=comparison.dataset['compare']!==this.mode;if(comparison.hidden!==hidden)comparison.hidden=hidden;}
    for(const window of controls.windows){const hidden=window.dataset['window']!==this.scale;if(window.hidden!==hidden)window.hidden=hidden;}
    for(const button of controls.tabs){
      const {n,mode,scale}=button.dataset;
      const active=n!==undefined?n===this.setting:mode!==undefined?mode===this.mode:scale===this.scale;
      if(button.classList.contains('active')!==active)button.classList.toggle('active',active);
      const pressed=String(active);
      if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
    }
  }
}
