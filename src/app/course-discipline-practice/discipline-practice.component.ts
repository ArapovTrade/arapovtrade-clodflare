import { ChangeDetectionStrategy, ViewEncapsulation, Component, ElementRef, Input, OnDestroy, afterNextRender, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { Lang } from '../course-micro-practice/micro-practice.copy';
import { disciplineCopy } from './discipline-practice.copy';
import { entry, originalStop, widenedStop, target, quantity, choices, scenarios, before, chart, xAt, yAt, pricePath, outcome, exitX, plannedRisk, type Choice } from './discipline-practice.model';
@Component({selector:'app-course-discipline-practice', encapsulation: ViewEncapsulation.None, host: { class: 'micro-practice-scope' },standalone:true,templateUrl:'./discipline-practice.component.html',styleUrls:['../course-micro-practice/micro-practice.component.scss','./discipline-practice.component.scss'],changeDetection:ChangeDetectionStrategy.OnPush})
export class DisciplinePracticeComponent implements OnDestroy {
 @Input() lang:Lang='ru';

 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly scenarioIndex=signal(0);
 readonly choice=signal<Choice|null>(null);
 readonly scenario=computed(()=>scenarios[this.scenarioIndex()]);
 readonly path=computed(()=>pricePath(this.scenario(),this.choice()!==null));
 readonly results=computed(()=>this.choice()===null?[]:choices.map(c=>({choice:c,...outcome(this.scenario(),c)})));
 readonly choices=choices;readonly scenarios=scenarios;readonly entry=entry;readonly originalStop=originalStop;readonly widenedStop=widenedStop;readonly target=target;readonly quantity=quantity;
 readonly price=before[before.length-1];readonly currentX=xAt(before.length-1);readonly chart=chart;readonly x=xAt;readonly y=yAt;readonly risk=plannedRisk;readonly exitX=exitX;
 constructor(){afterNextRender(()=>{const view=this.doc.defaultView;if(!view)return;
  this.hashListener=()=>{const host=this.host.nativeElement;if(host.id&&view.location.hash==='#'+host.id)this.opened.set(true);};
  view.addEventListener('hashchange',this.hashListener);this.hashListener();
 });}
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return disciplineCopy[this.lang]??disciplineCopy.ru;}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 select(i:number){if(i>=0&&i<scenarios.length){this.scenarioIndex.set(i);this.choice.set(null);}}
 choose(c:Choice){if(this.choice()===null&&choices.includes(c))this.choice.set(c);}
 reset(){this.choice.set(null);}
 signed(n:number){return n>0?'+'+n:n<0?'−'+Math.abs(n):'0';}
 label(i:number){return this.lang==='en'?['A','B'][i]:['А','Б'][i];}
}
