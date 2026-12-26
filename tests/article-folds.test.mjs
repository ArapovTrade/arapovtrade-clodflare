import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root='src/app';
const templates=fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.component.html')).map(e=>path.join(e.parentPath??e.path,e.name));
test('long articles retain native closed theory sections and separate end-of-article practice',()=>{
  let articles=0,sections=0;
  for(const file of templates){
    const html=fs.readFileSync(file,'utf8');
    if(!/<article\b[^>]*class="[^"]*\barticle-folded\b/.test(html))continue;
    articles++;
    const part=html.slice(html.indexOf('<article'),html.indexOf('</article>'));
    const cards=[...part.matchAll(/<details class="article-fold-section">\s*<summary><span class="article-fold-index" aria-hidden="true">(\d+)<\/span><h2\b[^>]*id="([^"]+)"/g)];
    assert.ok(cards.length>=3,file);
    assert.equal(cards.length,(part.match(/<details class="article-fold-section"/g)||[]).length,file);
    assert.equal(new Set(cards.map(x=>x[2])).size,cards.length,file);
    for(let i=0;i<cards.length;i++)assert.equal(Number(cards[i][1]),i+1,file);
    const final=cards.at(-1).index;
    const practice=part.indexOf('data-article-completion-practice');
    if(practice!==-1){assert.ok(practice>final,file);assert.ok(part.slice(final,practice).includes('</details>'),file)}
    sections+=cards.length;
  }
  assert.equal(articles,195);
  assert.equal(sections,1255);
});
test('full trainer has the same chart icon without a numbered theory heading',()=>{
 const html=fs.readFileSync(path.join(root,'article-trainers/article-trainer.component.html'),'utf8');
 assert.match(html,/<img class="at-icon" src="\/assets\/img\/content\/course-module-chart.svg"/);
 assert.match(html,/<div class="at-content"[^>]*>\s*<p class="at-context">/);
});
