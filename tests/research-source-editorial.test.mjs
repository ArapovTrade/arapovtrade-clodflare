import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
const pattern=/<a\b[^>]*href="https?:\/\/(?:www\.)?coinlore\.com[^"]*"[^>]*>CoinLore<\/a>/gi;
test('Every localized practical research article has exactly one source link at the introductory chart and no internal verification residue',()=>{
 let count=0;
 for(const type of ['applied','indicator']){
  const inv=JSON.parse(readFileSync(`tests/${type}-research-inventory.json`,'utf8'));
  for(const id of Object.keys(inv))for(const lang of ['ru','en','uk']){
   const file=join('src/app',`${type}-studies`,`${id}.${lang}.html`);
   const html=readFileSync(file,'utf8');
   const split=html.indexOf('<details');
   const links=[...html.matchAll(pattern)];
   assert.equal(links.length,1,file);
   assert.ok(links[0].index<split,file);
   assert.ok(links[0].index>html.indexOf('<img'),file);
   assert.match(links[0][0],/target="_blank"/);
   assert.doesNotMatch(html,/<span>(?:Данные: |Дані: |Data: |BTC\/USD · D1 · )?CoinLore<\/span>/,file);
   assert.doesNotMatch(html, /alt="(?:Дневные свечи BTC\/USD|Денні свічки BTC\/USD|Daily BTC\/USD candles), CoinLore"/,file);
   assert.doesNotMatch(html,/\b(?:7[ ,\u00a0]266|391[ ,\u00a0]266|14[ ,\u00a0]621)\s+(?:independent|независим|незалежн)/i,file);
   assert.doesNotMatch(html,/(?:весь протокол сохранён отдельно|увесь протокол збережено окремо|full protocol was saved separately|independent (?:comparisons|cross-checks)|независим[а-яё]+ (?:сравнен|сверк)|незалежн[а-яіїєґ]+ (?:порівнян|звір))/i,file);
   count++;
  }
 }
 assert.equal(count,135);
});
