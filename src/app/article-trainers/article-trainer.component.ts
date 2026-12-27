import { Component, Input, OnDestroy, DOCUMENT, afterNextRender, inject, signal } from '@angular/core';
import { DepositTrainerComponent } from './deposit/deposit-trainer.component';
import { LeverageTrainerComponent } from './leverage/leverage-trainer.component';
import { OrdersTrainerComponent } from './orders/orders-trainer.component';

export type ArticleTrainerKind = 'deposit' | 'leverage' | 'orders';
export type ArticleTrainerLang = 'ru' | 'uk' | 'en';
const copy = {
  ru: {
    context: {deposit: 'Глубина просадки зависит от величины риска и последовательности выигрышных и убыточных сделок. На учебной серии из 100 сделок можно увидеть влияние этих параметров на капитал.', leverage: 'Одинаковое движение цены по-разному отражается на капитале, если фактический размер позиции увеличен за счёт плеча. Сравните результат при одном и том же начальном залоге.', orders: 'Рыночная заявка использует доступные встречные объёмы, а лимитная может исполниться частично или остаться в стакане. На учебном примере видно, как формируется средняя цена исполнения.'},
    deposit: ['Тренажёр управления депозитом', 'Выберите риск, долю прибыльных сделок и отношение прибыли выигрышной сделки к риску. Сравните результаты.'],
    leverage: ['Тренажёр кредитного плеча и маржи', 'Выберите плечо и движение цены, чтобы увидеть результат для капитала.'],
    orders: ['Тренажёр исполнения ордеров', 'Выберите тип и количество. Для лимитной заявки нажмите цену в стакане, затем «Купить» или «Продать».'],
    loading: 'Загрузка тренажёра…', error: 'Не удалось загрузить тренажёр. Обновите страницу и попробуйте ещё раз.'
  },
  uk: {
    context: {deposit: 'Глибина просадки залежить від величини ризику та послідовності прибуткових і збиткових угод. На навчальній серії зі 100 угод можна побачити вплив цих параметрів на капітал.', leverage: 'Однаковий рух ціни по-різному впливає на капітал, якщо фактичний розмір позиції збільшено завдяки плечу. Порівняйте результат за однакової початкової застави.', orders: 'Ринкова заявка використовує доступні зустрічні обсяги, а лімітна може виконатися частково або залишитися в стакані. На навчальному прикладі видно, як формується середня ціна виконання.'},
    deposit: ['Тренажер управління депозитом', 'Оберіть ризик, частку прибуткових угод і відношення прибутку виграшної угоди до ризику. Порівняйте результати.'],
    leverage: ['Тренажер кредитного плеча та маржі', 'Оберіть плече та рух ціни, щоб побачити результат для капіталу.'],
    orders: ['Тренажер виконання ордерів', 'Оберіть тип і кількість. Для лімітної заявки натисніть ціну в стакані, потім «Купити» або «Продати».'],
    loading: 'Завантаження тренажера…', error: 'Не вдалося завантажити тренажер. Оновіть сторінку та спробуйте ще раз.'
  },
  en: {
    context: {deposit: 'The depth of a drawdown depends on risk size and the sequence of winning and losing trades. An educational series of 100 trades shows how these parameters affect the account balance.', leverage: 'The same price movement has a different effect on equity when leverage increases actual position size. Compare the results with the same initial margin.', orders: 'A market order consumes available opposing liquidity, whereas a limit order may fill partially or remain in the book. This educational example illustrates how the average execution price is formed.'},
    deposit: ['Account balance simulator', 'Select risk, winning trade percentage and the reward-to-risk ratio. Compare the results.'],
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
