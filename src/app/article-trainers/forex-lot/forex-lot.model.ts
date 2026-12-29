export const PAIRS = ['EUR/USD','GBP/USD','USD/JPY','USD/CHF','USD/CAD','AUD/USD','NZD/USD','EUR/GBP','EUR/JPY','EUR/CHF','EUR/CAD','EUR/AUD','EUR/NZD','GBP/JPY','GBP/CHF','GBP/CAD','GBP/AUD','GBP/NZD','AUD/JPY','AUD/CHF','AUD/CAD','AUD/NZD','NZD/JPY','NZD/CHF','NZD/CAD','CAD/JPY','CAD/CHF','CHF/JPY'] as const;
export const ACCOUNTS = ['USD','EUR','GBP','JPY','CHF','CAD','AUD','NZD','UAH','PLN'] as const;
export type Pair = typeof PAIRS[number];
export type Account = typeof ACCOUNTS[number];
export const STANDARD_LOT = 100_000;
export type Conversion = 'none'|'pair'|'cross';
export const conversionKind = (pair: Pair, account: Account): Conversion => {
  const [base,quote] = pair.split('/');
  return account === quote ? 'none' : account === base ? 'pair' : 'cross';
};
export const pipSize = (pair: Pair) => pair.endsWith('/JPY') ? 0.01 : 0.0001;
const valid = (x: number, max: number) => Number.isFinite(x) && x > 0 && x <= max;

export function valuePerStandardLot(pair: Pair, account: Account, rate: number): number|null {
  const kind = conversionKind(pair,account);
  if (kind !== 'none' && !valid(rate,1e9)) return null;
  const factor = kind === 'none' ? 1 : kind === 'pair' ? 1/rate : rate;
  const result = STANDARD_LOT * pipSize(pair) * factor;
  return Number.isFinite(result) && result > 0 ? result : null;
}
export function pipValue(pair: Pair, account: Account, rate: number, lots: number) {
  const perLot = valuePerStandardLot(pair,account,rate);
  if (perLot === null || !valid(lots,100_000)) return null;
  const amount = lots*perLot;
  return Number.isFinite(amount) ? {units: lots*STANDARD_LOT, value: amount, perLot} : null;
}
export function lotSize(pair: Pair, account: Account, rate: number, balance: number, riskPercent: number, stopPips: number) {
  const perLot = valuePerStandardLot(pair,account,rate);
  if (perLot === null || !valid(balance,1e12) || !valid(riskPercent,100) || !valid(stopPips,1e7)) return null;
  const budget = balance*riskPercent/100;
  const exact = budget/(stopPips*perLot);
  if (!Number.isFinite(exact) || exact > 100_000) return null;
  // Educational sizing with a 0.01 lot step; always round down.
  let hundredths = Math.floor(exact*100);
  // Floating-point protection: never return a size that exceeds the budget.
  if (hundredths > 0 && (hundredths/100)*stopPips*perLot > budget) hundredths--;
  const lots = hundredths/100;
  return {budget, lots, units: hundredths*1000, value: lots*perLot, plannedLoss: lots*stopPips*perLot, perLot};
}
