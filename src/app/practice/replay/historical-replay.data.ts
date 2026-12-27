// Real daily BTC/USD candles from the CoinLore API with attribution.
// Original analysis and control levels remain separate from the market series.
import { createReplayModel } from './replay-model';
import { replaySources } from './historical-replay-source.data';
import { coinloreCandles } from './coinlore-candles.data';

export type ReplayLanguage = 'ru' | 'uk' | 'en';
export type ReplayText = Readonly<Record<ReplayLanguage, string>>;
export type ReplayCandle = readonly [date:string, open:number, high:number, low:number, close:number, volumeUsd:number];
export type ReplayCategory = 'trend'|'levels'|'volume'|'scenarios'|'risk'|'psychology';
export interface ReplayControl {
  readonly price:number; readonly kind:'reference'|'support'|'resistance'|'brokenSupport'|'brokenResistance'|'target'|'invalidation';
  readonly evidence:string; readonly sourceField:string; readonly range?:readonly [number,number];
}
export interface ReplaySourceCase {
  readonly marketStartIndex:number; readonly cutoffIndex:number; readonly revealIndex:number; readonly sourceSymbol:string;
  readonly sourceImageSize:readonly [number,number];
  readonly outcome:Readonly<{id:string;publishedAt:string;sourceUrl:string;imageSize:readonly [number,number]}>;
  readonly id:string; readonly publishedAt:string; readonly sourceUrl:string; readonly authorArchiveUrl?:string;
  readonly theorySlug:string; readonly symbol:string; readonly quoteAsset:string; readonly primaryCategory:ReplayCategory;
  readonly routeIds:readonly string[]; readonly title:ReplayText; readonly originalTitle:ReplayText; readonly prompt:ReplayText;
  readonly thesis:ReplayText; readonly anchors:readonly ReplayControl[]; readonly lesson:ReplayText;
}
export interface ReplayCaseMeta {
  readonly id:string; readonly publishedAt:string; readonly sourceUrl:string; readonly theorySlug:string;
  readonly symbol:string; readonly quoteAsset:string; readonly primaryCategory:ReplayCategory;
  readonly routeIds:readonly string[]; readonly cutoffIndex:number; readonly revealIndex:number;
  readonly title:ReplayText; readonly originalTitle:ReplayText;
}
export interface ReplayCase extends ReplaySourceCase, ReplayCaseMeta {
  readonly candles:readonly ReplayCandle[];readonly historyBefore?:readonly ReplayCandle[];readonly feedback:ReplayText;
  readonly stats:Readonly<{initialClose:number;firstStepClose:number;endClose:number;windowLow:number;windowHigh:number;changePct:number;lowDate:string;highDate:string}>;
}
export interface ReplayDataset {readonly schemaVersion:3;readonly kind:'historical-ohlcv';readonly cases:readonly ReplayCase[];}
export const historicalReplay:ReplayDataset={schemaVersion:3,kind:'historical-ohlcv',cases:replaySources.map(source=>createReplayModel(source,coinloreCandles))};
