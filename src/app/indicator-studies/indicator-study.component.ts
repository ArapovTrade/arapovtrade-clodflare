import { Component, Input, inject, ElementRef, afterNextRender, OnDestroy, ViewEncapsulation } from '@angular/core';
import { LibraryArticleComponent } from '../library-article/library-article.component';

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
  constructor(){
    afterNextRender(() => {
      const win = this.host.nativeElement.ownerDocument.defaultView;
      if (!win) return;
      this.scale = win.matchMedia('(max-width:600px)').matches ? '45' : '85';
      this.render();
      const anchor = () => {
        const hash = win.location.hash.slice(1);
        if (!hash) return;
        const article = this.host.nativeElement.querySelector('article.new-practical');
        const target = Array.from(article?.querySelectorAll<HTMLElement>('[id]') ?? []).find(n=>n.id===hash);
        if (!target) return;
        const detail = target.closest<HTMLDetailsElement>('details');
        if (detail) detail.open = true;
        win.requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
      };
      const host=this.host.nativeElement;
      const doc=host.ownerDocument;
      const details=Array.from(host.querySelectorAll<HTMLDetailsElement>('article.new-practical details'));
      const cases=Array.from(host.querySelectorAll<HTMLElement>('[data-practice-case]'));
      const saved=win.history.state?.indicatorStudy;
      let entry:unknown;
      if(saved?.url===win.location.href && Array.isArray(saved.open) && Array.isArray(saved.answers)){
        if(['0','1','2'].includes(saved.setting))this.setting=saved.setting;
        if(['long','reverse'].includes(saved.mode))this.mode=saved.mode;
        if(['45','85','365'].includes(saved.scale))this.scale=saved.scale;
        this.render();
        details.forEach((d,i)=>d.open=saved.open[i]===true);
        cases.forEach((card,i)=>{
          const choice=Array.from(card.querySelectorAll<HTMLButtonElement>('[data-decision]'))
            .find(b=>b.dataset['decision']===saved.answers[i]);
          if(choice)this.answer(choice);
        });
        entry=saved;
        if(Number.isFinite(saved.y))win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>{
          if(win.location.href===saved.url)win.scrollTo({top:saved.y,behavior:'instant'});
        }));
      }else anchor();
      // Keep state with this history entry. WebKit may expose the destination at pagehide.
      const remember=()=>{
        const indicatorStudy={url:win.location.href,setting:this.setting,mode:this.mode,scale:this.scale,
          open:details.map(d=>d.open),answers:cases.map(c=>c.querySelector<HTMLElement>('[data-decision].active')?.dataset['decision']),
          y:win.scrollY};
        try{
          win.history.replaceState({...win.history.state,indicatorStudy},'');
          entry=win.history.state.indicatorStudy;
        }catch{/* A restricted history must not prevent navigation. */}
      };
      const leaving=(e:MouseEvent)=>{
        const a=(e.target as Element|null)?.closest<HTMLAnchorElement>('a[href]');
        if(a && a.target!=='_blank' && a.origin===win.location.origin && !e.ctrlKey && !e.metaKey && !e.shiftKey)remember();
      };
      const hide=()=>{if(entry && entry===win.history.state?.indicatorStudy)remember();};
      doc.addEventListener('click',leaving,true);
      win.addEventListener('pagehide',hide);
      win.addEventListener('hashchange',anchor);
      this.cleanup=()=>{
        win.removeEventListener('hashchange',anchor);
        win.removeEventListener('pagehide',hide);
        doc.removeEventListener('click',leaving,true);
      };
    });
  }
  ngOnDestroy(){this.cleanup?.();}
  select(event:MouseEvent){
    const target=event.target as Element|null;
    const decision=target?.closest<HTMLButtonElement>('button[data-decision]');
    if(decision && this.host.nativeElement.contains(decision)){
      this.answer(decision);
      return;
    }
    const button=target?.closest<HTMLButtonElement>('button.tab');
    if(!button || !this.host.nativeElement.contains(button))return;
    const {n,mode,scale}=button.dataset;
    if(n && ['0','1','2'].includes(n))this.setting=n;
    if(mode && ['long','reverse'].includes(mode))this.mode=mode;
    if(scale && ['45','85','365'].includes(scale))this.scale=scale;
    this.render();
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
    const article=this.host.nativeElement.querySelector('article.new-practical');
    if(!article)return;
    for(const panel of article.querySelectorAll<HTMLElement>('[data-panel]'))panel.hidden=panel.dataset['panel']!==this.setting+'-'+this.mode;
    for(const comparison of article.querySelectorAll<HTMLElement>('[data-compare]'))comparison.hidden=comparison.dataset['compare']!==this.mode;
    for(const window of article.querySelectorAll<HTMLElement>('[data-window]'))window.hidden=window.dataset['window']!==this.scale;
    for(const button of article.querySelectorAll<HTMLButtonElement>('button.tab')){
      const {n,mode,scale}=button.dataset;
      const active=n!==undefined?n===this.setting:mode!==undefined?mode===this.mode:scale===this.scale;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    }
  }
}
