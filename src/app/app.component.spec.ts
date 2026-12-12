import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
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
