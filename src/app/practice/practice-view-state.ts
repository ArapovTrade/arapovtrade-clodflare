// A reload uses tab-local state. A return from a study link uses only its own history entry.
// Direct links still open at the requested fragment.
const WORKSHOP = /^\/(ru|uk|en)\/freestudying\/trading-practice\/?$/;
export const PRACTICE_TILE_IDS = ['practice-material-catalog','practice-route-workshop','practice-deal-builder','practice-free-analysis','practice-trade-journal'] as const;
export type PracticeTileId = typeof PRACTICE_TILE_IDS[number];
export interface PracticeViewState {
  hash: string; y: number; tile: PracticeTileId|null; group: string|null;
  route: string; mode: 'practice'|'self'; index: number; selfOpen?: boolean;
}
const RELOAD_KEY = 'arapov-practice-view-v1:';
interface ReloadView { hash: string; path: string; state: PracticeViewState|null; active: boolean }
interface HeldPracticeReload { path:string; hash:string; restored:boolean; cancelled:boolean; restoreUrl():void; restoreNativeScroll():void }
function heldReload(view:Window|null|undefined):HeldPracticeReload|undefined {
  return (view as (Window & {__arapovPracticeReload?:HeldPracticeReload})|null|undefined)?.__arapovPracticeReload;
}
/** Restore the URL before the workshop processes its initial fragment. */
export function restorePracticeReloadUrl(doc:Document){
  try{heldReload(doc.defaultView)?.restoreUrl();}catch{}
}
const reloads = new WeakMap<Document, ReloadView|null>();
function key(view: Window) { return RELOAD_KEY+view.location.pathname+view.location.search; }
export function parsePracticeView(raw: string|null, hash: string): PracticeViewState|null {
  try {
    const s=JSON.parse(raw??'null');
    if(s?.tile==='practice-replay-workshop')s.tile='practice-free-analysis';
    if(!s||s.hash!==hash||!Number.isFinite(s.y)||s.y<0||s.y>1000000||
      !(s.tile===null||PRACTICE_TILE_IDS.includes(s.tile))||
      !(s.group===null||typeof s.group==='string'&&/^[a-z-]+$/.test(s.group))||
      typeof s.route!=='string'||!/^[a-z-]+$/.test(s.route)||
      !['practice','self'].includes(s.mode)||!Number.isInteger(s.index)||s.index<0||s.index>100)return null;
    return s as PracticeViewState;
  } catch { return null; }
}
function reloadView(doc: Document): ReloadView|null {
  if(reloads.has(doc))return reloads.get(doc)??null;
  const w=doc.defaultView;
  let result:ReloadView|null=null;
  const type=(w?.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined)?.type;
  if(w&&WORKSHOP.test(w.location.pathname)&&type==='back_forward'){
    const hash=w.location.hash;
    const state=parsePracticeView(w.history.state?.practiceReturn,hash);
    if((state?.tile==='practice-material-catalog'&&state.group&&hash==='#practice-catalog-group-'+state.group)||
       (state?.tile==='practice-route-workshop'&&state.group===null&&hash==='#practice-topic-'+state.route)){
      result={hash,path:w.location.pathname,state,active:true};
    }
  }else if(w&&WORKSHOP.test(w.location.pathname)&&type==='reload'){
    const held=heldReload(w);
    if(held?.cancelled){reloads.set(doc,null);return null;}
    const hash=held?.hash??w.location.hash;
    let state:PracticeViewState|null=null;
    try{state=parsePracticeView(w.sessionStorage.getItem(key(w)),hash);}catch{}
    result={hash,path:w.location.pathname,state,active:true};
  }
  reloads.set(doc,result);return result;
}
export function practiceReloadState(doc:Document){const r=reloadView(doc);return r?.active?r.state:null;}
export function suppressPracticeReloadAnchor(doc:Document,id:string):boolean{
  const w=doc.defaultView,r=reloadView(doc);
  return !!(r?.active&&w&&r.path===w.location.pathname&&r.hash===w.location.hash&&r.hash==='#'+id);
}
export function endPracticeReload(doc:Document){const r=reloadView(doc);if(r)r.active=false;try{heldReload(doc.defaultView)?.restoreNativeScroll();}catch{}}
export function savePracticeView(doc:Document,state:PracticeViewState){
  const w=doc.defaultView;if(!w||!WORKSHOP.test(w.location.pathname))return;
  try{w.sessionStorage.setItem(key(w),JSON.stringify(state));}catch{}
}
export function practiceScrollY(doc:Document):number{
  const w=doc.defaultView;if(!w)return 0;
  // The terminal freezes the body at -scrollY while its overlay is open.
  if(doc.body.style.position==='fixed'&&doc.querySelector('app-free-analysis[data-free-analysis-fullscreen]')){const y=-parseFloat(doc.body.style.top);if(Number.isFinite(y)&&y>=0)return y;}
  return Math.max(0,w.scrollY);
}


// Persist continuous scrolling at most once every 160ms. Discrete changes
// retain their next-frame update; hide, reload and teardown flush immediately.
export function createPracticeViewSaver(
  view: Pick<Window,'setTimeout'|'clearTimeout'|'requestAnimationFrame'|'cancelAnimationFrame'>,
  save: () => void,
  enabled: () => boolean,
) {
  let frame=0,scrollTimer=0;
  const cancel=()=>{
    if(frame)view.cancelAnimationFrame(frame);
    if(scrollTimer)view.clearTimeout(scrollTimer);
    frame=scrollTimer=0;
  };
  const schedule=()=>{
    if(!enabled())return;
    if(scrollTimer){view.clearTimeout(scrollTimer);scrollTimer=0;}
    if(!frame)frame=view.requestAnimationFrame(()=>{frame=0;if(enabled())save();});
  };
  const scroll=()=>{
    if(!enabled()||frame||scrollTimer)return;
    scrollTimer=view.setTimeout(()=>{scrollTimer=0;schedule();},160);
  };
  const flush=()=>{cancel();if(enabled())save();};
  return {schedule,scroll,flush,cancel};
}
