import { signal } from '@angular/core';

// Prices are in cents. The $119 balance already includes the fee on the sale.
export class BuybackExample {
  readonly price = signal(1000);

  constructor(private readonly language: 'en' | 'ru' | 'uk') {}

  readonly options = [1000, 1180, 1190].map(value => {
    const price = (value / 100).toFixed(value % 100 ? 2 : 0);
    return { value, label: this.language === 'en' ? '$' + price : price.replace('.', ',') + ' $' };
  });
}

export class WithdrawalExample {
  constructor(private readonly language: 'en' | 'ru' | 'uk') {}

  money(value: number) {
    const formatted = value.toLocaleString('en-US');
    return this.language === 'en' ? '$' + formatted : formatted.replace(/,/g, ' ') + ' $';
  }

  readonly withdrawal = signal(500);
  private readonly rates = [4, 4, 4, 0, 0, -2];
  readonly options = [0, 400, 500, 600].map(value => ({ value, label: this.money(value) }));

  result(withdrawal: number) {
    const first = this.balance(this.rates, withdrawal);
    const second = this.balance([...this.rates].reverse(), withdrawal);
    return { first, second, difference: Math.abs(second - 30000) };
  }

  private balance(rates: number[], withdrawal: number) {
    const final = rates.reduce((balance, rate) => balance * (1 + rate / 100) - withdrawal, 30000);
    return Math.round(final);
  }
}
