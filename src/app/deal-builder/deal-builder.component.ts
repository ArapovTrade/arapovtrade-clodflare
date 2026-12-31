import {cachedNumberFormat} from '../servises/cached-number-format';
import {ChangeDetectionStrategy,Component,ElementRef,Input,OnDestroy,ViewChild,afterNextRender,computed,inject,signal} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {DEAL_COPY} from './deal-builder.copy';
import {Candle,Direction,Plan,Progress,SCENES,Tool,advance,entry,entryKind,entryCompatible,entryFill,plannedEntry,evaluate,initialPlan,initialProgress,revealAll,sizing,startLevel,validPrice,validRisk,validStops} from './deal-builder.model';

import {DEAL_SCENE_PREFIX,DEAL_STORAGE_KEY,mergeDealProgress,readDealProgress,writeDealProgress} from './deal-builder.storage';
type Lang='ru'|'uk'|'en';
type PriceField='level'|'stop'|'target'|'capital'|'risk';

@Component({
 selector:'app-deal-builder',
 standalone:true,
 templateUrl:'./deal-builder.component.html',
 styleUrl:'./deal-builder.component.scss',
 changeDetection:ChangeDetectionStrategy.OnPush
})
export class DealBuilderComponent implements OnDestroy{
 @Input() language:Lang='ru';
 @Input() set lang(value:Lang){this.language=value;}
 @ViewChild('plot',{static:true}) plot?:ElementRef<SVGSVGElement>;
 private doc=inject(DOCUMENT);
 private observer?:ResizeObserver;
 private loaded=false;
 private dirtyScenes=new Set<number>();
 private dirtyIndex=false;
 private storageListener?:(event:StorageEvent)=>void;
 readonly progress=signal<Progress>(initialProgress());
 readonly storageAvailable=signal(true);
 readonly width=signal(760);
 readonly tool=signal<Tool>('level');
 readonly scenes=SCENES;
 readonly p=computed(()=>this.progress().plans[this.progress().index]);
 readonly scene=computed(()=>SCENES[this.progress().index]);
 readonly marketPrice=computed(()=>entry(this.scene()));
 readonly entry=computed(()=>plannedEntry(this.scene(),this.p()));
 readonly entryMode=computed(()=>entryKind(this.p()));
 readonly fill=computed(()=>entryFill(this.scene(),this.p()));
 readonly calculation=computed(()=>sizing(this.scene(),this.p()));
 readonly exit=computed(()=>evaluate(this.scene(),this.p()));
 private readonly visibleFuture=computed(()=>this.p().reveal);
 readonly rows=computed(()=>this.scene().past.concat(this.scene().future.slice(0,this.visibleFuture())));
 readonly completed=computed(()=>this.p().step===6&&(!!this.exit()||this.p().reveal>=this.scene().future.length));
 readonly currentPrice=computed(()=>this.rows().at(-1)![3]);
 readonly activePnl=computed(()=>{
  const fill=this.fill();if(!fill||fill.kind!=='filled')return 0;
  return (this.currentPrice()-fill.price)*(this.p().side==='sell'?-1:1)*fill.units;
 });
 constructor(){
  afterNextRender(()=>{
   const w=this.doc.defaultView;
   if(!w)return;
   try{this.progress.set(readDealProgress(w.localStorage));}catch{this.storageAvailable.set(false);}
   this.storageListener=e=>{
    if(e.key===null||e.key===DEAL_STORAGE_KEY||e.key.startsWith(DEAL_SCENE_PREFIX)){
     try{this.mergeExternal(w.localStorage,true);}catch{/* a failed read must not replace the local plan */}
    }
   };
   w.addEventListener('storage',this.storageListener);
   this.loaded=true;this.syncTool();
   const el=this.plot?.nativeElement;
   if(el&&typeof ResizeObserver!=='undefined'){
    this.observer=new ResizeObserver(entries=>{
     const value=Math.round(entries[0]?.contentRect.width??0);
     if(value>=200)this.width.set(value);
    });this.observer.observe(el);
   }
  });
 }
 ngOnDestroy(){this.observer?.disconnect();if(this.storageListener)this.doc.defaultView?.removeEventListener('storage',this.storageListener);}
 get t(){return DEAL_COPY[this.language]??DEAL_COPY.ru;}
 get locale(){return this.language==='uk'?'uk-UA':this.language==='en'?'en-US':'ru-RU';}
 format(v:number,digits=2){return cachedNumberFormat(this.locale,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(Math.abs(v)<.5*10**(-digits)?0:v);}
 formatPrice(v:number){return cachedNumberFormat(this.locale,{maximumFractionDigits:2}).format(v);}
 signed(v:number){return (v>0?'+':'')+this.format(v);}
 private mergeExternal(storage:Storage,preserveActive:boolean){
  const remote=readDealProgress(storage);
  this.progress.update(local=>mergeDealProgress(local,remote,this.dirtyScenes,preserveActive));
 }
 private save(){
  if(!this.loaded)return;
  try{
   const storage=this.doc.defaultView?.localStorage;if(!storage){this.storageAvailable.set(false);return;}
   this.mergeExternal(storage,true);
   const merged=writeDealProgress(storage,this.progress(),this.dirtyScenes,this.dirtyIndex);
   this.dirtyScenes.clear();this.dirtyIndex=false;
   this.progress.update(local=>mergeDealProgress(local,merged,this.dirtyScenes,true));
   this.storageAvailable.set(true);
  }catch{this.storageAvailable.set(false);}
 }
 private update(p:Plan){
  this.dirtyScenes.add(this.progress().index);this.dirtyIndex=true;
  this.progress.update(v=>({...v,plans:v.plans.map((x,i)=>i===v.index?p:x)}));this.save();
 }
 private syncTool(){this.tool.set(this.p().step===2?'level':this.p().step===4?'stop':null);}
 selectScenario(event:Event){
  const index=Number((event.target as HTMLSelectElement).value);
  if(Number.isInteger(index)&&index>=0&&index<SCENES.length)this.go(index);
 }
 private go(index:number){
  if(index===this.progress().index){this.dirtyIndex=true;this.syncTool();this.save();return;}
  // Explicit navigation may refresh the scene being opened, but a remote
  // storage event must never replace this tab's currently edited form.
  try{const storage=this.doc.defaultView?.localStorage;if(storage)this.mergeExternal(storage,false);}catch{}
  this.progress.update(v=>({...v,index}));this.dirtyIndex=true;this.syncTool();this.save();
 }
 chooseDirection(side:Direction){
  if(this.p().step!==1)return;
  const e=this.marketPrice();
  this.update({...this.p(),side,...(side==='skip'?{level:null,reason:null}:{}),stop:side==='sell'?e+4:e-4,target:side==='sell'?e-8:e+8});
 }
 chooseReason(reason:number){
  if(this.p().step!==3)return;const old=this.p(),p={...old,reason,legacyMarket:false};
  const e=plannedEntry(this.scene(),p),before=plannedEntry(this.scene(),old);
  if(old.reason!==reason||old.stop===before+(old.side==='sell'?4:-4)&&old.target===before+(old.side==='sell'?-8:8)){
   p.stop=e+(p.side==='sell'?4:-4);p.target=e+(p.side==='sell'?-8:8);
  }
  this.update(p);
 }
 get conditionAbove(){return this.entryMode()==='breakout'?this.p().side==='buy':this.p().side==='sell';}
 get entryCondition(){return this.p().reason===null?'':this.entryMode()==='market'?this.t.marketEntry:this.conditionAbove?this.t.levelAbove:this.t.levelBelow;}
 get plannedEntryLabel(){return this.entryMode()==='market'?this.t.enter:this.t.plannedEntry;}
 get actualEntryText(){const f=this.fill();return f?.kind==='filled'?this.t.actualEntry+' '+this.formatPrice(f.price)+' USD · '+this.t.quantity+' '+this.format(f.units,4)+' '+this.t.units+' · '+this.t.actualRiskAtFill+' '+this.format(f.risk)+' USD':'';}
 get resultMessage(){const x=this.exit();return x?.kind==='unfilled'?this.t.unfilledText:x?.kind==='cancelled'?this.t.cancelledText:this.t.ambiguous;}

 setTool(tool:Tool){if(this.p().step===4&&(tool==='stop'||tool==='target'))this.tool.set(tool);}
 field(event:Event,key:PriceField){
  const step=this.p().step;
  if((key==='level'&&step!==2)||((key==='stop'||key==='target')&&step!==4)||((key==='capital'||key==='risk')&&step!==5))return;
  const input=event.target as HTMLInputElement;
  const v=input.valueAsNumber;
  const value=(key==='risk'?validRisk(v):validPrice(v)&&(key==='capital'||v>=1))?v:null;
  this.update({...this.p(),[key]:value});
 }
 get canNext(){
  const p=this.p();
  switch(p.step){
   case 1:return p.side!=='';
   case 2:return validPrice(p.level);
   case 3:return entryCompatible(this.scene(),p);
   case 4:return validStops(this.scene(),p);
   case 5:return !!this.calculation();
   default:return true;
  }
 }
 next(){
  const p=this.p();if(!this.canNext)return;
  if(p.step===1&&p.side==='skip'){this.update({...p,step:6});this.syncTool();return;}
  if(p.step<6){
   let next={...p,step:p.step+1,...(p.step===1?{level:startLevel(this.scene(),p.level)}:{})};
   if(p.step===3&&!validStops(this.scene(),p)){const e=this.entry();next={...next,stop:e+(p.side==='sell'?4:-4),target:e+(p.side==='sell'?-8:8)};}
   this.update(next);this.syncTool();return;}
  if(this.completed()){this.go((this.progress().index+1)%SCENES.length);return;}
  this.update(advance(this.scene(),p));
 }
 previous(){if(this.p().step>1&&this.p().step<6){this.update({...this.p(),step:this.p().step-1});this.syncTool();}}
 revealAll(){this.update(revealAll(this.scene(),this.p()));}
 repeat(){this.update(initialPlan());this.syncTool();}
 get ratio(){
  const p=this.p();return validStops(this.scene(),p)?Math.abs(p.target!-this.entry())/Math.abs(this.entry()-p.stop!):null;
 }
 get W(){return this.width();}
 get H(){return this.W<480?236:300;}
 readonly left=12;
 readonly right=54;
 readonly top=18;
 readonly bottom=27;
 get plotW(){return this.W-this.left-this.right;}
 get plotH(){return this.H-this.top-this.bottom;}
 // Reserve five empty candle slots to the right, including after the final reveal.
 readonly rightPaddingSlots=5;
 get spacing(){return this.plotW/(this.scene().past.length+this.scene().future.length+this.rightPaddingSlots);}
 get candleW(){return Math.max(4,Math.min(12,this.spacing*.58));}
 x(i:number){return this.left+this.spacing*(i+.5);}
 y(price:number){const s=this.scale();return this.top+(s.hi-price)/(s.hi-s.lo)*this.plotH;}
 bodyY(c:Candle){return Math.min(this.y(c[0]),this.y(c[3]));}
 bodyH(c:Candle){return Math.max(1.8,Math.abs(this.y(c[0])-this.y(c[3])));}
 get marks(){
  const p=this.p(),m:{kind:'level'|'entry'|'stop'|'target';price:number;label:string}[]=[];
  if(p.step>=2&&validPrice(p.level)&&!(p.step>=4&&p.side!=='skip'&&p.level===this.entry()))m.push({kind:'level',price:p.level,label:this.t.levelShort});
  if(p.step>=4&&p.side!=='skip'){
   const fill=this.fill();m.push({kind:'entry',price:this.entry(),label:fill?.kind==='filled'&&fill.price===this.entry()?this.t.enter:this.plannedEntryLabel});
   if(validPrice(p.stop))m.push({kind:'stop',price:p.stop,label:this.t.stop});
   if(validPrice(p.target))m.push({kind:'target',price:p.target,label:this.t.target});
  }
  return m;
 }
 readonly scale=computed(()=>{
  // Scale depends solely on visible prices and user's plan; never on unexposed future OHLC.
  const vals=this.rows().flatMap(c=>[c[1],c[2]]),p=this.p();
  if(p.step>=2&&validPrice(p.level))vals.push(p.level);
  if(p.step>=4&&p.side!=='skip'){vals.push(this.entry());if(validPrice(p.stop))vals.push(p.stop);if(validPrice(p.target))vals.push(p.target);const f=this.fill();if(f?.kind==='filled')vals.push(f.price);}
  const min=Math.min(...vals),max=Math.max(...vals),pad=Math.max(1,(max-min)*.08);
  const raw=(max-min+2*pad)/5,base=10**Math.floor(Math.log10(raw));
  const interval=[1,2,2.5,5,10].map(n=>n*base).find(n=>n>=raw)??base*10;
  const lo=Math.floor((min-pad)/interval)*interval,hi=Math.ceil((max+pad)/interval)*interval;
  const ticks=Array.from({length:Math.round((hi-lo)/interval)+1},(_,i)=>lo+i*interval);
  return {lo,hi,ticks};
 },{equal:(a,b)=>a.lo===b.lo&&a.hi===b.hi&&a.ticks.length===b.ticks.length&&a.ticks.every((v,i)=>v===b.ticks[i])});
 // A change to risk/capital does not change visible candles or their scale.
 readonly candleRenderRows=computed(()=>this.rows().map((c,i)=>{
  const x=this.x(i),open=this.y(c[0]),close=this.y(c[3]),width=this.candleW;
  return {up:c[3]>=c[0],x,left:x-width/2,high:this.y(c[1]),low:this.y(c[2]),top:Math.min(open,close),height:Math.max(1.8,Math.abs(open-close)),width};
 }));
 readonly dayTicks=[0,6,12,18,24];
 get shadeStart(){return this.left+this.rows().length*this.spacing;}
 get shadeWidth(){return Math.max(0,(this.scene().past.length+this.scene().future.length-this.rows().length)*this.spacing);}
 get chartActive(){return this.p().step===2||(this.p().step===4&&this.tool()!==null);}
 get markLabels(){
  // Keep adjacent price labels legible, even if levels nearly overlap.
  const sorted=this.marks.map(m=>({...m,labelY:Math.max(10,this.y(m.price)-4)})).sort((a,b)=>a.labelY-b.labelY);
  for(let i=1;i<sorted.length;i++)sorted[i].labelY=Math.max(sorted[i].labelY,sorted[i-1].labelY+15);
  const excess=(sorted.at(-1)?.labelY??0)-(this.H-this.bottom-2);
  if(excess>0)for(const m of sorted)m.labelY-=excess;
  return sorted;
 }
 clickChart(event:MouseEvent){
  if(!this.chartActive)return;
  const svg=this.plot?.nativeElement;if(!svg)return;
  const matrix=svg.getScreenCTM();if(!matrix)return;
  const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
  const p=point.matrixTransform(matrix.inverse());
  if(p.x<this.left||p.x>this.left+this.plotW||p.y<this.top||p.y>this.top+this.plotH)return;
  const s=this.scale(),price=Math.round(s.hi-(p.y-this.top)/this.plotH*(s.hi-s.lo));
  if(!validPrice(price)||price<1)return;
  const key=this.p().step===2?'level':this.tool();
  if(key)this.update({...this.p(),[key]:price});
 }
}
