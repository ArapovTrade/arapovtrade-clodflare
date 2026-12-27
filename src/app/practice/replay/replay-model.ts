// Actual complete daily BTC/USD candles. No interpolation or synthetic wicks.
import type { ReplayCase, ReplayCandle, ReplaySourceCase } from './historical-replay.data';
export const REVEAL_DAYS = 28;
export const HISTORY_DAYS = 100;
const dayMs=86400000;
export function createReplayModel(source:ReplaySourceCase, market:readonly ReplayCandle[]):ReplayCase {
 const {marketStartIndex:offset,cutoffIndex,revealIndex}=source;
 if(!Number.isInteger(offset)||offset<0||!Number.isInteger(cutoffIndex)||cutoffIndex<0||
    revealIndex-cutoffIndex!==Math.min(REVEAL_DAYS,market.length-offset-cutoffIndex-1)||revealIndex<=cutoffIndex||offset+revealIndex>=market.length)
   throw new Error('Invalid historical window: '+source.id);
 const rows=market.slice(offset,offset+revealIndex+1);
 // Extend only the display to the left. All legacy case-local coordinates,
 // source annotations, trade boundaries and stored attempts remain unchanged.
 const historyBefore=market.slice(Math.max(0,offset+cutoffIndex+1-HISTORY_DAYS),offset);
 const historical=[...historyBefore,...rows];
 for(let i=0;i<historical.length;i++){
   const [date,o,h,l,c,v]=historical[i];
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||![o,h,l,c,v].every(Number.isFinite)||l<=0||
      l>Math.min(o,c)||h<Math.max(o,c)||v<0||
      (i>0&&Date.parse(date)-Date.parse(historical[i-1][0])!==dayMs))
      throw new Error('Invalid or missing market candle: '+source.id+' '+date);
 }
 if(rows[cutoffIndex+1][0]!==source.publishedAt.slice(0,10))
   throw new Error('Publication boundary does not align with UTC candles: '+source.id);
 const entry=rows[cutoffIndex][4],future=rows.slice(cutoffIndex+1),end=future.at(-1)!;
 const lowRow=future.reduce((a,b)=>b[3]<a[3]?b:a),highRow=future.reduce((a,b)=>b[2]>a[2]?b:a);
 return {...source,candles:rows,historyBefore,feedback:source.lesson,
  stats:{initialClose:entry,firstStepClose:future[0][4],endClose:end[4],windowLow:lowRow[3],windowHigh:highRow[2],
   changePct:(end[4]/entry-1)*100,lowDate:lowRow[0],highDate:highRow[0]}};
}
