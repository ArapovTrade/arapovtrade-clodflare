// Educational model based on Arapov's dated, authored analysis and explicitly
// stated control prices. No downloaded exchange OHLC or derived market results.
import { createReplayModel } from './replay-model';
import { replaySources } from './historical-replay-source.data';

export type ReplayLanguage = 'ru' | 'uk' | 'en';
export type ReplayText = Readonly<Record<ReplayLanguage, string>>;
export type ReplayCandle = readonly [step:string, open:number, high:number, low:number, close:number, activity:number];
export type ReplayCategory = 'trend'|'levels'|'volume'|'scenarios'|'risk'|'psychology';
export interface ReplayControl {
  readonly price:number; readonly kind:'reference'|'support'|'resistance'|'target'|'invalidation';
  readonly evidence:string; readonly sourceField:string;
}
/** Rounded swing landmarks reviewed against the original author's video.
 * The continuation is an exercise, not a historical data series. */
export interface ReplayVisualContext {
  readonly sourceSecond:number;
  readonly observed:readonly number[];
  readonly continuation:readonly number[];
  readonly activity:readonly number[];
  readonly verifiedBars?:readonly Readonly<{index:number;ohlc:readonly [number,number,number,number];reference:string}>[];
}
export interface ReplaySourceCase {
  readonly visual:ReplayVisualContext;
  readonly sourceImageSize:readonly [number,number];
  readonly outcome:Readonly<{id:string;publishedAt:string;sourceUrl:string;imageSize:readonly [number,number]}>;
  readonly id:string; readonly publishedAt:string; readonly sourceUrl:string; readonly authorArchiveUrl?:string;
  readonly theorySlug:string; readonly symbol:string; readonly quoteAsset:string; readonly primaryCategory:ReplayCategory;
  readonly routeIds:readonly string[]; readonly title:ReplayText; readonly originalTitle:ReplayText; readonly prompt:ReplayText;
  readonly thesis:ReplayText; readonly anchors:readonly ReplayControl[]; readonly lesson:ReplayText;
  readonly setup:'up'|'down'|'range'|'unclear'; readonly scenario:'up'|'down'|'range'|'conditional'|'unclear';
  readonly structureEvidence?:string; readonly scenarioEvidence?:string; readonly structureEvidenceField?:string; readonly scenarioEvidenceField?:string; readonly followup?:unknown;
}
export interface ReplayCaseMeta {
  readonly id:string; readonly publishedAt:string; readonly sourceUrl:string; readonly theorySlug:string;
  readonly symbol:string; readonly quoteAsset:string; readonly primaryCategory:ReplayCategory;
  readonly routeIds:readonly string[]; readonly cutoffIndex:number; readonly revealIndex:number;
  readonly title:ReplayText; readonly originalTitle:ReplayText;
}
export interface ReplayCase extends ReplaySourceCase, ReplayCaseMeta {
  readonly candles:readonly ReplayCandle[];readonly feedback:ReplayText;
  readonly stats:Readonly<{initialClose:number;firstStepClose:number;endClose:number;windowLow:number;windowHigh:number;changePct:number;lowDate:string;highDate:string}>;
}
export interface ReplayDataset {readonly schemaVersion:2;readonly kind:'educational-model';readonly cases:readonly ReplayCase[];}
export const historicalReplay:ReplayDataset={schemaVersion:2,kind:'educational-model',cases:replaySources.map(createReplayModel)};
