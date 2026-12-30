import {cachedNumberFormat} from '../../servises/cached-number-format';
import {ChangeDetectionStrategy, Component, computed, input, signal} from '@angular/core';
import {ACCOUNTS, Account, conversionKind, lotSize, PAIRS, Pair, pipValue, pipSize} from './forex-lot.model';

const COPY = {
 ru:{title:'Калькулятор стоимости пункта (пипа) и размера лота Forex',value:'Стоимость пипа',size:'Размер лота по риску',pair:'Валютная пара',account:'Валюта счёта',rate:'Курс для пересчёта',lots:'Объём, лотов',balance:'Баланс счёта',risk:'Допустимый риск, %',stop:'Расстояние до стопа, пипов',pipStep:'Размер пипа',unit:'Количество базовой валюты',perPip:'Стоимость одного пипа',budget:'Лимит потери',lotResult:'Размер лота',loss:'Плановая потеря до расходов',invalid:'Укажите положительные значения и курс, если он требуется.',tooSmall:'При шаге 0,01 лота допустимый объём равен нулю.',rateNote:'Введите курс из терминала. Для расчёта в валюте счёта он не загружается автоматически.',rule:'Один стандартный лот — 100 000 единиц базовой валюты. Стоимость пипа = объём × размер пипа × курс пересчёта в валюту счёта. Размер позиции считается по лимиту потери и расстоянию до стопа с округлением вниз до 0,01 лота.',example:'Пример: EUR/USD, счёт в USD, 0,1 лота = 1 USD за пип. При балансе 10 000 USD, риске 1% и стопе 50 пипов лимит потери — 100 USD, размер позиции — 0,20 лота до расходов.',note:'Расчёт учебный. Комиссии, спред, проскальзывание, кредитное плечо и требования по марже не включены. Размер лота и его минимальный шаг сверяйте со спецификацией инструмента. Фактический убыток может превышать расчётный.'},
 uk:{title:'Калькулятор вартості пункту (піпса) й розміру лота Forex',value:'Вартість піпса',size:'Розмір лота за ризиком',pair:'Валютна пара',account:'Валюта рахунку',rate:'Курс для перерахунку',lots:'Обсяг, лотів',balance:'Баланс рахунку',risk:'Допустимий ризик, %',stop:'Відстань до стопа, піпсів',pipStep:'Розмір піпса',unit:'Кількість базової валюти',perPip:'Вартість одного піпса',budget:'Ліміт втрати',lotResult:'Розмір лота',loss:'Планова втрата до витрат',invalid:'Укажіть додатні значення й курс, якщо він потрібний.',tooSmall:'За кроку 0,01 лота допустимий обсяг дорівнює нулю.',rateNote:'Введіть курс із термінала. Для розрахунку у валюті рахунку він не завантажується автоматично.',rule:'Один стандартний лот — 100 000 одиниць базової валюти. Вартість піпса = обсяг × розмір піпса × курс перерахунку у валюту рахунку. Розмір позиції розраховується за лімітом втрати й відстанню до стопа з округленням униз до 0,01 лота.',example:'Приклад: EUR/USD, рахунок у USD, 0,1 лота = 1 USD за піпс. За балансу 10 000 USD, ризику 1% і стопа 50 піпсів ліміт втрати — 100 USD, розмір позиції — 0,20 лота до витрат.',note:'Розрахунок навчальний. Комісії, спред, прослизання, кредитне плече та вимоги до маржі не включено. Розмір лота й мінімальний крок звіряйте зі специфікацією інструмента. Фактичний збиток може перевищувати розрахунковий.'},
 en:{title:'Forex pip value and lot size calculator',value:'Pip value',size:'Lot size by risk',pair:'Currency pair',account:'Account currency',rate:'Exchange rate for conversion',lots:'Trade size in lots',balance:'Account balance',risk:'Risk limit, %',stop:'Stop distance in pips',pipStep:'Pip size',unit:'Base currency units',perPip:'Value of one pip',budget:'Loss limit',lotResult:'Lot size',loss:'Planned loss before costs',invalid:'Enter positive values and the exchange rate if required.',tooSmall:'The risk limit does not allow a position of 0.01 lots.',rateNote:'Enter the rate from your trading platform. It is not fetched automatically.',rule:'One standard lot is 100,000 units of the base currency. Pip value = units × pip size × conversion rate into the account currency. Position size uses the loss limit and stop distance, rounded down to a 0.01-lot increment.',example:'Example: EUR/USD, USD account, 0.1 lots = 1 USD per pip. With a 10,000 USD balance, 1% risk and a 50-pip stop, the loss limit is 100 USD and the position size is 0.20 lots before costs.',note:'Educational calculation. Commission, spread, slippage, leverage and margin requirements are excluded. Check the instrument specification for lot size and minimum increments. The actual loss may exceed the calculated amount.'}
} as const;

@Component({
 selector:'app-forex-lot',standalone:true,templateUrl:'./forex-lot.component.html',
 styleUrl:'./forex-lot.component.scss',changeDetection:ChangeDetectionStrategy.OnPush
})
export class ForexLotComponent {
 readonly lang=input.required<'ru'|'uk'|'en'>();

 readonly copy=computed(()=>COPY[this.lang()]);
 readonly pairs=PAIRS;readonly accounts=ACCOUNTS;
 readonly pair=signal<Pair>('EUR/USD');readonly account=signal<Account>('USD');
 readonly mode=signal<'value'|'size'>('value');
 readonly rate=signal<number>(0);readonly lots=signal(.1);
 readonly balance=signal(10_000);readonly risk=signal(1);readonly stop=signal(50);
 readonly kind=computed(()=>conversionKind(this.pair(),this.account()));
 readonly rateLabel=computed(()=>{
  const [base,quote]=this.pair().split('/');
  return this.kind()==='pair' ? '1 '+base+' = ? '+quote : '1 '+quote+' = ? '+this.account();
 });
 readonly step=computed(()=>pipSize(this.pair()));
 readonly pipResult=computed(()=>this.mode()==='value'?pipValue(this.pair(),this.account(),this.rate(),this.lots()):null);
 readonly lotResult=computed(()=>this.mode()==='size'?lotSize(this.pair(),this.account(),this.rate(),this.balance(),this.risk(),this.stop()):null);
 choosePair(value:string){if((PAIRS as readonly string[]).includes(value)){this.pair.set(value as Pair);this.rate.set(0);}}
 chooseAccount(value:string){if((ACCOUNTS as readonly string[]).includes(value)){this.account.set(value as Account);this.rate.set(0);}}
 number(value:string){return value.trim()===''?0:Number(value);}
 format(value:number,digits=2){return cachedNumberFormat(this.lang()==='ru'?'ru-RU':this.lang()==='uk'?'uk-UA':'en-US',{maximumFractionDigits:digits}).format(value);}
 money(value:number){return this.format(value, Math.abs(value)>0 && Math.abs(value)<.01?8:2)+' '+this.account();}
}
