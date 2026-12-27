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
 get exercise(){return articlePractices[this.kind];}
 get scenario(){return this.exercise.cases[this.index()];}
 get answer(){return this.answers()[this.index()]??null;}
 get chartVisible(){return !this.scenario.hideChart&&(!this.scenario.revealChart||this.answer!==null);}
 get visibleSeries(){return this.answer!==null?this.scenario.series:this.scenario.series.filter(s=>!s.revealAfterAnswer).map(s=>s.revealLast?{...s,values:s.values.slice(0,-s.revealLast)}:s);}
 get waveLengths(){const v=this.scenario.series[0].values;return [1,3,5].map(i=>({wave:i,length:Math.abs(v[i]-v[i-1])}));}
 get waveLabel(){return this.lang==='ru'?'Волна':this.lang==='uk'?'Хвиля':'Wave';}
 get visibleZones(){return [...(this.scenario.zones??[]),...(this.answer===null?[]:this.scenario.revealZones??[])];}
 get n(){return Math.max(...this.scenario.series.map(s=>s.values.length));}
 get bounds(){
  if(this.kind==='rsi-indicator'||(this.kind==='stochastic-oscillator'&&this.index()===1))return {lo:0,hi:100,step:20};
  const values=[...this.visibleSeries.flatMap(s=>s.values),...this.visibleZones.flatMap(z=>[z.lo,z.hi])];
  const lo=this.scenario.bar?0:Math.min(...values),hi=Math.max(...values);
  const span=Math.max(hi-lo,.1);const raw=span/4;
  const pow=10**Math.floor(Math.log10(raw));const unit=raw/pow;
  const step=(unit<=1?1:unit<=2?2:unit<=5?5:10)*pow;
  return {lo:this.scenario.bar?0:Math.floor((lo-span*.045)/step)*step,hi:Math.ceil((hi+span*.045)/step)*step,step};
 }
 get plotLeft(){return Math.max(36,Math.max(...this.ticks.map(t=>this.format(t).length))*7+10);}
 get plotRight(){return 330;}
 get plotWidth(){return this.plotRight-this.plotLeft;}
 get candleWidth(){return Math.min(23,this.plotWidth/this.n*.52);}
 candleTop(i:number){return Math.min(this.Y(this.scenario.series[0].values[i]),this.Y(this.scenario.series[3].values[i]));}
 candleHeight(i:number){return Math.max(1.7,Math.abs(this.Y(this.scenario.series[0].values[i])-this.Y(this.scenario.series[3].values[i])));}
 candleColor(i:number){return this.scenario.series[3].values[i]>=this.scenario.series[0].values[i]?'#16865e':'#ba4b43';}
 volumeHeight(v:number){return 58*v/Math.max(...(this.scenario.volume??[1]));}
 formatted(s:PracticeSeries){return s.values.every(v=>v===s.values[0])?this.format(s.values[0]):s.values.map(v=>this.format(v)).join(' · ');}
 get ticks(){const b=this.bounds;return Array.from({length:Math.round((b.hi-b.lo)/b.step)+1},(_,i)=>b.lo+i*b.step);}
 X(i:number){return this.plotLeft+(i+.5)*this.plotWidth/this.n;}
 Y(v:number){const b=this.bounds;return this.scenario.waveLabels?22+(b.hi-v)/(b.hi-b.lo)*120:12+(b.hi-v)/(b.hi-b.lo)*134;}
 waveY(i:number){const y=this.Y(this.scenario.series[0].values[i]);return i%2?y-9:y+15;}
 points(s:PracticeSeries){return s.values.map((v,i)=>this.X(i)+','+this.Y(v)).join(' ');}
 format(n:number){return new Intl.NumberFormat(this.lang==='en'?'en-US':this.lang==='uk'?'uk-UA':'ru-RU',{maximumFractionDigits:this.kind==='bitcoin-halving'?3:2}).format(n);}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);this.syncDock();}
 choose(i:number){if(i>=0&&i<this.exercise.cases.length)this.index.set(i);}
 select(i:number){if(this.answer===null)this.answers.update(a=>({...a,[this.index()]:i}));}
 reset(){this.index.set(0);this.answers.set({});}
}

