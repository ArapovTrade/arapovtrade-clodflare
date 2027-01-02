import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const dir='public/assets/interactive-course/';
const manifest=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
for(const lang of ['ru','uk','en'])test(lang+' discovers exactly its six existing startup scripts in the on-demand shell',()=>{
 const raw=readFileSync(dir+lang+'.html'),html=raw.toString();
 const match=html.match(/<script defer src="([^"]+)" data-runtime="([^"]+)">/);assert.ok(match);
 const expected=[match[1],...match[2].split(',')];assert.equal(expected.length,6);
 const links=[...html.matchAll(/<link rel="preload" as="script" href="([^"]+)">/g)].map(x=>x[1]);
 assert.deepEqual(links,expected);assert.equal(new Set(links).size,6);
 for(const file of links){assert.equal(manifest.locales[lang].references[file.replace('./','')],readFileSync(dir+file).length);assert.ok(file.includes('/runtime-'+lang+'-')||file.includes('/course-start-'));}
 assert.equal(manifest.locales[lang].shellBytes,raw.length);assert.equal(manifest.startup.parserRuntimePreload,true);
});
