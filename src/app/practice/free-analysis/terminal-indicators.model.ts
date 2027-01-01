/** Only loaded when the learner opens a terminal with enabled indicators.
 * Inputs must contain exclusively already revealed OHLCV candles. */
import type {MarketCandle} from '../market-chart-core';
import {ema,rsi,wilder,trueRange,type Values} from '../signal-lab/signal-lab.model';
import {TERMINAL_INDICATORS,INDICATOR_NAMES,type IndicatorSettings,type TerminalIndicator} from './terminal-indicators.config';
export interface TerminalLine {id:string;label:string;color:string;values:Values;histogram?:true}
export interface TerminalIndicatorResult {id:TerminalIndicator;name:string;overlay:boolean;lines:readonly TerminalLine[];levels:readonly number[];bounds?:readonly [number,number]}
const color={ma:'#147ab8',ema:'#b66d23',bb:'#8c6bc0',rsi:'#187f9c',macd:'#2c75b1',signal:'#be8733',hist:'#378569',atr:'#995d9d'};
// Use the same SMA/EMA/RSI/Wilder implementations as the existing educational
// signal lab, but compute just the indicators selected by this learner.
/** Linear rolling population variance for long intraday histories. Periodically
 * rebase to the first price in the window to avoid cancellation on quiet bars. */
function rolling(rows:readonly number[],n:number,variance=false):{mean:Values;sd:Values}{
 const mean:(number|null)[]=Array(rows.length).fill(null),sd:(number|null)[]=Array(rows.length).fill(null);let origin=0,sum=0,squares=0;
 for(let i=n-1;i<rows.length;i++){
  if(i===n-1||(i-n+1)%256===0){origin=rows[i-n+1];sum=0;squares=0;for(let j=i-n+1;j<=i;j++){const d=rows[j]-origin;sum+=d;if(variance)squares+=d*d;}}
  else{const add=rows[i]-origin,remove=rows[i-n]-origin;sum+=add-remove;if(variance)squares+=add*add-remove*remove;}
  mean[i]=origin+sum/n;if(variance)sd[i]=Math.sqrt(Math.max(0,squares/n-(sum/n)**2));
 }
 return {mean,sd};
}
export function terminalIndicators(rows:readonly MarketCandle[],settings:IndicatorSettings):TerminalIndicatorResult[]{
 const enabled=TERMINAL_INDICATORS.filter(id=>settings[id].enabled);
 if(!enabled.length||!rows.length)return [];
 const cl=rows.map(c=>c[4]),results:TerminalIndicatorResult[]=[];
 const line=(id:string,label:string,values:Values,stroke:string,histogram?:true):TerminalLine=>({id,label,values,color:stroke,...(histogram?{histogram}:{})});
 const diff=(a:Values,b:Values):Values=>a.map((v,i)=>v===null||b[i]===null?null:v-b[i]!);
 for(const id of enabled){
  const p=settings[id],name=INDICATOR_NAMES[id];
  let lines:TerminalLine[]=[],overlay=false,levels:number[]=[],bounds:readonly [number,number]|undefined;
  if(id==='ma'||id==='ema'){
   overlay=true;lines=[line(id,name+' '+p.period,id==='ma'?rolling(cl,p.period).mean:ema(cl,p.period),color[id])];
  }else if(id==='bb'){
   overlay=true;const {mean:mid,sd}=rolling(cl,p.period,true);
   lines=[line('bb-upper','BB +',mid.map((m,i)=>m===null?null:m+p.deviation*sd[i]!),color.bb),
     line('bb-mid','BB '+p.period,mid,color.bb),line('bb-lower','BB −',mid.map((m,i)=>m===null?null:m-p.deviation*sd[i]!),color.bb)];
  }else if(id==='rsi'){
   levels=[30,70];bounds=[0,100];lines=[line('rsi','RSI ('+p.period+')',rsi(cl,p.period),color.rsi)];
  }else if(id==='macd'){
   const mac=diff(ema(cl,p.fast),ema(cl,p.slow)),sig=ema(mac,p.signal);
   levels=[0];lines=[line('macd','MACD',mac,color.macd),line('signal','Signal',sig,color.signal),line('hist','Histogram',diff(mac,sig),color.hist,true)];
  }else if(id==='atr'){
   levels=[0];lines=[line('atr','ATR '+p.period,wilder(trueRange(rows),p.period),color.atr)];
  }
  results.push({id,name,overlay,lines,levels,bounds});
 }
 return results;
}
export function indicatorVisible(results:readonly TerminalIndicatorResult[],count:number){
 return results.map(r=>({...r,lines:r.lines.map(l=>({...l,values:l.values.slice(Math.max(0,l.values.length-count))}))}));
}
export function indicatorPath(values:Values,x:(i:number)=>number,y:(v:number)=>number):string{
 let pen=false,out='';
 for(let i=0;i<values.length;i++){const v=values[i];if(v===null||!Number.isFinite(v)){pen=false;continue;}out+=(pen?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2)+' ';pen=true;}
 return out.trim();
}
export function histogramPath(values:Values,positive:boolean,x:(i:number)=>number,y:(v:number)=>number):string{
 let out='';const base=y(0).toFixed(2);
 for(let i=0;i<values.length;i++){const v=values[i];if(v===null||!Number.isFinite(v)||v===0||(v>0)!==positive)continue;const tx=x(i).toFixed(2);out+='M'+tx+' '+base+'V'+y(v).toFixed(2)+' ';}
 return out.trim();
}
export function indicatorPanelRange(r:TerminalIndicatorResult):readonly [number,number]{
 const values=r.lines.flatMap(l=>l.values.filter((v):v is number=>v!==null&&Number.isFinite(v)));
 if(r.id==='rsi'){
  if(!values.length)return [0,100];
  const min=Math.min(...values),max=Math.max(...values),span=Math.max(30,(max-min)*1.26);
  const middle=(min+max)/2,lo=Math.max(0,Math.min(100-span,middle-span/2)),hi=Math.min(100,lo+span);
  return [Math.max(0,Math.floor(lo/5)*5),Math.min(100,Math.ceil(hi/5)*5)];
 }
 if(r.bounds)return r.bounds;
 if(!values.length)return r.id==='macd'?[-1,1]:[0,1];
 if(r.id==='macd'){const max=Math.max(1e-8,...values.map(Math.abs))*1.12;return [-max,max];}
 return [0,Math.max(1e-8,...values)*1.12];
}

/** Use a legible numeric RSI axis; 30/70 retain their true positions whenever
 * visible, never stretch the line or invent values to fill a panel. */
export function indicatorPanelTicks(r:TerminalIndicatorResult,lo:number,hi:number,height:number):number[]{
 const inner=r.levels.filter(v=>v>lo&&v<hi);
 if(r.id!=='rsi')return [...new Set([hi,...inner,lo])];
 const candidates=height<40?[hi,lo]:[hi,...inner,lo];
 if(height>=60){
  const step=hi-lo>50?20:10;
  for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)candidates.push(v);
 }
 const accepted:number[]=[];
 for(const v of [...new Set([...inner,...candidates])]){
  if(v<lo||v>hi)continue;
  if(accepted.every(a=>Math.abs(a-v)/(hi-lo)*Math.max(1,height-18)>=15))accepted.push(v);
 }
 return accepted.sort((a,b)=>b-a);
}
