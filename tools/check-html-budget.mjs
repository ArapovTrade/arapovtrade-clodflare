// Googlebot processes the first 2 MB of uncompressed HTML:
// https://developers.google.com/search/blog/2026/03/crawler-blog-post
// Fail before deploying a sitemap page that could lose indexable content.
import { readFileSync, statSync } from 'node:fs';
import { resolve, join, relative, isAbsolute, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export const HTML_LIMIT = 2_000_000;
export const HTML_WARNING = 1_600_000;

export function auditHtmlBudget(directory) {
 const root=resolve(directory);
 const sitemap=readFileSync(join(root,'sitemap.xml'),'utf8');
 const urls=[...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m=>m[1]);
 if(!urls.length)throw new Error('No sitemap URLs to check');
 const seen=new Set();
 const rows=urls.map(value=>{
  const url=new URL(value);
  if(url.origin!=='https://arapovtrade.com'||url.search||url.hash)throw new Error('Unexpected sitemap URL: '+value);
  const pathname=decodeURIComponent(url.pathname);
  const file=resolve(root,'.'+pathname,'index.html');
  const rel=relative(root,file);
  if(rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||seen.has(file))throw new Error('Invalid or duplicate sitemap page: '+value);
  seen.add(file);
  const stat=statSync(file);
  if(!stat.isFile()||stat.size===0)throw new Error('Invalid prerendered page: '+value);
  return {url:value,bytes:stat.size};
 }).sort((a,b)=>b.bytes-a.bytes);
 return {pages:rows.length,largest:rows[0],warning:rows.filter(x=>x.bytes>=HTML_WARNING&&x.bytes<HTML_LIMIT),overLimit:rows.filter(x=>x.bytes>=HTML_LIMIT)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const result=auditHtmlBudget(process.argv[2]??'dist/project-arapov/browser');
 console.log('HTML size check (uncompressed):',JSON.stringify(result,null,2));
 if(result.overLimit.length)throw new Error('Googlebot HTML budget exceeded: review the listed pages before deployment');
}
