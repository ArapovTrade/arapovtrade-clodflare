/**
 * Lossless columnar delta encoding for IEX candle archives.
 * Schema 1 remains supported for older cached assets and fallback.
 * Schema 2 stores [timestamp delta, open - prior close, high - open,
 * open - low, close - open, volume]. All values retain their original integers.
 */
export function unpackMarketPack(input: unknown): unknown {
  const p = input as {schema?:number;cols?:unknown;count?:number;[key:string]:unknown};
  if (p?.schema !== 2) return input;
  const cols=p.cols;
  const n=p.count;
  if (typeof n!=='number'||!Number.isSafeInteger(n)||n<1||n>1000000||!Array.isArray(cols)||cols.length!==6||
      cols.some(c=>!Array.isArray(c)||c.length!==n)) throw Error('Invalid packed historical data');
  const [timestamps,opens,highs,lows,closes,volumes]=cols as number[][];
  const rows:number[][]=new Array(n);
  let lastTime=0,lastClose=0;
  for(let i=0;i<n;i++){
    const dt=timestamps[i],dOpen=opens[i],dHigh=highs[i],dLow=lows[i],dClose=closes[i],volume=volumes[i];
    if(!Number.isSafeInteger(dt)||!Number.isSafeInteger(dOpen)||!Number.isSafeInteger(dHigh)||
       !Number.isSafeInteger(dLow)||!Number.isSafeInteger(dClose)||!Number.isSafeInteger(volume)||
       dt<=0||dHigh<0||dLow<0||volume<=0)throw Error('Invalid packed historical candle');
    const time=lastTime+dt,open=lastClose+dOpen,high=open+dHigh,low=open-dLow,close=open+dClose;
    if(!Number.isSafeInteger(time)||!Number.isSafeInteger(open)||!Number.isSafeInteger(high)||
       !Number.isSafeInteger(low)||!Number.isSafeInteger(close)||low<=0||low>Math.min(open,close)||high<Math.max(open,close))throw Error('Invalid decoded historical candle');
    rows[i]=[time,open,high,low,close,volume];lastTime=time;lastClose=close;
  }
  const {cols:_cols,count:_count,...metadata}=p;
  return {...metadata,schema:1,rows};
}
