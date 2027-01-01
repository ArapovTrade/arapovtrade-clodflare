import {freeLabels} from './free-analysis.labels';
import { TestBed } from '@angular/core/testing';
import { FreeAnalysisComponent } from './free-analysis.component';
import { FREE_ANALYSIS_KEY, FreeState } from './free-analysis.model';
import { historicalReplay } from '../replay/historical-replay.data';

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
 it('keeps exact candle, wick and volume coordinates at different chart widths',()=>{
  const sample=historicalReplay.cases[0];c.cases.set([sample]);c.state.set({id:sample.id,attempts:{}});
  for(const width of [270,600,1200]){
   c.width.set(width);
   const rows=c.rows();expect(rows.length).toBeGreaterThan(0);
   const expected=rows.map((row,i)=>({date:row[0],up:row[4]>=row[1],x:c.x(i),left:c.x(i)-c.candleWidth/2,width:c.candleWidth,stroke:c.candleStroke,high:c.y(row[2]),low:c.y(row[3]),top:row[4]>=row[1]?c.y(row[4]):c.y(row[1]),height:row[4]===row[1]?1:row[4]>=row[1]?c.y(row[1])-c.y(row[4]):c.y(row[4])-c.y(row[1]),volume:c.bar(row[5]),volumeTop:c.volumeBase-c.bar(row[5])}));
   expect(c.candleRenderRows()).toEqual(expected);
  }
 });
 it('keeps narrow intraday labels readable without changing daily and wide labels',()=>{
  c.lang='ru';
  c.width.set(270);
  const rows=spyOn(c,'rows').and.returnValue([
   ['2025-01-02T09:30:00',100,101,99,100,1000],['2025-01-02T15:30:00',100,101,99,100,1000]
  ]);
  expect(c.shortDate('2025-01-02T09:30:00')).toBe('09:30');
  rows.and.returnValue([['2025-01-02T09:30:00',100,101,99,100,1000],['2025-01-03T15:30:00',100,101,99,100,1000]]);
  expect(c.shortDate('2025-01-03T15:30:00')).toBe('03.01');
  expect(c.shortDate('2025-01-03')).toBe('03.01');
  c.lang='en';expect(c.shortDate('2025-01-03T15:30:00')).toBe('01-03');
  c.width.set(600);expect(c.shortDate('2025-01-03T15:30:00')).toBe('01-03 15:30');
 });
 it('does not recalculate the candle series on cursor or brush movement',()=>{
  const sample=historicalReplay.cases[0];c.cases.set([sample]);c.state.set({id:sample.id,attempts:{}});
  const before=c.candleRenderRows();const x=spyOn(c,'x').and.callThrough(),y=spyOn(c,'y').and.callThrough();
  for(let i=0;i<100;i++){
   c.cursor.set({index:i,price:i+100});c.brushDraft.set([{index:i,price:i+100}]);
   expect(c.candleRenderRows()).toBe(before);
  }
  expect(x).not.toHaveBeenCalled();expect(y).not.toHaveBeenCalled();
  c.width.set(1200);expect(c.candleRenderRows()).not.toBe(before);expect(x).toHaveBeenCalled();expect(y).toHaveBeenCalled();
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
