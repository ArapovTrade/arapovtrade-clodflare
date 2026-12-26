export type VolumeCandle=readonly [open:number,high:number,low:number,close:number,volume:number];
/** Schematic, equal-duration candles. Volume is in illustrative traded units. */
export const volumeCandles:readonly VolumeCandle[]=[
 [100,101,99,100.5,160],
 [100.5,102,100,101.5,180],
 [101.5,103,101,102,240],
 [102,103,100.5,101,260],
 [101,104,100.8,103.5,320],
 [103.5,105.5,103,105,250],
 [105,106,103.8,104.5,1000],
 [104.5,105,102,103,370],
 [103,104,101,102,280],
 [102,104,101.5,103.5,220],
];
export const MAX_VOLUME=Math.max(...volumeCandles.map(c=>c[4]));
export function volumeSelection(index:number){
 if(!Number.isInteger(index)||index<0||index>=volumeCandles.length)return null;
 const [open,high,low,close,volume]=volumeCandles[index];
 const preceding=volumeCandles.slice(Math.max(0,index-5),index);
 const previousMean=preceding.length?preceding.reduce((sum,c)=>sum+c[4],0)/preceding.length:null;
 return {index,open,high,low,close,volume,priceMove:close-open,max:volume===MAX_VOLUME,previousCount:preceding.length,previousMean,ratio:previousMean===null?null:volume/previousMean};
}
/** Use the same column center for the price candle, volume bar and selection. */
export function columnCenter(index:number,left:number,plotWidth:number){return left+(index+.5)*plotWidth/volumeCandles.length;}
