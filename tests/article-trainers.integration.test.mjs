import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('src/app');
const locations = {ru:'ru-module/ru-home/ru-blog',uk:'uk-module/uk-home/ukblog',en:'en-module/en-home/eu-blog'};
const families = [['thirteen','leverage','topic-04'],['thirty-four','orders','topic-04'],['thirty-nine','deposit','topic-05']];
test('three article-local trainers follow all theory and precede FAQ in all three languages', () => {
  for (const [lang, category] of Object.entries(locations)) for (const [part, kind, anchor] of families) {
    const folder = path.join(root, category);
    const directory = path.join(folder, fs.readdirSync(folder).find(name => name.startsWith(part+'-') && name.endsWith('-blog')));
    const componentFolder = fs.readdirSync(directory,{withFileTypes:true}).find(entry=>entry.isDirectory()).name;
    const articlePath = path.join(directory,componentFolder,fs.readdirSync(path.join(directory,componentFolder)).find(name=>name.endsWith('.component.html')));
    const html = fs.readFileSync(articlePath,'utf8');
    const anchorId = kind === "orders" ? "order-execution-trainer" : kind + "-trainer";
    const markup = `<app-article-trainer data-article-completion-practice="" id="${anchorId}" kind="${kind}" lang="${lang}" />`;
    assert.equal(html.split(markup).length,2,articlePath);
    assert.ok(html.indexOf(markup)>html.indexOf(`id="${anchor}"`),articlePath);
    const faq = /(?:Часто задаваемые вопросы|Частые вопросы|Часті запитання|Часті питання|Поширені запитання|Поширені питання|Frequently asked questions)/i.exec(html);
    assert.ok(faq && html.indexOf(markup)<faq.index,articlePath);
    const module = fs.readFileSync(path.join(directory,fs.readdirSync(directory).find(name=>name.endsWith('.module.ts'))),'utf8');
    assert.match(module,/imports:\s*\[ArticleTrainerComponent,/);
  }
});
test('closed article trainers defer their implementation until the visitor opens the panel',()=>{
  const rootHtml=fs.readFileSync(path.join(root,'article-trainers/article-trainer.component.html'),'utf8');
  const rootTs=fs.readFileSync(path.join(root,'article-trainers/article-trainer.component.ts'),'utf8');
  assert.match(rootTs,/expanded\s*=\s*signal\(false\)/);
  assert.match(rootHtml,/\[attr\.aria-expanded\]="expanded\(\)"/);
  assert.equal((rootHtml.match(/@defer \(when expanded\(\)\)/g)||[]).length,3);
  assert.match(rootHtml,/\[hidden\]="!expanded\(\)"/);
  assert.doesNotMatch(rootHtml,/prefetch|on idle/);
});

test('course chapter links lead to stable local trainer anchors in the same tab',()=>{
  const paths={ru:'ru-module/ru-home/ru-trading/fourty-five-ru-artickle/home-ru-fourty-five/home-ru-fourty-five.component.html',uk:'uk-module/uk-home/uk-trading/fourty-five-uk-artickle/home-uk-fourty-five/home-uk-fourty-five.component.html',en:'en-module/en-home/en-trading/fourty-five-en-artickle/home-en-fourty-five/home-en-fourty-five.component.html'};
  const links=[['ordertypes','levarage','order-types#order-execution-trainer'],['levarage','ta','crypto-perpetuals-margin#leverage-trainer'],['math','mistakes','risk-management#deposit-trainer']];
  for(const [lang,file] of Object.entries(paths)){
    const source=fs.readFileSync(path.join(root,file),'utf8');
    for(const [chapter,end,link] of links){
      const start=source.indexOf(`<h2 id="${chapter}"`),stop=source.indexOf(`<h2 id="${end}"`);
      const section=source.slice(start,stop);
      assert.ok(section.includes(`href="/${lang}/freestudying/${link}"`));
      const tag=section.match(new RegExp(`<a[^>]+href="/${lang}/freestudying/${link}"[^>]*>`))[0];
      assert.doesNotMatch(tag,/target=/);
    }
  }
  const rootTs=fs.readFileSync(path.join(root,'article-trainers/article-trainer.component.ts'),'utf8');
  assert.match(rootTs,/view\.location\.hash === "#" \+ this\.anchorId/);
});
