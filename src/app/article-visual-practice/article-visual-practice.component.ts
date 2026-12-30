import {cachedNumberFormat} from '../servises/cached-number-format';
import { ChangeDetectionStrategy, ViewEncapsulation, Component, ElementRef, Input, OnDestroy, afterNextRender, inject, signal, computed } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { ArticlePractice, ArticlePracticeKey, PracticeLang, PracticeSeries } from './article-visual-practice.data';
import { practiceLabels } from './article-visual-practice-labels';

@Component({
 selector:'app-article-visual-practice', encapsulation: ViewEncapsulation.None, host: { class: 'micro-practice-scope' },standalone:true,
 templateUrl:'./article-visual-practice.component.html',
 styleUrls:['../course-micro-practice/micro-practice.component.scss','./article-visual-practice.component.scss'],
 changeDetection:ChangeDetectionStrategy.OnPush,
})
export class ArticleVisualPracticeComponent implements OnDestroy {
 private readonly kindValue=signal<ArticlePracticeKey|undefined>(undefined);
 private readonly langValue=signal<PracticeLang>('ru');
 private readonly exerciseValue=signal<ArticlePractice|undefined>(undefined);
 @Input({required:true}) set kind(value:ArticlePracticeKey){this.kindValue.set(value);}
 get kind(){return this.kindValue()!;}
 @Input({required:true}) set lang(value:PracticeLang){this.langValue.set(value);}
 get lang(){return this.langValue();}
 @Input({required:true}) set exercise(value:ArticlePractice){this.exerciseValue.set(value);}
 get exercise(){return this.exerciseValue()!;}

 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 private dockObserver?:IntersectionObserver;
 private bodyInView=false;
 readonly opened=signal(false);
 readonly index=signal(0);
 readonly answers=signal<Readonly<Record<number,number>>>({});
 constructor(){afterNextRender(()=>{
  const view=this.doc.defaultView;if(!view)return;
  this.hashListener=()=>{const id=this.host.nativeElement.id;if(id&&view.location.hash==='#'+id)this.opened.set(true);};
  view.addEventListener('hashchange',this.hashListener);this.hashListener();
  const body=this.host.nativeElement.querySelector('.micro-body');
  if(body&&typeof IntersectionObserver!=='undefined'){
   this.dockObserver=new IntersectionObserver(([entry])=>{this.bodyInView=!!entry?.isIntersecting;this.syncDock();});
   this.dockObserver.observe(body);
  }
 });}
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);this.dockObserver?.disconnect();this.host.nativeElement.removeAttribute('data-article-practice-visible');}
 private syncDock(){this.host.nativeElement.toggleAttribute('data-article-practice-visible',this.opened()&&this.bodyInView);}
 get t(){return practiceLabels[this.lang];}
 get scenario(){return this.exercise.cases[this.index()];}
 get answer(){return this.answers()[this.index()]??null;}
 get chartVisible(){return !this.scenario.hideChart&&(!this.scenario.revealChart||this.answer!==null);}
 private readonly visibleSeriesValue=computed(()=>this.answer!==null?this.scenario.series:this.scenario.series.filter(s=>!s.revealAfterAnswer).map(s=>s.revealLast?{...s,values:s.values.slice(0,-s.revealLast)}:s));
 get visibleSeries(){return this.visibleSeriesValue();}
 get waveLengths(){const v=this.scenario.series[0].values;return [1,3,5].map(i=>({wave:i,length:Math.abs(v[i]-v[i-1])}));}
 get waveLabel(){return this.lang==='ru'?'Волна':this.lang==='uk'?'Хвиля':'Wave';}
 private readonly visibleZonesValue=computed(()=>[...(this.scenario.zones??[]),...(this.answer===null?[]:this.scenario.revealZones??[])]);
 get visibleZones(){return this.visibleZonesValue();}
 private readonly nValue=computed(()=>Math.max(...this.scenario.series.map(s=>s.values.length)));
 get n(){return this.nValue();}
 // All SVG points share one set of bounds. Recalculate only when the exercise,
 // scenario, answer or kind changes, never once per rendered coordinate.
 private readonly boundsValue=computed(()=>{
  if(this.kind==='rsi-indicator'||(this.kind==='stochastic-oscillator'&&this.index()===1))return {lo:0,hi:100,step:20};
  const values=[...this.visibleSeries.flatMap(s=>s.values),...this.visibleZones.flatMap(z=>[z.lo,z.hi])];
  const lo=this.scenario.bar?0:Math.min(...values),hi=Math.max(...values);
  const span=Math.max(hi-lo,.1);const raw=span/4;
  const pow=10**Math.floor(Math.log10(raw));const unit=raw/pow;
  const step=(unit<=1?1:unit<=2?2:unit<=5?5:10)*pow;
  return {lo:this.scenario.bar?0:Math.floor((lo-span*.045)/step)*step,hi:Math.ceil((hi+span*.045)/step)*step,step};
 });
 get bounds(){return this.boundsValue();}
 private readonly plotLeftValue=computed(()=>Math.max(36,Math.max(...this.ticks.map(t=>this.format(t).length))*7+10));
 get plotLeft(){return this.plotLeftValue();}
 get plotRight(){return 330;}
 get plotWidth(){return this.plotRight-this.plotLeft;}
 get candleWidth(){return Math.min(23,this.plotWidth/this.n*.52);}
 candleTop(i:number){return Math.min(this.Y(this.scenario.series[0].values[i]),this.Y(this.scenario.series[3].values[i]));}
 candleHeight(i:number){return Math.max(1.7,Math.abs(this.Y(this.scenario.series[0].values[i])-this.Y(this.scenario.series[3].values[i])));}
 candleColor(i:number){return this.scenario.series[3].values[i]>=this.scenario.series[0].values[i]?'#16865e':'#ba4b43';}
 private readonly volumeMaxValue=computed(()=>Math.ceil(Math.max(...(this.scenario.volume??[1]))/300)*300);
 get volumeMax(){return this.volumeMaxValue();}
 volumeHeight(v:number){return 58*v/this.volumeMax;}
 get volumeTicks(){return [0,this.volumeMax/3,this.volumeMax*2/3,this.volumeMax];}
 get fvgPoints(){return this.kind==='imbalance-fvg'&&this.answer!==null?(this.index()===0?[{i:0,v:102},{i:2,v:106}]:[{i:3,v:105}]):[];}
 get explanation(){
  if(this.kind==='trading-without-a-stop-loss'&&this.index()===0&&this.answer!==null){
   const notes={ru:['50 $ — убыток по цене 79,50 $, а не по текущей 78 $.','','140 $ — только гипотетический убыток по цене 75 $.'],uk:['50 $ — збиток за ціни 79,50 $, а не за поточної 78 $.','','140 $ — лише гіпотетичний збиток за ціни 75 $.'],en:['$50 is the loss at $79.50, not the current $78.','','$140 would be the hypothetical loss at $75.']};
   const note=notes[this.lang][this.answer];return note?note+' '+this.scenario.explanation[this.lang]:this.scenario.explanation[this.lang];
  }
  return this.scenario.explanation[this.lang];
 }
 get volumeFocus(){return this.kind==='why-traders-buy-high-and-sell-low'&&this.answer!==null;}
 get repeatLabel(){return this.lang==='ru'?'Повторить эту ситуацию':this.lang==='uk'?'Повторити цю ситуацію':'Retry this scenario';}
 get resetLabel(){return this.lang==='ru'?'Сбросить обе':this.lang==='uk'?'Скинути обидві':'Reset both';}
 formatted(s:PracticeSeries){return s.values.every(v=>v===s.values[0])?this.format(s.values[0]):s.values.map(v=>this.format(v)).join(' · ');}
 private readonly ticksValue=computed(()=>{const b=this.bounds;return Array.from({length:Math.round((b.hi-b.lo)/b.step)+1},(_,i)=>b.lo+i*b.step);});
 get ticks(){return this.ticksValue();}
 X(i:number){return this.plotLeft+(i+.5)*this.plotWidth/this.n;}
 Y(v:number){const b=this.bounds;return this.scenario.waveLabels?22+(b.hi-v)/(b.hi-b.lo)*120:12+(b.hi-v)/(b.hi-b.lo)*134;}
 waveY(i:number){const y=this.Y(this.scenario.series[0].values[i]);return i%2?y-9:y+15;}
 points(s:PracticeSeries){return s.values.map((v,i)=>this.X(i)+','+this.Y(v)).join(' ');}
 format(n:number){return cachedNumberFormat(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU',{maximumFractionDigits:this.kind==='bitcoin-halving'?3:2}).format(n);}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);this.syncDock();}
 choose(i:number){if(i>=0&&i<this.exercise.cases.length)this.index.set(i);}
 select(i:number){
  if(this.answer!==null)return;
  const index=this.index();
  this.answers.update(a=>({...a,[index]:i}));
  const view=this.doc.defaultView;
  view?.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
   if(this.index()!==index||this.answer===null)return;
   const feedback=this.host.nativeElement.querySelector<HTMLElement>('.micro-feedback');
   const selected=this.host.nativeElement.querySelector<HTMLElement>('.visual-choices [aria-pressed="true"]');
   if(!feedback||!selected)return;
   const f=feedback.getBoundingClientRect(), a=selected.getBoundingClientRect();
   const height=view.visualViewport?.height??view.innerHeight;
   if(f.top+48>height-55){
    const maxShift=Math.max(0,a.top-65);
    const shift=Math.min(Math.max(0,f.top+Math.min(98,f.height)-height+55),maxShift);
    if(shift>0)view.scrollBy({top:shift,behavior:view.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   }
  }));
 }
 repeat(){const i=this.index();this.answers.update(a=>Object.fromEntries(Object.entries(a).filter(([key])=>Number(key)!==i)));}
 reset(){this.index.set(0);this.answers.set({});}
}

