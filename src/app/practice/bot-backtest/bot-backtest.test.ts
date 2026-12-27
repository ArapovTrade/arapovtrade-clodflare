import {AI_DECISIONS,AI_TRIALS} from '../ai-trading/ai-trading.data';
import {portfolio,grid,aiTradeSignals,DEFAULTS,type Result} from './bot-backtest.model';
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
assert(JSON.stringify(AI_DECISIONS)===JSON.stringify(AI_TRIALS.map(t=>[t.i,t.decision])),'frozen decision projection');
const aiSignals=aiTradeSignals(AI_DECISIONS);
assert(aiSignals.length===32&&aiSignals.filter(t=>t.dir===1).length===11,'11/21/15');
let aiCount=0;
for(const mode of ['long','reverse'] as const)for(const capital of [1000,5000,10000,50000])for(const fee of [0,.05,.1,.2,.5])for(const allocation of [10,25,50,90]){
 const opt={...DEFAULTS,mode,capital,fee,allocation},actual=portfolio(data,aiSignals,opt);verify(actual,capital,fee);
 // Independent reference account: reserve entry notional in a separate balance,
 // realise qty*price movement and commission on closing at next observed open.
 let free=capital,fees=0,opened:{side:number;qty:number;entry:number;notional:number}|null=null,cycles=0,wins=0,losses=0;
 const close=(price:number)=>{if(!opened)return;const p=opened,exitFee=p.qty*price*fee/100,net=p.side*p.qty*(price-p.entry)-p.notional*fee/100-exitFee;free+=p.notional+p.side*p.qty*(price-p.entry)-exitFee;fees+=exitFee;cycles++;if(net>1e-9)wins++;if(net< -1e-9)losses++;opened=null;};
 for(let i=0;i<data.length;i++){
  const [,o,,,c]=data[i],decision=AI_DECISIONS.find(d=>d[0]===i-1)?.[1];const side=decision==='BUY'?1:decision==='SELL'?-1:0;
  if(side){if(opened&&(opened as {side:number}).side!==side)close(o);if(!opened&&(side===1||mode==='reverse')){const notional=free*allocation/100,entryFee=notional*fee/100;free-=notional+entryFee;fees+=entryFee;opened={side,qty:notional/o,entry:o,notional};}}
  if(i===data.length-1)close(c);
  const p=opened as {side:number;qty:number;entry:number;notional:number}|null;
  const eq=free+(p?p.notional+p.side*p.qty*(c-p.entry):0);
  assert(near(eq,actual.equity[i].value),'AI independent mark-to-market '+i);
 }
 assert(near(free,actual.final)&&near(fees,actual.fees)&&cycles===actual.deals.length&&wins===actual.wins&&losses===actual.losses,'AI independent deal/fee totals');
 assert(actual.deals.every(d=>AI_DECISIONS.some(([i,decision])=>i===d.start-1&&(d.dir===1?decision==='BUY':decision==='SELL'))),'AI starts at next open after only Buy/Sell');
 assert(actual.deals.every(d=>d.reason==='end'||AI_DECISIONS.some(([i,decision])=>i===d.end-1&&(d.dir===1?decision==='SELL':decision==='BUY'))),'AI only opposite closes');
 aiCount++;
}
const defaultLong=portfolio(data,aiSignals,DEFAULTS),defaultReverse=portfolio(data,aiSignals,{...DEFAULTS,mode:'reverse'});
assert(near(defaultLong.final,10764.900000529307)&&defaultLong.deals.length===4&&defaultLong.wins===3,'frozen AI Long');
assert(near(defaultReverse.final,13648.392856215782)&&defaultReverse.deals.length===9&&defaultReverse.wins===6,'frozen AI reverse');
console.log(count+' portfolio/grid/AI parameter combinations and synthetic gap/fee/prefix invariants PASS; '+aiCount+' AI independent balances verified');

// Same actual funding rule in capped and unlimited modes. The unlimited mode
// must never stop at an artificial step count and must preserve refused funds.
let unlimitedCount=0;
for(const rule of Object.values(all))for(const mode of ['long','reverse'] as const)for(const capital of [1000,5000,10000,50000])for(const fee of [0,.05,.1,.2,.5])for(const stake of [100,250,500,1000])for(const multiplier of [1.5,2,3]){
 const opts={...DEFAULTS,mode,capital,fee,stake,multiplier,limitSteps:false};
 const a=portfolio(data,rule.signals,opts,true);verify(a,capital,fee);
 assert(a.stopped!=='limit','no artificial martingale limit');
 let balance=capital,required=stake,streak=0,maxStreak=0;
 for(const d of a.deals){assert(near(d.notional,required),'unlimited martingale stake');assert(d.notional*(1+fee/100)<=balance+1e-6,'real funding');balance+=d.pnl;if(d.pnl< -1e-9){streak++;maxStreak=Math.max(maxStreak,streak);required=stake*multiplier**streak;}else{streak=0;required=stake;}}
 assert(a.maxStreak===maxStreak,'actual max streak');
 if(a.stopped==='capital'){const f=a.fundingRefusals?.[0];assert(f&&f.required+f.fee>f.available&&near(f.available,a.final),'real refusal and preserved funds');assert(a.final>0,'capital refusal not exhaustion');}
 else assert(!a.fundingRefusals?.length,'no fabricated refusal');
 unlimitedCount++;
}
for(const capital of [1000,5000,10000,50000])for(const fee of [0,.05,.1,.2,.5])for(const stake of [100,250,500,1000])for(const spacing of [2,3,5,10])for(const take of [1,2,3,5]){
 const a=grid(data,{...DEFAULTS,capital,fee,stake,spacing,take,limitSteps:false});verify(a,capital,fee);
 assert(a.equity.every(e=>e.value>=-1e-6),'grid has no leverage');
 assert((a.fundingRefusals?.length??0)===a.blocked,'funding refusal count');
 assert(a.fundingRefusals?.every(f=>f.required+f.fee>f.available-1e-9),'grid real refusal');
 unlimitedCount++;
}

// Independent reference of 24x2 using marked notional reserved from cash,
// all 365 closes, and exact same fixed signals. Compare both cap modes.
let referenceCount=0;
for(const limitSteps of [true,false])for(const mode of ['long','reverse'] as const)for(const [name,def] of Object.entries(all)){
 const a=portfolio(data,def.signals,{...DEFAULTS,mode,limitSteps},true);
 let cash=10000,stakes=500,peak=10000,dd=0,fees=0,streak=0,stopped:string|null=null;
 let pos:{dir:number;qty:number;entry:number;notional:number}|null=null;
 let refusal:{i:number;required:number;fee:number;available:number}|null=null;
 const eq:number[]=[],deals:number[]=[];
 function close(price:number){if(!pos)return;const p=pos,gross=p.qty*(price-p.entry)*p.dir,exitFee=p.qty*price*.001,net=gross-p.notional*.001-exitFee;cash+=p.notional+gross-exitFee;fees+=exitFee;deals.push(net);if(net< -1e-9){streak++;stakes*=2;if(limitSteps&&streak>3)stopped='limit';}else{streak=0;stakes=500;}pos=null;if(cash<=0)stopped='exhausted';}
 for(let i=0;i<data.length;i++){const [,o,,,c]=data[i],s=def.signals.find(e=>e.i===i-1)?.dir;const mark=(p:number)=>cash+(pos?pos.notional+pos.qty*(p-pos.entry)*pos.dir:0);
  if(pos&&mark(o)<=0){close(o);stopped='exhausted';}
  if(s&&!stopped){if(pos&&(pos as {dir:number}).dir!==s)close(o);if(!pos&&!stopped&&(s===1||mode==='reverse')){const cost=stakes*.001;if(stakes+cost>cash+1e-9){stopped='capital';refusal={i,required:stakes,available:cash,fee:cost};}else{cash-=stakes+cost;fees+=cost;pos={dir:s,qty:stakes/o,entry:o,notional:stakes};}}}
  if(pos&&mark(c)<=0){close(c);stopped='exhausted';}if(i===data.length-1)close(c);
  const e=mark(c);eq.push(e);peak=Math.max(peak,e);dd=Math.max(dd,100*(peak-e)/peak);
 }
 assert(near(a.final,cash)&&near(a.drawdown,dd)&&near(a.fees,fees)&&a.deals.length===deals.length&&a.deals.every((x,i)=>near(x.pnl,deals[i]))&&a.equity.every((x,i)=>near(x.value,eq[i]))&&(a.stopped??null)===stopped,'independent martingale '+name+' '+mode);
 if(refusal){const r=refusal as {i:number;required:number;fee:number;available:number},f=a.fundingRefusals?.[0];assert(f&&f.i===r.i&&near(f.required,r.required)&&near(f.available,r.available)&&near(f.fee,r.fee),'independent refusal');}
 referenceCount++;
}

// Independent grid cash/quantity reference, exact 365 closes and default
// parameters both with and without an artificial purchase limit.
for(const limitSteps of [true,false]){
 const a=grid(data,{...DEFAULTS,limitSteps});
 let free=10000,orders:{price:number;qty:number}[]=[],anchor=0,peak=10000,dd=0,fees=0,block=false,maxUsed=0,maxBuys=0,blocked=0,pending='start',deals:number[]=[];
 const stake=500,commission=stake*.001,qty=()=>orders.reduce((t,o)=>t+o.qty,0),cost=()=>orders.length*stake,avg=()=>qty()?cost()/qty():0;
 for(let i=0;i<data.length;i++){const [,o,,,c]=data[i];
  if((pending==='start'&&!orders.length)||(pending==='add'&&orders.length)){
   if(stake+commission<=free+1e-9){free-=stake+commission;fees+=commission;if(!orders.length){anchor=o;block=false;}orders.push({price:o,qty:stake/o});maxUsed=Math.max(maxUsed,orders.length*(stake+commission));maxBuys=Math.max(maxBuys,orders.length);}
   else if(!block){block=true;blocked++;}
  }else if(pending==='exit'&&orders.length){const proceeds=qty()*o,exitFee=proceeds*.001;free+=proceeds-exitFee;fees+=exitFee;deals.push(proceeds-exitFee-orders.length*(stake+commission));orders=[];block=false;anchor=0;}
  pending='';
  if(i===data.length-1){if(orders.length){const proceeds=qty()*c,exitFee=proceeds*.001;free+=proceeds-exitFee;fees+=exitFee;deals.push(proceeds-exitFee-orders.length*(stake+commission));orders=[];}}
  else if(orders.length){if(c>=avg()*1.03)pending='exit';else if((!limitSteps||orders.length<8)&&!block&&c<=anchor*(.95**orders.length))pending='add';}
  else if(free>=stake+commission)pending='start';else if(!block){block=true;blocked++;}
  const e=free+qty()*c;peak=Math.max(peak,e);dd=Math.max(dd,100*(peak-e)/peak);assert(near(e,a.equity[i].value),'independent grid equity '+i);
 }
 assert(near(free,a.final)&&near(fees,a.fees)&&near(dd,a.drawdown)&&near(maxUsed,a.maxUsed!)&&maxBuys===a.maxSteps&&blocked===a.blocked&&deals.length===a.deals.length&&deals.every((d,i)=>near(d,a.deals[i].pnl)),'independent grid both modes');
 assert(near(a.final,limitSteps?9298.185287985425:9516.714042458269),'frozen grid defaults');
 referenceCount++;
}
const deniedGrid=grid(candles([[100,95],[95,80],[80,90]]),{...DEFAULTS,capital:1000,stake:1000,limitSteps:false});
assert(near(deniedGrid.final,1000)&&deniedGrid.blocked===1&&deniedGrid.fundingRefusals?.[0].available===1000,'grid insufficient purchase preserves cash');
console.log(unlimitedCount+' unlimited parameter combinations PASS; '+referenceCount+' independent capped/unlimited model comparisons PASS');
