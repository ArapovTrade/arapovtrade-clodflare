// Shared candle-window presets. The simulator additionally offers 30 candles.
export type ChartWindow='15'|'30'|'45'|'85'|'160'|'240'|'all';
const steps=[15,45,85,160,240] as const;
const simulatorSteps=[15,30,45,85,160,240] as const;
export function parseChartWindow(value:unknown):ChartWindow{
 return value==='15'||value==='30'||value==='45'||value==='85'||value==='160'||value==='240'?value:'all';
}
export function chartWindowCount(window:ChartWindow,total:number):number{
 return window==='all'?total:Math.min(total,Number(window));
}
export function nextChartWindow(window:ChartWindow,total:number,direction:'in'|'out',include30=false):ChartWindow{
 const presets=include30?simulatorSteps:steps;
 const current=chartWindowCount(window,total);
 if(direction==='in'){
  const next=[...presets].reverse().find(n=>n<current);
  return next===undefined?window:String(next) as ChartWindow;
 }
 if(current>=total)return 'all';
 const next=presets.find(n=>n>current&&n<total);
 return next===undefined?'all':String(next) as ChartWindow;
}
