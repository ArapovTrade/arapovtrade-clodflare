import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, Injector, OnChanges, OnDestroy, SimpleChanges, afterNextRender, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-contact-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact-panel.component.html',
  styleUrl: './contact-panel.component.scss',
})
export class ContactPanelComponent implements OnChanges, OnDestroy {
  @Input() flag = false;
  @Input() checkLang = 1;
  @Output() closed = new EventEmitter<void>();
  private readonly injector = inject(Injector);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  ngOnChanges(changes: SimpleChanges) {
    if (changes['flag'] && this.flag) afterNextRender(() => {
      if (this.flag) this.host.nativeElement.querySelector<HTMLElement>('.popup_close-btn')?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  ngOnDestroy() {
    clearTimeout(this.sendingTimeout);
    this.requestId++;
  }

  close() { this.closed.emit(); }

  readonly registForm = new FormGroup({
    userName: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
    userEmail: new FormControl('', [Validators.email, Validators.required]),
    userMessage: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
  });
  sending = false;
  sendFailed = false;
  deliveryUnknown = false;
  readonly helpLabels = ['', 'Потрібна допомога?', 'Нужна помощь?', 'Need help?'];
  private readonly contactCopy = [
    null,
    {
      "close": "Закрити",
      "prefix": "Потрiбна ",
      "help": "допомога",
      "description": "Для отримання відповіді на Ваші запитання зв'яжіться з нами, заповнивши форму нижче або через зручний для Вас месенджер.",
      "name": "Ім'я",
      "question": "Ваше запитання...",
      "sendFailed": "Не вдалося надіслати повідомлення. Спробуйте ще раз.",
      "deliveryUnknown": "Статус доставки невідомий. Перш ніж надіслати ще раз, перевірте, чи надійшла відповідь.",
      "submit": "Надіслати форму"
    },
    {
      "close": "Закрыть",
      "prefix": "Нужна ",
      "help": "помощь",
      "description": "Для получения ответа на интересующие Вас вопросы свяжитесь с нами, заполнив форму ниже или через удобный для вас мессенджер.",
      "name": "Имя",
      "question": "Ваш вопрос...",
      "sendFailed": "Не удалось отправить сообщение. Попробуйте ещё раз.",
      "deliveryUnknown": "Статус доставки неизвестен. Перед повторной отправкой проверьте, пришёл ли ответ.",
      "submit": "Отправить форму"
    },
    {
      "close": "Close",
      "prefix": "Do you need ",
      "help": "help",
      "description": "Please contact us to get your questions answered, either by filling out the form below or using your preferred messenger.",
      "name": "Name",
      "question": "Your question...",
      "sendFailed": "Your message could not be sent. Please try again.",
      "deliveryUnknown": "Delivery status is unknown. Check for a reply before sending again.",
      "submit": "Submit"
    }
  ];
  get contactText() {
    return this.contactCopy[this.checkLang] ?? this.contactCopy[1]!;
  }
  private sendingTimeout?: ReturnType<typeof setTimeout>;
  private requestId = 0;

  private async loadEmailClient() {
    return (await import('emailjs-com')).default;
  }

  async onSubmit() {
    if (this.sending || this.registForm.invalid) return;
    const templateParams = this.registForm.value;
    const id = ++this.requestId;
    this.sending = true;
    this.deliveryUnknown = false;
    // EmailJS cannot cancel an in-flight delivery. Never resend automatically.
    this.sendingTimeout = setTimeout(() => {
      this.requestId++;
      this.sending = false;
      this.deliveryUnknown = true;
    }, 20000);
    this.sendFailed = false;
    try {
      const emailjs = await this.loadEmailClient();
      if (id !== this.requestId) return;
      await emailjs.send(
        'service_qomgf4f',
        'template_jif62uq',
        templateParams,
        'zvCuOnVqiMJMycGQ0',
      );
      if (id !== this.requestId) return;
      this.registForm.reset();
      if (this.flag) this.close();
    } catch {
      if (id === this.requestId) this.sendFailed = true;
    } finally {
      if (id === this.requestId) {
        clearTimeout(this.sendingTimeout);
        this.sending = false;
      }
    }
  }

}
