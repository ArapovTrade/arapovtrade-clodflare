import {freeLabels} from './free-analysis.labels';
import { TestBed } from '@angular/core/testing';
import { FreeAnalysisComponent } from './free-analysis.component';
import { FREE_ANALYSIS_KEY, FreeState } from './free-analysis.model';

describe('Trading simulator failure recovery',()=>{
 const state:FreeState={id:'known-case',attempts:{},revision:7,realizedNet:12};
 let c:FreeAnalysisComponent;
 let internals:any;
 let serialized:jasmine.Spy,sync:jasmine.Spy;
 beforeEach(()=>{
  TestBed.overrideComponent(FreeAnalysisComponent,{set:{template:'',imports:[]}});
  const fixture=TestBed.createComponent(FreeAnalysisComponent);fixture.componentRef.setInput('labels',freeLabels.ru);fixture.detectChanges();
  c=fixture.componentInstance;internals=c as any;c.storageAvailable.set(false);
  serialized=spyOn(internals,'serialized');
  sync=spyOn(internals,'syncStorage');
  spyOn(internals,'readJournal').and.returnValue([]);
 });
 it('restores the actual canonical state despite a failed mirror only after this transaction committed',async()=>{
  serialized.and.resolveTo({state,ids:['already-persisted'],more:false,failed:true,changed:true,committedToIndexedDB:true});
  const remove=spyOn(Storage.prototype,'removeItem').and.callThrough();
  await internals.drainStorage();
  expect(sync).toHaveBeenCalledOnceWith(state,true);
  expect(remove).not.toHaveBeenCalled();
  expect(c.storageAvailable()).toBeFalse();
 });
 it('does not substitute an uncommitted fallback batch when storage is unavailable',async()=>{
  // A past successful IDB transaction is not enough to prove this batch was committed.
  internals.canonicalAvailable=true;
  serialized.and.resolveTo({state,ids:[],more:false,failed:true,changed:false});
  await internals.drainStorage();
  expect(sync).not.toHaveBeenCalled();
  expect(c.storageAvailable()).toBeFalse();
 });
 it('removes the warning after a confirmed mirror recovery, not merely after a successful-looking batch',async()=>{
  const get=Storage.prototype.getItem;let mirror:string|null='stale';
  spyOn(Storage.prototype,'getItem').and.callFake(function(this:Storage,k:string){return k===FREE_ANALYSIS_KEY?mirror:get.call(this,k);});
  serialized.and.resolveTo({state,ids:[],more:false,failed:false,changed:true,committedToIndexedDB:true});
  await internals.drainStorage();expect(c.storageAvailable()).toBeFalse();
  mirror=JSON.stringify(state);
  await internals.drainStorage();expect(c.storageAvailable()).toBeTrue();
 });
 it('falls back to one full reload only when an explicit retry still fails',async()=>{
  const open=spyOn(c,'open').and.resolveTo();
  const reload=spyOn(internals,'reloadAfterFailedImport');
  c.failed.set(false);await c.retryLoad();expect(open).toHaveBeenCalledTimes(1);expect(reload).not.toHaveBeenCalled();
  c.failed.set(true);await c.retryLoad();expect(open).toHaveBeenCalledTimes(2);
  if(navigator.onLine!==false)expect(reload).toHaveBeenCalledOnceWith(window);
  else expect(reload).not.toHaveBeenCalled();
 });
});
