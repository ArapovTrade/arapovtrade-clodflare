/** One OHLCV representation and candle renderer for daily and continuous charts. */
export type MarketCandle=readonly [date:string,open:number,high:number,low:number,close:number,volume:number];
export function validMarketCandle(row:unknown):row is MarketCandle{
 if(!Array.isArray(row)||row.length!==6||typeof row[0]!=='string')return false;
 const [_,o,h,l,c,v]=row;
 return [o,h,l,c,v].every(Number.isFinite)&&l>0&&l<=Math.min(o,c)&&h>=Math.max(o,c)&&v>=0;
}
export function revealedSlice<T>(rows:readonly T[],start:number,visibleCount:number):readonly T[]{
 return rows.slice(Math.max(0,start),Math.min(rows.length,Math.max(0,visibleCount)));
}
export function candleGlyph(row:MarketCandle,x:number,width:number,y:(price:number)=>number,volume:number,volumeBase:number,minHeight=0){
 const open=y(row[1]),close=y(row[4]),up=row[4]>=row[1];
 return {date:row[0],up,x,left:x-width/2,width,high:y(row[2]),low:y(row[3]),top:up?close:open,height:Math.max(minHeight,row[4]===row[1]?1:up?open-close:close-open),volume,volumeTop:volumeBase-volume};
}
