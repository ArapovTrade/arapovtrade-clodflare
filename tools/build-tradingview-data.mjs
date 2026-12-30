import fs from 'node:fs';
import crypto from 'node:crypto';
import ts from 'typescript';
const root='src/app/tradingview/',dir='public/assets/tv/data/';
const check=process.argv.includes('--check');
if(!check)fs.mkdirSync(dir,{recursive:true});
const paths={};
for(const key of ['publications','ru','uk','en']){
 const src=fs.readFileSync(root+key+'.ts','utf8');
 const out=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};new Function('exports',out)(exports);
 const data=JSON.stringify(exports.default??exports.publications);
 const hash=crypto.createHash('sha256').update(data).digest('hex').slice(0,12),filename=key+'-'+hash+'.json',file=dir+filename;
 if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==data)throw Error('Stale archive data '+file);}else fs.writeFileSync(file,data);
 paths[key]='/assets/tv/data/'+filename;
}
const manifest="// Generated from the canonical TradingView publications and editions.\nexport const archiveAssets="+JSON.stringify(paths)+" as const;\n";
const file=root+'archive-assets.ts';if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==manifest)throw Error('Stale archive asset manifest');}
else fs.writeFileSync(file,manifest);
// Retained JS can still request the previous immutable JSON editions.
for(const f of fs.readdirSync(dir)){const match=/^(?:publications|ru|uk|en)-([a-f0-9]{12})\.json$/.exec(f);if(!match||crypto.createHash('sha256').update(fs.readFileSync(dir+f)).digest('hex').slice(0,12)!==match[1])throw Error('Invalid archive data '+f);}
