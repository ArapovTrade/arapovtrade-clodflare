import {cachedNumberFormat} from '../../servises/cached-number-format';
import { Component, Input, computed, signal } from '@angular/core';
import { LEVERAGE_CAPITAL, LEVERAGE_CHOICES, MOVEMENT_CHOICES, simulateLeverage } from './leverage.model';

const labels={
  ru:{
    capital:'Начальная маржа',direction:'Лонг · весь капитал в позиции',leverage:'Кредитное плечо',movement:'Изменение цены',
    notional:'Размер позиции',pnl:'Прибыль / убыток',equity:'Капитал после движения',change:'Изменение капитала',
    comparison:'Сравните результат с разным плечом',warning:'Расчётный капитал исчерпан. Реальная ликвидация может наступить раньше.',
    note:'Учебный расчёт без комиссий и финансирования. Фактический уровень ликвидации зависит от условий торговой площадки.',
    selected:'Выбрано',
  },
  uk:{
    capital:'Початкова маржа',direction:'Лонг · увесь капітал у позиції',leverage:'Кредитне плече',movement:'Зміна ціни',
    notional:'Розмір позиції',pnl:'Прибуток / збиток',equity:'Капітал після руху',change:'Зміна капіталу',
    comparison:'Порівняйте результат із різним плечем',warning:'Розрахунковий капітал вичерпано. Реальна ліквідація може настати раніше.',
    note:'Навчальний розрахунок без комісій і фінансування. Фактичний рівень ліквідації залежить від умов торговельного майданчика.',
    selected:'Обрано',
  },
  en:{
    capital:'Initial margin',direction:'Long · all capital allocated',leverage:'Leverage',movement:'Price movement',
    notional:'Position size',pnl:'Profit / loss',equity:'Equity after the move',change:'Account change',
    comparison:'Compare results at different leverage',warning:'Modeled equity is exhausted. Actual liquidation may occur earlier.',
    note:'Educational calculation without fees or funding. The actual liquidation level depends on the trading venue’s rules.',
    selected:'Selected',
  },
} as const;

@Component({
  selector:'app-leverage-trainer',
  standalone:true,
  templateUrl:'./leverage-trainer.component.html',
  styleUrl:'./leverage-trainer.component.scss',
})
export class LeverageTrainerComponent {
  @Input({required:true}) lang!:'ru'|'uk'|'en';
  readonly capital=LEVERAGE_CAPITAL;
  readonly choices=LEVERAGE_CHOICES;
  readonly movements=MOVEMENT_CHOICES;
  readonly leverage=signal<number>(10);
  readonly movement=signal<number>(-2);
  readonly result=computed(()=>simulateLeverage(this.capital,this.leverage(),this.movement())!);
  readonly comparison=computed(()=>this.choices.map(leverage=>simulateLeverage(this.capital,leverage,this.movement())!));
  get t(){return labels[this.lang];}
  get locale(){return this.lang==='ru'?'ru-RU':this.lang==='uk'?'uk-UA':'en-US';}
  money(value:number,signed=false){const sign=value<0?'−':value>0&&signed?'+':'';return sign+cachedNumberFormat(this.locale,{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2}).format(Math.abs(value));}
  percent(value:number){const sign=value<0?'−':value>0?'+':'';return sign+cachedNumberFormat(this.locale,{maximumFractionDigits:2}).format(Math.abs(value))+'%';}
  barWidth(value:number){return Math.min(100,Math.abs(value))/2;}
  barLeft(value:number){return value<0?50-this.barWidth(value):50;}
}
