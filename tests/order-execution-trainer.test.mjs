import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const exp={};
new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/article-trainers/orders/order-execution.model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exp);
const {executeOrder,TRAINING_BOOK}=exp;
function order(side,type,quantity,limitPrice,book=TRAINING_BOOK){return executeOrder(book,{side,type,quantity,limitPrice});}
const approximate=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
test('market buy consumes asks best first and computes weighted average and adverse slippage',()=>{const r=order('buy','market',8);assert.deepEqual(r.fills,[{price:10010,quantity:4},{price:10020,quantity:4}]);assert.equal(r.filled,8);assert.equal(r.remaining,0);assert.equal(r.averagePrice,10015);assert.equal(r.slippage,5);assert.equal(r.status,'filled');});
test('market sell consumes best bids first',()=>{const r=order('sell','market',8);assert.deepEqual(r.fills,[{price:9990,quantity:5},{price:9980,quantity:3}]);approximate(r.averagePrice,9986.25);approximate(r.slippage,3.75);assert.equal(r.bestPrice,9990);});
test('market orders exceeding depth do not rest, and each attempt is independent',()=>{for(const side of ['buy','sell']){const first=order(side,'market',24);assert.equal(first.filled,20);assert.equal(first.remaining,4);assert.equal(first.resting,0);assert.equal(first.status,'partial');assert.deepEqual(order(side,'market',24),first);}});
test('crossing buy limit fills at book prices until limit; remainder rests',()=>{const r=order('buy','limit',12,10020);assert.equal(r.filled,10);assert.equal(r.resting,2);assert.equal(r.remaining,2);assert.equal(r.averagePrice,10016);assert.equal(r.slippage,6);assert.equal(r.status,'partial');});
test('crossing sell limit respects minimum price',()=>{const r=order('sell','limit',12,9990);assert.equal(r.filled,5);assert.equal(r.resting,7);assert.equal(r.averagePrice,9990);assert.equal(r.status,'partial');});
test('marketable limits may execute at better prices and fill fully',()=>{const buy=order('buy','limit',2,10030),sell=order('sell','limit',2,9970);assert.equal(buy.averagePrice,10010);assert.equal(sell.averagePrice,9990);assert.equal(buy.resting,0);assert.equal(sell.resting,0);});
test('nonmarketable limits rest without falsely reporting prices or slippage',()=>{for(const [side,price] of [['buy',9990],['sell',10010]]){const r=order(side,'limit',8,price);assert.equal(r.filled,0);assert.equal(r.resting,8);assert.equal(r.averagePrice,null);assert.equal(r.slippage,null);assert.equal(r.status,'resting');}});
test('empty book has no execution: market cancels and limit rests',()=>{const b={asks:[],bids:[]};for(const side of ['buy','sell']){const m=order(side,'market',2,undefined,b),l=order(side,'limit',2,9990,b);assert.equal(m.status,'unfilled');assert.equal(m.remaining,2);assert.equal(m.resting,0);assert.equal(m.bestPrice,null);assert.equal(l.status,'resting');assert.equal(l.resting,2);}});
test('book inputs are not mutated and unsorted levels are correctly prioritized',()=>{const b={asks:[{price:102,quantity:2},{price:100,quantity:1}],bids:[]};assert.deepEqual(order('buy','market',2,undefined,b).fills,[{price:100,quantity:1},{price:102,quantity:1}]);assert.deepEqual(b.asks,[{price:102,quantity:2},{price:100,quantity:1}]);});
test('invalid quantities and prices are rejected',()=>{for(const q of [0,-1,1.5,Infinity])assert.throws(()=>order('buy','market',q),RangeError);for(const p of [undefined,0,-1,99.5,Infinity])assert.throws(()=>order('buy','limit',2,p),RangeError);});

test('all 120 combinations match per-unit reference and conserve uncrossed book',()=>{
 const total=rows=>rows.reduce((n,l)=>n+l.quantity,0);
 for(const side of ['buy','sell'])for(const type of ['market','limit'])for(const qty of [2,4,8,12,24])for(const price of [10010,10020,10030,9990,9980,9970]){
  const r=order(side,type,qty,price),opp=side==='buy'?'asks':'bids',own=side==='buy'?'bids':'asks';
  const units=TRAINING_BOOK[opp].flatMap(l=>Array(l.quantity).fill(l.price)).filter(p=>type==='market'||(side==='buy'?p<=price:p>=price)).slice(0,qty);
  assert.deepEqual(r.fills.flatMap(f=>Array(f.quantity).fill(f.price)),units);
  assert.equal(r.filled,units.length);assert.equal(r.remaining,qty-units.length);assert.equal(r.resting,type==='limit'?qty-units.length:0);
  assert.equal(r.limitPrice,type==='limit'?price:null);
  assert.equal(total(r.afterBook[opp]),total(TRAINING_BOOK[opp])-r.filled);
  assert.equal(total(r.afterBook[own]),total(TRAINING_BOOK[own])+r.resting);
  for(const l of TRAINING_BOOK[opp])assert.equal(r.afterBook[opp].find(n=>n.price===l.price)?.quantity??0,l.quantity-units.filter(p=>p===l.price).length);
  for(const p of new Set([...TRAINING_BOOK[own].map(l=>l.price),price]))assert.equal(r.afterBook[own].find(l=>l.price===p)?.quantity??0,(TRAINING_BOOK[own].find(l=>l.price===p)?.quantity??0)+(p===price?r.resting:0));
  const a=r.afterBook.asks[0],b=r.afterBook.bids[0];if(a&&b)assert.ok(a.price>b.price);
  for(const [i,l] of r.afterBook.asks.entries()){assert.ok(l.quantity>0);if(i)assert.ok(r.afterBook.asks[i-1].price<l.price);}
  for(const [i,l] of r.afterBook.bids.entries()){assert.ok(l.quantity>0);if(i)assert.ok(r.afterBook.bids[i-1].price>l.price);}
  if(units.length){const avg=units.reduce((a,b)=>a+b,0)/units.length;approximate(r.averagePrice,avg);approximate(r.slippage,side==='buy'?avg-TRAINING_BOOK.asks[0].price:TRAINING_BOOK.bids[0].price-avg);}
  else{assert.equal(r.averagePrice,null);assert.equal(r.slippage,null);}
 }
});
test('resting limit joins own side at selected price and alters spread',()=>{
 const r=order('buy','limit',8,10010);assert.deepEqual(r.afterBook.asks,[{price:10020,quantity:6},{price:10030,quantity:10}]);assert.deepEqual(r.afterBook.bids[0],{price:10010,quantity:4});
 const same=order('buy','limit',8,9990);assert.deepEqual(same.afterBook.bids[0],{price:9990,quantity:13});
 const empty=order('buy','market',24);assert.deepEqual(empty.afterBook.asks,[]);assert.deepEqual(empty.afterBook.bids,TRAINING_BOOK.bids);
});

test('sell 24 shows exact three-decimal weighted price and slippage for partial fill',()=>{
 const r=order('sell','market',24);
 assert.equal(r.filled,20);assert.equal(r.remaining,4);
 assert.equal(r.fills.reduce((sum,f)=>sum+f.price*f.quantity,0),199590);
 approximate(r.averagePrice,9979.5);approximate(r.slippage,10.5);
});
