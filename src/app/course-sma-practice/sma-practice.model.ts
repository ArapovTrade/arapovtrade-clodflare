export const periods = [5,10,20] as const;
export type SmaPeriod = typeof periods[number];
/** Schematic closed bar prices only. No historical quotations or future information. */
export const closes: readonly number[] = [
 100,102,101,104,103,105,107,106,108,110,109,112,111,114,115,113,
 117,116,118,120,119,122,121,123,96,95,97,94,96,93,95,97
];
export const startBar=27;
export const firstBar=19;
export const graph={left:12,right:316,top:12,bottom:154,min:85,max:130} as const;
export const ticks=[90,100,110,120,130] as const;
export interface SmaValue { readonly index:number;readonly period:SmaPeriod;readonly close:number;readonly firstIndex:number;readonly sum:number;readonly mean:number; }
/** A trailing mean is defined only after exactly period completed closes are available. */
export function smaAt(values:readonly number[],index:number,period:SmaPeriod):SmaValue|null {
 if(!Number.isInteger(index)||index<period-1||index>=values.length||!periods.includes(period))return null;
 const firstIndex=index-period+1;const window=values.slice(firstIndex,index+1);
 if(window.some(x=>!Number.isFinite(x)))return null;
 const sum=window.reduce((a,b)=>a+b,0);
 return {index,period,close:values[index],firstIndex,sum,mean:sum/period};
}
export function smaSeries(values:readonly number[],period:SmaPeriod,through:number):readonly SmaValue[]{
 const series:SmaValue[]=[];
 for(let i=period-1;i<=Math.min(through,values.length-1);i++){const value=smaAt(values,i,period);if(value)series.push(value);}
 return series;
}
export function xAt(index:number){return graph.left+(graph.right-graph.left)*index/(closes.length-1);}
export function yAt(price:number){return graph.bottom-(price-graph.min)*(graph.bottom-graph.top)/(graph.max-graph.min);}
export function closePath(through:number){return closes.slice(0,through+1).map((price,i)=>xAt(i)+','+yAt(price)).join(' ');}
export function meanPath(period:SmaPeriod,through:number){return smaSeries(closes,period,through).map(p=>xAt(p.index)+','+yAt(p.mean)).join(' ');}
