import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const classes=['artickle-block_item','free-courses_item_img','free-courses_item_container','free-courses_item-title_block','free-courses_main-container_artickle-block','item-flex'];
const token=new RegExp('(^|[^a-zA-Z0-9_-])(?:'+classes.join('|')+')([^a-zA-Z0-9_-]|$)');
function* files(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())yield* files(p);else yield p;}}
test('catalogue card rules stay out of per-article styles and their matching classes remain local to listing templates',()=>{
 const css=[...files('src/app/styles/articles')].filter(p=>p.endsWith('.scss'));
 for(const p of css)assert.ok(!token.test(fs.readFileSync(p,'utf8')),p);
 const owners=[];
 for(const p of files('src/app')){
  if(!/\.(html|ts|json|js)$/.test(p)||p.endsWith('.spec.ts'))continue;
  if(token.test(fs.readFileSync(p,'utf8')))owners.push(p);
 }
 assert.equal(owners.length,6);
 for(const p of owners)assert.match(p,/(?:blog-homepage|book-page)\.component\.html$/);
});
