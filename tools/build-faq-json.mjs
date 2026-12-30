import fs from 'node:fs';
import crypto from 'node:crypto';
const root='src/app/faq-explorer/',dir='public/assets/faq-index/';
const check=process.argv.includes('--check');
if(!check)fs.mkdirSync(dir,{recursive:true});
const refs={};
function write(file,text){if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==text)throw Error('Stale FAQ JSON '+file);}else fs.writeFileSync(file,text);}
for(const lang of ['ru','uk','en']){
 const source=fs.readFileSync(root+'faq-index.'+lang+'.ts','utf8');
 const entries=JSON.parse(source.match(/FAQ_INDEX: readonly FaqEntry\[\] = (\[[\s\S]*\]);/)[1]);
 const text=JSON.stringify(entries),hash=crypto.createHash('sha256').update(text).digest('hex').slice(0,12),file=lang+'-'+hash+'.json';
 refs[lang]='/assets/faq-index/'+file;write(dir+file,text);
}
write(root+'faq-index-assets.ts','// Generated from the authoritative FAQ index by tools/build-faq-json.mjs.\nexport const FAQ_INDEX_ASSETS='+JSON.stringify(refs)+' as const;\n');
// Older retained JS bundles refer to the exact hash of their FAQ index.
// Keep valid previous versions until their referencing bundles expire; never
// replace a content-addressed path or discard it automatically at build time.
for(const f of fs.readdirSync(dir)){
 const match=/^(ru|uk|en)-([a-f0-9]{12})\.json$/.exec(f);
 if(!match||crypto.createHash('sha256').update(fs.readFileSync(dir+f)).digest('hex').slice(0,12)!==match[2])throw Error('Invalid FAQ index asset '+f);
}
