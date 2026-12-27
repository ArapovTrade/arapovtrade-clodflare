import type {LabCandle, RuleSignal, Side} from '../signal-lab/signal-lab.model';
// A Skip is intentionally not emitted as an action, preserving any open position.
export function aiTradeSignals(decisions:readonly (readonly [number,'BUY'|'SELL'|'SKIP'])[]):RuleSignal[]{
 return decisions.flatMap(([i,decision])=>decision==='SKIP'?[]:[{i,dir:decision==='BUY'?1 as const:-1 as const}]);
}
export type Mode='bot'|'grid'|'martin';
export interface Settings {
 capital:number; fee:number; allocation:number; mode:'long'|'reverse'; stake:number; multiplier:number; maxSteps:number; limitSteps:boolean; spacing:number; take:number; maxBuys:number;
}
export const DEFAULTS:Settings={capital:10000,fee:.1,allocation:50,mode:'long',stake:500,multiplier:2,maxSteps:3,limitSteps:true,spacing:5,take:3,maxBuys:8};
export type Reason='opposite'|'target'|'end'|'exhausted';
export interface Deal{start:number;end:number;dir:Side;entry:number;exit:number;qty:number;notional:number;pnl:number;reason:Reason;steps?:number;}
export interface Mark{i:number;kind:'buy'|'sell'|'exit'|'blocked';price:number;amount?:number;pnl?:number;step?:number;}
export interface Equity{i:number;value:number;}
export interface FundingRefusal{i:number;required:number;fee:number;available:number;kind:'position'|'purchase'|'next-cycle';}
export interface Result{
 initial:number;final:number;profit:number;returnPct:number;wins:number;losses:number;fees:number;drawdown:number;equity:Equity[];deals:Deal[];marks:Mark[];
 stopped?:'capital'|'limit'|'exhausted';required?:number;stakePeak?:number;maxStreak?:number;blocked?:number;maxUsed?:number;maxSteps?:number;fundingRefusals?:FundingRefusal[];
}
const summary=(initial:number,equity:Equity[],deals:Deal[],marks:Mark[],fees:number,drawdown:number,extra:Partial<Result>):Result=>{
 const final=equity.at(-1)?.value??initial,profit=final-initial;
 return {initial,final,profit,returnPct:100*profit/initial,wins:deals.filter(d=>d.pnl>1e-9).length,losses:deals.filter(d=>d.pnl< -1e-9).length,fees,drawdown,equity,deals,marks,...extra};
};
/** Signals become known only at candle close. At the next open close opposite
 * and optionally reverse, paying fees on each. Short is a hypothetical
 * unlevered P&L contract; no borrow/funding/intraday liquidation is simulated.
 * If marked capital is depleted at the open/close, close immediately at
 * that observed price and stop; a gap may produce a deficit, never clipped. */
export function portfolio(data:readonly LabCandle[],events:readonly RuleSignal[],opt:Settings,martin=false):Result {
 const fee=opt.fee/100,initial=opt.capital,alloc=opt.allocation/100,by=new Map(events.map(s=>[s.i,s.dir]));
 let balance=initial,position:{i:number;dir:Side;entry:number;qty:number;entryFee:number}|null=null,pending:0|Side=0;
 const deals:Deal[]=[],marks:Mark[]=[],equity:Equity[]=[],fundingRefusals:FundingRefusal[]=[];
 let fees=0,peak=initial,maxDrawdown=0,stopped:Result['stopped'],required=opt.stake,lossStreak=0,maxStreak=0,stakePeak=0;
 const marked=(p:number)=>balance+(position?position.dir*(p-position.entry)*position.qty:0);
 const close=(i:number,p:number,reason:Reason)=>{
  const pos=position;if(!pos)return;
  const commission=p*pos.qty*fee,gross=pos.dir*(p-pos.entry)*pos.qty,net=gross-pos.entryFee-commission;
  balance+=gross-commission;fees+=commission;
  deals.push({start:pos.i,end:i,dir:pos.dir,entry:pos.entry,exit:p,qty:pos.qty,notional:pos.qty*pos.entry,pnl:net,reason});
  marks.push({i,kind:'exit',price:p,pnl:net});position=null;
  if(martin){if(net< -1e-9){lossStreak++;maxStreak=Math.max(maxStreak,lossStreak);required=opt.stake*opt.multiplier**lossStreak;if(opt.limitSteps&&lossStreak>opt.maxSteps)stopped='limit';}else{lossStreak=0;required=opt.stake;}}
  if(balance<=0)stopped='exhausted';
 };
 const open=(i:number,p:number,dir:Side)=>{
  if(stopped||balance<=0)return;
  const amount=martin?required:balance*alloc;
  if(amount<=0||amount*(1+fee)>balance+1e-9){if(martin){stopped='capital';fundingRefusals.push({i,required:amount,fee:amount*fee,available:balance,kind:'position'});marks.push({i,kind:'blocked',price:p});}return;}
  const cost=amount*fee;balance-=cost;fees+=cost;const qty=amount/p;
  stakePeak=Math.max(stakePeak,amount);position={i,dir,entry:p,qty,entryFee:cost};marks.push({i,kind:dir===1?'buy':'sell',price:p,amount});
 };
 for(let i=0;i<data.length;i++){
  const [,o,,,c]=data[i];
  if(position&&marked(o)<=0){close(i,o,'exhausted');stopped='exhausted';}
  if(i&&pending&&!stopped){if(position&&(position as {dir:Side}).dir!==pending)close(i,o,'opposite');if(!position&&(pending===1||opt.mode==='reverse'))open(i,o,pending);}
  pending=0;if(by.has(i)&&i+1<data.length)pending=by.get(i)!;
  if(position&&marked(c)<=0){close(i,c,'exhausted');stopped='exhausted';}
  if(i===data.length-1&&position)close(i,c,'end');
  const e=marked(c);peak=Math.max(peak,e);maxDrawdown=Math.max(maxDrawdown,100*(peak-e)/peak);equity.push({i,value:e});
 }
 return summary(initial,equity,deals,marks,fees,maxDrawdown,{stopped,required,stakePeak,maxStreak,fundingRefusals});
}
/** Long-only averaging grid. One decision per closed candle, fills at next
 * open. No assumed intraday limit fills. Cash reserved incl. entry fee. */
export function grid(data:readonly LabCandle[],opt:Settings):Result{
 const initial=opt.capital,fee=opt.fee/100,spacing=opt.spacing/100,take=opt.take/100;
 let cash=initial,qty=0,costBasis=0,anchor=0,buys=0,buyCost=0,comm=0,firstI=0,pending:'start'|'add'|'exit'|null='start',peak=initial,dd=0,maxUsed=0,blocked=0,maxSteps=0,recordedBlocked=false;
 const equity:Equity[]=[],deals:Deal[]=[],marks:Mark[]=[],fundingRefusals:FundingRefusal[]=[];
 const avg=()=>qty?costBasis/qty:0;
 function buy(i:number,price:number){
  const amount=opt.stake,cost=amount*(1+fee);
  if(cost>cash+1e-9){if(!recordedBlocked){blocked++;marks.push({i,price,kind:'blocked'});fundingRefusals.push({i,required:amount,fee:amount*fee,available:cash,kind:'purchase'});recordedBlocked=true;}return false;}
  if(qty===0){anchor=price;firstI=i;recordedBlocked=false;}
  cash-=cost;qty+=amount/price;costBasis+=amount;buyCost+=cost;comm+=amount*fee;buys++;maxSteps=Math.max(maxSteps,buys);maxUsed=Math.max(maxUsed,buyCost);marks.push({i,price,kind:'buy',amount,step:buys});return true;
 }
 function sell(i:number,price:number,reason:Reason){
  if(!qty)return;const amount=qty*price,c=amount*fee,pnl=amount-c-buyCost;cash+=amount-c;comm+=c;
  deals.push({start:firstI,end:i,dir:1,entry:avg(),exit:price,qty,notional:costBasis,pnl,reason,steps:buys});marks.push({i,price,kind:'exit',pnl});qty=0;costBasis=0;buyCost=0;anchor=0;buys=0;recordedBlocked=false;
 }
 for(let i=0;i<data.length;i++){
  const [,o,,,c]=data[i];
  if(pending==='start'&&qty===0)buy(i,o); else if(pending==='add'&&qty)buy(i,o); else if(pending==='exit')sell(i,o,'target');
  pending=null;
  if(i===data.length-1){if(qty)sell(i,c,'end');}
  else if(qty){if(c>=avg()*(1+take))pending='exit';else if((!opt.limitSteps||buys<opt.maxBuys)&&c<=anchor*(1-spacing)**buys&&!recordedBlocked)pending='add';}
  else if(cash>=opt.stake*(1+fee))pending='start';
  else if(!recordedBlocked){blocked++;recordedBlocked=true;marks.push({i,price:c,kind:'blocked'});fundingRefusals.push({i,required:opt.stake,fee:opt.stake*fee,available:cash,kind:'next-cycle'});}
  const e=cash+qty*c;peak=Math.max(peak,e);dd=Math.max(dd,100*(peak-e)/peak);equity.push({i,value:e});
 }
 return summary(initial,equity,deals,marks,comm,dd,{blocked,maxUsed,maxSteps,fundingRefusals});
}
