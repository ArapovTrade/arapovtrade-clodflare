import fs from 'node:fs';
import ts from 'typescript';
const root='src/app/servises/',dir=root+'article-metadata/';
const cache=new Map();
function load(name){
 if(name==='@angular/core')return {Injectable:()=>x=>x};
 const file=name.replace(/^\.\//,'')+'.ts';
 if(cache.has(file))return cache.get(file);
 const code=ts.transpileModule(fs.readFileSync(root+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,experimentalDecorators:true}}).outputText;
 const exports={};cache.set(file,exports);new Function('exports','require',code)(exports,load);return exports;
}
const service=new (load('./articles.service').ArticlesService)(),entries=service.ukrArtickles;
const check=process.argv.includes('--check'),banner='// Generated from ArticlesService by tools/build-article-metadata-slices.mjs.\n';
if(!check)fs.mkdirSync(dir,{recursive:true});
function write(p,s){if(check){if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==s)throw new Error('Stale metadata slice '+p);}else fs.writeFileSync(p,s);}
for(const entry of entries){
 if(!/^[a-z0-9-]+$/.test(entry.linkUkr))throw Error('Invalid slug '+entry.linkUkr);
 write(dir+entry.linkUkr+'.ts',banner+"import type {artickle} from '../articles.service';\nexport const article:artickle = "+JSON.stringify(entry)+";\n");
}
const loaders=entries.map(x=>JSON.stringify(x.linkUkr)+":()=>import('./article-metadata/"+x.linkUkr+"').then(m=>m.article)");
write(root+'article-metadata-loaders.ts',banner+"import type {artickle} from './articles.service';\nexport const articleMetadataLoaders:Record<string,()=>Promise<artickle>>={\n"+loaders.join(',\n')+"\n};\n");
const fields=['id','linkUkr','titleUkr','titleRus','titleEn','imgUkr','imgUk','imgEn','cardImage','groupsUkr','groupsRus','groupsEng'];
const sidebar=entries.map(x=>Object.fromEntries(fields.filter(k=>x[k]!==undefined).map(k=>[k,x[k]])));
write(root+'article-sidebar.data.ts',banner+"import type {SidebarArticle} from './article-sidebar.service';\nexport const sidebarArticles:SidebarArticle[]="+JSON.stringify(sidebar)+";\nexport const sidebarPopular="+JSON.stringify(service.getRandomUkArticles())+";\n");
const expected=new Set(entries.map(e=>e.linkUkr+'.ts'));for(const f of fs.readdirSync(dir)){if(f.endsWith('.ts')&&!expected.has(f))throw Error('Unexpected metadata slice '+f);}
console.log('Article metadata slices:',entries.length);
