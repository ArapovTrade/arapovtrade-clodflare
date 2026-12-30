import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):[join(dir,e.name)]);}
test('all localized navigation headers expose the global search beside the language control; theme service does not exist',()=>{
 assert(!existsSync(join(root,'src/app/servises/themeserv.service.ts')));
 const source=files(join(root,'src')).filter(f=>/\.(html|ts|scss|css)$/.test(f));let links=0;
 for(const file of source){const text=readFileSync(file,'utf8');assert(!/\bThemeservService\b|\bthemeSubscription\b|\btoggleTheme\b|\bisDark\b|\.dark-theme-main-cont|\.course-theme-dark|\[class\.dark\]/.test(text),file);
  if(file.endsWith('.html'))for(const m of text.matchAll(/<a class="library-search-link"[^>]*>/g)){assert(/href="\/(?:ru|uk|en)\/freestudying\/trading-faq#library-search"/.test(m[0]),file);assert(/aria-label="[^\"]+"/.test(m[0]),file);links++;}
 }
 assert.equal(links,24);
 assert(readFileSync(join(root,'src/app/faq-explorer/faq-explorer.component.html'),'utf8').includes('id="library-search"'));
});
