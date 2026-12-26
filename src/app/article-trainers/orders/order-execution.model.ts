export type OrderSide = 'buy'|'sell';
export type OrderType = 'market'|'limit';
export interface BookLevel { readonly price: number; readonly quantity: number; }
export interface OrderBook { readonly asks: readonly BookLevel[]; readonly bids: readonly BookLevel[]; }
export interface OrderFill { readonly price: number; readonly quantity: number; }
export interface SimulationRequest {
 readonly side: OrderSide; readonly type: OrderType; readonly quantity: number;
 /** Prices are integer cents to avoid floating point comparison error. */
 readonly limitPrice?: number;
}
export interface ExecutionResult {
 readonly side: OrderSide; readonly type: OrderType; readonly requested: number;
 readonly fills: readonly OrderFill[]; readonly filled: number; readonly remaining: number;
 readonly resting: number; readonly averagePrice: number|null; readonly bestPrice: number|null;
 /** Positive slippage is a worse execution price; units are cents per unit. */
 readonly slippage: number|null;
 readonly status: 'filled'|'partial'|'resting'|'unfilled';
}
export const TRAINING_BOOK: OrderBook = {
 asks:[{price:10010,quantity:4},{price:10020,quantity:6},{price:10030,quantity:10}],
 bids:[{price:9990,quantity:5},{price:9980,quantity:9},{price:9970,quantity:6}]
};
export function executeOrder(book:OrderBook,request:SimulationRequest):ExecutionResult {
 if(!Number.isSafeInteger(request.quantity)||request.quantity<=0)throw new RangeError('Invalid order quantity');
 if(request.type==='limit'&&(!Number.isSafeInteger(request.limitPrice)||request.limitPrice!<=0))throw new RangeError('Invalid limit price');
 const levels=[...(request.side==='buy'?book.asks:book.bids)].filter(l=>Number.isSafeInteger(l.price)&&l.price>0&&Number.isSafeInteger(l.quantity)&&l.quantity>0)
  .sort((a,b)=>request.side==='buy'?a.price-b.price:b.price-a.price);
 const bestPrice=levels[0]?.price??null;
 const fills:OrderFill[]=[];let remaining=request.quantity,cost=0;
 for(const level of levels){
  if(!remaining)break;
  if(request.type==='limit'&&(request.side==='buy'?level.price>request.limitPrice!:level.price<request.limitPrice!))break;
  const quantity=Math.min(remaining,level.quantity);fills.push({price:level.price,quantity});remaining-=quantity;cost+=level.price*quantity;
 }
 const filled=request.quantity-remaining,averagePrice=filled?cost/filled:null;
 const slippage=averagePrice!==null&&bestPrice!==null?(request.side==='buy'?averagePrice-bestPrice:bestPrice-averagePrice):null;
 const resting=request.type==='limit'?remaining:0;
 return {side:request.side,type:request.type,requested:request.quantity,fills,filled,remaining,resting,averagePrice,bestPrice,slippage,
 status:remaining===0?'filled':filled>0?'partial':resting>0?'resting':'unfilled'};
}
