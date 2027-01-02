// Discover current hashed runtime scripts from the locale shell, not hardcoded names.
// This runs only in the course document, which the learner opens on demand.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='public/assets/interactive-course/';
const manifest=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
for(const lang of ['ru','uk','en']){
 const path=dir+lang+'.html';
 const html=readFileSync(path,'utf8').replace(/\n?<link rel="preload" as="script" href="\.\/(?:course-start|runtime-[a-z]+)-[a-f0-9]+\.js">/g,'');
 const match=html.match(/<script defer src="([^"]+)" data-runtime="([^"]+)">/);assert.ok(match,lang);
 const files=[match[1],...match[2].split(',')];assert.equal(files.length,6);assert.equal(new Set(files).size,6);
 for(const file of files)assert.ok(readFileSync(dir+file).length);
 const links=files.map(file=>'<link rel="preload" as="script" href="'+file+'">').join('\n');
 const next=html.replace('</title>','</title>\n'+links);writeFileSync(path,next);manifest.locales[lang].shellBytes=Buffer.byteLength(next);
}
manifest.startup.parserRuntimePreload=true;
writeFileSync(dir+'course-manifest.json',JSON.stringify(manifest,null,2)+'\n');
