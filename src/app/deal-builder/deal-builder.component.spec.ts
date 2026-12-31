import { TestBed } from '@angular/core/testing';
import { DealBuilderComponent } from './deal-builder.component';
import { initialProgress } from './deal-builder.model';
import { DEAL_INDEX_KEY, DEAL_SCENE_PREFIX, DEAL_STORAGE_KEY, readDealProgress } from './deal-builder.storage';

describe('Trade builder storage availability and independent scene progress',()=>{
 const key=DEAL_STORAGE_KEY;
 let deniedRead=false,deniedWrite=false,ignoreWrite=false;
 let records:Map<string,string>;
 const relevant=(k:string)=>k===key||k===DEAL_INDEX_KEY||k.startsWith(DEAL_SCENE_PREFIX);
 const stored=()=>records.get(key)??null;
 const field=(value:number)=>({target:{valueAsNumber:value}} as unknown as Event);
 const select=(value:number)=>({target:{value:String(value)}} as unknown as Event);
 beforeEach(()=>{
  deniedRead=false;deniedWrite=false;ignoreWrite=false;records=new Map();
  const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
  spyOn(Storage.prototype,'getItem').and.callFake(function(this:Storage,k:string){
   if(!relevant(k))return get.call(this,k);
   if(deniedRead)throw new DOMException('blocked','SecurityError');
   return records.get(k)??null;
  });
  spyOn(Storage.prototype,'setItem').and.callFake(function(this:Storage,k:string,value:string){
   if(!relevant(k)){set.call(this,k,value);return;}
   if(deniedWrite)throw new DOMException('quota','QuotaExceededError');
   if(!ignoreWrite)records.set(k,value);
  });
 });
 async function fixture(){
  const f=TestBed.createComponent(DealBuilderComponent);f.detectChanges();await f.whenStable();return f;
 }
 it('reports a read failure, then confirms recovered storage and restores the actual plan',async()=>{
  deniedRead=true;deniedWrite=true;
  const f=await fixture();const c=f.componentInstance;
  expect(c.storageAvailable()).toBeFalse();
  c.chooseDirection('buy');c.next();f.detectChanges();
  expect(c.p().step).toBe(2);expect(stored()).toBeNull();
  expect(f.nativeElement.querySelector('.deal-hint:last-child').textContent.trim()).toBe(c.t.noStorage);
  deniedRead=false;deniedWrite=false;
  c.field(field(103),'level');f.detectChanges();
  expect(c.storageAvailable()).toBeTrue();expect(JSON.parse(stored()!).plans[0].level).toBe(103);
  expect(f.nativeElement.querySelector('.deal-hint:last-child').textContent.trim()).toBe(c.t.save);
  f.destroy();
  const restored=await fixture();
  expect(restored.componentInstance.p().step).toBe(2);expect(restored.componentInstance.p().level).toBe(103);
 });
 it('does not claim a successful write when storage throws or does not read back the new plan',async()=>{
  const f=await fixture(),c=f.componentInstance;
  deniedWrite=true;c.chooseDirection('buy');expect(c.storageAvailable()).toBeFalse();
  deniedWrite=false;ignoreWrite=true;c.chooseDirection('sell');expect(c.storageAvailable()).toBeFalse();
  ignoreWrite=false;c.chooseDirection('buy');expect(c.storageAvailable()).toBeTrue();
 });
 it('preserves independent scene edits from two stale instances and refreshes on navigation',async()=>{
  const a=await fixture(),b=await fixture();
  const one=a.componentInstance,two=b.componentInstance;
  two.selectScenario(select(1));
  // Both components were initialized before either plan was changed.
  one.chooseDirection('buy');one.next();one.field(field(103),'level');
  two.chooseDirection('sell');two.next();two.field(field(97),'level');
  const saved=readDealProgress(window.localStorage);
  expect(saved.plans[0].side).toBe('buy');expect(saved.plans[0].level).toBe(103);
  expect(saved.plans[1].side).toBe('sell');expect(saved.plans[1].level).toBe(97);
  one.selectScenario(select(1));
  expect(one.p().side).toBe('sell');expect(one.p().level).toBe(97);
  one.selectScenario(select(0));
  expect(one.p().side).toBe('buy');expect(one.p().level).toBe(103);
 });
 it('preserves an active partial edit and local scenario when another scene is saved',async()=>{
  const a=await fixture(),b=await fixture();const one=a.componentInstance,two=b.componentInstance;
  one.chooseDirection('buy');one.next();one.field(field(NaN),'level');
  expect(one.p().level).toBeNull();
  two.selectScenario(select(1));two.chooseDirection('sell');
  window.dispatchEvent(new StorageEvent('storage',{key:DEAL_SCENE_PREFIX+'1',newValue:records.get(DEAL_SCENE_PREFIX+'1')??null}));
  a.detectChanges();
  expect(one.progress().index).toBe(0);expect(one.p().step).toBe(2);expect(one.p().level).toBeNull();
  expect(one.progress().plans[1].side).toBe('sell');
  const activePlan=one.p();
  // Same-scene remote updates should not disrupt an active form either.
  two.selectScenario(select(0));two.field(field(106),'level');
  window.dispatchEvent(new StorageEvent('storage',{key:DEAL_SCENE_PREFIX+'0',newValue:records.get(DEAL_SCENE_PREFIX+'0')??null}));
  expect(one.p()).toBe(activePlan);expect(one.p().level).toBeNull();
 });
 it('restores legacy records and all five scenes while independent keys survive a stale mirror',async()=>{
  const legacy=initialProgress();legacy.index=4;
  for(let i=0;i<legacy.plans.length;i++)legacy.plans[i]={...legacy.plans[i],side:i%2?'sell':'buy',step:2,level:101+i};
  records.set(key,JSON.stringify(legacy));
  const a=await fixture(),c=a.componentInstance;
  expect(c.progress().index).toBe(4);
  for(let i=0;i<5;i++)expect(c.progress().plans[i].level).toBe(101+i);
  c.field(field(108),'level');records.set(key,JSON.stringify(legacy)); // stale mirror write
  a.destroy();const b=await fixture();
  expect(b.componentInstance.progress().index).toBe(4);
  expect(b.componentInstance.p().level).toBe(108);
  for(let i=0;i<4;i++)expect(b.componentInstance.progress().plans[i].level).toBe(101+i);
 });
 it('keeps exact candle geometry and reuses it when only the risk or capital changes',async()=>{
  const f=await fixture(),c=f.componentInstance;
  for(let index=0;index<5;index++){
   c.progress.update(v=>({...v,index}));
   for(const width of [300,760,1200]){
    c.width.set(width);
    const expected=c.rows().map((row,i)=>({up:row[3]>=row[0],x:c.x(i),left:c.x(i)-c.candleW/2,high:c.y(row[1]),low:c.y(row[2]),top:c.bodyY(row),height:c.bodyH(row),width:c.candleW}));
    expect(c.candleRenderRows()).toEqual(expected);
    const rows=c.rows(),coords=c.candleRenderRows(),scale=c.scale();
    c.progress.update(v=>({...v,plans:v.plans.map((p,i)=>i===index?{...p,capital:5000,risk:2}:p)}));
    expect(c.rows()).toBe(rows);expect(c.scale()).toBe(scale);expect(c.candleRenderRows()).toBe(coords);
   }
  }
  const before=c.candleRenderRows();
  c.progress.update(v=>({...v,plans:v.plans.map((p,i)=>i===v.index?{...p,reveal:1}:p)}));
  expect(c.candleRenderRows()).not.toBe(before);expect(c.candleRenderRows().length).toBe(before.length+1);
  f.destroy();
 });

});
