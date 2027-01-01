import {TestBed} from '@angular/core/testing';
import {DealBuilderComponent} from './deal-builder.component';
import {FIRST_INDEX,LAST_INDEX,HISTORY_KEY,dateAt,historyKey,readHistoryPlan} from './deal-history.model';
import {DEAL_STORAGE_KEY} from './deal-builder.storage';

describe('Historical trade builder',()=>{
 let deniedRead=false,deniedWrite=false,ignoreWrite=false,records:Map<string,string>;
 const relevant=(k:string)=>k===HISTORY_KEY||k.startsWith(HISTORY_KEY+'.')||k===DEAL_STORAGE_KEY;
 const field=(value:number)=>({target:{valueAsNumber:value}} as unknown as Event);
 const select=(date:string)=>({target:{value:date}} as unknown as Event);
 beforeEach(()=>{
  deniedRead=false;deniedWrite=false;ignoreWrite=false;records=new Map();
  const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
  spyOn(Storage.prototype,'getItem').and.callFake(function(this:Storage,k:string){if(!relevant(k))return get.call(this,k);if(deniedRead)throw new DOMException('blocked','SecurityError');return records.get(k)??null;});
  spyOn(Storage.prototype,'setItem').and.callFake(function(this:Storage,k:string,v:string){if(!relevant(k)){set.call(this,k,v);return;}if(deniedWrite)throw new DOMException('quota','QuotaExceededError');if(!ignoreWrite)records.set(k,v);});
 });
 async function fixture(){const f=TestBed.createComponent(DealBuilderComponent);f.detectChanges();await f.whenStable();return f;}
 it('recovers blocked storage and preserves precise prices and selected date',async()=>{
  deniedRead=true;deniedWrite=true;const f=await fixture(),c=f.componentInstance;
  expect(c.storageAvailable()).toBeFalse();c.chooseDirection('buy');c.next();c.field(field(235.37),'level');f.detectChanges();
  expect(c.p().level).toBe(235.37);expect(records.size).toBe(0);
  deniedRead=false;deniedWrite=false;c.field(field(236.41),'level');f.detectChanges();expect(c.storageAvailable()).toBeTrue();
  expect(JSON.parse(records.get(historyKey(FIRST_INDEX))!).level).toBe(236.41);f.destroy();
  const g=await fixture();expect(g.componentInstance.p().level).toBe(236.41);expect(g.componentInstance.p().step).toBe(2);
 });
 it('does not claim to save when a write silently fails',async()=>{
  const f=await fixture(),c=f.componentInstance;ignoreWrite=true;c.chooseDirection('buy');expect(c.storageAvailable()).toBeFalse();ignoreWrite=false;c.chooseDirection('sell');expect(c.storageAvailable()).toBeTrue();
 });
 it('keeps different dates and older synthetic progress independent',async()=>{
  records.set(DEAL_STORAGE_KEY,'legacy data');const a=await fixture(),b=await fixture(),one=a.componentInstance,two=b.componentInstance;
  two.selectDate(select(dateAt(FIRST_INDEX+12)));one.chooseDirection('buy');one.next();one.field(field(235.37),'level');
  two.chooseDirection('sell');two.next();two.field(field(244.12),'level');
  expect(readHistoryPlan(window.localStorage,FIRST_INDEX).level).toBe(235.37);expect(readHistoryPlan(window.localStorage,FIRST_INDEX+12).level).toBe(244.12);
  one.selectDate(select(dateAt(FIRST_INDEX+12)));expect(one.p().level).toBe(244.12);
  one.selectDate(select(dateAt(FIRST_INDEX)));expect(one.p().level).toBe(235.37);expect(records.get(DEAL_STORAGE_KEY)).toBe('legacy data');
 });
 it('renders a constant rolling window and preserves geometry when risk changes',async()=>{
  const f=await fixture(),c=f.componentInstance;for(const index of [FIRST_INDEX,1110,LAST_INDEX]){
   c.selectDate(select(dateAt(index)));for(const width of [300,760,1200]){
    c.width.set(width);const rows=c.rows(),coords=c.candleRenderRows();expect(rows.length).toBe(45);
    c.progress.update(v=>({...v,plan:{...v.plan,capital:5000,risk:2}}));expect(c.rows()).toBe(rows);expect(c.candleRenderRows()).toBe(coords);
   }
  }
 });
});
