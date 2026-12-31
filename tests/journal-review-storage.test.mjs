import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
const exports={};
new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/practice/trade-journal/journal-review-storage.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {JOURNAL_REVIEW_PREFIX:P,readJournalReviews,updateJournalReview}=exports;
class Store{
 data=new Map();reads=0;scans=0;
 get length(){return this.data.size}
 key(i){this.scans++;return [...this.data.keys()][i]??null;}
 getItem(k){this.reads++;return this.data.get(k)??null;}
}
test('incremental review changes exactly match a full refresh with one read and zero enumeration',()=>{
 const s=new Store();
 for(let i=0;i<1200;i++)s.data.set('unrelated:'+i,'1');
 for(let i=0;i<200;i++)s.data.set(P+'series:'+i,JSON.stringify({status:'followed',note:'trade '+i}));
 let all=readJournalReviews(s);assert.equal(Object.keys(all).length,200);assert.equal(s.scans,1400);assert.equal(s.reads,200);
 for(const [id,value] of [['series:3',{status:'violation',note:'new'}],['series:199',null],['series:201',{status:'unreviewed',note:'x'.repeat(1100)}],['series:4',{status:'invalid',note:'bad'}]]){
  const key=P+id;
  if(value===null)s.data.delete(key);else s.data.set(key,JSON.stringify(value));
  s.reads=s.scans=0;all=updateJournalReview(s,key,all);assert.equal(s.reads,1);assert.equal(s.scans,0);
  assert.deepEqual(all,readJournalReviews(s));
 }
 const original=all;s.reads=s.scans=0;assert.equal(updateJournalReview(s,P+'series:3',all),original);assert.equal(s.scans,0);assert.equal(s.reads,1);
});
test('malformed and removed review keys never discard unrelated reviews',()=>{
 const s=new Store(),valid={status:'followed',note:'kept'};
 s.data.set(P+'a',JSON.stringify(valid));s.data.set(P+'b','{malformed');
 let all={a:valid,b:{status:'unreviewed',note:'old'}};
 all=updateJournalReview(s,P+'b',all);assert.deepEqual(all,{a:valid});
 assert.equal(updateJournalReview(s,'other',all),all);
 assert.equal(updateJournalReview(s,P+'b',all),all);
});
