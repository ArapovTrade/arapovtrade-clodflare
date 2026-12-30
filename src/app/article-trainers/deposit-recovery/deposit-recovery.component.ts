import {cachedNumberFormat} from '../../servises/cached-number-format';
import {ChangeDetectionStrategy, Component, computed, input, signal} from '@angular/core';
import {depositRecovery} from './deposit-recovery.model';

const COPY = {
  ru: {
    title:'Калькулятор восстановления депозита',
    intro:'После убытка капитал уменьшается. Чтобы вернуться к прежней сумме, нужно заработать потерянные деньги уже на меньшем капитале.',
    balance:'Капитал до просадки, USD', loss:'Просадка, %', lost:'Потеря', remaining:'Осталось на счёте', recovery:'Необходимый прирост от остатка',
    full:'Невозможно без пополнения', invalid:'Введите капитал от 0,01 до 1 млрд USD и просадку от 0 до 100% (до двух знаков после запятой).',
    formula:'Необходимый прирост (%) = просадка (%) / (100 − просадка (%)) × 100.',
    example:'Например, после потери 50% капитала оставшаяся сумма должна удвоиться: для восстановления потребуется прирост 100%.',
    note:'Расчёт без пополнений и снятий. Это арифметика, а не прогноз доходности или основание увеличивать риск.'
  },
  uk: {
    title:'Калькулятор відновлення депозиту',
    intro:'Після збитку капітал зменшується. Щоб повернутися до попередньої суми, втрачені кошти потрібно заробити на меншому капіталі.',
    balance:'Капітал до просадки, USD', loss:'Просадка, %', lost:'Втрата', remaining:'Залишок на рахунку', recovery:'Необхідний приріст від залишку',
    full:'Неможливо без поповнення', invalid:'Введіть капітал від 0,01 до 1 млрд USD і просадку від 0 до 100% (до двох знаків після коми).',
    formula:'Необхідний приріст (%) = просадка (%) / (100 − просадка (%)) × 100.',
    example:'Наприклад, після втрати 50% капіталу залишок має подвоїтися: для відновлення потрібен приріст 100%.',
    note:'Розрахунок без поповнень і зняття коштів. Це арифметика, а не прогноз дохідності чи підстава збільшувати ризик.'
  },
  en: {
    title:'Drawdown recovery calculator',
    intro:'A loss leaves you with less capital. To return to the previous balance, the lost amount must be earned back from a smaller base.',
    balance:'Equity before drawdown, USD', loss:'Drawdown, %', lost:'Amount lost', remaining:'Remaining equity', recovery:'Gain needed on remaining equity',
    full:'Impossible without adding funds', invalid:'Enter equity from 0.01 to 1 billion USD and a drawdown from 0 to 100% (up to two decimal places).',
    formula:'Required gain (%) = drawdown (%) / (100 − drawdown (%)) × 100.',
    example:'For example, after losing 50% of your equity, the remaining amount must double: a 100% gain is needed to recover.',
    note:'Assumes no deposits or withdrawals. This is arithmetic, not a return forecast or a reason to increase risk.'
  }
} as const;

@Component({
  selector:'app-deposit-recovery', standalone:true,
  templateUrl:'./deposit-recovery.component.html',
  styleUrl:'./deposit-recovery.component.scss',
  changeDetection:ChangeDetectionStrategy.OnPush
})
export class DepositRecoveryComponent {
  readonly lang=input.required<'ru'|'uk'|'en'>();

  readonly copy=computed(()=>COPY[this.lang()]);
  readonly equity=signal(10000);
  readonly lossPercent=signal(20);
  readonly result=computed(()=>depositRecovery(this.equity(),this.lossPercent()));
  number(value: string) { return value.trim()==='' ? NaN : Number(value); }
  inputValue(value:number) { return Number.isFinite(value)?value:''; }
  format(value: number, digits=2) {
    return cachedNumberFormat(this.lang()==='ru'?'ru-RU':this.lang()==='uk'?'uk-UA':'en-US',
      {maximumFractionDigits:digits}).format(value);
  }
  money(value:number) { return this.format(value,value>0 && value<0.01?6:2)+' USD'; }
}
