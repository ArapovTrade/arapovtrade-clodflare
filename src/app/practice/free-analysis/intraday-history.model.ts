import {unpackMarketPack} from './market-pack';
import type {ReplayCase,ReplayCandle} from '../replay/historical-replay.data';
import {SPY_INTRADAY_ID,type MarketInstrument} from './market-instruments.config';
import type {FreeState,FreeAttempt,FreeTrade,Mark,Point} from './free-analysis.model';
export const TIMEFRAMES=['D1','H1','M15','M5'] as const;
export type Timeframe=typeof TIMEFRAMES[number];
export const INTRADAY_CASE_ID=SPY_INTRADAY_ID;
export const INTRADAY_STORAGE_KEY='arapov-free-analysis-v3';
export const TIMEFRAME_KEY='arapov-terminal-timeframe-v1';
export const INTRADAY_URL='/assets/market-history/spy-m5-2017-2025-c61d9b45668d504f.json';
export interface FrameBar {readonly row:ReplayCandle; readonly start:number;readonly end:number;}
export interface IntradayHistory {readonly master:ReplayCase;readonly frames:Readonly<Record<Timeframe,readonly FrameBar[]>>;}
export function normalizeTimeframe(v:unknown):Timeframe{return TIMEFRAMES.includes(v as Timeframe)?v as Timeframe:'D1';}
function stamp(minute:number){return new Date(minute*60000).toISOString().slice(0,16);}
function key(timestamp:string,tf:Timeframe){
 if(tf==='D1')return timestamp.slice(0,10);
 const minute=Number(timestamp.slice(11,13))*60+Number(timestamp.slice(14,16)),size=tf==='H1'?60:tf==='M15'?15:5;
 // US regular session starts at 09:30; its last hour is a half-hour bar.
 return timestamp.slice(0,10)+':'+Math.floor((minute-570)/size);
}
function aggregate(rows:readonly ReplayCandle[],start:number,end:number,tf:Timeframe):ReplayCandle{
 const first=rows[start],last=rows[end];let h=first[2],l=first[3],v=0;
 for(let i=start;i<=end;i++){h=Math.max(h,rows[i][2]);l=Math.min(l,rows[i][3]);v+=rows[i][5];}
 return [tf==='D1'?first[0].slice(0,10):first[0],first[1],h,l,last[4],v];
}
export function groupFrames(rows:readonly ReplayCandle[],tf:Timeframe):FrameBar[]{
 if(tf==='M5')return rows.map((row,i)=>({row,start:i,end:i}));
 const result:FrameBar[]=[];let start=0;
 for(let i=1;i<=rows.length;i++)if(i===rows.length||key(rows[start][0],tf)!==key(rows[i][0],tf)){result.push({row:aggregate(rows,start,i-1,tf),start,end:i-1});start=i;}
 return result;
}
/** Construct all four timeframes in a single boundary scan. Every candle
 * is still aggregated from the original, chronological M5 rows; in particular
 * session and partial-bar boundaries are identical to groupFrames. */
export function groupAllFrames(rows:readonly ReplayCandle[]):Record<Timeframe,FrameBar[]>{
 const frames:Record<Timeframe,FrameBar[]>={D1:[],H1:[],M15:[],M5:[]};
 if(!rows.length)return frames;
 let day='',hour=-1,quarter=-1,dStart=0,hStart=0,qStart=0;
 const push=(tf:'D1'|'H1'|'M15',start:number,end:number)=>frames[tf].push({row:aggregate(rows,start,end,tf),start,end});
 for(let i=0;i<rows.length;i++){
  const row=rows[i],stamp=row[0],nextDay=stamp.slice(0,10);
  const minute=(stamp.charCodeAt(11)-48)*600+(stamp.charCodeAt(12)-48)*60+(stamp.charCodeAt(14)-48)*10+stamp.charCodeAt(15)-48;
  const nextHour=Math.floor((minute-570)/60),nextQuarter=Math.floor((minute-570)/15);
  const newDay=nextDay!==day;
  if(i){
   if(newDay){push('D1',dStart,i-1);dStart=i;}
   if(newDay||nextHour!==hour){push('H1',hStart,i-1);hStart=i;}
   if(newDay||nextQuarter!==quarter){push('M15',qStart,i-1);qStart=i;}
  }
  frames.M5.push({row,start:i,end:i});
  day=nextDay;hour=nextHour;quarter=nextQuarter;
 }
 push('D1',dStart,rows.length-1);push('H1',hStart,rows.length-1);push('M15',qStart,rows.length-1);
 return frames;
}
function decodeMarketRows(pack:unknown,symbol:string,count:number):ReplayCandle[]{
 const p=unpackMarketPack(pack) as {schema:number;symbol:string;timezone:string;resolution:number;priceScale:number;rows:number[][]};
 if(p?.schema!==1||p.symbol!==symbol||p.timezone!=='America/New_York'||p.resolution!==5||p.priceScale!==10000||!Array.isArray(p.rows)||p.rows.length!==count)throw Error('Invalid historical data');
 let previous=-1;return p.rows.map(r=>{
  if(!Array.isArray(r)||r.length!==6||!r.every(Number.isSafeInteger)||r[0]<=previous||r[0]%5||r[3]<=0||r[3]>Math.min(r[1],r[4])||r[2]<Math.max(r[1],r[4])||r[5]<=0)throw Error('Invalid historical candle');previous=r[0];
  const t=stamp(r[0]),time=Number(t.slice(11,13))*60+Number(t.slice(14,16));if(time<570||time>955)throw Error('Invalid market session');
  return [t,r[1]/10000,r[2]/10000,r[3]/10000,r[4]/10000,r[5]];
 });
}
function historyFromRows(rows:readonly ReplayCandle[],daily:ReplayCase,id:string,frames=groupAllFrames(rows)):IntradayHistory{
 const cutoffIndex=frames.D1[daily.cutoffIndex].end,revealIndex=rows.length-1;
 return {master:{...daily,id,candles:rows,cutoffIndex,revealIndex,publishedAt:rows[cutoffIndex][0]},frames};
}
export function buildIntradayHistory(pack:unknown,daily:ReplayCase):IntradayHistory{
 const rows=decodeMarketRows(pack,'SPY',175682),frames=groupAllFrames(rows),d=frames.D1;
 if(d.length!==daily.candles.length||d.some((b,i)=>b.row.some((v,j)=>v!==daily.candles[i][j])))throw Error('Intraday history does not reproduce daily data');
 return historyFromRows(rows,daily,INTRADAY_CASE_ID,frames);
}
export function buildInstrumentHistory(pack:unknown,instrument:MarketInstrument,template:ReplayCase):IntradayHistory{
 const rows=decodeMarketRows(pack,instrument.symbol,instrument.count),frames=groupAllFrames(rows),d=frames.D1,candles=d.map(x=>x.row);
 if(d.length!==instrument.days||candles[0]?.[0]!==instrument.start||candles.at(-1)?.[0]!==instrument.end||d.length<=100)throw Error('Incorrect instrument coverage');
 const cutoffIndex=99,first=candles[cutoffIndex],future=candles.slice(cutoffIndex+1),end=future.at(-1)!;
 const low=future.reduce((a,b)=>b[3]<a[3]?b:a),high=future.reduce((a,b)=>b[2]>a[2]?b:a);
 const title={ru:instrument.symbol,uk:instrument.symbol,en:instrument.symbol};
 const daily:ReplayCase={...template,id:instrument.id,symbol:instrument.symbol,sourceSymbol:instrument.symbol,title,originalTitle:title,candles,cutoffIndex,revealIndex:candles.length-1,publishedAt:first[0],outcome:{...template.outcome,id:instrument.id,publishedAt:end[0]},stats:{initialClose:first[4],firstStepClose:future[0][4],endClose:end[4],windowLow:low[3],windowHigh:high[2],changePct:(end[4]/first[4]-1)*100,lowDate:low[0],highDate:high[0]}};
 return historyFromRows(rows,daily,instrument.id,frames);
}
export function groupIndex(bars:readonly FrameBar[],index:number){let lo=0,hi=bars.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(bars[mid].end<index)lo=mid+1;else hi=mid;}return lo;}
/** The currently open coarse candle is built from revealed M5 candles only. */
/** Return only the last requested visible bars without allocating the entire
 * revealed history. The partial candle remains aggregated from revealed M5 only. */
export function framePrefixWindow(h:IntradayHistory,tf:Timeframe,index:number,count=Infinity):readonly FrameBar[]{
 if(count<=0)return [];
 const frames=h.frames[tf],i=groupIndex(frames,index),bar=frames[i],start=Math.max(0,i+1-count);
 if(bar.end<=index)return frames.slice(start,i+1);
 return [...frames.slice(start,i),{row:aggregate(h.master.candles,bar.start,index,tf),start:bar.start,end:index}];
}
export function framePrefix(h:IntradayHistory,tf:Timeframe,index:number):readonly FrameBar[]{return framePrefixWindow(h,tf,index);}
/** Advance to completed candles in the selected period; finish a partial first. */
export function frameAdvance(h:IntradayHistory,tf:Timeframe,index:number,count:number){
 const b=h.frames[tf],i=groupIndex(b,index);if(count<=0)return index;
 return b[Math.min(b.length-1,i+count-(index<b[i].end?1:0))].end;
}
/** Preserve existing daily replay time, user marks and live trade brackets by mapping each daily close to its matching M5 close. The previous state is never overwritten. */
export function migrateDailyToIntraday(state:FreeState,daily:ReplayCase,h:IntradayHistory):FreeState{
 const old=state.attempts[daily.id],d=h.frames.D1,c=h.master;
 if(!old)return {...state,id:c.id,attempts:{},appliedOps:[],revision:0};
 const absolute=(x:number)=>{const left=Math.max(0,Math.min(d.length-1,Math.floor(x))),right=Math.min(d.length-1,left+1);const base=d[left].end;return base+(x-left)*(right===left?d[left].end-d[left].start+1:d[right].end-base);};
 const day=(n:number)=>Math.round(absolute(daily.cutoffIndex+n))-c.cutoffIndex;
 const point=(p:Point):Point=>({...p,index:absolute(p.index)});
 const marks=old.marks.map((m):Mark=>m.kind==='level'?{...m,createdDays:day(m.createdDays??0)}:m.kind==='brush'?{...m,createdDays:day(m.createdDays??0),points:m.points.map(point)}:{...m,createdDays:day(m.createdDays??0),a:point(m.a),b:point(m.b)});
 const timeFields=<T extends FreeTrade|FreeAttempt>(t:T):T=>({...t,tradeStartDay:t.tradeStartDay===null?null:day(t.tradeStartDay),closedAtDay:t.closedAtDay===null?null:day(t.closedAtDay),boundaryChanges:t.boundaryChanges?.map(b=>({...b,day:day(b.day)}))});
 const attempt={...timeFields(old),days:day(old.days),marks,otherPositions:old.otherPositions?.map(timeFields)};
 return {...state,id:c.id,attempts:{[c.id]:attempt},appliedOps:[],revision:0};
}
