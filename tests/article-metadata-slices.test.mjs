import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import {test} from 'node:test';
test('metadata slices and article sidebar regenerate exactly from the canonical catalog',()=>{
 execFileSync(process.execPath,['tools/build-article-metadata-slices.mjs','--check']);
 const files=readdirSync('src/app/servises/article-metadata').filter(x=>x.endsWith('.ts'));
 assert(files.length>=130);
 const links=files.map(f=>JSON.parse(readFileSync('src/app/servises/article-metadata/'+f,'utf8').split('export const article:artickle = ')[1].slice(0,-2)).linkUkr);
 assert.equal(new Set(links).size,files.length);
 assert(!readFileSync('src/app/servises/article-route-metadata.ts','utf8').includes("import('./articles.service')"));
});
