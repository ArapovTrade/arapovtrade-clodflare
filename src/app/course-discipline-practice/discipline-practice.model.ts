export const entry=100,originalStop=97,widenedStop=94,target=109,quantity=1;
export const before=[100,101,99,98] as const;
export const choices=['keep','widen'] as const;
export type Choice=typeof choices[number];
export const scenarios=[{id:'A',after:[96,95,93,92]},{id:'B',after:[96,99,104,109]}] as const;
export type Scenario=typeof scenarios[number];
export interface Outcome {readonly exit:number;readonly result:number;readonly risk:number;readonly event:'stop'|'target';readonly step:number}
export function stopFor(choice:Choice){return choice==='keep'?originalStop:widenedStop;}
export function plannedRisk(choice:Choice){return (entry-stopFor(choice))*quantity;}
/** In this continuous hypothetical path prices move between each pair of points.
 * No gaps, fees or intrabar ordering assumption: one segment is monotonic. */
export function outcome(scenario:Scenario,choice:Choice):Outcome{
 const stop=stopFor(choice);let previous:number=before[before.length-1];
 for(let i=0;i<scenario.after.length;i++){
  const current=scenario.after[i];
  if(current<=stop&&previous>=stop)return {exit:stop,result:(stop-entry)*quantity,risk:plannedRisk(choice),event:'stop',step:before.length+i};
  if(current>=target&&previous<=target)return {exit:target,result:(target-entry)*quantity,risk:plannedRisk(choice),event:'target',step:before.length+i};
  previous=current;
 }
 throw new Error('Schematic path must end at a stop or target');
}
export const chart={left:10,right:280,top:10,bottom:154,min:90,max:112} as const;
export function xAt(i:number){return chart.left+(chart.right-chart.left)*i/(before.length+scenarios[0].after.length-1);}
export function yAt(price:number){return chart.bottom-(price-chart.min)*(chart.bottom-chart.top)/(chart.max-chart.min);}
export function exitX(scenario:Scenario,result:Outcome){const path=[...before,...scenario.after],a=path[result.step-1],b=path[result.step];return xAt(result.step-1)+(xAt(result.step)-xAt(result.step-1))*(result.exit-a)/(b-a);}
export function pricePath(scenario:Scenario,revealed:boolean){const values=revealed?[...before,...scenario.after]:[...before];return values.map((v,i)=>xAt(i)+','+yAt(v)).join(' ');}
