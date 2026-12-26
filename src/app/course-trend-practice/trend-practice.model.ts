export interface Point {time:number; price:number}
export type WaveKind = 'impulse'|'pullback';
export interface Wave {kind:WaveKind; size:number; duration:number; speed:number}
export const TIME_MAX=15, PRICE_MIN=95, PRICE_MAX=140;
export const examples = [
 {id:'a', points:[{time:0,price:100},{time:3,price:112},{time:6,price:109},{time:9,price:124},{time:12,price:120},{time:15,price:136}]},
 {id:'b', points:[{time:0,price:100},{time:3,price:112},{time:5,price:108},{time:9,price:118},{time:11,price:111},{time:15,price:119}]},
] as const;
export type ExampleId = typeof examples[number]['id'];
export const strongerExample:ExampleId='a';
export function measure(points:readonly Point[]):Wave[]{
 return points.slice(1).map((p,i)=>{
  const prev=points[i], size=Math.abs(p.price-prev.price),duration=p.time-prev.time;
  return {kind:p.price>prev.price?'impulse':'pullback',size,duration,speed:size/duration};
 });
}
export function risingStructure(points:readonly Point[]):boolean{
 return points.every((p,i)=>i<2||p.price>points[i-2].price);
}
