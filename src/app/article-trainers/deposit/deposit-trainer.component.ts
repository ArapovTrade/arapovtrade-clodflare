import {cachedNumberFormat} from '../../servises/cached-number-format';
import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {INITIAL_EQUITY, RISK_PRESETS, WIN_PRESETS, REWARD_PRESETS, RiskPreset, WinPreset, RewardPreset, simulateDeposit} from './deposit-trainer.model';

const COPY = {
  ru: {risk:'Риск на сделку', win:'Доля прибыльных сделок', reward:'Прибыль к риску на сделку', run:'Новая последовательность сделок', initial:'Начальный депозит', final:'Итоговый депозит', change:'Изменение депозита', drawdown:'Максимальная просадка', chart:'Изменение депозита за 100 сделок', trades:'Номер сделки', equity:'Депозит, USD', note:'В 100 сделках без комиссий число выигрышей задано, порядок случаен. Риск R считают от текущего депозита. При риске 5% и прибыли 1R выигрыш и убыток дают 1,05 × 0,95 = 0,9975 от исходной суммы. Перестановка множителей сохраняет итог, но просадка от пика может измениться.', chartDescription:'Динамика депозита от первой до сотой сделки; штриховая линия обозначает начальный депозит.', usd:'USD'},
  uk: {risk:'Ризик на угоду', win:'Частка прибуткових угод', reward:'Прибуток до ризику на угоду', run:'Нова послідовність угод', initial:'Початковий депозит', final:'Підсумковий депозит', change:'Зміна депозиту', drawdown:'Максимальна просадка', chart:'Зміна депозиту за 100 угод', trades:'Номер угоди', equity:'Депозит, USD', note:'У 100 угодах без комісій кількість виграшів задана, порядок випадковий. Ризик R рахують від поточного депозиту. За ризику 5% і прибутку 1R виграш і збиток дають 1,05 × 0,95 = 0,9975 від початкової суми. Перестановка множників зберігає підсумок, але просадка від піку може змінитися.', chartDescription:'Динаміка депозиту від першої до сотої угоди; штрихова лінія позначає початковий депозит.', usd:'USD'},
  en: {risk:'Risk per trade', win:'Winning trades', reward:'Profit per win relative to risk', run:'New trade sequence', initial:'Starting balance', final:'Ending balance', change:'Balance change', drawdown:'Maximum drawdown', chart:'Account balance over 100 trades', trades:'Trade number', equity:'Balance, USD', note:'These 100 trades have a fixed win count, random order and no fees. Risk R is based on the current balance. At 5% risk and a 1R reward, a win and a loss leave 1.05 × 0.95 = 0.9975 of the starting amount. Reordering the factors preserves the total but can change drawdown from the peak.', chartDescription:'Account balance from the first to the hundredth trade; the dashed line is the starting balance.', usd:'USD'}
};

@Component({
  selector: 'app-deposit-trainer',
  standalone: true,
  templateUrl: './deposit-trainer.component.html',
  styleUrl: './deposit-trainer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DepositTrainerComponent {
  @Input({required:true}) lang!: 'ru'|'uk'|'en';
  readonly riskPresets = RISK_PRESETS;
  readonly winPresets = WIN_PRESETS;
  readonly rewardPresets = REWARD_PRESETS;
  readonly initial = INITIAL_EQUITY;
  risk: RiskPreset = 1;
  winRate: WinPreset = 40;
  reward: RewardPreset = 2;
  seed = 3242026;
  result = simulateDeposit(this.risk, this.winRate, this.reward, this.seed);

  get copy() { return COPY[this.lang]; }
  get locale() { return this.lang === 'ru' ? 'ru-RU' : this.lang === 'uk' ? 'uk-UA' : 'en-US'; }
  format(value: number, digits = 2) { return cachedNumberFormat(this.locale, {maximumFractionDigits: digits, minimumFractionDigits: digits}).format(value); }
  formatChange(value: number) { return (value > 0 ? '+' : '') + this.format(value) + '%'; }
  chooseRisk(value: RiskPreset) { this.risk = value; this.recalculate(); }
  chooseWin(value: WinPreset) { this.winRate = value; this.recalculate(); }
  chooseReward(value: RewardPreset) { this.reward = value; this.recalculate(); }
  rerun() { this.seed = (this.seed + 0x9e3779b9) >>> 0; this.recalculate(); }
  private recalculate() { this.result = simulateDeposit(this.risk, this.winRate, this.reward, this.seed); }
  get scale() {
    const min = Math.min(...this.result.equity), max = Math.max(...this.result.equity);
    const pad = Math.max((max - min) * 0.1, 100);
    return {min: Math.max(0, min - pad), max: max + pad};
  }
  chartY(value: number) { const {min,max} = this.scale; return 10 + (max - value) / (max - min) * 150; }
  get chartPoints() { return this.result.equity.map((v,i) => `${i * 4},${this.chartY(v)}`).join(' '); }
  get chartLevels() { const {min,max} = this.scale; return [max, (max+min)/2, min]; }
}
