/** All prices are illustrative. These are not historical quotes or forecasts. */
export type Candle = readonly [number, number, number, number];
export type Direction = ''|'buy'|'sell'|'skip';
export type Tool = 'level'|'stop'|'target'|null;
export interface Scene {readonly past:readonly Candle[]; readonly future:readonly Candle[];}
const past: readonly Candle[] = [[94,95.8,93.5,95.2],[95.2,96.4,94.7,96],[96,97.8,95.7,97.1],[97.1,97.7,95.8,96.3],[96.3,97.9,95.9,97.5],[97.5,99,96.8,98.6],[98.6,100.7,98.1,100.1],[100.1,100.5,98.4,99],[99,99.8,97.9,98.4],[98.4,100.1,98,99.7],[99.7,100.8,99.2,100.2],[100.2,102.6,99.8,102.1],[102.1,104,101.7,103.6],[103.6,104.6,102.5,103.1],[103.1,105.4,102.8,105],[105,106.2,104.2,105.7],[105.7,106,103.6,104],[104,104.5,101.7,102.4],[102.4,103.3,99.8,100.5],[100.5,102.6,100.1,102]];
const future: readonly Candle[] = [[102,104,101.2,103.5],[103.5,105.4,103,105],[105,106,103.9,104.4],[104.4,107.3,104,106.9],[106.9,109,106,108.6],[108.6,110.9,108,110.5]];
const invert = (rows:readonly Candle[]): Candle[] => rows.map(([o,h,l,c])=>[204-o,204-l,204-h,204-c]);
function bars(points:readonly number[]): Candle[]{return points.slice(1).map((c,i)=>{const o=points[i];return [o,Math.max(o,c)+.6,Math.min(o,c)-.6,c];});}
export const SCENES: readonly Scene[]=[
 {past,future},
 {past:invert(past),future:invert(future)},
 {past:bars([100,98,101,104,103,99,96,98,102,105,103,100,97,99,105,103,99,98,100,102,102]),future:bars([102,104,105,101,99,97,100])},
 {past:bars([95,96,98,99,98,97,99,100,101,100,98,99,101,103,104,103,105,106,104,102,102]),future:bars([102,101,99,97,98,95,94])},
 {past:bars([108,107,105,103,104,102,100,101,98,97,99,101,100,98,97,96,98,101,103,102,102]),future:bars([102,103,105,104,108,111,110])}
];
export interface Plan {step:number;side:Direction;level:number|null;reason:number|null;stop:number|null;target:number|null;capital:number|null;risk:number|null;reveal:number;legacyMarket?:boolean;}
export interface Progress {version:2;index:number;plans:Plan[];}
export const initialPlan = ():Plan => ({step:1,side:'',level:null,reason:null,stop:98,target:110,capital:10000,risk:1,reveal:0});
export const initialProgress = ():Progress => ({version:2,index:0,plans:SCENES.map(initialPlan)});
export const entry = (scene:Scene):number=>scene.past[scene.past.length-1][3];
export const validPrice = (x:unknown):x is number=> typeof x==='number'&&Number.isFinite(x)&&x>=.01&&x<=1e7;
// Start the editable key level at the visible price, not at the numeric input's minimum.
export function startLevel(scene:Scene,level:number|null):number{
 return validPrice(level)&&level>=1?level:Math.max(1,Math.round(entry(scene)));
}
export const validRisk = (x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>0&&x<=100;
export type EntryKind='market'|'breakout'|'return';
export function entryKind(p:Plan):EntryKind {return p.legacyMarket?'market':p.reason===0?'breakout':p.reason===1?'return':'market';}
export function plannedEntry(scene:Scene,p:Plan):number{return entryKind(p)==='market'?entry(scene):p.level??entry(scene);}
export function entryCompatible(scene:Scene,p:Plan):boolean{
 if(p.side!=='buy'&&p.side!=='sell'||p.reason===null)return false;
 const mode=entryKind(p),e=entry(scene);
 if(mode==='market')return true;
 if(!validPrice(p.level))return false;
 return mode==='breakout'?(p.side==='buy'?p.level>e:p.level<e):(p.side==='buy'?p.level<e:p.level>e);
}
export function validStops(scene:Scene,p:Plan):boolean {
 const e=plannedEntry(scene,p);
 return entryCompatible(scene,p)&&validPrice(p.stop)&&validPrice(p.target)&&((p.side==='buy'&&p.stop<e&&p.target>e)||(p.side==='sell'&&p.stop>e&&p.target<e));
}
export function sizing(scene:Scene,p:Plan): {units:number;distance:number;actualRisk:number;targetProfit:number;ratio:number;capped:boolean}|null {
 if(!validStops(scene,p)||!validPrice(p.capital)||!validRisk(p.risk))return null;
 const e=plannedEntry(scene,p),distance=Math.abs(e-p.stop!),wanted=p.capital*p.risk/100/distance;
 const available=p.capital/e, units=Math.min(wanted,available);
 return {units,distance,actualRisk:units*distance,targetProfit:units*Math.abs(p.target!-e),ratio:Math.abs(p.target!-e)/distance,capped:wanted>available};
}
export interface Fill {kind:'filled'|'cancelled';candle:number;price:number;units:number;risk:number;atOpen:boolean;}
// A pending order can only trigger on a revealed future candle. Stop entries
// gap at the open; limit entries receive the better opening price. In this
// teaching model an entry already outside its bracket at the open is cancelled.
export function entryFill(scene:Scene,p:Plan):Fill|null{
 const calc=sizing(scene,p);if(p.step!==6||!calc)return null;
 const e=plannedEntry(scene,p),mode=entryKind(p),long=p.side==='buy';
 if(mode==='market')return {kind:'filled',candle:0,price:e,units:calc.units,risk:calc.actualRisk,atOpen:true};
 for(let i=0;i<Math.min(p.reveal,scene.future.length);i++){
  const [o,h,l]=scene.future[i];
  const above=mode==='breakout'?long:!long;
  const atOpen=above?o>=e:o<=e;
  if(!atOpen&&!(above?h>=e:l<=e))continue;
  const price=atOpen?o:e;
  if(long?(price<=p.stop!||price>=p.target!):(price>=p.stop!||price<=p.target!))return {kind:'cancelled',candle:i+1,price,units:0,risk:0,atOpen};
  const units=Math.min(calc.units,p.capital!/price);
  return {kind:'filled',candle:i+1,price,units,risk:units*Math.abs(price-p.stop!),atOpen};
 }
 return null;
}
export type ExitKind='stop'|'gap-stop'|'target'|'end'|'ambiguous'|'unfilled'|'cancelled';
export interface Exit {kind:ExitKind; candle:number;price:number|null;pnl:number|null;r:number|null;}
/** Evaluate the visible prefix only. No position exists before a conditional
 * fill. On an intrabar entry, an exit on the opposite side of the triggering
 * move may have occurred before entry; do not guess the OHLC event order. */
export function evaluate(scene:Scene,p:Plan):Exit|null {
 const calc=sizing(scene,p);if(p.step!==6||!calc)return null;
 const stop=p.stop!,target=p.target!,long=p.side==='buy',mode=entryKind(p),fill=entryFill(scene,p);
 const n=Math.min(Math.max(0,p.reveal),scene.future.length);
 const unknown=(kind:ExitKind,candle:number):Exit=>({candle,kind,price:null,pnl:null,r:null});
 if(!fill)return n===scene.future.length?unknown('unfilled',n):null;
 if(fill.kind==='cancelled')return unknown('cancelled',fill.candle);
 for(let i=Math.max(0,fill.candle-1);i<n;i++){
  const [o,h,l,c]=scene.future[i];
  const hitStop=long?l<=stop:h>=stop, hitTarget=long?h>=target:l<=target;
  const intrabar=fill.candle===i+1&&!fill.atOpen;
  let price:number|null=null,kind:ExitKind='end';
  if(intrabar){
   // Both exits leave their order unknown. If only the opposite-side exit
   // was touched, a close at or beyond it proves it was reached after entry.
   const closedBeyondStop=long?c<=stop:c>=stop;
   const closedBeyondTarget=long?c>=target:c<=target;
   if((hitStop&&hitTarget)||(mode==='breakout'&&hitStop&&!closedBeyondStop)||(mode==='return'&&hitTarget&&!closedBeyondTarget))return unknown('ambiguous',i+1);
   if(hitStop){price=stop;kind='stop';}
   else if(hitTarget){price=target;kind='target';}
  }else{
   if(long?o<=stop:o>=stop){price=o;kind=o===stop?'stop':'gap-stop';}
   else if(long?o>=target:o<=target){price=target;kind='target';}
   else if(hitStop&&hitTarget)return unknown('ambiguous',i+1);
   else if(hitStop){price=stop;kind='stop';}
   else if(hitTarget){price=target;kind='target';}
  }
  if(price===null&&i===scene.future.length-1){price=c;kind='end';}
  if(price!==null){const pnl=(price-fill.price)*(long?1:-1)*fill.units;return {candle:i+1,kind,price,pnl,r:pnl/calc.actualRisk};}
 }
 return null;
}
export function advance(scene:Scene,p:Plan):Plan{
 if(p.step!==6||p.reveal>=scene.future.length||evaluate(scene,p))return p;
 return {...p,reveal:p.reveal+1};
}
export function revealAll(scene:Scene,p:Plan):Plan {
 let next=p;while(next.reveal<scene.future.length){const n=advance(scene,next);if(n===next)break;next=n;}return next;
}
function normalizedPlan(raw:unknown,scene:Scene,oldVersion:boolean,historical=false):Plan {
 if(!raw||typeof raw!=='object')return initialPlan();
 const v=raw as Record<keyof Plan,unknown>;
 if(!['','buy','sell','skip'].includes(String(v.side)))return initialPlan();
 if(typeof v.step!=='number'||!Number.isInteger(v.step)||v.step<1||v.step>6)return initialPlan();
 const p:Plan={step:v.step,side:v.side as Direction,level:validPrice(v.level)?v.level:null,reason:typeof v.reason==='number'&&Number.isInteger(v.reason)&&v.reason>=0&&v.reason<=3?v.reason:null,
 stop:validPrice(v.stop)?v.stop:null,target:validPrice(v.target)?v.target:null,capital:validPrice(v.capital)?v.capital:null,risk:validRisk(v.risk)?v.risk:null,reveal:0};
 // Repair only an unfinished level step created by the old empty input's 0.01 spinner.
 // Keep previously chosen meaningful levels and all confirmed trades unchanged.
 if(p.step===2&&(p.side==='buy'||p.side==='sell')&&!historical)p.level=startLevel(scene,p.level);
 if(p.side==='skip'){if(p.step!==1&&p.step!==6)return initialPlan();}
 else {
  if((p.step>=2&&!p.side)||(p.step>=3&&p.level===null)||(p.step>=4&&p.reason===null))return initialPlan();
  // Preserve completed legacy market trades exactly, not under new order rules.
  if(p.step===6&&(oldVersion||v.legacyMarket===true)&&(p.reason===0||p.reason===1))p.legacyMarket=true;
  if(p.step===6&&!sizing(scene,p))return initialPlan();
  if(p.step>=4&&p.step<6&&!entryCompatible(scene,p))p.step=3;
  else if(p.step===5&&!validStops(scene,p))p.step=4;
 }
 if(p.step===6&&typeof v.reveal==='number'&&Number.isInteger(v.reveal))p.reveal=Math.max(0,Math.min(scene.future.length,v.reveal));
 const result=evaluate(scene,p);if(result)p.reveal=result.candle;
 return p;
}
export function restoreProgress(raw:unknown):Progress{
 if(!raw||typeof raw!=='object')return initialProgress();
 const v=raw as {version?:unknown;index?:unknown;plans?:unknown};
 if(!Array.isArray(v.plans)||v.plans.length!==SCENES.length)return initialProgress();
 const plans=v.plans;
 return {version:2,index:typeof v.index==='number'&&Number.isInteger(v.index)&&v.index>=0&&v.index<SCENES.length?v.index:0,plans:SCENES.map((scene,i)=>normalizedPlan(plans[i],scene,v.version!==2))};
}

export function normalizeHistoricalPlan(raw:unknown,scene:Scene):Plan{return normalizedPlan(raw,scene,false,true);}
