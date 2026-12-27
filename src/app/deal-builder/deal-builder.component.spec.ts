import { TestBed } from '@angular/core/testing';
import { DealBuilderComponent } from './deal-builder.component';

describe('Trade builder storage availability',()=>{
 const key='arapovtrade.deal-builder.v1';
 let deniedRead=false,deniedWrite=false,ignoreWrite=false,stored:string|null=null;
 beforeEach(()=>{
  deniedRead=false;deniedWrite=false;ignoreWrite=false;stored=null;
  const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
  spyOn(Storage.prototype,'getItem').and.callFake(function(this:Storage,k:string){
   if(k!==key)return get.call(this,k);
   if(deniedRead)throw new DOMException('blocked','SecurityError');
   return stored;
  });
  spyOn(Storage.prototype,'setItem').and.callFake(function(this:Storage,k:string,value:string){
   if(k!==key){set.call(this,k,value);return;}
   if(deniedWrite)throw new DOMException('quota','QuotaExceededError');
   if(!ignoreWrite)stored=value;
  });
 });
 it('reports a read failure, then confirms recovered storage and restores the actual plan',async()=>{
  deniedRead=true;deniedWrite=true;
  const fixture=TestBed.createComponent(DealBuilderComponent);fixture.detectChanges();await fixture.whenStable();
  const c=fixture.componentInstance;
  expect(c.storageAvailable()).toBeFalse();
  c.chooseDirection('buy');c.next();fixture.detectChanges();
  expect(c.p().step).toBe(2);expect(stored).toBeNull();
  expect(fixture.nativeElement.querySelector('.deal-hint:last-child').textContent.trim()).toBe(c.t.noStorage);
  deniedRead=false;deniedWrite=false;
  c.field({target:{valueAsNumber:103}} as unknown as Event,'level');fixture.detectChanges();
  expect(c.storageAvailable()).toBeTrue();expect(JSON.parse(stored!).plans[0].level).toBe(103);
  expect(fixture.nativeElement.querySelector('.deal-hint:last-child').textContent.trim()).toBe(c.t.save);
  fixture.destroy();
  const restored=TestBed.createComponent(DealBuilderComponent);restored.detectChanges();await restored.whenStable();
  expect(restored.componentInstance.p().step).toBe(2);expect(restored.componentInstance.p().level).toBe(103);
 });
 it('does not claim a successful write when storage throws or does not read back the new plan',async()=>{
  const fixture=TestBed.createComponent(DealBuilderComponent);fixture.detectChanges();await fixture.whenStable();
  const c=fixture.componentInstance;
  deniedWrite=true;c.chooseDirection('buy');expect(c.storageAvailable()).toBeFalse();
  deniedWrite=false;ignoreWrite=true;c.chooseDirection('sell');expect(c.storageAvailable()).toBeFalse();
  ignoreWrite=false;c.chooseDirection('buy');expect(c.storageAvailable()).toBeTrue();
 });
});
