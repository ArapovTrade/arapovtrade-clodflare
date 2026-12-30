// Search every published library page, not just the editorial FAQ answers.
// Run AFTER Angular prerender. No API requests or large initial-route bundle.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parse} from 'parse5';
import ts from 'typescript';
import {gzipSync} from 'node:zlib';
const root=fileURLToPath(new URL('../',import.meta.url));
const exports={};
new Function('exports',ts.transpileModule(readFileSync(join(root,'src/app/faq-explorer/faq-search.model.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {searchTokens}=exports;
const langs=['ru','uk','en'];
const excluded=new Set(['script','style','svg','nav','aside','footer','template','noscript','button','input','select','option']);
const walk=node=>[node,...(node.childNodes??[]).flatMap(walk)];
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value;
const text=n=>n.nodeName==='#text'?n.value:(n.childNodes??[]).map(text).join(' ');
const normalize=s=>s.replace(/\s+/g,' ').trim();
function irrelevant(n){return excluded.has(n.tagName)||/(?:^|\s)(?:source-catalog|article-source-list|related-articles|next-page-block|faq-source|research-related)(?:\s|$)/.test(attr(n,'class')??'');}
function content(n){if(irrelevant(n))return '';if(n.nodeName==='#text')return n.value;return (n.childNodes??[]).map(content).join(' ');}
function headings(n){if(irrelevant(n))return [];if(n.tagName==='h2'||n.tagName==='h3'||n.tagName==='h4')return [normalize(text(n))];return (n.childNodes??[]).flatMap(headings);}
function jsonArray(file,name){const source=readFileSync(join(root,file),'utf8');const start=source.indexOf('[',source.indexOf(' = ',source.indexOf('export const '+name)));const end=source.indexOf('\n]',start);if(start<0||end<0)throw Error('Cannot parse '+name);return JSON.parse(source.slice(start,end+2));}
const routes=jsonArray('src/app/learning/learning-routes.data.ts','learningRoutes');
const research=jsonArray('src/app/learning/research-learning.data.ts','researchLearningTopics');
const categoriesByRoute=new Map(routes.map(r=>[r.id,r.faq.replace(/^trading-faq-/, '')]));
const memberships=new Map();
function add(slug,c){if(!slug||!c)return;let a=memberships.get(slug);if(!a){a=new Set();memberships.set(slug,a);}a.add(c);}
for(const r of routes){for(const module of r.modules){for(const token of module.tokens){if(!token.startsWith('#'))add(token.split('@')[0],categoriesByRoute.get(r.id));}}}
for(const item of research){for(const route of item.routes)add(item.slug,categoriesByRoute.get(route));}
const groups={
 'Объемный анализ рынка':['volume-wyckoff-smc'],'Объёмный анализ рынка':['volume-wyckoff-smc'],'Концепция Смарт Мани':['volume-wyckoff-smc'],
 'Трейдинг для начинающих':['getting-started','financial-markets'],'Психология трейдинга':['risk-psychology'],'Словарь трейдера':['financial-markets','getting-started'],
 'Технический анализ':['chart-analysis','indicators'],'Фундаментальный анализ':['financial-markets'],'Криптовалюта':['crypto-mechanics','bitcoin-altcoins']
};
const source=ts.createSourceFile('articles.service.ts',readFileSync(join(root,'src/app/servises/articles.service.ts'),'utf8'),ts.ScriptTarget.Latest,true);
const property=(node,key)=>node.properties?.find(p=>ts.isPropertyAssignment(p)&&p.name.getText(source).replace(/^["']|["']$/g,'')===key)?.initializer;
const researchSet=new Set(research.map(x=>x.slug));
for(const slug of ['freeeducation','trading-practice','trading-strategies'])for(const c of new Set(categoriesByRoute.values()))add(slug,c);
for(const c of ['getting-started','chart-analysis','volume-wyckoff-smc'])add('arapov-tradingview-ideas-6-years',c);
function scan(node){if(ts.isObjectLiteralExpression(node)){const slug=property(node,'linkUkr'),group=property(node,'groupsRus');if(slug&&ts.isStringLiteral(slug)&&group&&ts.isArrayLiteralExpression(group))for(const elem of group.elements)if(ts.isStringLiteral(elem))for(const c of groups[elem.text]??[])add(slug.text,c);}ts.forEachChild(node,scan)}scan(source);
export function parseLibraryPage(raw,slug){const doc=parse(raw),all=walk(doc),main=all.find(n=>n.tagName==='main');if(!main)throw Error('No main: '+slug);const h=walk(main).find(n=>n.tagName==='h1'),fallback=all.find(n=>n.tagName==='title');const title=normalize(text(h??fallback??{childNodes:[]}));if(!title)throw Error('No title: '+slug);const description=attr(all.find(n=>n.tagName==='meta'&&attr(n,'name')==='description')??{},'content')??'';const article=walk(main).find(n=>n.tagName==='article')??main;
 const lists=[...new Set(headings(article).filter(Boolean))];const body=searchTokens(content(article)).filter(t=>t.length>=3&&!/^\d{4,}$/.test(t)).join(' ');const categories=[...(memberships.get(slug)??[])].sort();
 return {slug,title,description,headings:lists.join(' · '),body,categories,study:researchSet.has(slug)};
}
export function buildLibrarySearch(browser){const sitemap=readFileSync(join(browser,'sitemap.xml'),'utf8'),index=Object.fromEntries(langs.map(l=>[l,[]]));const seen=new Set();
 for(const [,loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)){const m=new URL(loc).pathname.match(/^\/(ru|uk|en)\/freestudying\/([^/]+)$/);if(!m||m[2]==='trading-faq')continue;const [,lang,slug]=m;const key=lang+'/'+slug;if(seen.has(key))throw Error('Duplicate '+key);seen.add(key);const file=join(browser,lang,'freestudying',slug,'index.html');if(!existsSync(file))throw Error('Missing prerender '+key);index[lang].push(parseLibraryPage(readFileSync(file,'utf8'),slug));}
 const count=index.ru.length;if(!count||langs.some(l=>index[l].length!==count))throw Error('Incomplete localized search index');for(const lang of langs){const keys=new Set(index[lang].map(e=>e.slug));if([...researchSet].some(x=>!keys.has(x)))throw Error('Missing research article in '+lang);index[lang].sort((a,b)=>a.slug.localeCompare(b.slug));}
 return index;
}
// Keep the vocabulary in JS lexical order, identical to searchTokens/lowerBound.
export function packLibraryIndex(articles){
 const dictionary=[...new Set(articles.flatMap(entry=>entry.body?entry.body.split(' '):[]))].sort();
 const index=new Map(dictionary.map((word,i)=>[word,i]));
 return {version:2,dictionary,articles:articles.map(entry=>{
  let last=0;
  const body=entry.body?entry.body.split(' ').map((word,i)=>{
   const at=index.get(word);
   if(at===undefined||(i>0&&at<=last))throw Error('Unsorted body tokens: '+entry.slug);
   const delta=at-last;last=at;return delta.toString(36);
  }).join(' '):'';
  return {...entry,body};
 })};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const arg=process.argv.find(x=>x.startsWith('--browser-dir='));const browser=arg?resolve(arg.slice(14)):join(root,'dist/project-arapov/browser');const index=buildLibrarySearch(browser);const out=join(browser,'assets','library-search');mkdirSync(join(out,'v2'),{recursive:true});
 for(const lang of langs){
  // Preserve v1 for older retained bundles; current search requests only v2.
  const data=JSON.stringify({version:1,articles:index[lang]});
  const packed=JSON.stringify(packLibraryIndex(index[lang]));
  writeFileSync(join(out,lang+'.json'),data);writeFileSync(join(out,'v2',lang+'.json'),packed);
  console.log(lang,index[lang].length,'pages',index[lang].filter(x=>x.study).length,'studies',Buffer.byteLength(data),'→',Buffer.byteLength(packed),'bytes',gzipSync(data).length,'→',gzipSync(packed).length,'gzip');
 }
}
