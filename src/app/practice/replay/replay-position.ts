import type { ReplayCandle } from './historical-replay.data';

export type TradeSide = 'long'|'short';
export interface TradeInputs {
  side: TradeSide; equity: number; riskPercent: number; feePercent: number;
  entry: number; stop: number; target: number;
}
export interface FixedTradeInputs extends Omit<TradeInputs,'riskPercent'> {
  /** Position value in quote currency at the planned entry, before commission. */
  positionSize: number;
}
export interface TradePlan extends TradeInputs {
  quantity: number; notional: number; riskBudget: number; plannedLoss: number; plannedProfit: number;
}
export interface FixedTradePlan extends TradePlan { positionSize: number; }
export interface MarketTradeInputs extends Omit<FixedTradeInputs,'stop'|'target'> {
  stop: number|null; target: number|null;
}
export interface MarketTradePlan extends MarketTradeInputs {
  quantity: number; notional: number; plannedLoss: number|null; plannedProfit: number|null; riskPercent:number|null;
}
export type EvaluationPlan = Pick<MarketTradePlan,'side'|'equity'|'feePercent'|'entry'|'stop'|'target'|'quantity'>;
export type TradeExitReason = 'stop'|'target'|'ambiguous'|'marked';
export interface TradeResult {
  reason: TradeExitReason; date: string; exit: number; gross: number; fees: number; net: number; equityPercent: number;
}
export function planTrade(i: TradeInputs):TradePlan|null {
  if(![i.equity,i.riskPercent,i.feePercent,i.entry,i.stop,i.target].every(Number.isFinite))return null;
  if(i.equity<=0||i.equity>1e9||i.riskPercent<=0||i.riskPercent>100||i.feePercent<0||i.feePercent>5||i.entry<=0||i.stop<=0||i.target<=0)return null;
  if(i.side==='long' ? !(i.stop<i.entry&&i.entry<i.target) : !(i.target<i.entry&&i.entry<i.stop))return null;
  const f=i.feePercent/100, sign=i.side==='long'?1:-1;
  const riskBudget=i.equity*i.riskPercent/100;
  const lossPerUnit=Math.abs(i.entry-i.stop)+(i.entry+i.stop)*f;
  // Use no leverage. Reserve the entry fee in addition to position notional.
  const quantity=Math.min(riskBudget/lossPerUnit,i.equity/(i.entry*(1+f)));
  if(!Number.isFinite(quantity)||quantity<=0)return null;
  return {...i,quantity,notional:quantity*i.entry,riskBudget,plannedLoss:quantity*lossPerUnit,
    plannedProfit:quantity*((i.target-i.entry)*sign-(i.entry+i.target)*f)};
}
/** Plan a fixed-notional position. Stop/target change money risk, never quantity. */
export function planFixedPosition(i: FixedTradeInputs):FixedTradePlan|null {
  if(![i.equity,i.positionSize,i.feePercent,i.entry,i.stop,i.target].every(Number.isFinite))return null;
  if(i.equity<=0||i.equity>1e9||i.positionSize<=0||i.feePercent<0||i.feePercent>5||i.entry<=0||i.stop<=0||i.target<=0)return null;
  if(i.side!=='long'&&i.side!=='short')return null;
  if(i.side==='long' ? !(i.stop<i.entry&&i.entry<i.target) : !(i.target<i.entry&&i.entry<i.stop))return null;
  const f=i.feePercent/100, sign=i.side==='long'?1:-1;
  // Require the position and entry commission to fit the account; do not silently resize.
  const cost=i.positionSize*(1+f);
  if(!Number.isFinite(cost)||cost>i.equity+4*Number.EPSILON*i.equity)return null;
  const quantity=i.positionSize/i.entry;
  const plannedLoss=quantity*(Math.abs(i.entry-i.stop)+(i.entry+i.stop)*f);
  const plannedProfit=quantity*((i.target-i.entry)*sign-(i.entry+i.target)*f);
  const riskPercent=100*(plannedLoss/i.equity);
  if(!(quantity>0)||![quantity,plannedLoss,plannedProfit,riskPercent].every(Number.isFinite))return null;
  return {...i,riskPercent,quantity,notional:i.positionSize,riskBudget:plannedLoss,plannedLoss,plannedProfit};
}
/** A Buy/Sell click opens a fixed-size practice position. Missing exit levels are not guessed. */
export function planMarketPosition(i:MarketTradeInputs):MarketTradePlan|null {
  if(![i.equity,i.positionSize,i.feePercent,i.entry].every(Number.isFinite))return null;
  if(i.equity<=0||i.equity>1e9||i.positionSize<=0||i.feePercent<0||i.feePercent>5||i.entry<=0)return null;
  if(i.side!=='long'&&i.side!=='short')return null;
  const long=i.side==='long',f=i.feePercent/100,sign=long?1:-1;
  if(i.stop!==null&&(!Number.isFinite(i.stop)||i.stop<=0||(long?i.stop>=i.entry:i.stop<=i.entry)))return null;
  if(i.target!==null&&(!Number.isFinite(i.target)||i.target<=0||(long?i.target<=i.entry:i.target>=i.entry)))return null;
  const cost=i.positionSize*(1+f),quantity=i.positionSize/i.entry;
  if(!Number.isFinite(cost)||cost>i.equity+4*Number.EPSILON*i.equity||!Number.isFinite(quantity)||quantity<=0)return null;
  const plannedLoss=i.stop===null?null:quantity*(Math.abs(i.entry-i.stop)+(i.entry+i.stop)*f);
  const plannedProfit=i.target===null?null:quantity*((i.target-i.entry)*sign-(i.entry+i.target)*f);
  if((plannedLoss!==null&&!Number.isFinite(plannedLoss))||(plannedProfit!==null&&!Number.isFinite(plannedProfit)))return null;
  return {...i,quantity,notional:i.positionSize,plannedLoss,plannedProfit,riskPercent:plannedLoss===null?null:100*plannedLoss/i.equity};
}
export function evaluateTrade(plan:EvaluationPlan, candles:readonly ReplayCandle[]):TradeResult|null {
  if(!candles.length)return null;
  const long=plan.side==='long';
  let reason:TradeExitReason='marked', date=candles[candles.length-1][0], exit=candles[candles.length-1][4];
  for(const c of candles){
    const [day,open,high,low]=c;
    // Opening gaps are filled at the observed open, not an unobserved stop price.
    const openStop=plan.stop!==null&&(long?open<=plan.stop:open>=plan.stop);
    const openTarget=plan.target!==null&&(long?open>=plan.target:open<=plan.target);
    const stopTouched=plan.stop!==null&&(long?low<=plan.stop:high>=plan.stop);
    const targetTouched=plan.target!==null&&(long?high>=plan.target:low<=plan.target);
    if(openStop||openTarget){reason=openStop?'stop':'target';exit=open;date=day;break;}
    if(stopTouched&&targetTouched){reason='ambiguous';exit=plan.stop!;date=day;break;}
    if(stopTouched||targetTouched){reason=stopTouched?'stop':'target';exit=stopTouched?plan.stop!:plan.target!;date=day;break;}
  }
  return valueTrade(plan,date,exit,reason);
}
/** Mark a simulated position at a known price, including both transaction fees. */
export function valueTrade(plan:EvaluationPlan,date:string,exit:number,reason:TradeExitReason='marked'):TradeResult {
  const sign=plan.side==='long'?1:-1;
  const gross=plan.quantity*(exit-plan.entry)*sign,fees=plan.quantity*(plan.entry+exit)*plan.feePercent/100;
  const net=gross-fees;
  return {reason,date,exit,gross,fees,net,equityPercent:100*net/plan.equity};
}
