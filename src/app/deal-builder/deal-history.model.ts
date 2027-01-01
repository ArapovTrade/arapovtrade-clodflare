/** The constructor uses the same exact IEX history as the independent terminal.
 * No synthetic prices or separate remote feed. Only the revealed prefix is rendered. */
import {continuousCandles} from '../practice/free-analysis/continuous-history.data';
import {Candle,Scene,Plan,initialPlan,normalizeHistoricalPlan,advance,evaluate} from './deal-builder.model';
export const HISTORY_WINDOW=45;
export const FIRST_INDEX=HISTORY_WINDOW-1;
export const LAST_INDEX=continuousCandles.length-2;
const rows:readonly Candle[]=continuousCandles.map(([,o,h,l,c])=>[o,h,l,c]);
export const dateAt=(index:number)=>continuousCandles[index]?.[0]??'';
export function indexForDate(date:string):number|null{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<dateAt(FIRST_INDEX)||date>dateAt(LAST_INDEX))return null;
 let lo=FIRST_INDEX,hi=LAST_INDEX;
 while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(dateAt(mid)<=date)lo=mid;else hi=mid-1;}
 return lo;
}
export function historyScene(index:number):Scene{return {past:rows.slice(index-HISTORY_WINDOW+1,index+1),future:rows.slice(index+1)};}
export function visibleHistory(scene:Scene,reveal:number):readonly Candle[]{
 const n=Math.min(scene.future.length,Math.max(0,reveal));return scene.past.concat(scene.future.slice(0,n)).slice(-HISTORY_WINDOW);
}
export function advanceHistory(scene:Scene,p:Plan,days:number):Plan{
 let result=p;for(let i=0;i<days;i++){const next=advance(scene,result);if(next===result)break;result=next;}return result;
}
export const HISTORY_KEY='arapovtrade.deal-builder.history.v1';
export const historyKey=(index:number)=>HISTORY_KEY+'.'+dateAt(index);
export type HistoryStorage=Pick<Storage,'getItem'|'setItem'>;
function parse(raw:string|null):unknown{try{return raw?JSON.parse(raw):null;}catch{return null;}}
export function readHistoryIndex(storage:HistoryStorage):number{return indexForDate(String(parse(storage.getItem(HISTORY_KEY))??''))??FIRST_INDEX;}
export function readHistoryPlan(storage:HistoryStorage,index:number):Plan{
 const raw=parse(storage.getItem(historyKey(index)));return raw?normalizeHistoricalPlan(raw,historyScene(index)):initialPlan();
}
function verifiedWrite(storage:HistoryStorage,key:string,value:string){storage.setItem(key,value);if(storage.getItem(key)!==value)throw new Error('History storage write not retained');}
export function saveHistoryPlan(storage:HistoryStorage,index:number,plan:Plan){verifiedWrite(storage,historyKey(index),JSON.stringify(plan));}
export function saveHistoryIndex(storage:HistoryStorage,index:number){verifiedWrite(storage,HISTORY_KEY,JSON.stringify(dateAt(index)));}
export function nextHistoryIndex(index:number,plan:Plan){return Math.min(LAST_INDEX,index+Math.max(1,plan.reveal));}
