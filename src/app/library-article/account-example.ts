import { signal } from '@angular/core';

/** A $30 entry, a $29.50 stop and a $32 target. Amounts are in cents. */
export class AccountExample {
  readonly balances = [10000, 10300, 12500, 12250, 25000, 50000];
  readonly balance = signal(12500);
  readonly options = this.balances.map(value => ({ value, label: this.money(value) }));

  result(cash: number) {
    const budget = Math.floor(cash * 2 / 100);
    const feePerOrder = 50;
    const fees = feePerOrder * 2;
    const entry = 3000;
    const stop = 2950;
    const target = 3200;
    const byRisk = Math.floor((budget - fees) / (entry - stop));
    const byCash = Math.floor((cash - feePerOrder) / entry);
    const shares = Math.min(byRisk, byCash);
    return {
      budget: this.money(budget),
      afterFees: this.money(budget - fees),
      byRisk,
      shares,
      profit: this.money(shares * (target - entry) - fees),
      loss: this.money(shares * (entry - stop) + fees),
    };
  }

  constructor(private readonly lang: 'ru' | 'uk' | 'en') {}

  money(cents: number): string {
    const value = (cents / 100).toFixed(cents % 100 ? 2 : 0);
    return this.lang === 'en' ? '$' + value : value.replace('.', ',') + ' $';
  }
}
