import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { auditHtmlBudget, HTML_LIMIT, HTML_WARNING } from '../tools/check-html-budget.mjs';
function fixture(t,entries){
 const root=mkdtempSync(join(tmpdir(),'html-budget-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 writeFileSync(join(root,'sitemap.xml'),'<urlset>'+entries.map(([p])=>'<url><loc>https://arapovtrade.com'+p+'</loc></url>').join('')+'</urlset>');
 for(const [p,bytes] of entries){if(bytes===null)continue; mkdirSync(join(root,p),{recursive:true});writeFileSync(join(root,p,'index.html'),Buffer.alloc(bytes,65))}
 return root;
}
test('reports exact uncompressed bytes, warns before the conservative limit and marks the cutoff',t=>{
 const r=auditHtmlBudget(fixture(t,[['/ru/',100],['/en/',HTML_WARNING],['/uk/',HTML_LIMIT]]));
 assert.equal(r.pages,3);assert.equal(r.largest.bytes,HTML_LIMIT);
 assert.deepEqual(r.warning.map(x=>x.bytes),[HTML_WARNING]);
 assert.deepEqual(r.overLimit.map(x=>x.bytes),[HTML_LIMIT]);
});
test('does not silently ignore a missing prerender or empty sitemap',t=>{
 assert.throws(()=>auditHtmlBudget(fixture(t,[['/ru/',null]])));
 assert.throws(()=>auditHtmlBudget(fixture(t,[])),/No sitemap/);
});
