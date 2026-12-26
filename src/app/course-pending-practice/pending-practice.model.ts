export const orders=['limit','stop','stopLimit'] as const;
export type PendingOrder=typeof orders[number];
export const limitPrice=98,trigger=102,cap=103,quantity=1;
export const scenarios=[
 {id:'A',quotes:[100,101,105,104,103,100,98]},
 {id:'B',quotes:[100,101,105,106,104,107,108]}
] as const;
export interface PendingState{
 readonly status:'waitingLimit'|'waitingTrigger'|'activatedLimit'|'executed';
 readonly activationStep:number|null;readonly activationPrice:number|null;
 readonly fillStep:number|null;readonly fillPrice:number|null;
}
/** Discrete displayed Ask quotes, no interpolation across gaps; one unit of
 * liquidity is available at each quote. Buy Stop becomes a market order;
 * Buy Stop Limit becomes a limit order at cap once the trigger is observed. */
export function pendingState(order:PendingOrder,quotes:readonly number[],through:number):PendingState{
 let status:PendingState['status']=order==='limit'?'waitingLimit':'waitingTrigger';
 let activationStep:number|null=null,activationPrice:number|null=null,fillStep:number|null=null,fillPrice:number|null=null;
 for(let i=0;i<=Math.min(through,quotes.length-1);i++){
  const ask=quotes[i];if(!Number.isFinite(ask)||ask<=0)throw new RangeError('Invalid Ask quote');
  if(status==='waitingTrigger'&&ask>=trigger){activationStep=i;activationPrice=ask;status=order==='stop'?'executed':'activatedLimit';}
  if(status==='waitingLimit'&&ask<=limitPrice||status==='activatedLimit'&&ask<=cap)status='executed';
  if(status==='executed'){fillStep=i;fillPrice=ask;break;}
 }
 return {status,activationStep,activationPrice,fillStep,fillPrice};
}
export const chart={left:12,right:304,top:12,bottom:152,min:96,max:110} as const;
export const ticks=[96,100,104,108] as const;
export function xAt(index:number){return chart.left+(chart.right-chart.left)*index/(scenarios[0].quotes.length-1);}
export function yAt(price:number){return chart.bottom-(price-chart.min)*(chart.bottom-chart.top)/(chart.max-chart.min);}
export function quotePath(quotes:readonly number[],through:number){return quotes.slice(0,through+1).map((ask,i)=>xAt(i)+','+yAt(ask)).join(' ');}
