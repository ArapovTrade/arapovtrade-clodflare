import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const compile=name=>ts.transpileModule(
 readFileSync(new URL('../src/app/deal-builder/'+name+'.ts',import.meta.url),'utf8'),
 {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}
).outputText;
const model={};
new Function('exports',compile('deal-builder.model'))(model);
const storage={};
new Function('exports','require',compile('deal-builder.storage'))(storage,name=>{
 assert.equal(name,'./deal-builder.model');return model;
});
const {initialProgress,restoreProgress}=model;
const {DEAL_STORAGE_KEY,readDealProgress,mergeDealProgress,writeDealProgress}=storage;

class MemoryStorage {
 records=new Map();
 blockRead=false;blockWrite=false;ignoreWrite=false;
 getItem(key){if(this.blockRead)throw new Error('blocked read');return this.records.get(key)??null;}
 setItem(key,value){if(this.blockWrite)throw new Error('blocked write');if(!this.ignoreWrite)this.records.set(key,value);}
}
const edit=(p,i,level,side='buy')=>({...p,index:i,plans:p.plans.map((x,j)=>j===i?{...x,step:2,side,level}:x)});
const save=(s,p,dirty)=>writeDealProgress(s,mergeDealProgress(p,readDealProgress(s),dirty,true),dirty,true);

test('two stale snapshots independently save their own scenes instead of overwriting the whole record',()=>{
 const a=edit(initialProgress(),0,103),b=edit(initialProgress(),1,97,'sell'),s=new MemoryStorage();
 // Regression reproduction: two old full-record writes lost A's scene.
 s.setItem(DEAL_STORAGE_KEY,JSON.stringify(a));s.setItem(DEAL_STORAGE_KEY,JSON.stringify(b));
 assert.equal(readDealProgress(s).plans[0].side,'');
 s.records.clear();
 save(s,a,new Set([0]));save(s,b,new Set([1]));
 assert.equal(readDealProgress(s).plans[0].level,103);
 assert.equal(readDealProgress(s).plans[1].level,97);
 assert.equal(JSON.parse(s.getItem(DEAL_STORAGE_KEY)).plans[0].level,103);
});
test('interleaving with a stale compatibility mirror cannot erase an independently saved scene',()=>{
 const a=edit(initialProgress(),0,103),b=edit(initialProgress(),1,97,'sell'),s=new MemoryStorage();
 let interleaved=false;
 const race={getItem:key=>s.getItem(key),setItem(key,value){
  if(key===DEAL_STORAGE_KEY&&!interleaved){interleaved=true;writeDealProgress(s,b,new Set([1]),true);}
  s.setItem(key,value);
 }};
 writeDealProgress(race,a,new Set([0]),true);
 assert.equal(JSON.parse(s.getItem(DEAL_STORAGE_KEY)).plans[1].side,'');
 assert.equal(readDealProgress(s).plans[0].level,103);
 assert.equal(readDealProgress(s).plans[1].level,97);
});
test('remote progress preserves the active partial edit, active index and failed-write dirty scenes',()=>{
 const active=edit(initialProgress(),0,null),remote=edit(initialProgress(),1,97,'sell');
 const merged=mergeDealProgress(active,remote,new Set(),true);
 assert.equal(merged.index,0);assert.equal(merged.plans[0],active.plans[0]);assert.equal(merged.plans[0].level,null);
 assert.equal(merged.plans[1].level,97);
 const dirty=new Set([2]),unfinished=edit(active,2,107);
 assert.equal(mergeDealProgress(unfinished,remote,dirty,false).plans[2].level,107);
});
test('blocked and ignored storage operations fail instead of claiming a successful save and can recover',()=>{
 const s=new MemoryStorage(),a=edit(initialProgress(),0,103);
 s.blockRead=true;assert.throws(()=>readDealProgress(s));s.blockRead=false;
 s.blockWrite=true;assert.throws(()=>writeDealProgress(s,a,new Set([0]),true));s.blockWrite=false;
 s.ignoreWrite=true;assert.throws(()=>writeDealProgress(s,a,new Set([0]),true));s.ignoreWrite=false;
 writeDealProgress(s,a,new Set([0]),true);assert.equal(readDealProgress(s).plans[0].level,103);
});
test('legacy five-scene records and completed market trades survive independent saves and stale mirrors',()=>{
 const s=new MemoryStorage(),legacy={...initialProgress(),version:1,index:4};
 legacy.plans=legacy.plans.map((p,i)=>({...p,side:'buy',step:2,level:100+i}));
 legacy.plans[0]={...legacy.plans[0],step:6,reason:0,stop:98,target:110,capital:10000,risk:1,reveal:1};
 s.setItem(DEAL_STORAGE_KEY,JSON.stringify(legacy));
 const migrated=readDealProgress(s);assert.deepEqual(migrated,restoreProgress(legacy));assert.equal(migrated.plans[0].legacyMarket,true);
 save(s,edit(migrated,4,108),new Set([4]));s.setItem(DEAL_STORAGE_KEY,JSON.stringify(legacy));
 assert.equal(readDealProgress(s).plans[4].level,108);assert.equal(readDealProgress(s).plans[0].legacyMarket,true);
 for(let i=1;i<4;i++)assert.equal(readDealProgress(s).plans[i].level,100+i);
});
