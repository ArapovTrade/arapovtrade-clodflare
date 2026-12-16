import { computed, signal } from '@angular/core';

// Prices are in cents. The $119 balance already includes the fee on the sale.
export class BuybackExample {
  readonly price = signal(1000);
}

export class WithdrawalExample {
  constructor(private readonly language: 'en' | 'ru' | 'uk') {}

  money(value: number) {
    const formatted = value.toLocaleString('en-US');
    return this.language === 'en' ? '$' + formatted : formatted.replace(/,/g, ' ') + ' $';
  }

  readonly withdrawal = signal(500);
  private readonly rates = [4, 4, 4, 0, 0, -2];
  readonly first = computed(() => this.balance(this.rates));
  readonly second = computed(() => this.balance([...this.rates].reverse()));
  readonly difference = computed(() => Math.abs(this.second() - 30000));

  private balance(rates: number[]) {
    const withdrawal = this.withdrawal();
    const final = rates.reduce((balance, rate) => balance * (1 + rate / 100) - withdrawal, 30000);
    return Math.round(final);
  }
}
