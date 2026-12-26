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
