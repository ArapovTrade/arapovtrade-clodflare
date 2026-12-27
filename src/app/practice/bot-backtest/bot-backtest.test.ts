import {portfolio,grid,DEFAULTS,type Result} from './bot-backtest.model';
import {coinloreCandles as data} from '../replay/coinlore-candles.data';
import {calculateIndicators,calculateCombinations,type LabCandle,type RuleSignal} from '../signal-lab/signal-lab.model';
const assert=(ok:unknown,msg:string)=>{if(!ok)throw Error(msg);};
const near=(x:number,y:number)=>Math.abs(x-y)<1e-6*Math.max(1,Math.abs(x),Math.abs(y));
let count=0;
function verify(a:Result,capital:number,fee:number){
 assert(near(a.final,capital+a.deals.reduce((t,d)=>t+d.pnl,0)),'reconciliation');
 assert(near(a.final,a.initial+a.profit),'profit');
 assert(a.fees>=0&&a.equity.every(e=>Number.isFinite(e.value)),'finite');
 assert(a.drawdown>=0&&a.deals.every(d=>d.end>=d.start&&d.notional>0&&d.entry>0&&d.exit>0),'chronology');
 const fees=a.deals.reduce((t,d)=>t+(d.notional+d.qty*d.exit)*fee/100,0);assert(near(a.fees,fees),'fees entry + exit');
 let peak=capital,dd=0;for(const e of a.equity){peak=Math.max(peak,e.value);dd=Math.max(dd,100*(peak-e.value)/peak);}
 assert(near(dd,a.drawdown),'drawdown');
 assert(a.deals.every((d,i)=>!i||d.start>=a.deals[i-1].end),'non-overlap');
 count++;
}
const defs=calculateIndicators(data),all={...defs,...calculateCombinations(data,defs)};
for(const [name,rule] of Object.entries(all)){
 for(const mode of ['long','reverse'] as const)for(const capital of [1000,5000,10000,50000])for(const fee of [0,.05,.1,.2,.5]){
  for(const allocation of [10,25,50,90]){
   const opt={...DEFAULTS,mode,capital,fee,allocation};const a=portfolio(data,rule.signals,opt);verify(a,capital,fee);
   assert(a.deals.every(d=>rule.signals.some(s=>s.i===d.start-1&&s.dir===d.dir)),'no future '+name);
   assert(a.deals.every(d=>d.entry===data[d.start][1]&&d.exit===data[d.end][d.reason==='end'?4:1]),'next open');
   assert(a.deals.every(d=>mode==='reverse'||d.dir===1),'long only');
  }
  for(const stake of [100,250,500,1000])for(const multiplier of [1.5,2,3])for(const maxSteps of [2,3,4,5]){
   const opt={...DEFAULTS,mode,capital,fee,stake,multiplier,maxSteps};const a=portfolio(data,rule.signals,opt,true);verify(a,capital,fee);
   assert(a.deals.every(d=>d.notional<=capital+Math.max(0,a.profit)+1e6),'finite stake');
   let balance=capital,required=stake,streak=0;
   for(const d of a.deals){assert(near(d.notional,required),'martingale step');assert(d.notional*(1+fee/100)<=balance+1e-6,'funding');balance+=d.pnl;if(d.pnl< -1e-9){streak++;required=stake*multiplier**streak;}else{streak=0;required=stake;}}
   assert((a.maxStreak??0)<=maxSteps+1,'max martingale step');
  }
 }
 // Prefix invariance before forced liquidation.
 const opt={...DEFAULTS,mode:'reverse'} as const;const full=portfolio(data,rule.signals,opt);
 const short=portfolio(data.slice(0,101),rule.signals,opt);
 assert(JSON.stringify(short.deals.filter(d=>d.reason!=='end'))===JSON.stringify(full.deals.filter(d=>d.end<101&&d.reason!=='end')),'prefix '+name);
 assert(JSON.stringify(full)===JSON.stringify(portfolio(data,rule.signals,opt)),'deterministic');
}
for(const capital of [1000,5000,10000,50000])for(const fee of [0,.05,.1,.2,.5])for(const stake of [100,250,500,1000])for(const spacing of [2,3,5,10])for(const maxBuys of [3,5,8,12])for(const take of [1,2,3,5]){
 const opt={...DEFAULTS,capital,fee,stake,spacing,maxBuys,take},a=grid(data,opt);verify(a,capital,fee);
 assert(a.equity.every(e=>e.value>=-1e-6),'cash grid');
 assert(a.deals.every(d=>(d.steps??0)<=maxBuys),'max buys');
 let balance=capital;
 for(const d of a.deals){assert(d.notional*(1+fee/100)<=balance+1e-6,'grid exposure');balance+=d.pnl;}
 const buys=a.marks.filter(m=>m.kind==='buy');assert(new Set(buys.map(m=>m.i)).size===buys.length,'max one buy each day');
}
const candles=(prices:number[][]):LabCandle[]=>prices.map(([o,c],i)=>[String(i),o,Math.max(o,c),Math.min(o,c),c,1]);
const gap=candles([[100,100],[100,100],[1000,1100],[1200,1300],[1400,1500]]);
const signals:RuleSignal[]=[{i:0,dir:-1},{i:2,dir:1}];
const exhaust=portfolio(gap,signals,{...DEFAULTS,capital:1000,allocation:90,mode:'reverse'});
verify(exhaust,1000,DEFAULTS.fee);assert(exhaust.stopped==='exhausted'&&exhaust.deals.length===1&&exhaust.final<0,'gap exhaust stops, preserves deficit');
const g=grid(candles([[100,95],[60,40],[30,50],[90,80],[80,80]]),{...DEFAULTS,capital:1000,stake:250,spacing:2,take:3});
verify(g,1000,DEFAULTS.fee);assert(g.marks.some(m=>m.kind==='buy'&&m.i===1&&m.price===60),'grid next open gap');
const one=portfolio(candles([[100,100],[110,120],[130,140]]),[{i:0,dir:1}],{...DEFAULTS,capital:1000,fee:1,allocation:50});verify(one,1000,1);
assert(near(one.final,1000+500*(140-110)/110-5-500*140/110*.01),'manual commission');
console.log(count+' portfolio/grid parameter combinations and synthetic gap/fee/prefix invariants PASS');
