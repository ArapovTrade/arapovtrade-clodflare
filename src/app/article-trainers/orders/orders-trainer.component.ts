import {cachedNumberFormat} from '../../servises/cached-number-format';
import { Component, Input } from '@angular/core';
import { executeOrder, TRAINING_BOOK, type ExecutionResult, type OrderSide, type OrderType } from './order-execution.model';
const copy = {
 ru:{book:'Стакан заявок',before:'До',after:'После',own:'Ваша заявка',empty:'Нет заявок',fills:'Исполнения',limitRule:'Покупка: не дороже лимита. Продажа: не дешевле лимита. Если есть встречные заявки по подходящей цене, исполнение начинается сразу.',slippageHint:'От первой лучшей встречной цены.',price:'Цена, USD',volume:'Объём',spread:'Спред',ask:'Заявки на продажу',bid:'Заявки на покупку',market:'Рыночная',limit:'Лимитная',type:'Тип заявки',quantity:'Количество',buy:'Купить',sell:'Продать',reset:'Сбросить',choosePrice:'Выберите цену в стакане',limitPrice:'Лимитная цена',filled:'Исполнено',remaining:'Не исполнено',resting:'Осталось в стакане',cancelled:'Неисполненный остаток',average:'Средняя цена',slippage:'Проскальзывание / ед.',statusFilled:'Заявка исполнена полностью',statusPartial:'Заявка исполнена частично',statusResting:'Лимитная заявка ожидает исполнения',statusUnfilled:'Нет встречных заявок',restingNote:'Неисполненная часть добавляется в стакан по лимитной цене; дальнейшее исполнение не моделируется.',marketNote:'Рыночная заявка использует доступный объём по лучшим ценам. Неисполненный остаток не остаётся в стакане.',hint:'Условный стакан, не реальные котировки. Каждая попытка начинается с исходного стакана; комиссия не учитывается.',filledAt:'Исполнено',none:'—'},
 uk:{book:'Стакан заявок',before:'До',after:'Після',own:'Ваша заявка',empty:'Немає заявок',fills:'Виконання',limitRule:'Купівля: не дорожче ліміту. Продаж: не дешевше ліміту. Якщо є зустрічні заявки за відповідною ціною, виконання починається відразу.',slippageHint:'Від першої найкращої зустрічної ціни.',price:'Ціна, USD',volume:'Обсяг',spread:'Спред',ask:'Заявки на продаж',bid:'Заявки на купівлю',market:'Ринкова',limit:'Лімітна',type:'Тип заявки',quantity:'Кількість',buy:'Купити',sell:'Продати',reset:'Скинути',choosePrice:'Оберіть ціну в стакані',limitPrice:'Лімітна ціна',filled:'Виконано',remaining:'Не виконано',resting:'Залишилося в стакані',cancelled:'Невиконаний залишок',average:'Середня ціна',slippage:'Прослизання / од.',statusFilled:'Заявку виконано повністю',statusPartial:'Заявку виконано частково',statusResting:'Лімітна заявка очікує виконання',statusUnfilled:'Немає зустрічних заявок',restingNote:'Невиконана частина додається до стакана за лімітною ціною; подальше виконання не моделюється.',marketNote:'Ринкова заявка використовує доступний обсяг за найкращими цінами. Невиконаний залишок не залишається в стакані.',hint:'Умовний стакан, не реальні котирування. Кожна спроба починається з початкового стакана; комісія не враховується.',filledAt:'Виконано',none:'—'},
 en:{book:'Order book',before:'Before',after:'After',own:'Your order',empty:'No orders',fills:'Fills',limitRule:'Buy: at or below the limit. Sell: at or above the limit. Matching orders execute immediately.',slippageHint:'From the initial best opposing quote.',price:'Price, USD',volume:'Quantity',spread:'Spread',ask:'Sell orders',bid:'Buy orders',market:'Market',limit:'Limit',type:'Order type',quantity:'Quantity',buy:'Buy',sell:'Sell',reset:'Reset',choosePrice:'Select a price in the order book',limitPrice:'Limit price',filled:'Filled',remaining:'Unfilled',resting:'Resting in book',cancelled:'Unfilled remainder',average:'Average price',slippage:'Slippage / unit',statusFilled:'Order fully filled',statusPartial:'Order partially filled',statusResting:'Limit order is resting',statusUnfilled:'No opposing orders',restingNote:'The unfilled quantity joins the book at the limit price; subsequent fills are not simulated.',marketNote:'Market orders consume available volume at the best prices. Unfilled quantity does not remain in the book.',hint:'Simulated order book, not real quotations. Each attempt starts from the original book; fees are excluded.',filledAt:'Filled',none:'—'}
} as const;
@Component({selector:'app-orders-trainer',standalone:true,templateUrl:'./orders-trainer.component.html',styleUrl:'./orders-trainer.component.scss'})
export class OrdersTrainerComponent {
 @Input({required:true}) lang!: 'ru'|'uk'|'en';
 readonly quantities=[2,4,8,12,24];
 snapshot:'before'|'after'='before';
 get book(){return this.snapshot==='after'&&this.result?this.result.afterBook:TRAINING_BOOK;}
 get asks(){return [...this.book.asks].reverse();}
 get bids(){return this.book.bids;}
 get spread(){const a=this.book.asks[0],b=this.book.bids[0];return a&&b?a.price-b.price:null;}
 type:OrderType='market';
 quantity=8;
 limitPrice=10010;
 result:ExecutionResult|null=null;
 get t(){return copy[this.lang]??copy.ru;}
 get status(){switch(this.result?.status){case 'filled':return this.t.statusFilled;case 'partial':return this.t.statusPartial;case 'resting':return this.t.statusResting;default:return this.t.statusUnfilled;}}
 get totalFilled(){return this.result?.fills.reduce((sum,f)=>sum+f.price*f.quantity,0)??0;}
 calculatedPrice(value:number|null){return value===null?this.t.none:cachedNumberFormat(this.lang==='uk'?'uk-UA':this.lang==='ru'?'ru-RU':'en-US',{minimumFractionDigits:2,maximumFractionDigits:3}).format(value/100);}
 price(value:number|null){return value===null?this.t.none:cachedNumberFormat(this.lang==='uk'?'uk-UA':this.lang==='ru'?'ru-RU':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);}
 setType(type:OrderType){this.type=type;this.result=null;this.snapshot='before';}
 setQuantity(quantity:number){this.quantity=quantity;this.result=null;this.snapshot='before';}
 selectPrice(price:number){this.type='limit';this.limitPrice=price;this.result=null;this.snapshot='before';}
 trade(side:OrderSide){this.result=executeOrder(TRAINING_BOOK,{side,type:this.type,quantity:this.quantity,limitPrice:this.limitPrice});this.snapshot='after';}
 fillAt(side:OrderSide,price:number){return this.snapshot==='before'&&this.result?.side===side?this.result.fills.find(fill=>fill.price===price)?.quantity??0:0;}
 restingAt(side:OrderSide,price:number){return this.snapshot==='after'&&this.result?.side===side&&this.result.limitPrice===price?this.result.resting:0;}
 reset(){this.type='market';this.quantity=8;this.limitPrice=10010;this.result=null;this.snapshot='before';}
}
