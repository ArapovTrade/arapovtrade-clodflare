import {revealedSlice} from '../market-chart-core';
import type { ReplayCase, ReplayCandle } from '../replay/historical-replay.data';
import { HISTORY_DAYS } from '../replay/replay-model';
import { chartWindowCount,parseChartWindow,type ChartWindow } from '../chart-zoom';
import type { TradeSide, TradeResult } from '../replay/replay-position';
import { evaluateTrade,planMarketPosition,valueTrade } from '../replay/replay-position';
export const LEGACY_FREE_ANALYSIS_KEY='arapov-free-analysis-v1';
export const FREE_ANALYSIS_KEY='arapov-free-analysis-v2';
export const CONTINUOUS_SERIES='iex-history-2027';
export const FREE_EQUITY=10_000,FREE_NOTIONAL=1_000,FREE_FEE=0.1;
export const MAX_MARKS=12;
export const MAX_BRUSH_POINTS=240;
export interface Point {index:number;price:number;}
export type Mark=({kind:'level';price:number}|{kind:'trend'|'ray'|'zone';a:Point;b:Point}|{kind:'brush';points:Point[]})&{createdDays?:number;geometry?:true};
export interface BoundarySnapshot {day:number;stop:number|null;target:number|null;}
export interface FreePlan {side:TradeSide;entry:number;stop:number|null;target:number|null;tradeStartDay?:number;boundaryChanges?:BoundarySnapshot[];kind:'market'|'limit'|'stop';}
export interface FreeTrade {tradeEpoch:string;side:TradeSide;entry:number;stop:number|null;target:number|null;closedAtDay:number|null;tradeStartDay:number|null;boundaryChanges?:BoundarySnapshot[];}
export interface FreeAttempt {days:number;marks:Mark[];side:TradeSide|null;entry:number|null;stop:number|null;target:number|null;compared:boolean;closedAtDay:number|null;tradeStartDay:number|null;decisionChecked:boolean;completed:boolean;viewWindow:ChartWindow|'auto';boundaryChanges?:BoundarySnapshot[];resetEpoch?:string;tradeEpoch?:string;otherPositions?:FreeTrade[];}
export interface FreeState {id:string;attempts:Record<string,FreeAttempt>;appliedOps?:string[];revision?:number;realizedNet?:number;retiredTradeIds?:string[];tradeBarrier?:string;journal?:JournalTrade[];journalSeries?:string;}
export interface JournalTrade {
 id:string;series:string;caseId:string;side:TradeSide;entryDate:string;exitDate:string;
 entry:number;exit:number;net:number;fees:number;balanceBefore:number;balanceAfter:number;
 reason:'stop'|'target'|'ambiguous'|'manual'|'forced'|'end';
}
export function parseJournal(data:unknown):JournalTrade[]{
 if(!Array.isArray(data))return [];
 const seen=new Set<string>();const rows:JournalTrade[]=[];
 for(const row of data){
  if(!row||!['id','series','caseId'].every(k=>typeof row[k]==='string'&&row[k].length>0&&row[k].length<=120)||!['long','short'].includes(row.side)||!['stop','target','ambiguous','manual','forced','end'].includes(row.reason)||!['entryDate','exitDate'].every(k=>typeof row[k]==='string'&&/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2})?$/.test(row[k]))||!['entry','exit','net','fees','balanceBefore','balanceAfter'].every(k=>typeof row[k]==='number'&&Number.isFinite(row[k]))||row.entry<=0||row.exit<=0||row.fees<0||Math.abs(row.balanceBefore+row.net-row.balanceAfter)>1e-6)continue;
  const key=row.series+':'+row.id;if(seen.has(key))continue;seen.add(key);
  rows.push({id:row.id,series:row.series,caseId:row.caseId,side:row.side,entryDate:row.entryDate,exitDate:row.exitDate,entry:row.entry,exit:row.exit,net:row.net,fees:row.fees,balanceBefore:row.balanceBefore,balanceAfter:row.balanceAfter,reason:row.reason});
 }
 return rows;
}
// Keep old BTC data untouched under its v1 key. Transfer completed journal
// entries and realized balance only; never reprice open BTC trades as SPY.
export function migrateLegacyFreeState(data:unknown,caseId:string):FreeState {
 const old=data&&typeof data==='object'?data as Partial<FreeState>:{};
 return {id:caseId,attempts:{},realizedNet:typeof old.realizedNet==='number'&&Number.isFinite(old.realizedNet)?old.realizedNet:0,
  journal:parseJournal(old.journal),journalSeries:CONTINUOUS_SERIES,tradeBarrier:'iex-history-2027'};
}
export function journalSymbol(caseId:string){const m=/^iex-([a-z]+)-(?:d1|m5)-/.exec(caseId);return m?m[1].toUpperCase():'BTC/USD';}
export function journalStats(rows:readonly JournalTrade[]){
 const start=rows[0]?.balanceBefore??FREE_EQUITY, end=rows.at(-1)?.balanceAfter??start;
 let peak=start,drawdown=0,win=0,loss=0,gains=0,losses=0;
 for(const row of rows){peak=Math.max(peak,row.balanceAfter);if(peak>0)drawdown=Math.max(drawdown,(peak-row.balanceAfter)/peak*100);if(row.net>0){win++;gains+=row.net;}else if(row.net<0){loss++;losses+=row.net;}}
 return {start,end,net:end-start,win,loss,flat:rows.length-win-loss,winRate:rows.length?100*win/rows.length:null,avgWin:win?gains/win:null,avgLoss:loss?losses/loss:null,drawdown:rows.length?drawdown:null};
}
function addJournal(state:FreeState,rows:JournalTrade[],caseId:string,p:FreeTrade,o:Extract<FreeOutcome,{status:'filled'}>,realizedBefore:number,forced=false){
 const series=state.journalSeries??'initial';if(rows.some(r=>r.series===series&&r.id===p.tradeEpoch))return;
 const balanceBefore=FREE_EQUITY+realizedBefore;
 rows.push({id:p.tradeEpoch,series,caseId,side:p.side,entryDate:o.date,exitDate:o.result.date,entry:o.fill,exit:o.result.exit,net:o.result.net,fees:o.result.fees,balanceBefore,balanceAfter:balanceBefore+o.result.net,reason:forced?'forced':o.manual?'manual':o.result.reason==='marked'?'end':o.result.reason});
}
export function emptyAttempt():FreeAttempt{return {days:0,marks:[],side:null,entry:null,stop:null,target:null,compared:false,closedAtDay:null,tradeStartDay:null,decisionChecked:false,completed:false,viewWindow:'auto',boundaryChanges:[]};}
/** Free analysis can continue through the already available market archive,
 * while author-scenario cases and their original metadata remain untouched. */
export type FreeReplayCase=ReplayCase&{readonly legacyRevealIndex:number};
export function extendFreeCase(c:ReplayCase,market:readonly ReplayCandle[]):FreeReplayCase{
 const candles=market.slice(c.marketStartIndex);
 if(candles.length<c.candles.length||!c.candles.every((row,i)=>row.every((v,j)=>v===candles[i]?.[j])))throw new Error('Free analysis archive mismatch: '+c.id);
 for(let i=c.candles.length;i<candles.length;i++){
  const [date,o,h,l,close,v]=candles[i];
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||![o,h,l,close,v].every(Number.isFinite)||l<=0||l>Math.min(o,close)||h<Math.max(o,close)||v<0||Date.parse(date)-Date.parse(candles[i-1][0])!==86400000)throw new Error('Free analysis archive gap: '+c.id);
 }
 const future=candles.slice(c.cutoffIndex+1),entry=candles[c.cutoffIndex][4],end=future.at(-1)!;
 const low=future.reduce((a,b)=>b[3]<a[3]?b:a),high=future.reduce((a,b)=>b[2]>a[2]?b:a);
 return {...c,legacyRevealIndex:c.revealIndex,candles,revealIndex:candles.length-1,
  stats:{initialClose:entry,firstStepClose:future[0][4],endClose:end[4],windowLow:low[3],windowHigh:high[2],changePct:(end[4]/entry-1)*100,lowDate:low[0],highDate:high[0]}};
}
export function priceValid(value:unknown):value is number{return typeof value==='number'&&Number.isFinite(value)&&value>0&&value<=1e9;}
// Negative chart-local positions denote older real candles in the added prefix.
export function startIndex(c:ReplayCase){if(/^iex-[a-z]+-m5-/.test(c.id))return 0;return Math.max(0,c.cutoffIndex+1-HISTORY_DAYS)-(c.historyBefore?.length??0);}
export function visibleRows(c:ReplayCase,days:number):readonly ReplayCandle[]{return [...(c.historyBefore??[]),...revealedSlice(c.candles,/^iex-[a-z]+-m5-/.test(c.id)?0:Math.max(0,c.cutoffIndex+1-HISTORY_DAYS),c.cutoffIndex+Math.min(c.revealIndex-c.cutoffIndex,Math.max(0,Math.floor(days)))+1)];}
function validBounds(side:TradeSide,reference:number,stop:number|null,target:number|null){
 const long=side==='long';
 return (stop===null||priceValid(stop)&&(long?stop<reference:stop>reference))&&(target===null||priceValid(target)&&(long?target>reference:target<reference));
}
export function planFor(a:FreeAttempt,c:ReplayCase):FreePlan|null{
 if(!a.side||!priceValid(a.entry))return null;
 const long=a.side==='long',tradeStartDay=Number.isInteger(a.tradeStartDay)&&a.tradeStartDay!>=0?Math.min(a.days,a.tradeStartDay!):0;
 const last=c.candles[c.cutoffIndex+tradeStartDay][4];
 const kind=a.entry===last?'market':(long?a.entry<last:a.entry>last)?'limit':'stop';
 const history=a.boundaryChanges??[];
 if(history.length){
  let previous=tradeStartDay-1;
  for(const h of history){
   if(!Number.isInteger(h.day)||h.day<=previous||h.day<tradeStartDay||h.day>a.days)return null;
   const reference=h.day===tradeStartDay?a.entry:c.candles[c.cutoffIndex+h.day][4];
   if(!validBounds(a.side,reference,h.stop,h.target))return null;
   previous=h.day;
  }
  if(history.at(-1)!.stop!==a.stop||history.at(-1)!.target!==a.target)return null;
 }else if(!validBounds(a.side,a.entry,a.stop,a.target))return null;
 return {side:a.side,entry:a.entry,stop:a.stop,target:a.target,kind,tradeStartDay,boundaryChanges:history};
}
export function stepFor(a:FreeAttempt):'side'|'entry'|'complete'{return !a.side?'side':a.entry===null?'entry':'complete';}
function recordBoundaries(a:FreeAttempt,stop:number|null,target:number|null):FreeAttempt{
 const history=a.boundaryChanges?.length?[...a.boundaryChanges]:[{day:a.tradeStartDay??0,stop:a.stop,target:a.target}];
 const snapshot={day:a.days,stop,target};
 if(history.at(-1)!.day===a.days)history[history.length-1]=snapshot;else history.push(snapshot);
 return {...a,stop,target,boundaryChanges:history};
}
export function withPrice(a:FreeAttempt,price:number,step:'entry'|'stop'|'target',currentPrice?:number):FreeAttempt|null{
 if(!a.side||!priceValid(price))return null;
 if(step==='entry'){
  if(!validBounds(a.side,price,a.stop,a.target))return null;
  return {...a,entry:price,tradeStartDay:a.days,boundaryChanges:[]};
 }
 if(a.entry===null)return null;
 const ref=currentPrice??a.entry,long=a.side==='long';
 if(!priceValid(ref)||(step==='stop'&&(long?price>=ref:price<=ref))||(step==='target'&&(long?price<=ref:price>=ref)))return null;
 // Validate the changed level against the visible close. An unchanged boundary which
 // is already on the wrong side should have closed via a revealed candle, never be moved.
 return recordBoundaries(a,step==='stop'?price:a.stop,step==='target'?price:a.target);
}
export function removeBoundary(a:FreeAttempt,kind:'stop'|'target'):FreeAttempt{return a.entry===null?a:recordBoundaries(a,kind==='stop'?null:a.stop,kind==='target'?null:a.target);}
export function undoTrade(a:FreeAttempt):FreeAttempt{
 if(a.target!==null)return removeBoundary(a,'target');
 if(a.stop!==null)return removeBoundary(a,'stop');
 if(a.entry!==null)return {...a,entry:null,tradeStartDay:null,boundaryChanges:[]};
 return {...a,side:null};
}
export function noTrade(a:FreeAttempt):FreeAttempt{return {...a,side:null,entry:null,stop:null,target:null,closedAtDay:null,tradeStartDay:null,boundaryChanges:[]};}
export function markCreatedDays(mark:Mark){return Number.isInteger(mark.createdDays)&&mark.createdDays!>=0?mark.createdDays!:0;}
export function hasDecision(a:FreeAttempt,c:ReplayCase){const p=planFor(a,c);return a.decisionChecked||a.marks.some(m=>markCreatedDays(m)<a.days)||!!p&&(p.tradeStartDay??0)<a.days;}
export function advanceAttempt(a:FreeAttempt,c:ReplayCase,days:number):FreeAttempt{const base=a.side&&!planFor(a,c)?noTrade(a):a;const next={...base,days:Math.min(c.revealIndex-c.cutoffIndex,a.days+Math.max(0,Math.floor(days)))};next.decisionChecked=hasDecision(next,c);next.completed=a.completed||(next.days===c.revealIndex-c.cutoffIndex&&next.decisionChecked);return next;}
export function canReveal(a:FreeAttempt,c:ReplayCase){return a.days<c.revealIndex-c.cutoffIndex;}
export type FreeOutcome={status:'pending'|'cancelled';date?:string}|{status:'filled';fill:number;date:string;result:TradeResult;entryBarUncertain:boolean;closed:boolean;manual:boolean;};
function boundariesFor(plan:FreePlan,candleDay:number):{stop:number|null;target:number|null}{
 const history=plan.boundaryChanges??[];
 if(!history.length)return {stop:plan.stop,target:plan.target};
 // A boundary set at a visible closing price is active only on later candles.
 const match=[...history].reverse().find(h=>h.day<candleDay);
 return match?{stop:match.stop,target:match.target}:{stop:null,target:null};
}
export function evaluateFree(plan:FreePlan,c:ReplayCase,days:number,manualDay:number|null=null):FreeOutcome|null{
 const period=Math.min(days,c.revealIndex-c.cutoffIndex),startDay=plan.tradeStartDay??0;
 if(!Number.isInteger(startDay)||startDay<0||startDay>period)return null;
 const validManual=manualDay!==null&&Number.isInteger(manualDay)&&manualDay>=startDay&&manualDay<=period;
 const future=c.candles.slice(c.cutoffIndex+startDay+1,c.cutoffIndex+(validManual?manualDay!:period)+1);
 if(!future.length&&plan.kind!=='market')return {status:'pending'};
 const long=plan.side==='long';
 let fill=plan.entry,date=c.candles[c.cutoffIndex+startDay][0],rows=future,firstEvalDay=startDay+1,entryBarUncertain=false;
 if(plan.kind!=='market'){
  const limit=plan.kind==='limit';
  const i=future.findIndex(row=>limit?(long?row[3]<=plan.entry:row[2]>=plan.entry):(long?row[2]>=plan.entry:row[3]<=plan.entry));
  if(i<0)return {status:'pending'};
  const row=future[i],atOpen=limit?(long?row[1]<=plan.entry:row[1]>=plan.entry):(long?row[1]>=plan.entry:row[1]<=plan.entry);
  fill=atOpen?row[1]:plan.entry;date=row[0];
  const active=boundariesFor(plan,startDay+1+i);
  if(!validBounds(plan.side,fill,active.stop,active.target))return {status:'cancelled',date};
  if(atOpen){rows=future.slice(i);firstEvalDay=startDay+1+i;}
  else{
   const stopHit=active.stop!==null&&(long?row[3]<=active.stop:row[2]>=active.stop);
   const targetHit=active.target!==null&&(long?row[2]>=active.target:row[3]<=active.target);
   if(stopHit||targetHit)entryBarUncertain=true;
   rows=entryBarUncertain?[]:future.slice(i+1);firstEvalDay=startDay+2+i;
  }
 }
 // Position size and fees are tied to the original actual execution, not later stop placement.
 const pos=planMarketPosition({side:plan.side,equity:FREE_EQUITY,positionSize:FREE_NOTIONAL,feePercent:FREE_FEE,entry:fill,stop:null,target:null});
 if(!pos)return {status:'cancelled',date};
 const entryRow=c.candles.find(r=>r[0]===date)!;
 let result=valueTrade(pos,date,entryRow[4]);
 if(!entryBarUncertain){
  for(let i=0;i<rows.length;i++){
   const r=evaluateTrade({...pos,...boundariesFor(plan,firstEvalDay+i)},[rows[i]]);
   if(r){result=r;if(r.reason!=='marked')break;}
  }
 }
 const manual=validManual&&!entryBarUncertain&&result.reason==='marked';
 return {status:'filled',fill,date,result,entryBarUncertain,closed:!entryBarUncertain&&(result.reason!=='marked'||manual),manual};
}
/** Each new market position is an independent generation. A prior position's
 * result remains intact until the learner explicitly chooses Buy or Sell. */
export function canOpenPosition(a:FreeAttempt,c:ReplayCase):boolean{
 const plan=planFor(a,c);if(!plan)return true;
 const result=evaluateFree(plan,c,a.days,a.closedAtDay);
 return result?.status==='filled'&&result.closed||result?.status==='cancelled'||result?.status==='pending'&&a.days>=c.revealIndex-c.cutoffIndex;
}
export function openMarketTrade(a:FreeAttempt,c:ReplayCase,side:TradeSide,epoch:string):FreeAttempt|null{
 if(!epoch||epoch.length>120||!canOpenPosition(a,c))return null;
 const price=c.candles[c.cutoffIndex+a.days]?.[4];if(!priceValid(price))return null;
 return withPrice({...noTrade(a),side,tradeEpoch:epoch,decisionChecked:hasDecision(a,c)},price,'entry');
}
function isPoint(v:any,c:ReplayCase,days:number):v is Point{return v&&Number.isInteger(v.index)&&v.index>=startIndex(c)&&v.index<=c.cutoffIndex+days&&priceValid(v.price);}
export function restoreFreeState(raw:string|null,cases:readonly ReplayCase[],retainedCaseIds:readonly string[]=[]):FreeState{
 const first=cases[0]?.id??'';const fallback={id:first,attempts:{}};
 if(!raw)return fallback;
 try {
 const data=JSON.parse(raw);if(!data||typeof data!=='object'||!data.attempts||typeof data.attempts!=='object')return fallback;
 const attempts:Record<string,FreeAttempt>={};
 for(const c of cases){
  const r=data.attempts[c.id];if(!r||typeof r!=='object')continue;
  let a=emptyAttempt();
  a.viewWindow=r.viewWindow==='auto'||r.viewWindow===undefined?'auto':parseChartWindow(r.viewWindow);
  if(typeof r.resetEpoch==='string'&&r.resetEpoch.length<=120)a.resetEpoch=r.resetEpoch;
  if(typeof r.tradeEpoch==='string'&&r.tradeEpoch.length>0&&r.tradeEpoch.length<=120)a.tradeEpoch=r.tradeEpoch;
  a.days=Number.isInteger(r.days)?Math.min(c.revealIndex-c.cutoffIndex,Math.max(0,r.days)):0;
  a.compared=a.days>0&&r.compared===true;
  a.decisionChecked=r.decisionChecked===true;
  // Preserve completion already earned at the previous 28-day limit.
  // A new, previously incomplete scenario earns credit only at the archive end.
  const legacy=(c as Partial<FreeReplayCase>).legacyRevealIndex;
  a.completed=r.completed===true&&(a.days===c.revealIndex-c.cutoffIndex||
    Number.isInteger(legacy)&&legacy!<=c.revealIndex&&a.days>=legacy!-c.cutoffIndex&&a.decisionChecked);
  a.marks=Array.isArray(r.marks)?r.marks.slice(0,MAX_MARKS).flatMap((m:any):Mark[]=>{
   if(!m||typeof m!=='object')return [];const createdDays=Number.isInteger(m.createdDays)&&m.createdDays>=0?Math.min(a.days,m.createdDays):0;
   if(m.kind==='level'&&priceValid(m.price))return [{kind:'level',price:m.price,createdDays}];
   if(m.kind==='brush'&&Array.isArray(m.points)){const points=m.points.slice(0,MAX_BRUSH_POINTS).filter((p:any)=>validBrushPoint(p,c,createdDays)).map((p:Point)=>({index:p.index,price:p.price}));if(points.length>=2)return [{kind:'brush',points,createdDays}];return [];}
   if(m.kind==='trend'||m.kind==='ray'||m.kind==='zone'){const valid=(p:any)=>m.geometry===true?validBrushPoint(p,c,createdDays):isPoint(p,c,createdDays);if(valid(m.a)&&valid(m.b)&&Math.abs(m.a.index-m.b.index)>1e-6&&(m.kind!=='zone'||m.a.price!==m.b.price))return [{kind:m.kind,a:m.a,b:m.b,createdDays,...(m.geometry===true?{geometry:true as const}:{})}];}return [];
  }):[];
  if(r.side==='long'||r.side==='short'){
   a.side=r.side;
   if(priceValid(r.entry)){
    a.entry=r.entry;a.tradeStartDay=Number.isInteger(r.tradeStartDay)&&r.tradeStartDay>=0?Math.min(a.days,r.tradeStartDay):0;
    const validStop=priceValid(r.stop)&&(a.side==='long'?r.stop<r.entry:r.stop>r.entry);if(validStop)a.stop=r.stop;
    if(priceValid(r.target)&&(a.side==='long'?r.target>r.entry:r.target<r.entry))a.target=r.target;
    if(Array.isArray(r.boundaryChanges)&&r.boundaryChanges.length){
     const h:BoundarySnapshot[]=[];let previous=a.tradeStartDay-1,valid=true;
     for(const item of r.boundaryChanges.slice(0,c.revealIndex-c.cutoffIndex+1)){
      if(!item||!Number.isInteger(item.day)||item.day<=previous||item.day<a.tradeStartDay||item.day>a.days){valid=false;break;}
      const ref=item.day===a.tradeStartDay?a.entry!:c.candles[c.cutoffIndex+item.day][4];
      if(!validBounds(a.side!,ref,item.stop,item.target)){valid=false;break;}
      h.push({day:item.day,stop:item.stop,target:item.target});previous=item.day;
     }
     if(valid&&h.length){a.boundaryChanges=h;a.stop=h.at(-1)!.stop;a.target=h.at(-1)!.target;}
    }
   }
   if(!planFor(a,c))a=noTrade(a);
   const p=planFor(a,c);if(p&&Number.isInteger(r.closedAtDay)&&r.closedAtDay>=(p.tradeStartDay??0)&&r.closedAtDay<=a.days){const result=evaluateFree(p,c,r.closedAtDay,r.closedAtDay);if(result?.status==='filled'&&result.manual)a.closedAtDay=r.closedAtDay;}
  }
  if(a.side&&a.entry!==null&&!a.tradeEpoch)a.tradeEpoch=legacyTradeId(a,c.id);
  if(Array.isArray(r.otherPositions)){
   const positions:FreeTrade[]=[];
   for(const item of r.otherPositions.slice(0,MAX_DEMO_POSITIONS-1)){
    if(!item||typeof item.tradeEpoch!=='string'||item.tradeEpoch===a.tradeEpoch||positions.some(p=>p.tradeEpoch===item.tradeEpoch))continue;
    const decoded=restoreFreeState(JSON.stringify({id:c.id,attempts:{[c.id]:{...item,days:a.days,otherPositions:undefined}}}),[c]).attempts[c.id];
    const saved=decoded&&tradeSnapshot(decoded,c.id);if(saved&&isActiveOutcome(outcomeFor(decoded,c),decoded,c))positions.push(saved);
   }
   if(positions.length)a.otherPositions=positions;
  }
  a=selectRemainingDemoPosition(a,c);
  a.decisionChecked=hasDecision(a,c);a.completed=a.completed||(a.days===c.revealIndex-c.cutoffIndex&&a.decisionChecked);
  attempts[c.id]=a;
 }
 // A lazy, known inactive market keeps chart-only progress until its real
 // candles are loaded and the normal validation above can run. Never restore
 // an unknown market's positions without its actual history.
 for(const id of retainedCaseIds){if(id===data.id||cases.some(c=>c.id===id))continue;const r=data.attempts[id];if(!r||typeof r!=='object')continue;
  attempts[id]={...emptyAttempt(),days:Number.isInteger(r.days)&&r.days>=0?r.days:0,marks:Array.isArray(r.marks)?r.marks.slice(0,MAX_MARKS):[],viewWindow:r.viewWindow==='auto'||r.viewWindow===undefined?'auto':parseChartWindow(r.viewWindow),resetEpoch:typeof r.resetEpoch==='string'?r.resetEpoch:undefined,compared:r.compared===true,decisionChecked:r.decisionChecked===true,completed:r.completed===true};
 }
 const appliedOps=Array.isArray(data.appliedOps)?data.appliedOps.filter((id:unknown):id is string=>typeof id==='string'&&id.length<=120).slice(-128):[];
 const realizedNet=typeof data.realizedNet==='number'&&Number.isFinite(data.realizedNet)?data.realizedNet:0;
 const retiredTradeIds=Array.isArray(data.retiredTradeIds)?[...new Set<string>(data.retiredTradeIds.filter((v:unknown):v is string=>typeof v==='string'&&v.length>0&&v.length<=120))]:[];
 const tradeBarrier=typeof data.tradeBarrier==='string'&&data.tradeBarrier.length>0&&data.tradeBarrier.length<=120?data.tradeBarrier:undefined;
 const journal=parseJournal(data.journal),journalSeries=typeof data.journalSeries==='string'&&data.journalSeries.length>0&&data.journalSeries.length<=120?data.journalSeries:undefined;
 const revision=Number.isInteger(data.revision)&&data.revision>=0?data.revision:0;
 return {id:cases.some(c=>c.id===data.id)?data.id:first,attempts,realizedNet,...(journal.length?{journal}:{}),...(journalSeries?{journalSeries}:{}),...(tradeBarrier?{tradeBarrier}:{}),...(retiredTradeIds.length?{retiredTradeIds}:{}),...(appliedOps.length?{appliedOps}:{}),...(revision?{revision}:{})};
 }catch{return fallback;}
}
function paddedRange(prices:readonly number[],fine=false):{lo:number;hi:number;step:number}{
 const low=Math.min(...prices),high=Math.max(...prices),span=Math.max(high-low,low*(fine?.001:.02),fine?.01:1);
 const pad=span*.07,raw=(span+2*pad)/4,pow=10**Math.floor(Math.log10(raw)),unit=raw/pow;
 const step=(unit<=1?1:unit<=2?2:unit<=5?5:10)*pow;
 return {lo:Math.max(0,Math.floor((low-pad)/step)*step),hi:Math.ceil((high+pad)/step)*step+step*.35,step};
}
function tightVisibleRange(prices:readonly number[],fine:boolean):{lo:number;hi:number;step:number}{
 const low=Math.min(...prices),high=Math.max(...prices);
 const span=Math.max(high-low,low*(fine?.001:.004),.01),mid=(low+high)/2;
 const lo=Math.max(0,mid-span*.57),hi=mid+span*.57;
 const raw=(hi-lo)/5,pow=10**Math.floor(Math.log10(raw)),unit=raw/pow;
 const step=(unit<=1?1:unit<=2?2:unit<=2.5?2.5:unit<=5?5:10)*pow;
 return {lo,hi,step};
}
export function chartRange(rows:readonly ReplayCandle[],marks:readonly Mark[],a:FreeAttempt,c?:ReplayCase,overlayPrices:readonly number[]=[],fine=false,fitVisible=false):{lo:number;hi:number;step:number}{
 const prices=rows.flatMap(r=>[r[2],r[3]]);
 if(!prices.length)return {lo:0,hi:100,step:20};
 const base=paddedRange(prices,fine);
 // The compact terminal keeps the price scale independent of trades and drawings.
 // Distant order and mark prices remain stored and are presented at the plot edge.
 if(fitVisible)return tightVisibleRange([...prices,...overlayPrices.filter(priceValid)],fine);
 const extra:number[]=overlayPrices.filter(priceValid);
 for(const m of marks)extra.push(...(m.kind==='level'?[m.price]:m.kind==='brush'?m.points.map(p=>p.price):[m.a.price,m.b.price]));
 // A distant drawing/order must not flatten a narrow intraday chart.
 if(fine)return extra.length?paddedRange([...prices,...overlayPrices.filter(priceValid)],true):base;
 const tradePrices=c?plottedCasePositions(a,c).flatMap(p=>[p.outcome.fill,p.position.stop,p.position.target]):[a.entry,a.stop,a.target,...(a.otherPositions??[]).flatMap(p=>[p.entry,p.stop,p.target])];
 for(const p of tradePrices)if(priceValid(p))extra.push(p);
 // A mark selected inside the existing chart must not rescale the candles. Expand
 // only if a restored user annotation or previously selected price is outside its bounds.
 return extra.some(p=>p<base.lo||p>base.hi)?paddedRange([...prices,...extra],fine):base;
}

export type MarkReview={kind:'trend'|'brush'|'zone'}|{kind:'level'|'ray';firstTouch:string|null;firstTouchPrice:number|null;lastDate:string;lastLinePrice:number|null;lastClose:number;relation:'above'|'below'|'equal'|'outside'};
/** Evaluate a user's fixed geometry only against future candles actually revealed. Daily
 * OHLCV shows a range intersection, not an exact intraday event or execution. */
export function reviewMark(mark:Mark,c:ReplayCase,days:number):MarkReview|null{
 const end=Math.min(c.revealIndex,c.cutoffIndex+Math.max(0,Math.floor(days)));
 const createdIndex=c.cutoffIndex+Math.min(c.revealIndex-c.cutoffIndex,markCreatedDays(mark));
 if(end<=createdIndex)return null;
 if(mark.kind==='trend'||mark.kind==='brush'||mark.kind==='zone')return {kind:mark.kind};
 const value=(index:number)=>mark.kind==='level'?mark.price:
   mark.a.price+(index-mark.a.index)*(mark.b.price-mark.a.price)/(mark.b.index-mark.a.index);
 let firstTouch:string|null=null,firstTouchPrice:number|null=null;
 for(let i=createdIndex+1;i<=end;i++){
  const line=value(i),r=c.candles[i];
  if(priceValid(line)&&line>=r[3]&&line<=r[2]){firstTouch=r[0];firstTouchPrice=line;break;}
 }
 const latest=c.candles[end],line=value(end);
 const relation=!priceValid(line)?'outside':Math.abs(latest[4]-line)<1e-8?'equal':latest[4]>line?'above':'below';
 return {kind:mark.kind,firstTouch,firstTouchPrice,lastDate:latest[0],lastLinePrice:priceValid(line)?line:null,lastClose:latest[4],relation};
}
export function completedCases(state:FreeState,cases:readonly ReplayCase[]):number{
 return cases.filter(c=>{const a=state.attempts[c.id];return !!a&&(a.completed||hasDecision(a,c)&&a.days>=c.revealIndex-c.cutoffIndex);}).length;
}
export function adjacentCase(state:FreeState,cases:readonly ReplayCase[],direction:'previous'|'next'):ReplayCase|undefined{
 const index=cases.findIndex(c=>c.id===state.id);if(index<0||cases.length<2)return undefined;
 return direction==='previous'?cases[index-1]:cases[(index+1)%cases.length];
}
export function nextIncompleteCase(state:FreeState,cases:readonly ReplayCase[]):ReplayCase|undefined{
 const index=cases.findIndex(c=>c.id===state.id);
 const order=[...cases.slice(index+1),...cases.slice(0,index)];
 return order.find(c=>{const a=state.attempts[c.id];return !a||!a.completed&&(!hasDecision(a,c)||a.days<c.revealIndex-c.cutoffIndex);});
}

/** Leave terminal-style breathing space to the right without adding synthetic candles. */
export function chartGeometry(svgWidth:number){
 const left=12,right=svgWidth-59,plotWidth=Math.max(1,right-left);
 const padding=svgWidth<360?plotWidth*.18:Math.min(110,plotWidth*.12);
 return {left,right,candleRight:right-padding,candleWidth:plotWidth-padding};
}

/** Anchor the last candle at a fixed x coordinate across every zoom preset. */
export function chartCandleSlot(svgWidth:number,rowsCount:number){
 const g=chartGeometry(svgWidth);return Math.max(1,g.candleWidth-4)/Math.max(.5,rowsCount-.5);
}
export function validBrushPoint(p:any,c:ReplayCase,days:number):p is Point{
 const first=startIndex(c),count=c.cutoffIndex+days-first+1;
 return !!p&&typeof p.index==='number'&&Number.isFinite(p.index)&&p.index>=first-.5&&p.index<=first+count*1.42-.5+1e-8&&priceValid(p.price);
}
/** x can be in the blank chart margin; the index is a drawing coordinate only, never a candle. */
export function brushPointFromPlot(x:number,y:number,svgWidth:number,rowsCount:number,start:number,range:{lo:number;hi:number},plotBottom=226):Point|null{
 if(rowsCount<=0||!Number.isFinite(x)||!Number.isFinite(y))return null;
 const g=chartGeometry(svgWidth);
 const xx=Math.max(g.left,Math.min(g.right,x)),yy=Math.max(12,Math.min(plotBottom,y));
 return {index:start+(xx-g.left)/chartCandleSlot(svgWidth,rowsCount)-.5,price:Math.max(1,range.hi-(yy-12)/Math.max(1,plotBottom-12)*(range.hi-range.lo))};
}

export function effectiveWindow(a:FreeAttempt,defaultWindow:ChartWindow):ChartWindow{return a.viewWindow==='auto'?defaultWindow:a.viewWindow;}
export function visibleWindow(c:ReplayCase,a:FreeAttempt,defaultWindow:ChartWindow='all'){const rows=visibleRows(c,a.days),count=chartWindowCount(effectiveWindow(a,defaultWindow),rows.length);return rows.slice(-count);}
export function windowStart(c:ReplayCase,a:FreeAttempt,defaultWindow:ChartWindow='all'){return startIndex(c)+visibleRows(c,a.days).length-visibleWindow(c,a,defaultWindow).length;}
export function appendBrushSample(points:readonly Point[],p:Point):Point[]{
 if(points.length<MAX_BRUSH_POINTS)return [...points,p];
 // Preserve the entire stroke, including its first and last coordinates.
 return [...points.filter((_,i)=>i%2===0||i===points.length-1),p];
}

/** Merge an edit made against the local tab's previous attempt into the latest
 * persisted attempt. Separate cases are merged by the caller. A concurrent trade
 * change or a newly revealed candle takes precedence over a stale trade action. */
export function mergeAttemptChanges(base:FreeAttempt,next:FreeAttempt,latest:FreeAttempt,c:ReplayCase,reset=false):FreeAttempt{
 if(reset)return next;
 if((base.resetEpoch??'')!==(latest.resetEpoch??''))return latest;
 const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
 if(same(base,latest))return next;
 // A reset deliberately performed in the other tab must not resurrect an old attempt.
 if(latest.days<base.days&&!latest.completed&&!latest.decisionChecked)return latest;
 const merged:FreeAttempt={...latest,days:Math.max(latest.days,next.days),marks:[...latest.marks]};
 if(!same(base.marks,next.marks)){
  if(same(base.marks,latest.marks)&&latest.days<=base.days)merged.marks=next.marks;
  else {
   const unused=[...next.marks],removed:Mark[]=[];
   for(const m of base.marks){const i=unused.findIndex(v=>same(m,v));if(i>=0)unused.splice(i,1);else removed.push(m);}
   for(const m of removed){const i=merged.marks.findIndex(v=>same(m,v));if(i>=0)merged.marks.splice(i,1);}
   const additions=unused.map(m=>latest.days>base.days?{...m,createdDays:Math.max(markCreatedDays(m),latest.days)}:m);
   merged.marks=[...merged.marks,...additions].slice(0,MAX_MARKS);
  }
 }
 const trade=(a:FreeAttempt)=>({side:a.side,entry:a.entry,stop:a.stop,target:a.target,tradeStartDay:a.tradeStartDay,closedAtDay:a.closedAtDay,boundaryChanges:a.boundaryChanges??[],tradeEpoch:a.tradeEpoch});
 if(!same(trade(base),trade(next))&&same(trade(base),trade(latest))&&latest.days<=base.days)Object.assign(merged,trade(next));
 if(base.viewWindow!==next.viewWindow)merged.viewWindow=next.viewWindow;
 merged.compared=latest.compared||next.compared;
 merged.decisionChecked=latest.decisionChecked||next.decisionChecked||hasDecision(merged,c);
 merged.completed=latest.completed||next.completed||(merged.days===c.revealIndex-c.cutoffIndex&&merged.decisionChecked);
 return merged;
}
/** Return the actual point of intersection with the right chart edge or price bounds.
 * A second ray anchor may lie beyond the zoomed viewport; never use its Y at a different X. */
export function clippedRayEnd(a:Point,b:Point,maxIndex:number,range:{lo:number;hi:number}):Point{
 const left=a.index<b.index?a:b,right=a.index<b.index?b:a;
 const slope=(right.price-left.price)/(right.index-left.index);
 if(!Number.isFinite(slope))return left;
 const stop=slope>0?left.index+(range.hi-left.price)/slope:slope<0?left.index+(range.lo-left.price)/slope:maxIndex;
 const index=Math.max(left.index,Math.min(maxIndex,stop));
 return {index,price:left.price+(index-left.index)*slope};
}

/** Prefer genuinely unstarted situations; falling back never clears or conceals
 * previously stored candles, decisions, marks or progress. */
export function randomCasePool(state:FreeState,cases:readonly ReplayCase[]){
 const alternatives=cases.filter(c=>c.id!==state.id);
 const fresh=alternatives.filter(c=>{const a=state.attempts[c.id];return !a||a.days===0&&a.marks.length===0&&!a.side&&a.entry===null&&!a.completed&&!a.decisionChecked;});
 if(fresh.length)return {cases:fresh,fresh:true};
 const unfinished=alternatives.filter(c=>{const a=state.attempts[c.id];return !a||!a.completed&&!(a.days>=c.revealIndex-c.cutoffIndex&&hasDecision(a,c));});
 return {cases:unfinished.length?unfinished:alternatives,fresh:false};
}
export function randomCaseId(state:FreeState,cases:readonly ReplayCase[],rng:()=>number=Math.random):string|null{
 const pool=randomCasePool(state,cases).cases;if(!pool.length)return null;
 const r=rng(),index=Number.isFinite(r)?Math.min(pool.length-1,Math.max(0,Math.floor(r*pool.length))):0;
 return pool[index].id;
}

/** Pure demo-account projection. Positions use case-local trading clocks, while
 * the canonical account accepts each independent generation's close exactly once. */
export const MAX_DEMO_POSITIONS=4;
function legacyTradeId(a:FreeAttempt,caseId:string){return `legacy-${caseId}-${a.resetEpoch??'initial'}-${a.tradeStartDay??0}-${a.side}-${a.entry}`.slice(0,120);}
export function tradeSnapshot(a:FreeAttempt,caseId:string):FreeTrade|null{
 if(!a.side||!priceValid(a.entry))return null;
 return {tradeEpoch:a.tradeEpoch??legacyTradeId(a,caseId),side:a.side,entry:a.entry,stop:a.stop,target:a.target,tradeStartDay:a.tradeStartDay,closedAtDay:a.closedAtDay,boundaryChanges:a.boundaryChanges??[]};
}
export function positionAttempt(a:FreeAttempt,p:FreeTrade):FreeAttempt{return {...a,...p,otherPositions:undefined};}
function outcomeFor(a:FreeAttempt,c:ReplayCase){const p=planFor(a,c);return p?evaluateFree(p,c,a.days,a.closedAtDay):null;}
function isActiveOutcome(o:FreeOutcome|null,a:FreeAttempt,c:ReplayCase){return o?.status==='filled'&&!o.closed||o?.status==='pending'&&a.days<c.revealIndex-c.cutoffIndex;}
function positionMap(a:FreeAttempt,c:ReplayCase){const map=new Map<string,FreeTrade>();for(const p of a.otherPositions??[])map.set(p.tradeEpoch,p);const current=tradeSnapshot(a,c.id);if(current)map.set(current.tradeEpoch,current);return map;}
export function activeCasePositions(a:FreeAttempt,c:ReplayCase){return [...positionMap(a,c).values()].flatMap(p=>{const attempt=positionAttempt(a,p),outcome=outcomeFor(attempt,c);return isActiveOutcome(outcome,attempt,c)?[{position:p,outcome:outcome!,caseId:c.id}]:[];}).sort((a,b)=>(a.position.tradeStartDay??0)-(b.position.tradeStartDay??0)||a.position.tradeEpoch.localeCompare(b.position.tradeEpoch));}
/** Only determinate, currently open positions may affect the plot or price scale. */
export function plottedCasePositions(a:FreeAttempt,c:ReplayCase){return activeCasePositions(a,c).flatMap(p=>p.outcome.status==='filled'&&!p.outcome.closed&&!p.outcome.entryBarUncertain?[{...p,outcome:p.outcome}]:[]);}
function packPositions(a:FreeAttempt,c:ReplayCase,map:Map<string,FreeTrade>,selected:string|undefined):FreeAttempt{
 const cur=selected?map.get(selected):undefined;
 const others=[...map.values()].filter(p=>p.tradeEpoch!==selected&&isActiveOutcome(outcomeFor(positionAttempt(a,p),c),a,c));
 const packed=cur?positionAttempt(a,cur):{...noTrade(a),tradeEpoch:undefined};
 return {...packed,otherPositions:others.length?others:undefined};
}
export function selectDemoPosition(a:FreeAttempt,c:ReplayCase,id:string):FreeAttempt|null{const map=positionMap(a,c);return map.has(id)?packPositions(a,c,map,id):null;}
/** After a selected position closes (or an old saved state is restored), keep
 * a still-open, determinate position selected. The account journal retains
 * the actual closed trade; the top Close button must not point to it. */
export function selectRemainingDemoPosition(a:FreeAttempt,c:ReplayCase):FreeAttempt{
 if(!a.otherPositions?.length)return a;
 const active=activeCasePositions(a,c),selected=tradeSnapshot(a,c.id)?.tradeEpoch;
 if(active.some(p=>p.position.tradeEpoch===selected))return a;
 const next=active.filter(p=>p.outcome.status==='filled'&&!p.outcome.closed&&!p.outcome.entryBarUncertain).at(-1);
 return next?packPositions(a,c,positionMap(a,c),next.position.tradeEpoch):a;
}

/** Close only the requested open, fully determined position, even if another is selected. */
export function closeDemoPosition(a:FreeAttempt,c:ReplayCase,id:string):FreeAttempt|null{
 if(!plottedCasePositions(a,c).some(p=>p.position.tradeEpoch===id))return null;
 const selected=selectDemoPosition(a,c,id);return selected&&a.days>=(selected.tradeStartDay??0)?{...selected,closedAtDay:a.days}:null;
}
export function openDemoTrade(a:FreeAttempt,c:ReplayCase,side:TradeSide,epoch:string):FreeAttempt|null{
 if(!canReveal(a,c)||!epoch||epoch.length>120)return null;const price=c.candles[c.cutoffIndex+a.days]?.[4];if(!priceValid(price))return null;
 const map=positionMap(a,c);if(map.has(epoch))return null;
 map.set(epoch,{tradeEpoch:epoch,side,entry:price,stop:null,target:null,tradeStartDay:a.days,closedAtDay:null,boundaryChanges:[]});
 return packPositions({...a,decisionChecked:hasDecision(a,c)},c,map,epoch);
}
export function demoAccount(state:FreeState,cases:readonly ReplayCase[]){
 const balance=FREE_EQUITY+(state.realizedNet??0);let openNet=0,committed=0;
 const positions=cases.flatMap((c,i)=>{const a=state.attempts[c.id];return a?activeCasePositions(a,c).map((p,index)=>({...p,caseNumber:i+1,positionNumber:index+1,selected:state.id===c.id&&tradeSnapshot(a,c.id)?.tradeEpoch===p.position.tradeEpoch})):[];});
 for(const {outcome:o} of positions){committed+=FREE_NOTIONAL;if(o.status==='filled'&&!o.entryBarUncertain)openNet+=o.result.net;}
 const equity=balance+openNet,free=equity-committed;
 return {balance,equity,free,openNet,committed,positions};
}
export function hasDemoFunds(state:FreeState,cases:readonly ReplayCase[]){return demoAccount(state,cases).free+1e-8>=FREE_NOTIONAL*(1+2*FREE_FEE/100);}
export function canOpenDemoTrade(state:FreeState,cases:readonly ReplayCase[]){
 const c=cases.find(item=>item.id===state.id);
 if(!c||!canReveal(state.attempts[state.id]??emptyAttempt(),c))return false;
 const a=demoAccount(state,cases);return a.positions.length<MAX_DEMO_POSITIONS&&a.free+1e-8>=FREE_NOTIONAL*(1+2*FREE_FEE/100);}
const sameValue=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
export function applyDemoAttempt(state:FreeState,cases:readonly ReplayCase[],caseId:string,base:FreeAttempt,next:FreeAttempt,reset=false):FreeState{
 const c=cases.find(c=>c.id===caseId);if(!c)return state;
 const latest=state.attempts[caseId]??emptyAttempt(),before=positionMap(latest,c),baseMap=positionMap(base,c);
 if((base.resetEpoch??'')!==(latest.resetEpoch??''))return state;
 let realizedNet=state.realizedNet??0;const retired=new Set(state.retiredTradeIds??[]),journal=[...(state.journal??[])];
 if(reset){
  if(base.days!==latest.days||!sameValue([...baseMap].sort(),[...before].sort()))return state;
  for(const p of before.values()){const o=outcomeFor(positionAttempt(latest,p),c);if(o?.status==='filled'&&!o.closed&&!o.entryBarUncertain&&!retired.has(p.tradeEpoch)){addJournal(state,journal,caseId,p,o,realizedNet,true);realizedNet+=o.result.net;}retired.add(p.tradeEpoch);}
  return {...state,realizedNet,...(journal.length?{journal}:{}),retiredTradeIds:[...retired],attempts:{...state.attempts,[caseId]:next}};
 }
 const latestTrade=tradeSnapshot(latest,c.id),baseTrade=tradeSnapshot(base,c.id),newTrade=tradeSnapshot(next,c.id);
 const preserve=(a:FreeAttempt)=>({...a,...(latestTrade??{side:null,entry:null,stop:null,target:null,tradeStartDay:null,closedAtDay:null,boundaryChanges:[],tradeEpoch:undefined}),otherPositions:latest.otherPositions});
 const chart=mergeAttemptChanges(preserve(base),preserve(next),latest,c);
 const map=new Map(before);let selected=latestTrade?.tradeEpoch;
 if(newTrade&&newTrade.tradeEpoch!==baseTrade?.tradeEpoch){
  if(baseMap.has(newTrade.tradeEpoch)){
   const original=baseMap.get(newTrade.tradeEpoch)!,existing=map.get(newTrade.tradeEpoch);
   if(existing){selected=newTrade.tradeEpoch;
    // A compact close can select and settle another position in a single
    // operation. Only accept that precise closure against the unchanged base.
    const old=outcomeFor(positionAttempt(latest,existing),c);
    if(latest.days===base.days&&sameValue(existing,original)&&newTrade.closedAtDay===latest.days&&sameValue({...newTrade,closedAtDay:original.closedAtDay},original)&&old?.status==='filled'&&!old.closed&&!old.entryBarUncertain)map.set(newTrade.tradeEpoch,newTrade);
   }
  }else if(!map.has(newTrade.tradeEpoch)&&!retired.has(newTrade.tradeEpoch)&&latest.days===base.days&&chart.days===base.days&&canOpenDemoTrade(state,cases)&&newTrade.tradeStartDay===latest.days&&newTrade.entry===c.candles[c.cutoffIndex+latest.days][4]){
   map.set(newTrade.tradeEpoch,newTrade);selected=newTrade.tradeEpoch;
  }
 }else if(newTrade&&baseTrade&&!sameValue(newTrade,baseTrade)){
  const existing=map.get(baseTrade.tradeEpoch);
  if(existing&&sameValue(existing,baseTrade)&&latest.days===base.days&&isActiveOutcome(outcomeFor(positionAttempt(latest,existing),c),latest,c))map.set(newTrade.tradeEpoch,newTrade);
 }
 const closed:{position:FreeTrade;outcome:Extract<FreeOutcome,{status:'filled'}>}[]=[];
 for(const [id,p] of before){const updated=map.get(id);if(!updated)continue;
  const old=outcomeFor(positionAttempt(latest,p),c),now=outcomeFor(positionAttempt(chart,updated),c);
  if(isActiveOutcome(old,latest,c)&&now?.status==='filled'&&now.closed&&!now.entryBarUncertain&&!retired.has(id))closed.push({position:updated,outcome:now});
  if(!isActiveOutcome(now,chart,c))retired.add(id);
 }
 // One reveal may close several positions on different days. Settle only
 // this batch in date order; never re-sort the existing learner's history.
 // OHLC data does not establish same-day execution order; use a stable tie.
 closed.sort((a,b)=>a.outcome.result.date.localeCompare(b.outcome.result.date)||
  (a.position.tradeStartDay??0)-(b.position.tradeStartDay??0)||a.position.tradeEpoch.localeCompare(b.position.tradeEpoch));
 for(const {position,outcome} of closed){addJournal(state,journal,caseId,position,outcome,realizedNet);realizedNet+=outcome.result.net;}
 const attempt=selectRemainingDemoPosition(packPositions(chart,c,map,selected),c);
 return {...state,realizedNet,...(journal.length?{journal}:{}),retiredTradeIds:[...retired],attempts:{...state.attempts,[caseId]:attempt}};
}

/** The account generation rotates whenever the chart context changes or the
 * account is reset. The barrier is persisted alongside account and attempts. */
export function demoBarrier(state:FreeState){return state.tradeBarrier??'initial';}
function clearAccountTrades(state:FreeState,cases:readonly ReplayCase[],settle:boolean,keepCase?:string):FreeState{
 let realizedNet=settle?(state.realizedNet??0):0;const retired=new Set<string>(settle?state.retiredTradeIds??[]:[]),attempts={...state.attempts},journal=[...(state.journal??[])];
 for(const c of cases){const a=attempts[c.id];if(!a||c.id===keepCase)continue;
  for(const p of positionMap(a,c).values()){
   const o=outcomeFor(positionAttempt(a,p),c);
   // Previously closed results are never credited again. Unknown intraday or
   // unfilled legacy positions are canceled, not assigned a made-up execution.
   if(settle&&o?.status==='filled'&&!o.closed&&!o.entryBarUncertain&&!retired.has(p.tradeEpoch)){addJournal(state,journal,c.id,p,o,realizedNet,true);realizedNet+=o.result.net;}
   if(settle)retired.add(p.tradeEpoch);
  }
  attempts[c.id]={...noTrade(a),tradeEpoch:undefined,otherPositions:undefined};
 }
 return {...state,realizedNet,...(journal.length?{journal}:{}),retiredTradeIds:[...retired],attempts};
}
/** Migrate previously allowed cross-graph positions without dropping their P/L.
 * The saved graph retains its open positions on initial activation/reload. */
export function migrateDemoContext(state:FreeState,cases:readonly ReplayCase[]):FreeState{
 if(state.tradeBarrier)return state;
 return {...clearAccountTrades(state,cases,true,state.id),tradeBarrier:'initial'};
}
export function switchDemoCase(state:FreeState,cases:readonly ReplayCase[],caseId:string,epoch:string,barrier:string,sourceId=state.id):FreeState{
 if(!epoch||epoch.length>120||demoBarrier(state)!==barrier||!cases.some(c=>c.id===caseId)||sourceId===caseId&&state.id===caseId)return state;
 return {...clearAccountTrades(state,cases,true),id:caseId,tradeBarrier:epoch};
}
// Starting a fresh journal series does not reset the account or its open positions.
export function resetJournalSeries(state:FreeState,epoch:string,expectedSeries:string):FreeState{
 const current=state.journalSeries??'initial';
 if(!epoch||epoch.length>120||current!==expectedSeries||epoch===current)return state;
 return {...state,journalSeries:epoch};
}
export function resetDemoAccount(state:FreeState,cases:readonly ReplayCase[],epoch:string,barrier:string):FreeState{
 if(!epoch||epoch.length>120||demoBarrier(state)!==barrier)return state;
 return {...clearAccountTrades(state,cases,false),tradeBarrier:epoch,journalSeries:epoch};
}
/** Retain independent drawing, progress and zoom edits queued by another tab,
 * but never apply an older account generation's trade action to a new position. */
export function mergeObsoleteChartEdit(state:FreeState,cases:readonly ReplayCase[],caseId:string,base:FreeAttempt,next:FreeAttempt,reset:boolean):FreeState{
 const c=cases.find(c=>c.id===caseId);if(!c||reset)return state;
 const latest=state.attempts[caseId]??emptyAttempt();if((base.resetEpoch??'')!==(latest.resetEpoch??''))return state;
 const {side,entry,stop,target,tradeStartDay,closedAtDay,boundaryChanges,tradeEpoch,otherPositions}=latest;
 const preserve=(a:FreeAttempt)=>({...a,side,entry,stop,target,tradeStartDay,closedAtDay,boundaryChanges,tradeEpoch,otherPositions});
 // Old reveals must not move a newly opened position's trading clock. Other
 // independent chart edits can still safely merge on either chart.
 const proposed=preserve(next);if(activeCasePositions(latest,c).length&&next.days!==base.days)proposed.days=base.days;
 const merged=mergeAttemptChanges(preserve(base),proposed,latest,c);return {...state,attempts:{...state.attempts,[caseId]:preserve(merged)}};
}
