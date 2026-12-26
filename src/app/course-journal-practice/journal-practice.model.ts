export type Filter='all'|'adherent'|'violation';
export const FILTERS:readonly Filter[]=['all','adherent','violation'];
export type Reason='confirmed'|'early'|'oversized'|'movedStop'|'noSignal';
export interface Trade{
 readonly id:number;
 readonly adherent:boolean;
 readonly reason:Reason;
 readonly grossCents:number;
 readonly expenseCents:number;
}
// All money values are integer cents; expenses are positive deductions.
export const trades:readonly Trade[]=[
 {id:1,adherent:true,reason:'confirmed',grossCents:3000,expenseCents:125},
 {id:2,adherent:false,reason:'early',grossCents:2000,expenseCents:125},
 {id:3,adherent:true,reason:'confirmed',grossCents:-1500,expenseCents:125},
 {id:4,adherent:false,reason:'oversized',grossCents:-3500,expenseCents:150},
 {id:5,adherent:true,reason:'confirmed',grossCents:4500,expenseCents:150},
 {id:6,adherent:false,reason:'noSignal',grossCents:1000,expenseCents:125},
 {id:7,adherent:true,reason:'confirmed',grossCents:-1000,expenseCents:175},
 {id:8,adherent:false,reason:'movedStop',grossCents:-3000,expenseCents:150},
];
export function netCents(trade:Trade):number{return trade.grossCents-trade.expenseCents;}
export function filterTrades(input:readonly Trade[],filter:Filter):readonly Trade[]{
 return filter==='all'?input:input.filter(t=>t.adherent===(filter==='adherent'));
}
export function summarize(input:readonly Trade[]){
 const net=input.reduce((sum,t)=>sum+netCents(t),0);
 const gross=input.reduce((sum,t)=>sum+t.grossCents,0);
 const expenses=input.reduce((sum,t)=>sum+t.expenseCents,0);
 // Half-cent rounding is symmetric (away from zero).
 const mean=input.length?Math.sign(net)*Math.round(Math.abs(net)/input.length):0;
 return {count:input.length,gross,expenses,net,mean:mean===0?0:mean};
}
