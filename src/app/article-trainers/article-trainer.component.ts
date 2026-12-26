import { Component, Input, OnDestroy, DOCUMENT, afterNextRender, inject, signal } from '@angular/core';
import { DepositTrainerComponent } from './deposit/deposit-trainer.component';
import { LeverageTrainerComponent } from './leverage/leverage-trainer.component';
import { OrdersTrainerComponent } from './orders/orders-trainer.component';

export type ArticleTrainerKind = 'deposit' | 'leverage' | 'orders';
export type ArticleTrainerLang = 'ru' | 'uk' | 'en';
const copy = {
  ru: {
    deposit: ['Тренажёр управления депозитом', 'Выберите риск, долю прибыльных сделок и соотношение прибыли к убытку. Сравните результаты.'],
    leverage: ['Тренажёр кредитного плеча и маржи', 'Выберите плечо и движение цены, чтобы увидеть результат для капитала.'],
    orders: ['Тренажёр исполнения ордеров', 'Выберите тип и количество. Для лимитной заявки нажмите цену в стакане, затем «Купить» или «Продать».'],
    loading: 'Загрузка тренажёра…', error: 'Не удалось загрузить тренажёр. Обновите страницу и попробуйте ещё раз.'
  },
  uk: {
    deposit: ['Тренажер управління депозитом', 'Оберіть ризик, частку прибуткових угод і співвідношення прибутку до збитку. Порівняйте результати.'],
    leverage: ['Тренажер кредитного плеча та маржі', 'Оберіть плече та рух ціни, щоб побачити результат для капіталу.'],
    orders: ['Тренажер виконання ордерів', 'Оберіть тип і кількість. Для лімітної заявки натисніть ціну в стакані, потім «Купити» або «Продати».'],
    loading: 'Завантаження тренажера…', error: 'Не вдалося завантажити тренажер. Оновіть сторінку та спробуйте ще раз.'
  },
  en: {
    deposit: ['Account balance simulator', 'Select risk, winning trade percentage and the profit-to-loss ratio. Compare the results.'],
    leverage: ['Leverage and margin simulator', 'Select leverage and a price move to see the effect on your capital.'],
    orders: ['Order execution simulator', 'Select a type and quantity. For a limit order, choose a price in the book, then Buy or Sell.'],
    loading: 'Loading simulator…', error: 'The simulator could not load. Refresh the page and try again.'
  }
} as const;

@Component({
  selector: 'app-article-trainer',
  standalone: true,
  imports: [DepositTrainerComponent, LeverageTrainerComponent, OrdersTrainerComponent],
  templateUrl: './article-trainer.component.html',
  styleUrl: './article-trainer.component.scss'
})
export class ArticleTrainerComponent implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private hashListener?: () => void;
  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;
      this.hashListener = () => {
        if (view.location.hash === "#" + this.anchorId) this.expanded.set(true);
      };
      view.addEventListener("hashchange", this.hashListener);
      this.hashListener();
    });
  }
  @Input({required:true}) kind!: ArticleTrainerKind;
  @Input({required:true}) lang!: ArticleTrainerLang;
  readonly expanded = signal(false);
  get text() { return copy[this.lang]; }
  get anchorId() { return this.kind === 'orders' ? 'order-execution-trainer' : this.kind + '-trainer'; }
  get detailsId() { return 'article-trainer-' + this.kind + '-body'; }
  get titleId() { return 'article-trainer-' + this.kind + '-title'; }
  toggle() { this.expanded.update(value => !value); }
  ngOnDestroy() { if (this.hashListener) this.document.defaultView?.removeEventListener("hashchange", this.hashListener); }
}
