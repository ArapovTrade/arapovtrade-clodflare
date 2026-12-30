import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync('src/app/servises/cached-number-format.ts','utf8');
const output=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const exports={};new Function('exports',output)(exports);
const {cachedNumberFormat}=exports;
test('cached numeric formatting preserves Intl output, locale and rounding for every trainer option',()=>{
 const optionSets=[{maximumFractionDigits:0},{maximumFractionDigits:1},{maximumFractionDigits:2},{maximumFractionDigits:3},{maximumFractionDigits:6},{minimumFractionDigits:2,maximumFractionDigits:2},{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}];
 const values=[0,-0,NaN,Infinity,-Infinity,-0.000002,0.000005,123456789,-500.55,33.335,1.005,...Array.from({length:999},(_,i)=>Math.sin(i)*10**(i%8-3))];
 for(const locale of ['ru-RU','uk-UA','en-US'])for(const options of optionSets){
   const old=new Intl.NumberFormat(locale,options),next=cachedNumberFormat(locale,options);
   assert.equal(next,cachedNumberFormat(locale,options));
   for(const n of values)assert.equal(next.format(n),old.format(n));
 }
 // A later locale or a precision change cannot reuse the wrong formatter.
 assert.notEqual(cachedNumberFormat('ru-RU',{maximumFractionDigits:2}),cachedNumberFormat('en-US',{maximumFractionDigits:2}));
 assert.notEqual(cachedNumberFormat('ru-RU',{maximumFractionDigits:2}),cachedNumberFormat('ru-RU',{maximumFractionDigits:6}));
});
