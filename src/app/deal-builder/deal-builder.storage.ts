import {Plan, Progress, restoreProgress} from './deal-builder.model';

export const DEAL_STORAGE_KEY='arapovtrade.deal-builder.v1';
export const DEAL_SCENE_PREFIX=DEAL_STORAGE_KEY+'.scene.';
export const DEAL_INDEX_KEY=DEAL_STORAGE_KEY+'.index';
export type DealStorage=Pick<Storage,'getItem'|'setItem'>;

function decode(raw:string|null):unknown {
 try{return raw?JSON.parse(raw):null;}catch{return null;}
}

function isPlanRecord(raw:unknown):raw is Plan {
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return false;
 const p=raw as Partial<Plan>;
 return typeof p.step==='number'&&Number.isInteger(p.step)&&p.step>=1&&p.step<=6&&
  (p.side===''||p.side==='buy'||p.side==='sell'||p.side==='skip');
}

/** A legacy record supplies scenes that have not yet been saved separately.
 * Each scene key is authoritative even if an older compatibility mirror wins
 * a concurrent write. restoreProgress continues to validate/migrate plans. */
export function readDealProgress(storage:DealStorage):Progress {
 const base=restoreProgress(decode(storage.getItem(DEAL_STORAGE_KEY)));
 const plans=base.plans.map((plan,i)=>{
  const raw=decode(storage.getItem(DEAL_SCENE_PREFIX+i));
  return isPlanRecord(raw)?raw:plan;
 });
 const active=decode(storage.getItem(DEAL_INDEX_KEY));
 return restoreProgress({...base,plans,index:typeof active==='number'&&Number.isInteger(active)&&active>=0&&active<plans.length?active:base.index});
}

/** Do not change the visible scene, active input, or unsaved local edits when
 * another tab saves. After explicit navigation the newly opened scene can
 * be loaded, unless a preceding failed write left that scene dirty. */
export function mergeDealProgress(local:Progress,remote:Progress,dirty:ReadonlySet<number>,preserveActive:boolean):Progress {
 return {...local,plans:remote.plans.map((plan,i)=>
  dirty.has(i)||(preserveActive&&i===local.index)?local.plans[i]:plan)};
}

function setVerified(storage:DealStorage,key:string,value:string):void {
 storage.setItem(key,value);
 if(storage.getItem(key)!==value)throw new Error('Deal Builder storage write not retained');
}

/** Only write explicitly edited scenes. Independent keys are not overwritten
 * by navigation or by a stale snapshot from a different scene in another tab.
 * The legacy key remains a compatibility mirror, not an authoritative record
 * for scenes that have already been saved using the independent keys. */
export function writeDealProgress(storage:DealStorage,local:Progress,dirty:ReadonlySet<number>,dirtyIndex:boolean):Progress {
 for(const i of dirty) setVerified(storage,DEAL_SCENE_PREFIX+i,JSON.stringify(local.plans[i]));
 if(dirtyIndex)setVerified(storage,DEAL_INDEX_KEY,JSON.stringify(local.index));
 const merged=readDealProgress(storage);
 setVerified(storage,DEAL_STORAGE_KEY,JSON.stringify(merged));
 return merged;
}
