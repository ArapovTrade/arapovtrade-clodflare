export const TERMINAL_INDICATORS=['ma','ema','bb','rsi','macd','atr'] as const;
export type TerminalIndicator=typeof TERMINAL_INDICATORS[number];
export const TERMINAL_OSCILLATORS=['rsi','macd','atr'] as const;
export const MAX_OSCILLATORS=2;
export type IndicatorParam='period'|'deviation'|'fast'|'slow'|'signal';
export interface IndicatorSetting {enabled:boolean;period:number;deviation:number;fast:number;slow:number;signal:number}
export type IndicatorSettings=Record<TerminalIndicator,IndicatorSetting>;
export const INDICATOR_KEY='arapov-terminal-indicators-v2';
export const LEGACY_INDICATOR_KEY='arapov-terminal-indicators-v1';
export const INDICATOR_NAMES:Record<TerminalIndicator,string>={ma:'MA',ema:'EMA',bb:'Bollinger Bands',rsi:'RSI',macd:'MACD',atr:'ATR'};
export const INDICATOR_COPY={
 ru:{title:'Индикаторы',period:'Период',deviation:'Отклонение',fast:'Быстрая',slow:'Медленная',signal:'Сигнальная',loading:'Загрузка индикаторов…',retry:'Повторить',noData:'Недостаточно открытых свечей',clear:'Отключить все',add:'Добавить',oscillatorLimit:'Не более двух осцилляторов одновременно'},
 uk:{title:'Індикатори',period:'Період',deviation:'Відхилення',fast:'Швидка',slow:'Повільна',signal:'Сигнальна',loading:'Завантаження індикаторів…',retry:'Повторити',noData:'Недостатньо відкритих свічок',clear:'Вимкнути всі',add:'Додати',oscillatorLimit:'Не більше двох осциляторів одночасно'},
 en:{title:'Indicators',period:'Period',deviation:'Deviation',fast:'Fast',slow:'Slow',signal:'Signal',loading:'Loading indicators…',retry:'Retry',noData:'Not enough revealed candles',clear:'Disable all',add:'Add',oscillatorLimit:'Up to two oscillators at once'}
} as const;
export function defaultIndicatorSettings(homeDefaults=false):IndicatorSettings{
 return Object.fromEntries(TERMINAL_INDICATORS.map(id=>[id,{enabled:homeDefaults&&(id==='ma'||id==='rsi'),period:id==='rsi'||id==='atr'?14:20,deviation:2,fast:12,slow:26,signal:9}])) as IndicatorSettings;
}
function bounded(value:unknown,fallback:number,min:number,max:number,integer=true){if(typeof value!=='number'||!Number.isFinite(value))return fallback;return Math.max(min,Math.min(max,integer?Math.round(value):Math.round(value*10)/10))}
export function normalizeIndicatorSettings(raw:unknown):IndicatorSettings{
 const defaults=defaultIndicatorSettings();if(!raw||typeof raw!=='object')return defaults;
 const input=raw as Partial<Record<TerminalIndicator,Partial<IndicatorSetting>>>;
 for(const id of TERMINAL_INDICATORS){
  const r=input[id];if(!r||typeof r!=='object')continue;const d=defaults[id];
  d.enabled=r.enabled===true;d.period=bounded(r.period,d.period,2,250);
  d.deviation=bounded(r.deviation,2,.1,5,false);d.fast=bounded(r.fast,12,2,249);d.slow=bounded(r.slow,26,3,250);
  if(d.fast>=d.slow)d.fast=d.slow-1;d.signal=bounded(r.signal,9,2,100);
 }
 let count=0;for(const id of TERMINAL_OSCILLATORS){if(defaults[id].enabled&&++count>MAX_OSCILLATORS)defaults[id].enabled=false;}
 return defaults;
}
export function oscillatorCount(settings:IndicatorSettings):number{return TERMINAL_OSCILLATORS.filter(id=>settings[id].enabled).length;}
export function canEnableIndicator(settings:IndicatorSettings,id:TerminalIndicator):boolean{return settings[id].enabled||!TERMINAL_OSCILLATORS.some(o=>o===id)||oscillatorCount(settings)<MAX_OSCILLATORS;}
export function changeIndicatorParam(settings:IndicatorSettings,id:TerminalIndicator,param:IndicatorParam,value:number):IndicatorSettings{
 const d={...settings[id]};
 if(param==='period')d.period=bounded(value,d.period,2,250);
 if(param==='deviation')d.deviation=bounded(value,d.deviation,.1,5,false);
 if(param==='fast')d.fast=bounded(value,d.fast,2,d.slow-1);
 if(param==='slow')d.slow=bounded(value,d.slow,d.fast+1,250);
 if(param==='signal')d.signal=bounded(value,d.signal,2,100);
 return {...settings,[id]:d};
}

/** Older terminal versions could store an empty indicator profile even before
 * the default MA/RSI preview was introduced. Migrate just that legacy state;
 * deliberately disabling indicators in the current version is respected. */
export function restoreIndicatorPreferences(current:unknown,legacy:unknown):IndicatorSettings{
 const valid=(v:unknown)=>!!v&&typeof v==='object'&&TERMINAL_INDICATORS.some(id=>typeof (v as any)[id]?.enabled==='boolean');
 if(valid(current))return normalizeIndicatorSettings(current);
 if(!valid(legacy))return defaultIndicatorSettings(true);
 const migrated=normalizeIndicatorSettings(legacy);
 if(!TERMINAL_INDICATORS.some(id=>migrated[id].enabled)){
  migrated.ma.enabled=true;migrated.rsi.enabled=true;
 }
 return migrated;
}
