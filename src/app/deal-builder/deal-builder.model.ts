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
export interface Plan {step:number;side:Direction;level:number|null;reason:number|null;stop:number|null;target:number|null;capital:number|null;risk:number|null;reveal:number;}
export interface Progress {index:number;plans:Plan[];}
export const initialPlan = ():Plan => ({step:1,side:'',level:null,reason:null,stop:98,target:110,capital:10000,risk:1,reveal:0});
export const initialProgress = ():Progress => ({index:0,plans:SCENES.map(initialPlan)});
export const entry = (scene:Scene):number=>scene.past[scene.past.length-1][3];
export const validPrice = (x:unknown):x is number=> typeof x==='number'&&Number.isFinite(x)&&x>=.01&&x<=1e7;
// Start the editable key level at the visible price, not at the numeric input's minimum.
export function startLevel(scene:Scene,level:number|null):number{
 return validPrice(level)&&level>=1?level:Math.max(1,Math.round(entry(scene)));
}
export const validRisk = (x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>0&&x<=100;
export function validStops(scene:Scene,p:Plan):boolean {
 const e=entry(scene);
 return validPrice(p.stop)&&validPrice(p.target)&&((p.side==='buy'&&p.stop<e&&p.target>e)||(p.side==='sell'&&p.stop>e&&p.target<e));
}
export function sizing(scene:Scene,p:Plan): {units:number;distance:number;actualRisk:number;targetProfit:number;ratio:number;capped:boolean}|null {
 if(!validStops(scene,p)||!validPrice(p.capital)||!validRisk(p.risk))return null;
 const e=entry(scene),distance=Math.abs(e-p.stop!),wanted=p.capital*p.risk/100/distance;
 const available=p.capital/e, units=Math.min(wanted,available);
 return {units,distance,actualRisk:units*distance,targetProfit:units*Math.abs(p.target!-e),ratio:Math.abs(p.target!-e)/distance,capped:wanted>available};
}
export type ExitKind='stop'|'gap-stop'|'target'|'end'|'ambiguous';
export interface Exit {kind:ExitKind; candle:number;price:number|null;pnl:number|null;r:number|null;}
/** Only the visible future prefix is used. If both levels are touched intrabar, no outcome is asserted.
 * A gap past a stop uses the opening price; a gap through a limit target conservatively fills at the target. */
export function evaluate(scene:Scene,p:Plan):Exit|null {
 const calc=sizing(scene,p);if(p.step!==6||!calc)return null;
 const stop=p.stop!,target=p.target!,e=entry(scene),long=p.side==='buy';
 const n=Math.min(Math.max(0,p.reveal),scene.future.length);
 for(let i=0;i<n;i++){
  const [o,h,l,c]=scene.future[i];
  const hitStop=long?l<=stop:h>=stop, hitTarget=long?h>=target:l<=target;
  let price:number|null=null,kind:ExitKind='end';
  if(long?o<=stop:o>=stop){price=o;kind=o===stop?'stop':'gap-stop';}
  else if(long?o>=target:o<=target){price=target;kind='target';}
  else if(hitStop&&hitTarget){return {candle:i+1,kind:'ambiguous',price:null,pnl:null,r:null};}
  else if(hitStop){price=stop;kind='stop';}
  else if(hitTarget){price=target;kind='target';}
  else if(i===scene.future.length-1){price=c;kind='end';}
  if(price!==null){const move=(price-e)*(long?1:-1);return {candle:i+1,kind,price,pnl:move*calc.units,r:move/calc.distance};}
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
function normalizedPlan(raw:unknown,scene:Scene):Plan {
 if(!raw||typeof raw!=='object')return initialPlan();
 const v=raw as Record<keyof Plan,unknown>;
 if(!['','buy','sell','skip'].includes(String(v.side)))return initialPlan();
 if(typeof v.step!=='number'||!Number.isInteger(v.step)||v.step<1||v.step>6)return initialPlan();
 const p:Plan={step:v.step,side:v.side as Direction,level:validPrice(v.level)?v.level:null,reason:typeof v.reason==='number'&&Number.isInteger(v.reason)&&v.reason>=0&&v.reason<=3?v.reason:null,
 stop:validPrice(v.stop)?v.stop:null,target:validPrice(v.target)?v.target:null,capital:validPrice(v.capital)?v.capital:null,risk:validRisk(v.risk)?v.risk:null,reveal:0};
 // Repair only an unfinished level step created by the old empty input's 0.01 spinner.
 // Keep previously chosen meaningful levels and all confirmed trades unchanged.
 if(p.step===2&&(p.side==='buy'||p.side==='sell'))p.level=startLevel(scene,p.level);
 if(p.side==='skip'){if(p.step!==1&&p.step!==6)return initialPlan();}
 else if((p.step>=2&&!p.side)||(p.step>=3&&p.level===null)||(p.step>=4&&p.reason===null)||(p.step>=5&&!validStops(scene,p))||(p.step>=6&&!sizing(scene,p)))return initialPlan();
 if(p.step===6&&typeof v.reveal==='number'&&Number.isInteger(v.reveal))p.reveal=Math.max(0,Math.min(scene.future.length,v.reveal));
 const result=evaluate(scene,p);if(result)p.reveal=result.candle;
 return p;
}
export function restoreProgress(raw:unknown):Progress{
 if(!raw||typeof raw!=='object')return initialProgress();
 const v=raw as {index?:unknown;plans?:unknown};
 if(!Array.isArray(v.plans)||v.plans.length!==SCENES.length)return initialProgress();
 const plans=v.plans;
 return {index:typeof v.index==='number'&&Number.isInteger(v.index)&&v.index>=0&&v.index<SCENES.length?v.index:0,plans:SCENES.map((scene,i)=>normalizedPlan(plans[i],scene))};
}
