export const INITIAL_BALANCE=1000;
export const ENTRY=100;
export const PRICE_PRESETS=[95,100,105] as const;
export type PricePreset=typeof PRICE_PRESETS[number];
export type Stage='ready'|'open'|'closed';
export interface DemoAccount {
 readonly stage:Stage;
 readonly price:PricePreset;
 readonly balance:number;
 readonly realized:number;
}
export function createAccount():DemoAccount{return {stage:'ready',price:ENTRY,balance:INITIAL_BALANCE,realized:0};}
export function openLong(account:DemoAccount):DemoAccount{
 return account.stage==='ready'?{...account,stage:'open',price:ENTRY}:account;
}
export function movePrice(account:DemoAccount,price:PricePreset):DemoAccount{
 return account.stage==='open'&&PRICE_PRESETS.includes(price)?{...account,price}:account;
}
export function floatingResult(account:DemoAccount):number{
 return account.stage==='open'?account.price-ENTRY:0;
}
export function equity(account:DemoAccount):number{return account.balance+floatingResult(account);}
export function closePosition(account:DemoAccount):DemoAccount{
 if(account.stage!=='open')return account;
 const realized=floatingResult(account);
 return {...account,stage:'closed',balance:account.balance+realized,realized};
}
