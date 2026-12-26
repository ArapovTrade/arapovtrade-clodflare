export type Candle = readonly [open:number, high:number, low:number, close:number];
export type Side = 'long'|'short';
export type Interval = 1|5|15;
export type LevelKind = 'stop'|'target';
export const ENTRY = 100;
export const intervals: readonly Interval[] = [1,5,15];
export const minuteCandles: readonly Candle[] = (() => {
 const closes=[101,102,101,103,104,103,102,104,105,106,104,103,105,107,108,107,106,105,104,102,103,105,106,105,104,103,102,100,99,101,102,103,105,104,106,107,105,106,108,109,110,109,107,108,110,109,108,106,105,104,105,107,108,107,109,111,112,111,110,112];
 return closes.map((close,i):Candle=>{const open=i?closes[i-1]:100; return [open,Math.max(open,close)+[1,2,1,0][i%4],Math.min(open,close)-[1,0,1,2][i%4],close];});
})();
export function aggregate(candles:readonly Candle[], interval:Interval):Candle[]{
 const output:Candle[]=[];
 for(let i=0;i+interval<=candles.length;i+=interval){
  const group=candles.slice(i,i+interval);
  output.push([group[0][0],Math.max(...group.map(c=>c[1])),Math.min(...group.map(c=>c[2])),group[group.length-1][3]]);
 }
 return output;
}
export function result(side:Side, entry:number, exit:number):number {return side==='long'?exit-entry:entry-exit;}
const history:readonly Candle[]=[
 [94,96,93,95],[95,100,94,99],[99,104,98,103],[103,109,102,108],
 [108,109,104,105],[105,106,101,102],[102,103,98,99],[99,100,98,100]
];
const rising:readonly Candle[]=[
 [100,103,100,102],[102,105,101,104],[104,106,103,105],[105,106,103,104],
 [104,109,104,108],[108,113,107,112],[112,114,111,113]
];
const falling:readonly Candle[]=[
 [100,100,98,99],[99,99,96,97],[97,98,95,96],[96,97,93,94],[94,96,92,93],[93,94,90,91]
];
const mirror=(c:Candle):Candle=>[200-c[0],200-c[2],200-c[1],200-c[3]];
export const scenarios=[
 {side:'long',before:history,after:rising,extreme:98,opposite:109},
 {side:'long',before:history,after:falling,extreme:98,opposite:109},
 {side:'short',before:history.map(mirror),after:falling.map(mirror),extreme:102,opposite:91},
 {side:'short',before:history.map(mirror),after:rising.map(mirror),extreme:102,opposite:91},
] as const;
export function validLevel(side:Side,kind:LevelKind,price:number):boolean{
 return Number.isInteger(price)&&price>=90&&price<=110&&(
   (side==='long'&&kind==='stop')||(side==='short'&&kind==='target')?price<ENTRY:price>ENTRY);
}
export function planMatches(side:Side,stop:number,target:number,extreme:number,opposite:number):boolean{
 return (side==='long'?stop<extreme:stop>extreme)&&target===opposite;
}
export function touch(c:Candle, stop:number,target:number):'stop'|'target'|'ambiguous'|null{
 const s=c[2]<=stop&&stop<=c[1],t=c[2]<=target&&target<=c[1];
 return s&&t?'ambiguous':s?'stop':t?'target':null;
}
