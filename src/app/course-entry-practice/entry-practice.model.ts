export type Candle=readonly [open:number,high:number,low:number,close:number];
export type Choice='enter'|'wait'|'skip';
export type DecisionReason='awaitRetest'|'awaitConfirmation'|'confirmed'|'returned'|'expired';
export interface Scenario{readonly id:number;readonly after:readonly Candle[]}
export interface Decision{readonly choice:Choice;readonly reason:DecisionReason}
export const LEVEL=100;
/** Deliberately schematic prices: range, then a close below support. */
export const before:readonly Candle[]=[
 [102,103,101,102.5],
 [102.5,103.5,101.2,101.7],
 [101.7,102,100,100.7],
 [100.7,102.7,100.2,102.2],
 [102.2,103,101,101.3],
 [101.3,101.6,96.9,97.5],
];
export const scenarios:readonly Scenario[]=[
 {id:1,after:[[97.5,100,97.2,99.1],[99.1,99.4,95.6,96.1],[96.1,97.1,94.7,95.2]]},
 {id:2,after:[[97.5,98.6,97.1,98.2],[98.2,98.7,96.4,96.7],[96.7,96.9,94.6,95.2]]},
 {id:3,after:[[97.5,99.4,97.2,99.0],[99,101.8,98.6,101.1],[101.1,102,99.7,100.6]]},
];
export function visibleCandles(s:Scenario,revealed:number):readonly Candle[]{
 return [...before,...s.after.slice(0,Math.max(0,Math.min(s.after.length,revealed)))];
}
/** Rule of this exercise, not a general market-entry rule. Observe only revealed bars. */
export function decisionAt(s:Scenario,revealed:number):Decision{
 const seen=s.after.slice(0,Math.max(0,Math.min(s.after.length,revealed)));
 let test:Candle|undefined;
 for(const candle of seen){
  const [open,high,low,close]=candle;
  if(close>=LEVEL)return {choice:'skip',reason:'returned'};
  if(test&&close<open&&close<test[2])return {choice:'enter',reason:'confirmed'};
  if(high>=LEVEL&&close<LEVEL)test=candle;
 }
 if(seen.length>=s.after.length)return {choice:'skip',reason:'expired'};
 return test?{choice:'wait',reason:'awaitConfirmation'}:{choice:'wait',reason:'awaitRetest'};
}
