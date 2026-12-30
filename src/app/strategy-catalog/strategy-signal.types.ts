import type {StrategyRecord} from './strategy-catalog.data';
export interface StrategySignalRender {date:string|null;src:string;alt:string;labels:string;}
export type StrategyRenderRecord=Omit<StrategyRecord,'buy'|'sell'> & {buy:StrategySignalRender;sell:StrategySignalRender};
