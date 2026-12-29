import { afterNextRender, ChangeDetectionStrategy, Component, input, signal, computed, DestroyRef, ElementRef, inject } from '@angular/core';
import { dateInZone, SESSIONS, sessionTimes, validDate } from './forex-sessions.model';

const COPY = {
  ru: {
    title: 'Время открытия и закрытия торговых сессий Forex',
    session: 'Сессия', local: 'Местное время', standard: 'Стандартное время (UTC)', summer: 'Летнее время (UTC)',
    sydney: 'Сидней', tokyo: 'Токио', london: 'Лондон', newYork: 'Нью-Йорк',
    note: 'В таблице стандартное и летнее время указаны для каждого центра отдельно. В Японии часы не переводят, а в Австралии сезоны противоположны европейским. Часы активности приблизительные; они не заменяют расписание конкретного инструмента у брокера.',
    source: 'Справочные часы торговых сессий', convert: 'Время в вашем часовом поясе', date: 'Дата', zone: 'Часовой пояс', localZone: 'Ваш часовой пояс', overlap: 'Пересечение Лондона и Нью-Йорка',
    dateNote: 'Дата относится к местному рабочему дню каждого центра. Если сессия начинается или заканчивается в другой день в выбранном часовом поясе, рядом со временем указана дата. В выходные и праздники показано ориентировочное расписание, а не работающий рынок.',
    invalidDate: 'Укажите корректную дату.', weekend: 'Выбраны выходные. Это справочные часы сессий; доступность торговли проверяйте у брокера.'
  },
  uk: {
    title: 'Час відкриття й закриття торгових сесій Forex',
    session: 'Сесія', local: 'Місцевий час', standard: 'Стандартний час (UTC)', summer: 'Літній час (UTC)',
    sydney: 'Сідней', tokyo: 'Токіо', london: 'Лондон', newYork: 'Нью-Йорк',
    note: 'У таблиці стандартний і літній час зазначено окремо для кожного центру. У Японії годинники не переводять, а в Австралії сезони протилежні європейським. Це орієнтовні години активності, а не розклад конкретного інструмента у брокера.',
    source: 'Довідкові години торгових сесій', convert: 'Час у вашому часовому поясі', date: 'Дата', zone: 'Часовий пояс', localZone: 'Ваш часовий пояс', overlap: 'Перетин Лондона й Нью-Йорка',
    dateNote: 'Дата відповідає місцевому робочому дню кожного центру. Якщо сесія починається або закінчується в інший день у вибраному часовому поясі, поруч із часом зазначено дату. У вихідні та свята показано орієнтовний розклад, а не роботу ринку.',
    invalidDate: 'Укажіть коректну дату.', weekend: 'Вибрано вихідні. Це довідкові години сесій; доступність торгів перевіряйте у брокера.'
  },
  en: {
    title: 'Forex trading session opening and closing times',
    session: 'Session', local: 'Local hours', standard: 'Standard time (UTC)', summer: 'Daylight time (UTC)',
    sydney: 'Sydney', tokyo: 'Tokyo', london: 'London', newYork: 'New York',
    note: 'Standard and daylight time refer to each centre separately. Japan does not change its clocks, and Australia’s seasons are opposite to Europe’s. These are approximate hours of activity, not the trading schedule of a specific instrument at your broker.',
    source: 'Reference session hours', convert: 'Session times in your time zone', date: 'Date', zone: 'Time zone', localZone: 'Your time zone', overlap: 'London–New York overlap',
    dateNote: 'The date refers to each centre’s local working day. If a session starts or ends on another day in your selected time zone, the date is shown next to the time. On weekends and holidays these are indicative hours, not live market availability.',
    invalidDate: 'Enter a valid date.', weekend: 'A weekend date is selected. These are reference hours; check actual trading availability with your broker.'
  }
} as const;

const ZONES = [
  'UTC','Europe/Kyiv','Europe/London','Europe/Berlin','Europe/Paris','Europe/Warsaw','Europe/Moscow','Europe/Istanbul',
  'America/New_York','America/Chicago','America/Los_Angeles','America/Toronto','America/Sao_Paulo',
  'Asia/Dubai','Asia/Kolkata','Asia/Singapore','Asia/Hong_Kong','Asia/Tokyo','Australia/Sydney','Pacific/Auckland'
];

@Component({
  selector: 'app-forex-sessions',
  standalone: true,
  templateUrl: './forex-sessions.component.html',
  styleUrl: './forex-sessions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForexSessionsComponent {
  readonly lang = input.required<'ru' | 'uk' | 'en'>();
  readonly dark = input(false);
  readonly copy = computed(() => COPY[this.lang()]);
  readonly sessions = SESSIONS;
  readonly date = signal('');
  readonly zone = signal('UTC');
  readonly browserZone = signal('UTC');
  readonly zones = signal<string[]>(ZONES);
  readonly ready = signal(false);
  readonly result = computed(() => sessionTimes(this.date(), this.zone()));

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const details = host.nativeElement.closest('details');
      const initialize = () => {
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        this.browserZone.set(zone);
        this.zones.set([...new Set([zone, ...ZONES])]);
        this.zone.set(zone);
        this.date.set(dateInZone(Date.now(), zone));
        this.ready.set(true);
      };
      if (!details || details.open) { initialize(); return; }
      // The static HTML table is always available; initialize the converter
      // only when the reader opens this section, without a timer or request.
      const onToggle = () => {
        if (!details.open) return;
        details.removeEventListener('toggle', onToggle);
        initialize();
      };
      details.addEventListener('toggle', onToggle);
      destroy.onDestroy(() => details.removeEventListener('toggle', onToggle));
    });
  }
  chooseDate(value: string) { this.date.set(validDate(value) ? value : ''); }
  chooseZone(value: string) { if (this.zones().includes(value)) this.zone.set(value); }
}
