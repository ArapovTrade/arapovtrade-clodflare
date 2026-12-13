import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import emailjs from 'emailjs-com';
import { AppComponent } from './app.component';
import { ContactDialogService } from './servises/contact-dialog.service';

describe('Contact dialog', () => {
  it('keeps the draft, ends a stalled attempt and ignores late delivery', fakeAsync(() => {
    TestBed.configureTestingModule({ declarations: [AppComponent], imports: [ReactiveFormsModule] });
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const dialog = TestBed.inject(ContactDialogService);
    dialog.open();
    const draft = { userName: 'QA', userEmail: 'qa@example.invalid', userMessage: 'Local test' };
    app.registForm.setValue(draft);
    let deliver!: () => void;
    const response = new Promise<Awaited<ReturnType<typeof emailjs.send>>>(resolve => {
      deliver = () => resolve({ status: 200, text: 'OK' });
    });
    const send = spyOn(emailjs, 'send').and.returnValue(response);
    app.onSubmit();
    app.onSubmit();
    expect(send).toHaveBeenCalledTimes(1);
    app.close();
    expect(app.flag).toBeFalse();
    expect(app.registForm.value).toEqual(draft);
    tick(20001);
    dialog.open();
    expect(app.sending).toBeFalse();
    expect(app.deliveryUnknown).toBeTrue();
    deliver();
    tick(50);
    expect(app.flag).toBeTrue();
    expect(app.registForm.value).toEqual(draft);
    expect(send).toHaveBeenCalledTimes(1);
  }));
});

describe('Page navigation', () => {
  // The root component binds its reading progress controls after the first render.
  const progress = '<div #backToTop><svg><circle #progressPath r="25"></circle></svg></div>';

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [AppComponent], imports: [ReactiveFormsModule] });
  });

  it('preserves early scrolling until the page is ready, then scrolls on a new route', async () => {
    TestBed.overrideTemplate(AppComponent, progress);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    router.resetConfig([{ path: 'uk', children: [] }, { path: 'uk/books', children: [] }]);
    const scroll = spyOn(window, 'scrollTo');
    const ready = jasmine.createSpy('ready');
    document.addEventListener('arapov:ready', ready);
    try {
      await router.navigateByUrl('/uk');
      fixture.detectChanges();
      expect(scroll).not.toHaveBeenCalled();
      expect(ready).toHaveBeenCalledTimes(1);
      await router.navigateByUrl('/uk/books');
      fixture.detectChanges();
      expect(scroll).toHaveBeenCalledOnceWith(0, 0);
      expect(ready).toHaveBeenCalledTimes(1);
    } finally {
      document.removeEventListener('arapov:ready', ready);
    }
  });

  it('shows the first results when a footer link points at the current catalogue', async () => {
    TestBed.overrideTemplate(AppComponent, '<div id="scrollToTop"></div>' + progress);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    router.resetConfig([{ path: 'uk/freestudying', children: [] }]);
    const results = fixture.nativeElement.querySelector('#scrollToTop');
    const scroll = spyOn(results, 'scrollIntoView');
    await router.navigateByUrl('/uk/freestudying');
    expect(scroll).not.toHaveBeenCalled();
    await router.navigateByUrl('/uk/freestudying');
    expect(scroll).toHaveBeenCalledOnceWith({ behavior: 'instant', block: 'start' });
  });

  it('keeps Tab and Shift+Tab within the open contact dialog', () => {
    TestBed.overrideTemplate(AppComponent,
      '<div class="popup-mainBlock"><button>Close</button><input><a href="/help">Help</a></div>' + progress);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const first = fixture.nativeElement.querySelector('button');
    const last = fixture.nativeElement.querySelector('a');
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(last);
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(first);
  });
});
