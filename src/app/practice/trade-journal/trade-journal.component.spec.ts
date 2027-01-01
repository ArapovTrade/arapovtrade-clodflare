import {TestBed} from '@angular/core/testing';
import {TradeJournalComponent} from './trade-journal.component';
import {FREE_ANALYSIS_KEY,LEGACY_FREE_ANALYSIS_KEY,type JournalTrade} from '../free-analysis/free-analysis.model';
import {INTRADAY_STORAGE_KEY} from '../free-analysis/intraday-history.model';
import {JOURNAL_REVIEW_PREFIX as P} from './journal-review-storage';

describe('Journal storage event scopes',()=>{
 const a=P+'test-series:test-a',b=P+'test-series:test-b';
 const trade:JournalTrade={id:'test-a',series:'test-series',caseId:'case',side:'long',entryDate:'2025-01-01',exitDate:'2025-01-02',entry:100,exit:110,net:10,fees:0,balanceBefore:10000,balanceAfter:10010,reason:'manual'};
 const mirror=(net:number)=>JSON.stringify({journal:[trade],journalSeries:'test-series',realizedNet:net});
 const event=(key:string|null,newValue:string|null=null)=>window.dispatchEvent(new StorageEvent('storage',{key,newValue}));
 let backup:Map<string,string|null>;
 beforeEach(()=>{
  backup=new Map([INTRADAY_STORAGE_KEY,FREE_ANALYSIS_KEY,LEGACY_FREE_ANALYSIS_KEY,a,b].map(k=>[k,localStorage.getItem(k)]));
  localStorage.setItem(INTRADAY_STORAGE_KEY,mirror(10));
  localStorage.removeItem(FREE_ANALYSIS_KEY);localStorage.removeItem(LEGACY_FREE_ANALYSIS_KEY);
  localStorage.setItem(a,JSON.stringify({status:'followed',note:'a'}));
  localStorage.setItem(b,JSON.stringify({status:'unreviewed',note:'b'}));
  TestBed.overrideComponent(TradeJournalComponent,{set:{template:''}});
 });
 afterEach(()=>{for(const [key,value] of backup)value===null?localStorage.removeItem(key):localStorage.setItem(key,value);});
 it('reads only changed data on simulator and review events, while clear reloads the full storage',async()=>{
  const get=spyOn(Storage.prototype,'getItem').and.callThrough(),key=spyOn(Storage.prototype,'key').and.callThrough();
  const f=TestBed.createComponent(TradeJournalComponent);f.componentRef.setInput('lang','ru');f.componentRef.setInput('state',{id:'',attempts:{}});f.componentRef.setInput('startSeries',async()=>true);f.detectChanges();await f.whenStable();
  const j=f.componentInstance;
  expect(j.rows()).toEqual([trade]);expect(j.reviews()['test-series:test-a'].status).toBe('followed');
  const originalReviews=j.reviews();
  get.calls.reset();key.calls.reset();
  localStorage.setItem(INTRADAY_STORAGE_KEY,mirror(20));event(INTRADAY_STORAGE_KEY);
  expect(get.calls.allArgs()).toEqual([[INTRADAY_STORAGE_KEY]]);expect(key).not.toHaveBeenCalled();
  expect(j.mirror().realizedNet).toBe(20);expect(j.reviews()).toBe(originalReviews);
  const originalMirror=j.mirror();get.calls.reset();key.calls.reset();
  localStorage.setItem(a,JSON.stringify({status:'violation',note:'latest'}));event(a,'{"status":"followed","note":"stale"}');
  expect(get.calls.allArgs()).toEqual([[a]]);expect(key).not.toHaveBeenCalled();expect(j.mirror()).toBe(originalMirror);
  expect(j.reviews()['test-series:test-a']).toEqual({status:'violation',note:'latest'});expect(j.reviews()['test-series:test-b']).toEqual({status:'unreviewed',note:'b'});
  localStorage.removeItem(a);event(a);expect(j.reviews()['test-series:test-a']).toBeUndefined();
  // A migrated legacy browser still reads the fallback only if v3 is absent.
  localStorage.removeItem(INTRADAY_STORAGE_KEY);localStorage.setItem(FREE_ANALYSIS_KEY,mirror(30));
  get.calls.reset();key.calls.reset();event(FREE_ANALYSIS_KEY);
  expect(get.calls.allArgs()).toEqual([[INTRADAY_STORAGE_KEY],[FREE_ANALYSIS_KEY]]);
  expect(key).not.toHaveBeenCalled();expect(j.mirror().realizedNet).toBe(30);
  localStorage.removeItem(FREE_ANALYSIS_KEY);localStorage.removeItem(b);event(null);
  expect(j.rows()).toEqual([]);expect(j.reviews()['test-series:test-b']).toBeUndefined();
  f.destroy();
 });
});
