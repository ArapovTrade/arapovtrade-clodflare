/** Fully allocated capital and a linear long position. No exchange margin rules or fees. */
export const LEVERAGE_CAPITAL=1000;
export const LEVERAGE_CHOICES=[1,5,10,20] as const;
export const MOVEMENT_CHOICES=[2,-1,-2,-5] as const;
export interface LeverageResult {
  capital:number; leverage:number; movementPercent:number; notional:number;
  pnl:number; equity:number; accountChangePercent:number; capitalExhausted:boolean;
}
export function simulateLeverage(capital:number,leverage:number,movementPercent:number):LeverageResult|null {
  if(![capital,leverage,movementPercent].every(Number.isFinite)||capital<=0||leverage<1||movementPercent< -100)return null;
  const notional=capital*leverage;
  const accountChangePercent=movementPercent*leverage;
  const pnl=capital*accountChangePercent/100;
  const equity=capital+pnl;
  if(![notional,accountChangePercent,pnl,equity].every(Number.isFinite))return null;
  return {capital,leverage,movementPercent,notional,pnl,equity,accountChangePercent,capitalExhausted:equity<=0};
}
