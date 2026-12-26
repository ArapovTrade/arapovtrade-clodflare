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
 readonly resting: number; readonly limitPrice: number|null; readonly afterBook: OrderBook; readonly averagePrice: number|null; readonly bestPrice: number|null;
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
 const normalize=(rows:readonly BookLevel[],ascending:boolean)=>{
  const grouped=new Map<number,number>();
  for(const l of rows)if(Number.isSafeInteger(l.price)&&l.price>0&&Number.isSafeInteger(l.quantity)&&l.quantity>0)grouped.set(l.price,(grouped.get(l.price)??0)+l.quantity);
  return Array.from(grouped,([price,quantity])=>({price,quantity})).sort((a,b)=>ascending?a.price-b.price:b.price-a.price);
 };
 const asks=normalize(book.asks,true),bids=normalize(book.bids,false);
 const levels=request.side==='buy'?asks:bids;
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
 const limitPrice=request.type==='limit'?request.limitPrice!:null;
 const consume=(rows:readonly BookLevel[])=>rows.map(l=>({price:l.price,quantity:l.quantity-(fills.find(f=>f.price===l.price)?.quantity??0)})).filter(l=>l.quantity>0);
 const rest=(rows:readonly BookLevel[],ascending:boolean)=>normalize(resting&&limitPrice!==null?[...rows,{price:limitPrice,quantity:resting}]:rows,ascending);
 const afterBook:OrderBook=request.side==='buy'?{asks:consume(asks),bids:rest(bids,false)}:{asks:rest(asks,true),bids:consume(bids)};
 return {side:request.side,type:request.type,requested:request.quantity,fills,filled,remaining,resting,limitPrice,afterBook,averagePrice,bestPrice,slippage,
 status:remaining===0?'filled':filled>0?'partial':resting>0?'resting':'unfilled'};
}
