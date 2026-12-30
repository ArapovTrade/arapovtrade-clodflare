import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import emailjs from 'emailjs-com';
import { ContactPanelComponent } from './contact-panel.component';

describe('Contact dialog', () => {
  it('keeps the draft, ends a stalled attempt and ignores late delivery', fakeAsync(() => {
    TestBed.configureTestingModule({ imports: [ContactPanelComponent] });
    const fixture = TestBed.createComponent(ContactPanelComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    fixture.componentRef.setInput('flag', true);
    fixture.detectChanges();
    const draft = { userName: 'QA', userEmail: 'qa@example.invalid', userMessage: 'Local test' };
    app.registForm.setValue(draft);
    let deliver!: () => void;
    const response = new Promise<Awaited<ReturnType<typeof emailjs.send>>>(resolve => {
      deliver = () => resolve({ status: 200, text: 'OK' });
    });
    const send = spyOn(emailjs, 'send').and.returnValue(response);
    const load = spyOn<any>(app, 'loadEmailClient').and.returnValue(Promise.resolve(emailjs));
    app.onSubmit();
    app.onSubmit();
    tick(0);
    expect(load).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('flag', false);
    fixture.detectChanges();
    expect(app.flag).toBeFalse();
    expect(app.registForm.value).toEqual(draft);
    tick(20001);
    fixture.componentRef.setInput('flag', true);
    fixture.detectChanges();
    expect(app.sending).toBeFalse();
    expect(app.deliveryUnknown).toBeTrue();
    deliver();
    tick(50);
    expect(app.flag).toBeTrue();
    expect(app.registForm.value).toEqual(draft);
    expect(send).toHaveBeenCalledTimes(1);
  }));

  it('does not load the email client for an invalid form', fakeAsync(() => {
    TestBed.configureTestingModule({ imports: [ContactPanelComponent] });
    const fixture = TestBed.createComponent(ContactPanelComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const load = spyOn<any>(app, 'loadEmailClient');
    fixture.componentRef.setInput('flag', true);
    fixture.detectChanges();
    expect(app.registForm.invalid).toBeTrue();
    app.onSubmit();
    tick(0);
    expect(load).not.toHaveBeenCalled();
  }));

  it('never sends a request whose lazy client finished loading after the attempt timed out', fakeAsync(() => {
    TestBed.configureTestingModule({ imports: [ContactPanelComponent] });
    const fixture = TestBed.createComponent(ContactPanelComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    fixture.componentRef.setInput('flag', true);
    fixture.detectChanges();
    app.registForm.setValue({ userName: 'QA', userEmail: 'qa@example.invalid', userMessage: 'Local test' });
    let loaded!: () => void;
    const send = jasmine.createSpy('send');
    spyOn<any>(app, 'loadEmailClient').and.returnValue(new Promise(resolve => { loaded = () => resolve({ send }); }));
    app.onSubmit();
    tick(20001);
    loaded();
    tick(0);
    expect(send).not.toHaveBeenCalled();
    expect(app.sending).toBeFalse();
    expect(app.deliveryUnknown).toBeTrue();
    expect(app.registForm.value.userMessage).toBe('Local test');
  }));

  it('keeps the draft and reports a client loading failure', fakeAsync(() => {
    TestBed.configureTestingModule({ imports: [ContactPanelComponent] });
    const fixture = TestBed.createComponent(ContactPanelComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    fixture.componentRef.setInput('flag', true);
    fixture.detectChanges();
    app.registForm.setValue({ userName: 'QA', userEmail: 'qa@example.invalid', userMessage: 'Local test' });
    spyOn<any>(app, 'loadEmailClient').and.callFake(() => Promise.reject(new Error('Network unavailable')));
    app.onSubmit();
    tick(0);
    expect(app.sendFailed).toBeTrue();
    expect(app.sending).toBeFalse();
    expect(app.registForm.value.userMessage).toBe('Local test');
  }));
});
