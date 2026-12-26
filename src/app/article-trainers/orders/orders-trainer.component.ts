import { Component, Input } from '@angular/core';
import { executeOrder, TRAINING_BOOK, type ExecutionResult, type OrderSide, type OrderType } from './order-execution.model';
const copy = {
 ru:{book:'Стакан до исполнения',price:'Цена, USD',volume:'Объём',spread:'Спред',ask:'Заявки на продажу',bid:'Заявки на покупку',market:'Рыночная',limit:'Лимитная',type:'Тип заявки',quantity:'Количество',buy:'Купить',sell:'Продать',reset:'Сбросить',choosePrice:'Выберите цену в стакане',limitPrice:'Лимитная цена',filled:'Исполнено',remaining:'Не исполнено',resting:'Осталось в стакане',cancelled:'Неисполненный остаток',average:'Средняя цена',slippage:'Проскальзывание / ед.',statusFilled:'Заявка исполнена полностью',statusPartial:'Заявка исполнена частично',statusResting:'Лимитная заявка ожидает исполнения',statusUnfilled:'Нет встречных заявок',restingNote:'Неисполненная часть лимитной заявки остаётся в стакане.',marketNote:'Рыночная заявка использует доступный объём по лучшим ценам. Неисполненный остаток не остаётся в стакане.',hint:'Условный стакан, не реальные котировки. Каждая попытка независима; комиссия не учитывается.',filledAt:'Исполнено',none:'—'},
 uk:{book:'Стакан до виконання',price:'Ціна, USD',volume:'Обсяг',spread:'Спред',ask:'Заявки на продаж',bid:'Заявки на купівлю',market:'Ринкова',limit:'Лімітна',type:'Тип заявки',quantity:'Кількість',buy:'Купити',sell:'Продати',reset:'Скинути',choosePrice:'Оберіть ціну в стакані',limitPrice:'Лімітна ціна',filled:'Виконано',remaining:'Не виконано',resting:'Залишилося в стакані',cancelled:'Невиконаний залишок',average:'Середня ціна',slippage:'Прослизання / од.',statusFilled:'Заявку виконано повністю',statusPartial:'Заявку виконано частково',statusResting:'Лімітна заявка очікує виконання',statusUnfilled:'Немає зустрічних заявок',restingNote:'Невиконана частина лімітної заявки залишається в стакані.',marketNote:'Ринкова заявка використовує доступний обсяг за найкращими цінами. Невиконаний залишок не залишається в стакані.',hint:'Умовний стакан, не реальні котирування. Кожна спроба незалежна; комісія не враховується.',filledAt:'Виконано',none:'—'},
 en:{book:'Order book before execution',price:'Price, USD',volume:'Quantity',spread:'Spread',ask:'Sell orders',bid:'Buy orders',market:'Market',limit:'Limit',type:'Order type',quantity:'Quantity',buy:'Buy',sell:'Sell',reset:'Reset',choosePrice:'Select a price in the order book',limitPrice:'Limit price',filled:'Filled',remaining:'Unfilled',resting:'Resting in book',cancelled:'Unfilled remainder',average:'Average price',slippage:'Slippage / unit',statusFilled:'Order fully filled',statusPartial:'Order partially filled',statusResting:'Limit order is resting',statusUnfilled:'No opposing orders',restingNote:'The unfilled limit quantity remains resting in the book.',marketNote:'Market orders consume available volume at the best prices. Unfilled quantity does not remain in the book.',hint:'Simulated order book, not real quotations. Each attempt is independent; fees are excluded.',filledAt:'Filled',none:'—'}
} as const;
@Component({selector:'app-orders-trainer',standalone:true,templateUrl:'./orders-trainer.component.html',styleUrl:'./orders-trainer.component.scss'})
export class OrdersTrainerComponent {
 @Input({required:true}) lang!: 'ru'|'uk'|'en';
 readonly quantities=[2,4,8,12,24];
 readonly asks=[...TRAINING_BOOK.asks].reverse();
 readonly bids=TRAINING_BOOK.bids;
 readonly spread=TRAINING_BOOK.asks[0].price-TRAINING_BOOK.bids[0].price;
 type:OrderType='market';
 quantity=8;
 limitPrice=10010;
 result:ExecutionResult|null=null;
 get t(){return copy[this.lang]??copy.ru;}
 get status(){switch(this.result?.status){case 'filled':return this.t.statusFilled;case 'partial':return this.t.statusPartial;case 'resting':return this.t.statusResting;default:return this.t.statusUnfilled;}}
 price(value:number|null){return value===null?this.t.none:new Intl.NumberFormat(this.lang==='uk'?'uk-UA':this.lang==='ru'?'ru-RU':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);}
 setType(type:OrderType){this.type=type;this.result=null;}
 setQuantity(quantity:number){this.quantity=quantity;this.result=null;}
 selectPrice(price:number){this.type='limit';this.limitPrice=price;this.result=null;}
 trade(side:OrderSide){this.result=executeOrder(TRAINING_BOOK,{side,type:this.type,quantity:this.quantity,limitPrice:this.limitPrice});}
 fillAt(side:OrderSide,price:number){return this.result?.side===side?this.result.fills.find(fill=>fill.price===price)?.quantity??0:0;}
 reset(){this.type='market';this.quantity=8;this.limitPrice=10010;this.result=null;}
}
