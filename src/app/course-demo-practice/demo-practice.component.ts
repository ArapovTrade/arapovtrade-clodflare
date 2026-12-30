import {cachedNumberFormat} from '../servises/cached-number-format';
import {ChangeDetectionStrategy,Component,ElementRef,Input,OnDestroy,afterNextRender,inject,signal,computed} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {Lang,demoCopy} from './demo-practice.copy';
import {ENTRY,PRICE_PRESETS,PricePreset,createAccount,openLong,movePrice,closePosition,equity,floatingResult} from './demo-practice.model';

@Component({
 selector:'app-course-demo-practice',standalone:true,templateUrl:'./demo-practice.component.html',
 styleUrl:'./demo-practice.component.scss',changeDetection:ChangeDetectionStrategy.OnPush
})
export class DemoPracticeComponent implements OnDestroy{
 @Input() lang:Lang='ru';

 private readonly doc=inject(DOCUMENT);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 readonly opened=signal(false);
 readonly account=signal(createAccount());
 readonly equity=computed(()=>equity(this.account()));
 readonly floating=computed(()=>floatingResult(this.account()));
 readonly prices=PRICE_PRESETS;
 readonly entry=ENTRY;
 constructor(){
  afterNextRender(()=>{
   const view=this.doc.defaultView;if(!view)return;
   this.hashListener=()=>{const id=this.host.nativeElement.id;if(id&&view.location.hash==='#'+id)this.opened.set(true);};
   view.addEventListener('hashchange',this.hashListener);this.hashListener();
  });
 }
 ngOnDestroy(){if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);}
 get t(){return demoCopy[this.lang];}
 get locale(){return this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US';}
 format(value:number){return cachedNumberFormat(this.locale,{maximumFractionDigits:0}).format(value)+' USD';}
 signed(value:number){return (value>0?'+':value<0?'−':'')+this.format(Math.abs(value));}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 open(){this.account.update(openLong);}
 setPrice(price:PricePreset){this.account.update(a=>movePrice(a,price));}
 close(){this.account.update(closePosition);}
 reset(){this.account.set(createAccount());}
 X(price:number){return 22+(price-94)/12*266;}
}
