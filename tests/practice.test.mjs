import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
import {parse} from 'parse5';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
function values(p){const code=ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('exports',code)(exports);return exports;}
const {practiceTasks}=values('src/app/practice/practice.data.ts');
const {selfChecks}=values('src/app/practice/selfcheck.data.ts');
const {practiceVisuals}=values('src/app/practice/practice-visuals.data.ts');
const routes=JSON.parse(read('src/app/learning/learning-routes.data.ts').match(/export const learningRoutes: readonly LearningRoute\[\] = ([\s\S]*?);\nexport const courseChapterTitles/)[1]);
const langs=['ru','uk','en'];
const dist=process.env.ARAPOV_BROWSER_DIST??'dist/project-arapov/browser/';
function nodes(html){const result=[];function walk(n){result.push({...n,attrs:Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]))});for(const c of n.childNodes??[])walk(c)}walk(parse(html));return result;}
test('50 distinct localized practice tasks, five per learning route, and 64 self-checks',()=>{
 assert.equal(practiceTasks.length,50);assert.equal(new Set(practiceTasks.map(t=>t.id)).size,50);assert.equal(selfChecks.length,64);assert.equal(new Set(selfChecks.map(t=>t.id)).size,64);
 for(const route of routes)assert.equal(practiceTasks.filter(t=>t.route===route.id).length,5,route.id);
 for(const t of practiceTasks){assert.equal(t.options.length,3);assert.ok(Number.isInteger(t.correct)&&t.correct>=0&&t.correct<3);for(const l of langs){assert.ok(t.title[l]&&t.prompt[l]&&t.explanation[l]);assert.equal(new Set(t.options.map(o=>o[l])).size,3);}}
 for(const l of langs){assert.equal(new Set(practiceTasks.map(t=>t.prompt[l])).size,50);for(const t of selfChecks)assert.ok(t.question[l]&&t.answer[l]);}
 for(const t of [...practiceTasks,...selfChecks]){
   const wording=[t.prompt,t.explanation,t.question,t.answer].filter(Boolean).flatMap(x=>Object.values(x)).join(' ');
   assert.doesNotMatch(wording,/(?:^|\s)(?:я|моїй|моей|my|I)(?:\s|[?,.!]|$)/iu,t.id);
   assert.doesNotMatch(wording,/не гарантирует результат|not proof of profitability|не доказательство доходности/iu,t.id);
 }
 assert.match(practiceTasks.find(t=>t.id==='risk-leverage').prompt.ru,/длинной позиции/);
 assert.match(practiceTasks.find(t=>t.id==='market-gap').prompt.ru,/стоп-маркет/);
 assert.ok(!practiceTasks.find(t=>t.id==='sys-expectancy').historical);

 for(const v of Object.values(practiceVisuals)){if(v.historical)assert.ok(existsSync(new URL('public'+v.historical.src,root)));for(const img of Object.values(v.illustration??{}))assert.ok(existsSync(new URL('public'+img.src,root)));}
});
test('static practice pages expose every route, exercise, source and return link in three languages',()=>{
 if(!existsSync(new URL(dist,root)))return;
 for(const l of langs){
 const workshop=l+'/freestudying/trading-practice';const map=l+'/freestudying/library-knowledge-map';
 const html=read(dist+workshop+'/index.html'),p=nodes(html),m=nodes(read(dist+map+'/index.html'));
 assert.equal(p.filter(n=>n.tagName==='h1').length,1);
 assert.equal(p.filter(n=>n.tagName==='main').length,1);
 assert.ok(p.some(n=>n.tagName==='aside'&&n.attrs.class?.includes('free-courses_main-container_side-bar')));
 assert.ok(p.some(n=>n.tagName==='picture'&&n.attrs.class?.includes('workshop-cover')));
 assert.equal(p.filter(n=>n.attrs.id==='library-guide-article').length,0);
 assert.equal(p.filter(n=>n.attrs.id?.startsWith('exercise-')).length,50);
 const buttons=m.filter(n=>n.tagName==='div'&&n.attrs.class?.split(' ').includes('learning-practice-actions'));
 assert.equal(buttons.length,10);
 for(const button of buttons){
   const siblings=button.parentNode.childNodes;
   const index=siblings.findIndex(n=>n.tagName==='div'&&n.attrs?.some(a=>a.name==='class'&&a.value.includes('learning-practice-actions')));
   const theory=siblings.findIndex(n=>n.tagName==='ol'&&n.attrs?.some(a=>a.name==='class'&&a.value==='learning-module-list'));
   assert.ok(theory>=0&&index>theory,'practice must follow the theory modules');
 }
 assert.equal(m.filter(n=>n.tagName==='a'&&n.attrs.href?.includes('/trading-practice#practice-route-')).length,10);

 assert.equal(p.filter(n=>n.attrs.rel==='canonical')[0].attrs.href,'https://arapovtrade.com/'+workshop);
 for(const r of routes){assert.ok(m.some(n=>n.tagName==='a'&&n.attrs.href==='/'+workshop+'#practice-route-'+r.id&&!n.attrs.target),l+r.id);assert.ok(p.some(n=>n.attrs.id==='practice-route-'+r.id&&n.attrs.class?.includes('practice-entry-anchor')));assert.ok(p.some(n=>n.attrs.id==='practice-topic-'+r.id&&n.tagName==='details'));assert.ok(p.some(n=>n.tagName==='a'&&n.attrs.href==='/'+map+'#learning-route-'+r.id&&!n.attrs.target));}
 for(const t of practiceTasks){const [slug,fragment]=t.source.split('#');const filename=dist+l+'/freestudying/'+slug+'/index.html';assert.ok(existsSync(new URL(filename,root)),l+t.source);if(fragment)assert.ok(read(filename).includes('id="'+fragment+'"'),l+t.source);assert.ok(p.some(n=>n.tagName==='a'&&n.attrs.href==='/'+l+'/freestudying/'+t.source),l+t.source);}
 for(const n of p.filter(n=>n.tagName==='a'&&n.attrs.href?.startsWith('https://')&&!n.attrs.href.startsWith('https://arapovtrade.com/'))){assert.equal(n.attrs.target,'_blank',n.attrs.href);assert.match(n.attrs.rel??'',/noopener/);}
 }
});


test('the first visible exercise is practical and each route retains self-check questions', () => {
  if(!existsSync(new URL(dist,root)))return;
  for (const lang of langs) {
    const p=nodes(read(dist+lang+'/freestudying/trading-practice/index.html'));
    const active=p.filter(n=>n.attrs.class?.split(' ').includes('practice-current-exercise'));
    assert.equal(active.length,1);
    assert.match(active[0].attrs.id,/^exercise-/);
    const tabs=p.filter(n=>n.tagName==='button'&&n.parentNode?.attrs?.some(a=>a.name==='class'&&a.value==='practice-tabs'));
    assert.equal(tabs.length,20);
    for(let i=0;i<tabs.length;i+=2){assert.equal(tabs[i].attrs['aria-pressed'],'false');assert.equal(tabs[i+1].attrs['aria-pressed'],'true');}
    assert.equal(active[0].attrs.open,'');
    assert.equal(p.filter(n=>n.attrs.class?.split(' ').includes('practice-selector-panel')).length,1);
    assert.equal(p.filter(n=>n.attrs.class?.split(' ').includes('practice-card-mini')).length,10);
    for (const route of routes) assert.ok(p.some(n=>n.attrs.id?.startsWith('question-'+route.id+'-')),route.id);
  }
});

test('homepage trainer link sits in one normal text paragraph, with no redundant workshop link',()=>{
 const style=read('src/app/homepage/_home.scss');
 assert.match(style,/\.tekst-opisanye\.home-platform-description\s*\{\s*display:\s*block;\s*a\s*\{\s*display:\s*inline;/);
 if(!existsSync(new URL(dist,root)))return;
 for(const l of langs){
  const home=nodes(read(dist+(l==='uk'?'index.html':l+'/main/index.html')));
  const paragraph=home.filter(n=>n.tagName==='p'&&n.attrs.class?.split(' ').includes('home-platform-description'));
  assert.equal(paragraph.length,1,l);
  const links=paragraph[0].childNodes.filter(n=>n.tagName==='a');
  assert.equal(links.length,1,l);
  assert.equal(links[0].attrs.find(a=>a.name==='href').value,'/'+l+'/freestudying/trading-practice#practice-free-analysis');
 }
});

const requiredTokens = route => route.modules.filter(m=>!m.optional).flatMap(m=>m.tokens);
const matchesLesson = (token, source) => token.startsWith('#')
  ? source==='freeeducation'+token
  : source.split('#')[0]===token.split('@')[0];
const checkSource = q => q.article ?? 'freeeducation#'+q.chapter;
const checksFor = route => requiredTokens(route).flatMap(token=>selfChecks.filter(q=>matchesLesson(token,checkSource(q))));

test('thematic questions belong to their lesson and every check is reachable',()=>{
  const topics={
    indicators:['self-adx-direction','self-atr-gap'],
    crypto:['self-token-unlock','self-btc-dominance','self-funding-base'],
    expectations:['self-copy-fill','self-signals-history','self-ai-test'],
    risk:['self-stop-gap'], markets:['self-stop-gap']
  };
  const reached=new Set();
  for(const route of routes){
    const ids=checksFor(route).map(q=>q.id);
    assert.equal(new Set(ids).size,ids.length,route.id);
    for(const id of topics[route.id]??[])assert.ok(ids.includes(id),route.id+' '+id);
    for(const id of ids)reached.add(id);
    for(const t of practiceTasks.filter(t=>t.route===route.id)){
      assert.ok(requiredTokens(route).some(token=>matchesLesson(token,t.source)),t.id+' '+t.source);
    }
  }
  assert.equal(reached.size,selfChecks.length);
  assert.ok(!reached.has('self-roadmap-2'));
  for(const q of selfChecks){
    assert.ok(Boolean(q.article)!==Boolean(q.chapter),q.id);
    if(q.article) for(const l of langs)assert.ok(q.title[l]?.trim(),q.id+l);
  }
});

test('translations preserve examples, unit labels and the logic of the answers',()=>{
  function numbers(text, lang) {
    const normalized=lang==='en' ? text.replace(/\bfour-hour\b/gi,'4-hour').replace(/\bzero\b/gi,'0').replaceAll(',','') : text.replace(/четыр[её]хчасов[а-яё]*|чотиригодинн[а-яіїєґ]*/gi,'4-hour').replace(/(?<=\d)\s(?=\d{3}(?!\d))/g,'').replaceAll(',','.');
    return (normalized.match(/\d+(?:\.\d+)?/g)??[]).map(Number).sort();
  }
  // A spelled-out timeframe and its numerical notation mean exactly the same value.
  assert.deepEqual(numbers('four-hour chart', 'en'), [4]);
  assert.deepEqual(numbers('4-hour chart', 'en'), [4]);
  assert.deepEqual(numbers('zero are allowed', 'en'), [0]);
  assert.deepEqual(numbers('четырёхчасовым трендом', 'ru'), [4]);
  assert.deepEqual(numbers('чотиригодинним трендом', 'uk'), [4]);
  for(const x of [...practiceTasks,...selfChecks]){
    for(const field of [x.prompt,x.explanation,x.question,x.answer,...(x.options??[])].filter(Boolean)){
      for(const lang of langs){
        assert.ok(field[lang]?.trim(),x.id+lang);
        assert.deepEqual(numbers(field[lang],lang),numbers(field.ru,'ru'),x.id+lang);
      }
    }
  }
  const byId=Object.fromEntries(selfChecks.map(q=>[q.id,q]));
  // The current questions put the observed evidence in the prompt and ask the
  // learner for its conclusion. Validate the actual prompt and answer separately.
  for(const [l,back,stop,volume,rejected,belowLow,aboveHigh] of [
    ['ru',/вернулся под/i,/стоп/i,/объём/i,/нет\. цена не удержалась выше зоны/i,/под минимумом отката/i,/над его максимумом/i],
    ['uk',/повернувся під/i,/стоп/i,/обся[гз]/i,/ні\. ціна не утрималася вище зони/i,/під мінімумом відкату/i,/над його максимумом/i],
    ['en',/back below/i,/stop/i,/volume/i,/no\. price failed to hold above the zone/i,/below the pullback low/i,/above the pullback high/i]
  ]){
    const answer=id=>byId['self-'+id].answer[l];
    const question=id=>byId['self-'+id].question[l];
    assert.match(question('working-with-levels-2'),back);
    assert.match(question('working-with-levels-2'),volume);
    assert.match(answer('working-with-levels-2'),rejected);
    assert.match(answer('fear-1'),stop);
    assert.match(answer('howToLeave-1'),belowLow);
    assert.match(answer('howToLeave-1'),aboveHigh);
    assert.match(answer('adx-direction'),/−DI/);
    assert.match(answer('adx-direction'),/\+DI/);
  }
  for(const lang of langs){
    const longest=t=>t.options.every((v,i)=>i===t.correct||v[lang].length<t.options[t.correct][lang].length);
    for(const id of ['price','volume']){
      const items=practiceTasks.filter(t=>t.route===id);
      assert.ok(items.filter(longest).length<=3,lang+' '+id+' gives away the answers by length');
    }
  }
});

test('each prerendered question and exercise follows route order and links to its own theory',t=>{
  if(!existsSync(new URL(dist,root)))return t.skip('prerender first');
  for(const l of langs){
    const prefix=l+'/freestudying/';
    const elements=nodes(read(dist+prefix+'trading-practice/index.html'));
    const attribute=(n,key)=>n.attrs?.find?.(a=>a.name===key)?.value;
    function links(n){
      if(n.tagName==='a')return [attribute(n,'href')];
      return (n.childNodes??[]).flatMap(links);
    }
    for(const route of routes){
      const qs=checksFor(route),tasks=requiredTokens(route).flatMap(token=>
        practiceTasks.filter(x=>x.route===route.id&&matchesLesson(token,x.source)));
      const parent=elements.find(n=>n.attrs.id==='practice-topic-'+route.id);
      const stage=parent.childNodes.find(n=>attribute(n,'class')==='practice-stage');
      const cards=stage.childNodes.filter(n=>n.tagName==='details');
      assert.deepEqual(cards.map(n=>attribute(n,'id')),[
        ...tasks.map(x=>'exercise-'+x.id),...qs.map(x=>'question-'+route.id+'-'+x.id)
      ],l+route.id);
      const sources=[...tasks.map(x=>x.source),...qs.map(checkSource)];
      for(const [i,source] of sources.entries()){
        assert.ok(links(cards[i]).includes('/'+prefix+source),l+route.id+source);
        const [slug,anchor]=source.split('#');
        if(anchor)assert.ok(read(dist+prefix+slug+'/index.html').includes('id="'+anchor+'"'),l+source);
      }
    }
  }
});

test('retained answer indices still credit the same 47 exercises from 46c680b0',()=>{
  // Local storage stores indices. An incompatible change needs a migration or a new task ID.
  const previous=[
    'begin-broker begin-candle market-depth market-bond price-GqHEu841 ind-adx ind-vwap vol-dow-absorb vol-btc-test-supply sys-revise sys-journal risk-bidask psy-disposition psy-revenge crypto-seed crypto-funding expect-copy expect-signals',
    'begin-demo begin-limit market-contract price-qqV32C32 price-retake ind-sma ind-rsi vol-btc-weak vol-liquidity sys-oil-retest sys-exit risk-size psy-fomo psy-trend-hold crypto-unlock crypto-arb expect-prop expect-withdrawal',
    'begin-fill market-spread market-gap price-7UeEITQ4 ind-atr sys-expectancy risk-leverage risk-averaging psy-confirm crypto-dominance expect-ai-test'
  ];
  previous.forEach((ids,index)=>{
    for(const id of ids.split(' '))assert.equal(practiceTasks.find(t=>t.id===id)?.correct,index,id);
  });
});

test('workshop has five localized collapsed tools in matching native cards',()=>{
 if(!existsSync(new URL(dist,root)))return;
 const ids=['practice-material-catalog','practice-route-workshop','practice-deal-builder','practice-free-analysis','practice-trade-journal'];
 const names={ru:'Конструктор сделки',uk:'Конструктор угоди',en:'Trade builder'};
 const {DEAL_BUILDER_PREVIEW}=values('src/app/deal-builder/deal-builder-preview.copy.ts');
 const {JOURNAL_CARD_COPY}=values('src/app/practice/trade-journal/trade-journal.copy.ts');
 const text=n=>n.nodeName==='#text'?n.value:(n.childNodes??[]).map(text).join(' ');
 for(const lang of langs){
  const html=read(dist+lang+'/freestudying/trading-practice/index.html');
  const p=nodes(html);
  const cards=p.filter(n=>n.tagName==='details'&&n.attrs.name==='practice-main-module');
  assert.deepEqual(cards.map(n=>n.attrs.id),ids);
  assert.ok(cards.every(n=>n.attrs.open===undefined),lang);
  // Dormant tools are not instantiated by SSR; their original preview text is.
  assert.equal(p.filter(n=>n.tagName==='app-deal-builder').length,0,lang);
  assert.ok(text(cards.find(n=>n.attrs.id==='practice-deal-builder')).includes(DEAL_BUILDER_PREVIEW[lang].intro),lang);
  assert.ok(html.includes(names[lang]),lang);
  assert.equal(p.filter(n=>n.tagName==='app-free-analysis').length,0,lang);
  assert.equal(p.filter(n=>Object.hasOwn(n.attrs,'data-practice-trainer-placeholder')).length,1);
  assert.equal(p.filter(n=>n.tagName==='app-bot-backtest').length,0,lang);
  assert.ok(!html.includes('13,97%')&&!html.includes('13.97%'),lang);
  assert.equal(p.filter(n=>n.tagName==='app-trade-journal').length,0,lang);
  const journal=text(cards.find(n=>n.attrs.id==='practice-trade-journal'));
  assert.ok(journal.includes(JOURNAL_CARD_COPY[lang].intro)&&journal.includes(JOURNAL_CARD_COPY[lang].local),lang);
  assert.ok(!html.includes('practice-grid-backtest')&&!html.includes('practice-martin-backtest'),lang);
  assert.equal(p.filter(n=>n.attrs.id==='practice-manual-heading').length,1,lang);
 }
});
