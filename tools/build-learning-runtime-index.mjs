import fs from 'node:fs';
import ts from 'typescript';
const root='src/app/learning/';
const cache=new Map();
function load(name){
 const file=name.replace(/^\.\//,'')+'.ts';
 if(cache.has(file))return cache.get(file);
 const code=ts.transpileModule(fs.readFileSync(root+file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const out={};cache.set(file,out);new Function('exports','require',code)(out,load);return out;
}
const learning=load('./learning-routes.data'),research=load('./research-learning.data');
const routes=learning.learningRoutes.map(r=>({id:r.id,modules:r.modules.map(m=>({tokens:m.tokens,...(m.optional?{optional:true}:{})}))}));
const topics=research.researchLearningTopics.map(t=>({slug:t.slug,routes:t.routes}));
const ordered=Object.fromEntries(routes.map(r=>[r.id,research.researchForRoute(r.id).map(t=>({slug:t.slug}))]));
const source='// Generated from canonical learning and research data. Do not edit.\n'+
"import {allRouteTokens,unitKey,type TokenRoute} from './learning-route-keys';\n"+
"export {unitKey,unitTarget,routeTokens,allRouteTokens} from './learning-route-keys';\n"+
'export const learningRoutes:readonly TokenRoute[]='+JSON.stringify(routes)+';\n'+
'export const researchLearningTopics:readonly {slug:string;routes:readonly string[]}[]='+JSON.stringify(topics)+';\n'+
'const byRoute:Record<string,readonly {slug:string}[]>='+JSON.stringify(ordered)+';\n'+
'export function researchForRoute(id:string):readonly {slug:string}[]{return Object.hasOwn(byRoute,id)?byRoute[id]:[];}\n'+
'export const learningUnitIds=new Set(learningRoutes.flatMap(allRouteTokens).map(unitKey));\n'+
"export const articleUnitSlugs=new Set([...learningUnitIds].filter(x=>x.startsWith('article:')).map(x=>x.slice(8)));\n"+
'export const courseChapterIds=new Set<string>('+JSON.stringify([...learning.courseChapterIds])+');\n'+
'export const researchTopicSlugs:ReadonlySet<string>=new Set(researchLearningTopics.map(t=>t.slug));\n';
const file=root+'learning-runtime-index.data.ts';
if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==source)throw Error('Stale runtime learning index');}else fs.writeFileSync(file,source);
console.log('Learning runtime index',routes.length,'routes',topics.length,'studies',Buffer.byteLength(source),'bytes');
