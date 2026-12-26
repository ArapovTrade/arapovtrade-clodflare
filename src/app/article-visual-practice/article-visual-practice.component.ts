import { ChangeDetectionStrategy, Component, ElementRef, Input, OnDestroy, afterNextRender, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { articlePractices, practiceLabels, type ArticlePracticeKey, type PracticeLang, type PracticeSeries } from './article-visual-practice.data';

@Component({
 selector:'app-article-visual-practice',standalone:true,
 templateUrl:'./article-visual-practice.component.html',
 styleUrls:['../course-micro-practice/micro-practice.component.scss','./article-visual-practice.component.scss'],
 changeDetection:ChangeDetectionStrategy.OnPush,
})
export class ArticleVisualPracticeComponent implements OnDestroy {
 @Input({required:true}) kind!:ArticlePracticeKey;
 @Input({required:true}) lang:PracticeLang='ru';
 @Input() dark=false;
 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly index=signal(0);
 readonly answers=signal<Readonly<Record<number,number>>>({});
 constructor(){afterNextRender(()=>{
  const view=this.doc.defaultView;if(!view)return;
  this.hashListener=()=>{const id=this.host.nativeElement.id;if(id&&view.location.hash==='#'+id)this.opened.set(true);};
  view.addEventListener('hashchange',this.hashListener);this.hashListener();
 });}
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return practiceLabels[this.lang];}
 get exercise(){return articlePractices[this.kind];}
 get scenario(){return this.exercise.cases[this.index()];}
 get answer(){return this.answers()[this.index()]??null;}
 get visibleZones(){return [...(this.scenario.zones??[]),...(this.answer===null?[]:this.scenario.revealZones??[])];}
 get n(){return Math.max(...this.scenario.series.map(s=>s.values.length));}
 get bounds(){
  if(this.kind==='rsi-indicator'||(this.kind==='stochastic-oscillator'&&this.index()===1))return {lo:0,hi:100,step:20};
  const values=[...this.scenario.series.flatMap(s=>s.values),...(this.scenario.zones??[]).flatMap(z=>[z.lo,z.hi])];
  const lo=this.scenario.bar?0:Math.min(...values),hi=Math.max(...values);
  const span=Math.max(hi-lo,.1);const raw=span/4;
  const pow=10**Math.floor(Math.log10(raw));const unit=raw/pow;
  const step=(unit<=1?1:unit<=2?2:unit<=5?5:10)*pow;
  return {lo:this.scenario.bar?0:Math.floor((lo-span*.045)/step)*step,hi:Math.ceil((hi+span*.045)/step)*step,step};
 }
 get candleWidth(){return Math.min(23,294/this.n*.52);}
 candleTop(i:number){return Math.min(this.Y(this.scenario.series[0].values[i]),this.Y(this.scenario.series[3].values[i]));}
 candleHeight(i:number){return Math.max(1.7,Math.abs(this.Y(this.scenario.series[0].values[i])-this.Y(this.scenario.series[3].values[i])));}
 candleColor(i:number){return this.scenario.series[3].values[i]>=this.scenario.series[0].values[i]?'#16865e':'#ba4b43';}
 volumeHeight(v:number){return 58*v/Math.max(...(this.scenario.volume??[1]));}
 formatted(s:PracticeSeries){return s.values.every(v=>v===s.values[0])?this.format(s.values[0]):s.values.map(v=>this.format(v)).join(' · ');}
 get ticks(){const b=this.bounds;return Array.from({length:Math.round((b.hi-b.lo)/b.step)+1},(_,i)=>b.lo+i*b.step);}
 X(i:number){return 36+(i+.5)*294/this.n;}
 Y(v:number){const b=this.bounds;return 12+(b.hi-v)/(b.hi-b.lo)*134;}
 points(s:PracticeSeries){return s.values.map((v,i)=>this.X(i)+','+this.Y(v)).join(' ');}
 format(n:number){return new Intl.NumberFormat(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU',{maximumFractionDigits:this.kind==='bitcoin-halving'?3:2}).format(n);}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 choose(i:number){if(i>=0&&i<this.exercise.cases.length)this.index.set(i);}
 select(i:number){if(this.answer===null)this.answers.update(a=>({...a,[this.index()]:i}));}
 reset(){this.index.set(0);this.answers.set({});}
}

