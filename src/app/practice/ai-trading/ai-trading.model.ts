/** Frozen educational experiment: decisions are externally recorded before any outcome calculation. */
export type AiCandle=readonly [date:string,open:number,high:number,low:number,close:number,volume:number];
export type AiDecision='BUY'|'SELL'|'SKIP';
export type AiHorizon=1|3|5|10;
export type AiFilter='all'|AiDecision;
export type AiLanguage='ru'|'uk'|'en';
export const AI_HORIZONS=[1,3,5,10] as const;
export const PRIMARY_HORIZON=5;
export const TRIAL_COUNT=47;
export const WINDOW_LENGTH=30;
export interface AiTrial{readonly k:number;readonly i:number;readonly decision:AiDecision;readonly reason:Readonly<Record<AiLanguage,string>>;}
export interface AiEvaluation{readonly reference:number;readonly end:number;readonly referencePrice:number|null;readonly endPrice:number|null;readonly marketMovement:number|null;readonly directionalMovement:number|null;}
export interface AiStatistics{readonly total:number;readonly buy:number;readonly sell:number;readonly skip:number;readonly evaluated:number;readonly pending:number;readonly correct:number;readonly wrong:number;readonly flat:number;readonly average:number|null;}
/** The input starts at the first visible opening price = 100. Turnover is relative to
 * the average USD turnover of the 30 CLOSED candles. No data after i enters the baseline. */
export function normalization(data:readonly AiCandle[],i:number){
 if(!Number.isInteger(i)||i<WINDOW_LENGTH-1||i>=data.length)throw Error('Invalid trial index');
 const first=i-WINDOW_LENGTH+1,base=data[first][1],avgVolume=data.slice(first,i+1).reduce((s,c)=>s+c[5],0)/WINDOW_LENGTH;
 if(!(base>0&&avgVolume>0))throw Error('Invalid normalization baseline');
 return {first,base,avgVolume};
}
export function normalizedInput(data:readonly AiCandle[],i:number):readonly (readonly [number,number,number,number,number])[]{
 const {first,base,avgVolume}=normalization(data,i),round=(x:number)=>Number(x.toFixed(2));
 return data.slice(first,i+1).map(c=>[round(c[1]/base*100),round(c[2]/base*100),round(c[3]/base*100),round(c[4]/base*100),round(c[5]/avgVolume)]);
}
/** Fixed weekly schedule chosen in advance; never substitute a different point or response. */
export function validateTrials(data:readonly AiCandle[],trials:readonly AiTrial[]){
 if(trials.length!==TRIAL_COUNT)throw Error('Incomplete frozen experiment');
 for(const [k,t] of trials.entries()){
  if(t.k!==k||t.i!==29+7*k||t.i+10>=data.length||!['BUY','SELL','SKIP'].includes(t.decision)||!(['ru','uk','en'] as const).every(l=>typeof t.reason[l]==='string'&&t.reason[l].trim()))throw Error('Invalid trial '+k);
 }
}
export function evaluateTrial(data:readonly AiCandle[],trial:AiTrial,h:AiHorizon):AiEvaluation{
 const reference=trial.i+1,end=trial.i+h,referencePrice=data[reference]?.[1]??null,endPrice=data[end]?.[4]??null;
 const marketMovement=referencePrice!==null&&referencePrice>0&&endPrice!==null?(endPrice-referencePrice)/referencePrice*100:null;
 return {reference,end,referencePrice,endPrice,marketMovement,directionalMovement:marketMovement===null||trial.decision==='SKIP'?null:trial.decision==='BUY'?marketMovement:-marketMovement};
}
export function aiStatistics(data:readonly AiCandle[],trials:readonly AiTrial[],h:AiHorizon):AiStatistics{
 const buy=trials.filter(t=>t.decision==='BUY').length,sell=trials.filter(t=>t.decision==='SELL').length,skip=trials.filter(t=>t.decision==='SKIP').length;
 const values=trials.flatMap(t=>{const v=evaluateTrial(data,t,h).directionalMovement;return v===null?[]:[v];});
 const correct=values.filter(v=>v>0).length,wrong=values.filter(v=>v<0).length;
 return {total:trials.length,buy,sell,skip,evaluated:values.length,pending:buy+sell-values.length,correct,wrong,flat:values.length-correct-wrong,average:values.length?values.reduce((sum,v)=>sum+v,0)/values.length:null};
}

/** The frozen study has only four horizons; cache each summary on first use. */
export function createAiStatisticsCache(data: readonly AiCandle[], trials: readonly AiTrial[]) {
  const cache = new Map<AiHorizon, AiStatistics>();
  return (horizon: AiHorizon) => {
    let result = cache.get(horizon);
    if (!result) {
      result = aiStatistics(data, trials, horizon);
      cache.set(horizon, result);
    }
    return result;
  };
}
