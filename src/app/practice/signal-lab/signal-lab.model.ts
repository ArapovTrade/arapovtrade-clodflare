/** Retrospective educational indicators. All signal calculations use data at or before their candle. */
export type LabCandle = readonly [string,number,number,number,number,number];
export type Values = readonly (number|null)[];
export type Side = 1|-1;
export type Horizon = 1|3|5|10;
export type Filter = 'all'|Side;
export const HORIZONS = [1,3,5,10] as const;
export const INDICATORS = ['sma','rsi','macd','bb','range','ema','stoch','cci','dmi','supertrend','sar','ichimoku','stochrsi','williams','ao'] as const;
export type Indicator = typeof INDICATORS[number];
export const COMBINATIONS=['ema-rsi','macd-sma','bb-rsi','supertrend-macd','rsi-dmi','range-dmi','ema-rsi-macd','macd-rsi-dmi','supertrend-rsi-macd'] as const;
export type Combination=typeof COMBINATIONS[number];
export type LabKind=Indicator|Combination;
export interface Line {readonly id:string;readonly values:Values;readonly color:string;readonly style?:'dots'|'hist';}
export interface RuleSignal {readonly i:number; readonly dir:Side;}
export interface Definition {readonly price:readonly Line[];readonly oscillator:readonly Line[];readonly levels:readonly number[];readonly bounds?:readonly [number,number];readonly signals:readonly RuleSignal[];readonly cloud?:readonly [Values,Values];readonly panels?:readonly OscillatorPanel[];}
export interface OscillatorPanel {readonly name:string;readonly lines:readonly Line[];readonly levels:readonly number[];readonly bounds?:readonly [number,number];}
const mean=(v:readonly number[])=>v.reduce((a,b)=>a+b,0)/v.length;
export function sma(a:Values,n:number):Values {return a.map((_,i)=>{
 if(i<n-1)return null;
 const w=a.slice(i-n+1,i+1);return w.every(x=>x!==null)?mean(w as number[]):null;
});}
function smooth(a:Values,n:number,alpha:number):Values {
 let value:number|null=null,seed:number[]=[];
 return a.map(x=>{
  if(x===null){value=null;seed=[];return null;}
  if(value===null){seed.push(x);if(seed.length<n)return null;value=mean(seed);}
  else value+=alpha*(x-value);
  return value;
 });
}
export const ema=(a:Values,n:number):Values=>smooth(a,n,2/(n+1));
export const wilder=(a:Values,n:number):Values=>smooth(a,n,1/n);
export function rsi(a:Values,n:number):Values {
 const gain=a.map((x,i)=>i&&x!==null&&a[i-1]!==null?Math.max(0,x-a[i-1]!):null);
 const loss=a.map((x,i)=>i&&x!==null&&a[i-1]!==null?Math.max(0,a[i-1]!-x):null);
 const g=wilder(gain,n),l=wilder(loss,n);
 return a.map((_,i)=>g[i]===null||l[i]===null?null:l[i]===0?(g[i]===0?50:100):100-100/(1+g[i]!/l[i]!));
}
export function windowExtreme(a:Values,n:number,which:'max'|'min',excludeCurrent=false):Values{
 return a.map((_,i)=>{
  const end=i+1-(excludeCurrent?1:0); if(end<n)return null;
  const values=a.slice(end-n,end);
  return values.every(x=>x!==null)?Math[which](...(values as number[])):null;
 });
}
export function cross(a:Values,b:Values,i:number):0|Side{
 if(i<1||a[i]===null||b[i]===null||a[i-1]===null||b[i-1]===null)return 0;
 return a[i]!>b[i]!&&a[i-1]!<=b[i-1]!?1:a[i]!<b[i]!&&a[i-1]!>=b[i-1]!?-1:0;
}
// A constant threshold does not need a new array for every candle.
function crossLevel(a:Values,level:number,i:number):0|Side{
 if(i<1||a[i]===null||a[i-1]===null)return 0;
 return a[i]!>level&&a[i-1]!<=level?1:a[i]!<level&&a[i-1]!>=level?-1:0;
}
const difference=(a:Values,b:Values):Values=>a.map((v,i)=>v===null||b[i]===null?null:v-b[i]!);
const add=(a:Values,b:Values):Values=>a.map((v,i)=>v===null||b[i]===null?null:v+b[i]!);
const line=(id:string,values:Values,color:string,style?:Line['style']):Line=>({id,values,color,style});
const blue='#087eaf',gold='#bd8a2c',green='#378569',red='#b34f42',violet='#8e68a8',light='#6c9ac0';
function oscillate(a:Values,hi:Values,lo:Values):Values{
 return a.map((x,i)=>x===null||hi[i]===null||lo[i]===null?null:hi[i]===lo[i]?50:100*(x-lo[i]!)/(hi[i]!-lo[i]!));
}
export function trueRange(c:readonly LabCandle[],first=true):Values{
 return c.map((r,i)=>i?Math.max(r[2]-r[3],Math.abs(r[2]-c[i-1][4]),Math.abs(r[3]-c[i-1][4])):first?r[2]-r[3]:null);
}
export function directionalMovement(c:readonly LabCandle[],period=14){
 const plus=c.map((r,i)=>{if(!i)return null;const up=r[2]-c[i-1][2],dn=c[i-1][3]-r[3];return up>dn&&up>0?up:0;});
 const minus=c.map((r,i)=>{if(!i)return null;const up=r[2]-c[i-1][2],dn=c[i-1][3]-r[3];return dn>up&&dn>0?dn:0;});
 const atr=wilder(trueRange(c,false),period),p=wilder(plus,period),m=wilder(minus,period);
 const di=(v:Values)=>v.map((x,i)=>x===null||atr[i]===null?null:atr[i]===0?0:100*x/atr[i]!);
 const plusDI=di(p),minusDI=di(m);
 const dx=plusDI.map((v,i)=>v===null||minusDI[i]===null?null:(v+minusDI[i]!)===0?0:100*Math.abs(v-minusDI[i]!)/(v+minusDI[i]!));
 return {plusDI,minusDI,adx:wilder(dx,period)};
}
/** ATR Wilder seed on first 10 true ranges. Final bands and close-confirmed direction follow TradingView's documented recurrence. */
export function supertrend(c:readonly LabCandle[],period=10,multiplier=3){
 const atr=wilder(trueRange(c),period),upper: (number|null)[]=[],lower:(number|null)[]=[],value:(number|null)[]=[],dir:(Side|null)[]=[];
 for(let i=0;i<c.length;i++){
  if(atr[i]===null){upper.push(null);lower.push(null);value.push(null);dir.push(null);continue;}
  const midpoint=(c[i][2]+c[i][3])/2,u=midpoint+multiplier*atr[i]!,l=midpoint-multiplier*atr[i]!;
  const previousUpper=upper[i-1],previousLower=lower[i-1];
  const U=previousUpper==null||u<previousUpper||c[i-1][4]>previousUpper?u:previousUpper;
  const L=previousLower==null||l>previousLower||c[i-1][4]<previousLower?l:previousLower;
  const prev=dir[i-1];const d:Side=prev==null?-1:prev===-1?(c[i][4]>U?1:-1):(c[i][4]<L?-1:1);
  upper.push(U);lower.push(L);dir.push(d);value.push(d===1?L:U);
 }
 return {value,dir,upper,lower};
}
/** Wilder SAR. Initialise direction on bar 2 using closes; constrain by the prior two highs/lows.
 * A reversal is confirmed using the completed bar's high/low, not inferred from its close. */
export function parabolicSAR(c:readonly LabCandle[],step=.02,max=.2){
 const value:(number|null)[]=[],dir:(Side|null)[]=[];
 let af=step,ep=0,sar=0,d:Side=-1;
 for(let i=0;i<c.length;i++){
  if(i===0){value.push(null);dir.push(null);continue;}
  if(i===1){
   d=c[1][4]>c[0][4]?1:-1;
   sar=d===1?c[0][3]:c[0][2];ep=d===1?Math.max(c[0][2],c[1][2]):Math.min(c[0][3],c[1][3]);
   // The first published point establishes direction; it never emits a reversal signal.
   value.push(sar);dir.push(d);continue;
  }
  let next=sar+af*(ep-sar);
  next=d===1?Math.min(next,c[i-1][3],c[i-2][3]):Math.max(next,c[i-1][2],c[i-2][2]);
  if(d===1&&c[i][3]<next){d=-1;sar=Math.max(ep,c[i][2],c[i-1][2],c[i-2][2]);ep=c[i][3];af=step;}
  else if(d===-1&&c[i][2]>next){d=1;sar=Math.min(ep,c[i][3],c[i-1][3],c[i-2][3]);ep=c[i][2];af=step;}
  else{
   sar=next;
   if(d===1?c[i][2]>ep:c[i][3]<ep){ep=d===1?c[i][2]:c[i][3];af=Math.min(max,af+step);}
  }
  value.push(sar);dir.push(d);
 }
 return {value,dir};
}
const midRange=(h:Values,l:Values,n:number)=>add(windowExtreme(h,n,'max'),windowExtreme(l,n,'min')).map(v=>v===null?null:v/2);
export function ichimoku(h:Values,l:Values){
 const tenkan=midRange(h,l,9),kijun=midRange(h,l,26);
 const rawA=add(tenkan,kijun).map(v=>v===null?null:v/2),rawB=midRange(h,l,52);
 // Span computed at index i-26 is the cloud point located at index i. Never back-fill from the future.
 const shift=(a:Values):Values=>a.map((_,i)=>i<26?null:a[i-26]);
 const spanA=shift(rawA),spanB=shift(rawB);
 const top=spanA.map((v,i)=>v===null||spanB[i]===null?null:Math.max(v,spanB[i]!));
 const bottom=spanA.map((v,i)=>v===null||spanB[i]===null?null:Math.min(v,spanB[i]!));
 return {tenkan,kijun,spanA,spanB,top,bottom};
}
export function calculateIndicators(c:readonly LabCandle[]):Record<Indicator,Definition>{
 const cl=c.map(x=>x[4]),hi=c.map(x=>x[2]),lo=c.map(x=>x[3]);
 const s20=sma(cl,20),s50=sma(cl,50),r14=rsi(cl,14);
 const mac=difference(ema(cl,12),ema(cl,26)),ms=ema(mac,9),hist=difference(mac,ms);
 const sd=cl.map((_,i)=>s20[i]===null?null:Math.sqrt(mean(cl.slice(i-19,i+1).map(v=>(v-s20[i]!)**2))));
 const bbU=s20.map((x,i)=>x===null?null:x+2*sd[i]!),bbL=s20.map((x,i)=>x===null?null:x-2*sd[i]!);
 const rangeH=windowExtreme(hi,20,'max',true),rangeL=windowExtreme(lo,20,'min',true),e9=ema(cl,9),e21=ema(cl,21);
 const rawK=oscillate(cl,windowExtreme(hi,14,'max'),windowExtreme(lo,14,'min')),k=sma(rawK,3),d=sma(k,3);
 const tp=cl.map((x,i)=>(x+hi[i]+lo[i])/3),tpMa=sma(tp,20);
 const cci=tp.map((x,i)=>{if(tpMa[i]===null)return null;const window=tp.slice(i-19,i+1);if(window.every(v=>v===x))return 0;const dev=mean(window.map(v=>Math.abs(v-tpMa[i]!)));return dev===0?0:(x-tpMa[i]!)/(.015*dev);});
 const dm=directionalMovement(c),st=supertrend(c),sar=parabolicSAR(c),cloud=ichimoku(hi,lo);
 const srRaw=oscillate(r14,windowExtreme(r14,14,'max'),windowExtreme(r14,14,'min')),srK=sma(srRaw,3),srD=sma(srK,3);
 const will=rawK.map(x=>x===null?null:x-100),median=hi.map((x,i)=>(x+lo[i])/2),ao=difference(sma(median,5),sma(median,34));
 const exit=(a:Values,lower:number,upper:number,i:number):0|Side=>crossLevel(a,lower,i)===1?1:crossLevel(a,upper,i)===-1?-1:0;
 const flip=(a:readonly (Side|null)[],i:number):0|Side=>i>0&&a[i]!==null&&a[i-1]!==null&&a[i]!==a[i-1]?a[i]!:0;
 const def=(price:readonly Line[],oscillator:readonly Line[],levels:readonly number[],fn:(i:number)=>0|Side,bounds?:readonly [number,number],cld?:readonly [Values,Values]):Definition=>({price,oscillator,levels,bounds,cloud:cld,signals:cl.flatMap((_,i)=>{const dir=fn(i);return dir?[{i,dir}]:[];})});
 const stUp=st.value.map((v,i)=>st.dir[i]===1?v:null),stDn=st.value.map((v,i)=>st.dir[i]===-1?v:null);
 return {
  sma:def([line('SMA 20',s20,blue),line('SMA 50',s50,gold)],[],[],i=>cross(s20,s50,i)),
  rsi:def([],[line('RSI 14',r14,blue)],[30,70],i=>exit(r14,30,70,i),[0,100]),
  macd:def([],[line('MACD',mac,blue),line('Signal',ms,gold),line('Histogram',hist,green,'hist')],[0],i=>cross(mac,ms,i)),
  bb:def([line('upper',bbU,light),line('SMA 20',s20,gold),line('lower',bbL,light)],[],[],i=>cross(cl,bbL,i)===1&&cl[i]<=bbU[i]!?1:cross(cl,bbU,i)===-1&&cl[i]>=bbL[i]!?-1:0),
  range:def([line('high20',rangeH,green),line('low20',rangeL,red)],[],[],i=>cross(cl,rangeH,i)===1?1:cross(cl,rangeL,i)===-1?-1:0),
  ema:def([line('EMA 9',e9,blue),line('EMA 21',e21,gold)],[],[],i=>cross(e9,e21,i)),
  stoch:def([],[line('%K',k,blue),line('%D',d,gold)],[20,80],i=>exit(k,20,80,i),[0,100]),
  cci:def([],[line('CCI 20',cci,blue)],[-100,100],i=>exit(cci,-100,100,i)),
  dmi:def([],[line('+DI',dm.plusDI,green),line('−DI',dm.minusDI,red),line('ADX 14',dm.adx,violet)],[25],i=>dm.adx[i]!==null&&dm.adx[i]!>25?cross(dm.plusDI,dm.minusDI,i):0,[0,100]),
  supertrend:def([line('Supertrend ↑',stUp,green),line('Supertrend ↓',stDn,red)],[],[],i=>flip(st.dir,i)),
  sar:def([line('SAR ↑',sar.value.map((v,i)=>sar.dir[i]===1?v:null),green,'dots'),line('SAR ↓',sar.value.map((v,i)=>sar.dir[i]===-1?v:null),red,'dots')],[],[],i=>flip(sar.dir,i)),
  ichimoku:def([line('Tenkan',cloud.tenkan,blue),line('Kijun',cloud.kijun,gold),line('Span A',cloud.spanA,green),line('Span B',cloud.spanB,red)],[],[],i=>cross(cl,cloud.top,i)===1?1:cross(cl,cloud.bottom,i)===-1?-1:0,undefined,[cloud.spanA,cloud.spanB]),
  stochrsi:def([],[line('%K',srK,blue),line('%D',srD,gold)],[20,80],i=>exit(srK,20,80,i),[0,100]),
  williams:def([],[line('Williams %R',will,blue)],[-80,-20],i=>exit(will,-80,-20,i),[-100,0]),
  ao:def([],[line('AO',ao,blue,'hist')],[0],i=>crossLevel(ao,0,i)),
 };
}
export function calculateCombinations(c:readonly LabCandle[],defs=calculateIndicators(c)):Record<Combination,Definition>{
 const r=defs.rsi.oscillator[0].values,mac=defs.macd.oscillator[0].values,ms=defs.macd.oscillator[1].values;
 const plus=defs.dmi.oscillator[0].values,minus=defs.dmi.oscillator[1].values,adx=defs.dmi.oscillator[2].values;
 const s50=defs.sma.price[1].values;
 const rel=(a:number|null,b:number|null,dir:Side)=>a!==null&&b!==null&&(dir===1?a>b:a<b);
 const rsiGate=(s:RuleSignal)=>rel(r[s.i],50,s.dir);
 const macGate=(s:RuleSignal)=>rel(mac[s.i],ms[s.i],s.dir);
 const dmiGate=(s:RuleSignal)=>adx[s.i]!==null&&adx[s.i]!>25&&rel(plus[s.i],minus[s.i],s.dir);
 const bbRsi=(s:RuleSignal)=>[r[s.i-1],r[s.i]].some(v=>v!==null&&(s.dir===1?v<=30:v>=70));
 const combine=(trigger:Indicator,others:readonly Indicator[],gate:(s:RuleSignal)=>boolean,priceOverride?:readonly Line[]):Definition=>{
  const members=[trigger,...others];
  const price=priceOverride??members.flatMap(k=>defs[k].price);
  const panels=members.flatMap(k=>defs[k].oscillator.length?[{name:k,lines:defs[k].oscillator,levels:k==='rsi'?[30,50,70]:defs[k].levels,bounds:defs[k].bounds}]:[]);
  return {price:[...new Map(price.map(l=>[l.id,l])).values()],oscillator:[],levels:[],panels,cloud:members.includes('ichimoku')?defs.ichimoku.cloud:undefined,signals:defs[trigger].signals.filter(gate)};
 };
 return {
  'ema-rsi':combine('ema',['rsi'],rsiGate),
  'macd-sma':combine('macd',['sma'],s=>rel(c[s.i][4],s50[s.i],s.dir),[defs.sma.price[1]]),
  'bb-rsi':combine('bb',['rsi'],bbRsi),
  'supertrend-macd':combine('supertrend',['macd'],macGate),
  'rsi-dmi':combine('rsi',['dmi'],dmiGate),
  'range-dmi':combine('range',['dmi'],dmiGate),
  'ema-rsi-macd':combine('ema',['rsi','macd'],s=>rsiGate(s)&&macGate(s)),
  'macd-rsi-dmi':combine('macd',['rsi','dmi'],s=>rsiGate(s)&&dmiGate(s)),
  'supertrend-rsi-macd':combine('supertrend',['rsi','macd'],s=>rsiGate(s)&&macGate(s)),
 };
}
export interface EvaluatedSignal extends RuleSignal {readonly entry:number;readonly end:number;readonly entryPrice:number|null;readonly endPrice:number|null;readonly result:number|null;}
export function evaluateSignals(c:readonly LabCandle[],signals:readonly RuleSignal[],horizon:Horizon,filter:Filter='all'):EvaluatedSignal[]{
 return signals.filter(s=>filter==='all'||s.dir===filter).map(s=>{
  const entry=s.i+1,end=s.i+horizon,entryPrice=c[entry]?.[1]??null,endPrice=c[end]?.[4]??null;
  return {...s,entry,end,entryPrice,endPrice,result:entryPrice!==null&&entryPrice>0&&endPrice!==null?s.dir*(endPrice-entryPrice)/entryPrice*100:null};
 });
}
export interface Statistics {readonly total:number;readonly evaluated:number;readonly pending:number;readonly positive:number;readonly negative:number;readonly flat:number;readonly average:number|null;}
export function statistics(signals:readonly EvaluatedSignal[]):Statistics{
 const done=signals.flatMap(s=>s.result===null?[]:[s.result]),positive=done.filter(x=>x>0).length,negative=done.filter(x=>x<0).length;
 return {total:signals.length,evaluated:done.length,pending:signals.length-done.length,positive,negative,flat:done.length-positive-negative,average:done.length?mean(done):null};
}

/** Results are immutable for a fixed data archive, horizon and direction filter.
 * Keep only the current horizon/filter to bound memory in the lazy laboratory. */
export function createSignalEvaluationCache(data: readonly LabCandle[], definitions: Readonly<Record<LabKind, Definition>>) {
  let horizon: Horizon | undefined, filter: Filter | undefined;
  const current = new Map<LabKind, {signals: readonly EvaluatedSignal[]; stats: Statistics}>();
  return (kind: LabKind, nextHorizon: Horizon, nextFilter: Filter) => {
    if (horizon !== nextHorizon || filter !== nextFilter) {
      current.clear(); horizon = nextHorizon; filter = nextFilter;
    }
    let result = current.get(kind);
    if (!result) {
      const signals = evaluateSignals(data, definitions[kind].signals, nextHorizon, nextFilter);
      result = {signals, stats: statistics(signals)};
      current.set(kind, result);
    }
    return result;
  };
}
