import { ChangeDetectionStrategy, ViewEncapsulation, Component, ElementRef, Input, OnDestroy, afterNextRender, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { Lang } from '../course-micro-practice/micro-practice.copy';
import { pendingCopy } from './pending-practice.copy';
import { orders, scenarios, limitPrice, trigger, cap, pendingState, chart, ticks, xAt, yAt, quotePath, type PendingOrder } from './pending-practice.model';
@Component({selector:'app-course-pending-practice', encapsulation: ViewEncapsulation.None, host: { class: 'micro-practice-scope' },standalone:true,templateUrl:'./pending-practice.component.html',styleUrls:['../course-micro-practice/micro-practice.component.scss','./pending-practice.component.scss'],changeDetection:ChangeDetectionStrategy.OnPush})
export class PendingPracticeComponent implements OnDestroy {
 @Input() lang:Lang='ru';
 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly scenarioIndex=signal(0);
 readonly selectedOrder=signal<PendingOrder|null>(null);
 readonly step=signal(0);
 readonly quotes=computed(()=>scenarios[this.scenarioIndex()].quotes);
 readonly visible=computed(()=>this.quotes().slice(0,this.step()+1));
 readonly ask=computed(()=>this.quotes()[this.step()]);
 readonly state=computed(()=>{const o=this.selectedOrder();return o===null?null:pendingState(o,this.quotes(),this.step());});
 readonly path=computed(()=>quotePath(this.quotes(),this.step()));
 readonly completed=computed(()=>this.step()===this.quotes().length-1);
 readonly scenarios=scenarios;readonly orders=orders;readonly chart=chart;readonly ticks=ticks;readonly x=xAt;readonly y=yAt;
 readonly limitPrice=limitPrice;readonly trigger=trigger;readonly cap=cap;
 constructor(){afterNextRender(()=>{const view=this.doc.defaultView;if(!view)return;this.hashListener=()=>{const host=this.host.nativeElement;if(host.id&&view.location.hash==='#'+host.id)this.opened.set(true);};view.addEventListener('hashchange',this.hashListener);this.hashListener();});}
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return pendingCopy[this.lang]??pendingCopy.ru;}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 selectScenario(i:number){if(i>=0&&i<scenarios.length){if(i===this.scenarioIndex())return;this.scenarioIndex.set(i);this.step.set(0);}}
 choose(o:PendingOrder){if(orders.includes(o)&&o!==this.selectedOrder()){this.step.set(0);this.selectedOrder.set(o);}}
 next(){if(this.selectedOrder()&&!this.completed())this.step.update(i=>i+1);}
 repeat(){this.step.set(0);}
 reset(){this.step.set(0);this.selectedOrder.set(null);}
 label(i:number){return this.lang==='en'?['A','B'][i]:['А','Б'][i];}
 get status(){const s=this.state();if(!s)return '';if(s.status==='executed')return this.t.executed+' · '+s.fillPrice+' · '+this.t.step+' '+(s.fillStep!+1);if(this.completed())return this.t.notFilled;if(s.status==='activatedLimit')return this.t.activation+': '+s.activationPrice+'. '+this.t.activatedLimit;return this.t[s.status];}
 get orderRule(){return this.selectedOrder()==='limit'?this.t.limitRule:this.selectedOrder()==='stop'?this.t.stopRule:this.selectedOrder()==='stopLimit'?this.t.stopLimitRule:'';}
}
