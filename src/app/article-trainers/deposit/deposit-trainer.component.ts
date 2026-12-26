import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {INITIAL_EQUITY, RISK_PRESETS, WIN_PRESETS, REWARD_PRESETS, RiskPreset, WinPreset, RewardPreset, simulateDeposit} from './deposit-trainer.model';

const COPY = {
  ru: {risk:'Риск на сделку', win:'Доля прибыльных сделок', reward:'Средняя прибыль / убыток', run:'Новая последовательность сделок', initial:'Начальный депозит', final:'Итоговый депозит', change:'Изменение депозита', drawdown:'Максимальная просадка', chart:'Изменение депозита за 100 сделок', trades:'Номер сделки', equity:'Депозит, USD', note:'Учебная симуляция без комиссий: в 100 сделках заданное число прибыльных и убыточных сделок распределяется случайным образом. Риск рассчитывается от текущего депозита. При тех же параметрах перестановка сделок меняет путь и просадку, а не итог. Это не прогноз.', chartDescription:'Динамика депозита от первой до сотой сделки; штриховая линия обозначает начальный депозит.', usd:'USD'},
  uk: {risk:'Ризик на угоду', win:'Частка прибуткових угод', reward:'Середній прибуток / збиток', run:'Нова послідовність угод', initial:'Початковий депозит', final:'Підсумковий депозит', change:'Зміна депозиту', drawdown:'Максимальна просадка', chart:'Зміна депозиту за 100 угод', trades:'Номер угоди', equity:'Депозит, USD', note:'Навчальна симуляція без комісій: у 100 угодах задана кількість прибуткових і збиткових угод розподіляється випадковим чином. Ризик розраховується від поточного депозиту. За тих самих параметрів зміна порядку угод змінює шлях і просадку, а не підсумок. Це не прогноз.', chartDescription:'Динаміка депозиту від першої до сотої угоди; штрихова лінія позначає початковий депозит.', usd:'USD'},
  en: {risk:'Risk per trade', win:'Winning trades', reward:'Average profit / loss', run:'New trade sequence', initial:'Starting balance', final:'Ending balance', change:'Balance change', drawdown:'Maximum drawdown', chart:'Account balance over 100 trades', trades:'Trade number', equity:'Balance, USD', note:'An educational simulation without fees: a fixed number of winning and losing trades are randomly ordered across 100 trades. Risk is calculated from the current balance. Reordering the same trades changes the path and drawdown, not the ending balance. This is not a forecast.', chartDescription:'Account balance from the first to the hundredth trade; the dashed line is the starting balance.', usd:'USD'}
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
  format(value: number, digits = 2) { return new Intl.NumberFormat(this.locale, {maximumFractionDigits: digits, minimumFractionDigits: digits}).format(value); }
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
