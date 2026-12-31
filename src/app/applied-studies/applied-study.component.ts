import { Component, Input, ElementRef, inject, afterNextRender, OnDestroy, ViewEncapsulation } from '@angular/core';
import { LibraryArticleComponent } from '../library-article/library-article.component';
import { sameStudyView } from '../servises/study-view-state';

type Locale = 'ru'|'uk'|'en';
type SavedStudy = { url:string; model:string; mode:string; open:boolean[]; answers:(string|null)[]; y:number };
@Component({
  selector:'app-applied-study',standalone:true,imports:[LibraryArticleComponent],
  encapsulation:ViewEncapsulation.None,
  template:'<app-library-article [lang]="lang" [research]="true" published="2026-12-29"><ng-content /></app-library-article>',
  styleUrl:'./applied-study.component.scss',
  host:{'(click)':'onClick($event)','(change)':'onChange()'}
})
export class AppliedStudyComponent implements OnDestroy {
  @Input({required:true}) lang!:Locale;
  private readonly host:ElementRef<HTMLElement> = inject(ElementRef);
  private dispose?:()=>void;
  private remember?:()=>void;
  private controls?:{article:HTMLElement;model:HTMLSelectElement|null;mode:HTMLSelectElement|null;panels:readonly HTMLElement[]};
  private get viewControls(){
    if(this.controls)return this.controls;
    const article=this.host.nativeElement.querySelector<HTMLElement>('article.new-practical');
    if(!article)return;
    return this.controls={article,model:article.querySelector<HTMLSelectElement>('[data-study-model]'),
      mode:article.querySelector<HTMLSelectElement>('[data-study-mode]'),panels:Array.from(article.querySelectorAll<HTMLElement>('[data-study-panel]'))};
  }
  private get article(){return this.viewControls?.article;}
  private get model(){return this.viewControls?.model;}
  private get mode(){return this.viewControls?.mode;}
  constructor(){
    afterNextRender(()=>{
      const article=this.article,win=article?.ownerDocument.defaultView;if(!article||!win)return;
      const document=article.ownerDocument;
      const details=Array.from(article.querySelectorAll<HTMLDetailsElement>('details'));
      const cases=Array.from(article.querySelectorAll<HTMLElement>('[data-practice-case]'));
      const choicesByCase=cases.map(card=>Array.from(card.querySelectorAll<HTMLButtonElement>('[data-decision]')));
      const base=win.location.pathname+win.location.search;
      let url=win.location.href, navId=win.history.state?.navigationId;
      let disposed=false,timer:number|undefined;
      const valid=(select:HTMLSelectElement|null|undefined,value:string)=>!!select&&Array.from(select.options).some(o=>o.value===value);
      const anchor=()=>{let hash='';try{hash=decodeURIComponent(win.location.hash.slice(1));}catch{return}if(!hash)return;
        const target=Array.from(article.querySelectorAll<HTMLElement>('[id]')).find(e=>e.id===hash);if(!target)return;
        const d=target.closest<HTMLDetailsElement>('details');if(d)d.open=true;
        const expected=url;win.requestAnimationFrame(()=>{if(!disposed&&win.location.href===expected)target.scrollIntoView({block:'start'});});};
      const restore=()=>{
        const saved=win.history.state?.appliedStudy as SavedStudy|undefined;
        if(!saved||saved.url!==url||!Array.isArray(saved.open)||!Array.isArray(saved.answers))return false;
        if(valid(this.model,saved.model))this.model!.value=saved.model;
        if(valid(this.mode,saved.mode))this.mode!.value=saved.mode;
        details.forEach((d,i)=>d.open=saved.open[i]===true);
        cases.forEach((c,i)=>{
          const choices=choicesByCase[i];
          const chosen=choices.find(b=>b.dataset['decision']===saved.answers[i]);
          if(chosen)this.answer(chosen);
          else {choices.forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
            const feedback=c.querySelector<HTMLElement>('[data-decision-feedback]');if(feedback)feedback.hidden=true;}
        });
        this.render();
        const expected=url;
        if(Number.isFinite(saved.y))win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>{if(!disposed&&win.location.href===expected)win.scrollTo({top:saved.y,behavior:'instant'});}));
        return true;
      };
      if(!restore()){if(valid(this.mode,'reverse'))this.mode!.value='reverse';this.render();anchor();}
      // Persist only this history entry, never the destination of an Angular route change.
      this.remember=()=>{
        const state=win.history.state;
        if(disposed||win.location.href!==url||state?.navigationId!==navId)return;
        const appliedStudy:SavedStudy={url,model:this.model?.value??'',mode:this.mode?.value??'reverse',open:details.map(d=>d.open),
          answers:choicesByCase.map(choices=>choices.find(b=>b.classList.contains('active'))?.dataset['decision']??null),y:win.scrollY};
        if(sameStudyView(state?.appliedStudy,appliedStudy))return;
        try{win.history.replaceState({...state,appliedStudy},'');}catch{/* restricted history must not prevent learning */}
      };
      const changed=()=>{if(timer!==undefined)win.clearTimeout(timer);timer=win.setTimeout(()=>this.remember?.(),175);};
      const hashChanged=()=>{
        if(disposed||win.location.pathname+win.location.search!==base)return;
        url=win.location.href;navId=win.history.state?.navigationId;
        if(!restore())anchor();
        const expected=url;
        win.requestAnimationFrame(()=>{if(!disposed&&win.location.href===expected){navId=win.history.state?.navigationId;changed();}});
      };
      const leaving=(e:MouseEvent)=>{const a=(e.target as Element|null)?.closest<HTMLAnchorElement>('a[href]');if(a&&a.origin===win.location.origin&&a.target!=='_blank'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)this.remember?.();};
      const hide=()=>this.remember?.();
      const first=win.setTimeout(()=>this.remember?.(),350);
      win.addEventListener('scroll',changed,{passive:true});win.addEventListener('pagehide',hide);win.addEventListener('hashchange',hashChanged);
      document.addEventListener('click',leaving,true);article.addEventListener('toggle',changed,true);
      this.dispose=()=>{disposed=true;win.clearTimeout(first);if(timer!==undefined)win.clearTimeout(timer);win.removeEventListener('scroll',changed);win.removeEventListener('pagehide',hide);win.removeEventListener('hashchange',hashChanged);document.removeEventListener('click',leaving,true);article.removeEventListener('toggle',changed,true);this.remember=undefined;};
    });
  }
  ngOnDestroy(){this.dispose?.();}
  onClick(event:MouseEvent){
    const button=(event.target as Element|null)?.closest<HTMLButtonElement>('button[data-decision]');if(button&&this.article?.contains(button)){this.answer(button);this.remember?.();}
  }
  onChange(){this.render();this.remember?.();}
  private render(){
    const key=(this.model?.value??'0')+'-'+(this.mode?.value??'reverse');
    for(const panel of this.viewControls?.panels??[]){const hidden=panel.dataset['studyPanel']!==key;if(panel.hidden!==hidden)panel.hidden=hidden;}
  }
  private answer(button:HTMLButtonElement){
    const card=button.closest<HTMLElement>('[data-practice-case]');const feedback=card?.querySelector<HTMLElement>('[data-decision-feedback]');const status=feedback?.querySelector<HTMLElement>('[data-feedback-status]');if(!card||!feedback||!status)return;
    const correct=button.dataset['decision']===card.dataset['answerKey'];
    for(const choice of card.querySelectorAll<HTMLButtonElement>('[data-decision]')){choice.classList.toggle('active',choice===button);choice.setAttribute('aria-pressed',String(choice===button));}
    status.textContent=correct?{ru:'Верно',uk:'Правильно',en:'Correct'}[this.lang]:{ru:'Проверьте условие сигнала',uk:'Перевірте умову сигналу',en:'Check the signal condition'}[this.lang];
    feedback.hidden=false;
  }
}
