import {cachedNumberFormat} from '../servises/cached-number-format';
import { ChangeDetectionStrategy, ViewEncapsulation, Component, ElementRef, Input, OnDestroy, ViewChild, afterNextRender, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { volumeCopy, Lang } from './volume-practice.copy';
import { MAX_VOLUME, VolumeCandle, columnCenter, volumeCandles, volumeSelection } from './volume-practice.model';

@Component({
 selector:'app-course-volume-practice', encapsulation: ViewEncapsulation.None, host: { class: 'micro-practice-scope' },standalone:true,
 templateUrl:'./volume-practice.component.html',
 styleUrls:['../course-micro-practice/micro-practice.component.scss','./volume-practice.component.scss'],
 changeDetection:ChangeDetectionStrategy.OnPush,
})
export class VolumePracticeComponent implements OnDestroy{
 @Input() lang:Lang='ru';

 @ViewChild('plot',{static:true}) plot?:ElementRef<SVGSVGElement>;
 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private observer?:ResizeObserver;
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly width=signal(620);
 readonly selectedIndex=signal<number|null>(null);
 readonly candles=volumeCandles;
 readonly selected=computed(()=>this.selectedIndex()===null?null:volumeSelection(this.selectedIndex()!));
 readonly priceTicks=[99,101,103,105,107];
 readonly volumeTicks=[0,500,1000];
 readonly left=12;readonly right=45;readonly top=13;
 constructor(){afterNextRender(()=>{
  const view=this.doc.defaultView;if(!view)return;
  this.hashListener=()=>{if(this.host.nativeElement.id&&view.location.hash==='#'+this.host.nativeElement.id)this.opened.set(true);};
  view.addEventListener('hashchange',this.hashListener);this.hashListener();
  const node=this.plot?.nativeElement;
  if(node&&typeof ResizeObserver!=='undefined'){
   this.observer=new ResizeObserver(entries=>{const w=Math.round(entries[0]?.contentRect.width??0);if(w>=170&&w!==this.width())this.width.set(w);});
   this.observer.observe(node);
  }
 });}
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);this.observer?.disconnect();}
 get t(){return volumeCopy[this.lang];}
 get W(){return this.width();}
 get H(){return this.W<460?260:300;}
 get plotW(){return Math.max(100,this.W-this.left-this.right);}
 get priceBottom(){return Math.round(this.H*.57);}
 get volumeTop(){return this.priceBottom+18;}
 get volumeBottom(){return this.H-26;}
 get slotW(){return this.plotW/this.candles.length;}
 get candleW(){return Math.max(2,Math.min(24,this.slotW*.61));}
 X(i:number){return columnCenter(i,this.left,this.plotW);}
 Y(p:number){return this.top+(107-p)/8*(this.priceBottom-this.top);}
 V(v:number){return this.volumeBottom-v/MAX_VOLUME*(this.volumeBottom-this.volumeTop);}
 bodyY(c:VolumeCandle){return Math.min(this.Y(c[0]),this.Y(c[3]));}
 bodyH(c:VolumeCandle){return Math.max(1.4,Math.abs(this.Y(c[0])-this.Y(c[3])));}
 format(n:number,digits=2){return cachedNumberFormat(this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US',{maximumFractionDigits:digits}).format(n);}
 signed(n:number){return (n<0?'−':n>0?'+':'')+this.format(Math.abs(n));}
 label(i:number){const c=this.candles[i];return this.t.candle+' '+(i+1)+'. '+this.t.volume+' '+this.format(c[4])+' '+this.t.unit+'. '+this.t.open+' '+this.format(c[0])+', '+this.t.close+' '+this.format(c[3]);}
 choose(i:number){if(volumeSelection(i))this.selectedIndex.set(i);}
 chooseBySelect(e:Event){const value=(e.target as HTMLSelectElement).value;if(value==='')this.reset();else this.choose(Number(value));}
 onKey(event:Event,index:number){const e=event as KeyboardEvent;if(e.key==='Enter'||e.key===' '){e.preventDefault();this.choose(index);}}
 reset(){this.selectedIndex.set(null);}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
}
