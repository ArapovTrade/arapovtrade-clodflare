import type { Candle, Side } from '../course-micro-practice/micro-practice.model';
export const spreadPips=[1,2,4] as const;
export const units=10_000;
export const askTicks=10850;
export function spreadQuote(pip:number,side:Side){
 const bid=askTicks-pip,ask=askTicks;
 const entry=side==='long'?ask:bid,exit=side==='long'?bid:ask;
 return {bid,ask,entry,exit,result:(side==='long'?exit-entry:entry-exit)*units/10_000};
}
export type VolumeBar={candle:Candle;volume:number};
const b=(candle:Candle,volume:number):VolumeBar=>({candle,volume});
const before=[b([96,98,95,97],180),b([97,100,97,99],200),b([99,101,98,100],220)];
export const efforts=[
 {label:'A',initial:[...before,b([100,102,99,101],1000)],after:[b([101,102,100,101],240),b([101,101,99,100],260),b([100,101,98,99],240)]},
 {label:'B',initial:[...before,b([100,109,99,108],1000)],after:[b([108,110,107,109],240),b([109,112,108,111],260),b([111,114,110,113],240)]}
] as const;
export const capital=35_000,limit=350,pointCost=10;
export const distances=[5,10,15,35,150] as const;
export function sizeFor(distance:number){
 if(!Number.isFinite(distance)||distance<=0)throw new RangeError('Invalid stop distance');
 const perContract=distance*pointCost,contracts=Math.floor(limit/perContract);
 return {distance,perContract,contracts,plannedRisk:contracts*perContract};
}
