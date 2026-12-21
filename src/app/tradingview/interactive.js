// Progressive enhancement. Navigation and the full text are native HTML without scripts.
export function enhanceArchive(root, lang) {
const path=location.pathname;
// A bare fragment in pushState resolves against the site's root <base>.
const archiveURL = id => path + location.search + '#' + id;
const ui={
 ru: ["Дальше · ", "Все записи за ", "Предыдущая страница", "Следующая страница", "Страница ", " из ", "Найдено 0", "Вписать", "Масштаб 100%", "Исходная иллюстрация TradingView"],
 en: ["Next · ", "All posts for ", "Previous page", "Next page", "Page ", " of ", "No results", "Fit", "Actual size", "Original TradingView chart"],
 uk: ["Далі · ", "Усі публікації за ", "Попередня сторінка", "Наступна сторінка", "Сторінка ", " з ", "Знайдено 0", "Умістити", "Масштаб 100%", "Оригінальний графік TradingView"]
}[lang];

const $=(s,c=root)=>c.querySelector(s), $$=(s,c=root)=>Array.from(c.querySelectorAll(s));
const cases=$$('.case'), years=$$('.years a'), allSteps=$$('.step');
const marker=(a,test)=>{if(test)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')};
function activate(step,scroll){
 const c=step.closest('.case'),steps=$$('.step',c),i=steps.indexOf(step);
 for (const y of cases)y.hidden=y!==c;
 for (const el of years)marker(el,el.hash==='#'+c.id);
 for (const el of $$('.dates a',c))marker(el,el.hash==='#'+step.id);
 for (const el of steps)el.hidden=el!==step;
 $('.stepnav',c).hidden=false;
 $('.back',c).disabled=i===0;
 $('.more',c).textContent=i<steps.length-1?ui[0]+$('.dates a:nth-child('+(i+2)+') span',c).textContent+' →':ui[1]+c.dataset.year+' ↓';
 if(scroll)$('#practice').scrollIntoView({block:'start'});
}
for(const c of cases){
 const s=$$('.step',c);
 function move(delta){
  const step=s[s.findIndex(el=>!el.hidden)+delta];
  if(step){
   visit(step.id);
   $('.dates a[aria-current]',c).focus();
  }else if(delta>0){
   visit('list-'+c.dataset.year);
   focusFirstResult();
  }
 }
 $('.back',c).onclick=()=>move(-1);
 $('.more',c).onclick=()=>move(1);
 for (const p of $$('.pointers',c))p.hidden=false;
 for(const btn of $$('.pointers button',c)){
  btn.onclick=()=>{
   const scope=btn.closest('.step'),enable=btn.getAttribute('aria-pressed')==='false';
   for(const b of $$('.pointers button',scope))b.setAttribute('aria-pressed',String(enable&&btn===b));
   for(const pin of $$('.spot',scope))pin.classList.toggle('on',enable&&pin.dataset.point===btn.dataset.point)
  };
 }
}
const entries=$$('.entry'),groups=$$('.yearblock'),fields=Object.fromEntries($$('[data-tvf]').map(el=>[el.dataset.tvf,el]));
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ').trim();
// Index only records that need text matching. Paging and filters work without it.
const terms=new WeakMap();
function searchText(el){
 if(!terms.has(el)){
  terms.set(el,norm([$('h4',el).textContent,el.dataset.symbol,el.dataset.extra,
   $('.original',el).textContent,$('.message',el).textContent,
   ...$$('.reel figcaption time + span',el).map(n=>n.textContent)].join(' ')));
 }
 return terms.get(el);
}
const pageSize=8, panes=$$('.pane'), modes=$$('.modes a'), archive=$('#archive'), pages=$('.pages');
const previous=$('.prev'), next=$('.next'), filterBtn=$('#filter-toggle'), panel=$('#filter-panel');
let yr='',page=1,pageCount=1;
function showPane(pane) {
 for(const s of panes)s.hidden=s!==pane;
 for(const a of modes)marker(a,a.hash==='#'+pane.id);
}
function showFilters(open) {
 panel.hidden=!open;
 filterBtn.setAttribute('aria-expanded',String(open));
}
filterBtn.onclick=()=>showFilters(panel.hidden);
function params() {
 const q=new URLSearchParams();
 for(const [k,f] of Object.entries(fields)){
  const value=k==='pick'?(f.checked?'1':''):f.value;
  if(value)q.set(k,value);
 }
 if(yr)q.set('year',yr);
 if(page>1)q.set('page',page);
 return q.toString();
}
function loadFilters(str='') {
 const q=new URLSearchParams(str);
 for(const [k,f] of Object.entries(fields)){
  if(k==='pick')f.checked=q.get(k)==='1';
  else if(f.value!==(q.get(k)||''))f.value=q.get(k)||'';
 }
 yr=groups.some(s=>s.id==='list-'+q.get('year'))?q.get('year'):'';
 page=Math.max(1,parseInt(q.get('page'),10)||1);
}
function hashForList(){
 const s=params();
 return s?'archive?'+s:'archive';
}
function paginator(){
 pages.hidden=pageCount<2;
 previous.disabled=page<=1;
 next.disabled=page>=pageCount;
 const start=Math.max(1,Math.min(page-1,pageCount-2));
 const numbers=[...new Set([1,start,start+1,start+2,pageCount])].filter(n=>n<=pageCount);
 const button=(n,caption,label)=>'<button type="button" data-page="'+n+'" aria-label="'+label+'"'+
 (n===page?' aria-current="page"':'')+(n<1||n>pageCount?' disabled':'')+'>'+caption+'</button>';
 let html=button(page-1,'←',ui[2]),last=0;
 for(const n of numbers){
  if(n-last>1)html+='<span>…</span>';
  html+=button(n,n,ui[4]+n);
  last=n;
 }
 pages.innerHTML=html+button(page+1,'→',ui[3]);
}
function draw(target){
 const query=norm(fields.q.value);
 const words=query?query.split(' '):[];
 const filters=['symbol','kind','media'].filter(k=>fields[k].value);
 const method=fields.method.value, pick=fields.pick.checked;
 const results=!(yr||pick||filters.length||method||query)?entries:entries.filter(el=>{
  const d=el.dataset;
  return (!yr||yr===d.year)&&(!pick||d.pick==='1')&&
   filters.every(k=>d[k]===fields[k].value)&&
   (!method||d.method.split(' ').includes(method))&&words.every(w=>searchText(el).includes(w));
 });
 if(target&&!results.includes(target)){loadFilters();return draw(target)}
 const n=results.length;
 pageCount=Math.max(1,Math.ceil(n/pageSize));
 page=target?1+Math.floor(results.indexOf(target)/pageSize):Math.min(pageCount,page);
 const first=(page-1)*pageSize,visible=new Set(results.slice(first,first+pageSize));
 for(const el of entries){
  const hide=!visible.has(el);
  if(el.hidden!==hide)el.hidden=hide;
 }
 const open=$('.card[open]',archive);
 const selected=target?$('.card',target):null;
 if(open&&open!==selected)open.open=false;
 if(selected){
  prepareCard(selected);
  selected.open=true;
 }
 for(const s of groups)s.hidden=!$('.entry:not([hidden])',s);
 for(const a of $$('[data-go]'))marker(a,a.dataset.go===yr);
 const count=$$('.fields select').filter(s=>s.value).length;
 $('span',filterBtn).textContent=count?' · '+count:'';
 $('#clear').hidden=!(yr||count||fields.pick.checked||fields.q.value);
 $('#matches').textContent=n?(first+1)+'–'+(first+visible.size)+ui[5]+n:ui[6];
 $('#empty').hidden=n!==0;
 paginator();
}
function focusRow(el){
 $('.row',el).focus({preventScroll:true});
 el.scrollIntoView({block:'start'});
}
function go(restore=false){
 const [id,query]=location.hash.slice(1).split('?');
 const el=id?root.querySelector('#'+CSS.escape(id)):null;
 if(el?.matches('.from-site details')){el.open=true;el.scrollIntoView();return}
 const state=history.state||{};
 let anchor;
 if(el&&el.closest('#practice')){
  showPane($('#practice'));
  if(el.classList.contains('step'))activate(el,false);
  else if(el.classList.contains('case'))activate($('.step',el),false);
  anchor=$('#practice');
 }else if(el&&el.classList.contains('pane')&&el!==archive){
  showPane(el);anchor=el;
 }else{
  showPane(archive);
  const target=el?.classList.contains('entry')?el:null;
  loadFilters(target?state.filters:el?.classList.contains('yearblock')?'year='+el.id.slice(5):query);
  showFilters(state.panel??false);
  draw(target);
  if(target)anchor=target;
  else if(id==='topic-01'||id==='topic-03')anchor=el;
  else if(id&&id!=='start')anchor=archive;
 }
 if(restore&&Number.isFinite(state.y)){
  window.scrollTo(0,state.y);
 }else if(anchor?.classList.contains('entry'))focusRow(anchor);
 else if(anchor)anchor.scrollIntoView({block:'start'});
 else if(id==='start')window.scrollTo(0,0);
}

function remember(){
 history.replaceState({...history.state,y:window.scrollY,panel:!panel.hidden},'');
}
function visit(id,options={}){
 if('#'+id!==location.hash){
  remember();
  history.pushState({navigationId:history.state?.navigationId,...options},'',archiveURL(id));
 }
 go();
}
function filter(replace){
 page=1;
 const id=hashForList(),state={panel:!panel.hidden};
 if(replace&&!(location.hash.startsWith('#idea-')))history.replaceState({...history.state,...state},'',archiveURL(id));
 else if(location.hash!=='#'+id){remember();history.pushState({navigationId:history.state?.navigationId,...state},'',archiveURL(id))}
 draw();
}
for(const [k,el] of Object.entries(fields))el.addEventListener(k==='q'?'input':'change',()=>filter(k==='q'));
$('#clear').onclick=()=>{
 loadFilters();filter(false);
 $('[data-go=""]').focus({preventScroll:true});archive.scrollIntoView();
};
for(const a of $$('[data-go]'))a.onclick=ev=>{
 if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
 ev.preventDefault();yr=a.dataset.go;filter(false);
};
function focusFirstResult(){
 // The page buttons are replaced during draw(). Start at the new rows.
 $('.entry:not([hidden]) .row',archive)?.focus();
}
function turn(n){
 if(n<1||n>pageCount||page===n)return;
 page=n;
 visit(hashForList(),{panel:!panel.hidden});
 focusFirstResult();
}
previous.onclick=()=>turn(page-1);
next.onclick=()=>turn(page+1);
pages.onclick=ev=>{if(ev.target.dataset.page)turn(+ev.target.dataset.page)};
archive.addEventListener('click',ev=>{
 const row=ev.target.closest('.card>.row,.entrybody>.collapse');if(!row)return;
 ev.preventDefault();
 const entry=row.closest('.entry');
 if($('.card',entry).open){
  visit(hashForList(),{panel:!panel.hidden});
  $('.row',entry).focus({preventScroll:true});
  entry.scrollIntoView({block:'nearest'});
 }else visit(entry.id,{filters:params(),panel:!panel.hidden});
});
for(const el of $$('.route'))el.setAttribute('name','route');
const onPop=()=>{if(root.isConnected&&location.pathname===path)go(true)};
window.addEventListener('popstate',onPop);
root.addEventListener('click',ev=>{
 const a=ev.target.closest('a[href*="#"]');
 if(!a||a.pathname!==path||a.origin!==location.origin||a.hasAttribute('data-go')||ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
 const id=a.hash.slice(1);
 if(!/^(?:start|practice|paths|edits|archive|(?:year|step|list|idea)-[a-zA-Z0-9_-]+)$/.test(id))return;
 ev.preventDefault();
 if(id==='archive'&&location.hash.startsWith('#idea-'))visit(hashForList(),{panel:!panel.hidden});
 else visit(id);
});
const overflow=document.documentElement.style.overflow;
const dialog=$('#viewer'),canvas=$('#canvas'),photo=$('img',canvas);
function zoom(v){canvas.classList.toggle('large',v);$('#natural').textContent=v?ui[7]:ui[8];if(v){canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)/2;canvas.scrollTop=(canvas.scrollHeight-canvas.clientHeight)/2}}
$('#natural').onclick=photo.onclick=()=>zoom(!canvas.classList.contains('large'));
$('#close').onclick=()=>dialog.close();
dialog.onclick=ev=>{if(ev.target===dialog)dialog.close()};
dialog.onclose=()=>document.documentElement.style.overflow=overflow;
root.addEventListener('click',ev=>{
 const link=ev.target.closest('a.zoom');if(!link||ev.ctrlKey||ev.metaKey||!dialog.showModal)return;
 const imageURL=new URL(link.hash.slice(1),link.href);
 ev.preventDefault();photo.src=imageURL.href;photo.alt=$('img',link)?.alt||ui[9];
 zoom(false);dialog.showModal();document.documentElement.style.overflow='hidden';
});

const choose=(bar,button)=>{
 const figures=bar.nextElementSibling.children;
 [...bar.children].forEach((el,i)=>{el.setAttribute('aria-pressed',String(el===button));figures[i].hidden=el!==button});
};
// Build just the controls for the opened card. Reopening it keeps its frame.
const controls=$('template.entry-controls',archive).content;
function prepareCard(card){
 if($('.collapse',card))return;
 // Supply the same high-density preview before the browser sees the open
 // card. With scripts disabled the base preview comes from open-cards.css.
 for(const img of $$('.zoom img',card)){
  img.srcset=img.getAttribute('src').replace('/assets/tv/s/','/assets/tv/t/')+' 1.5x';
 }
 const shot=$('.shot',card);
 if(shot){
  const bar=$('.cuebar',controls).cloneNode(true);
  const chart=bar.firstElementChild;
  for(const time of $$('figcaption time',shot)){
   const button=chart.cloneNode(false);
   button.textContent=time.textContent;
   bar.insertBefore(button,chart);
  }
  shot.before(bar);
  choose(bar,bar.firstElementChild);
 }
 $('.entrybody',card).append($('.collapse',controls).cloneNode(true));
}
root.addEventListener('click',ev=>{
 const button=ev.target.closest('.cuebar button');
 if(button){choose(button.parentElement,button);return}
});

activate(allSteps[0],false);
root.classList.add('ready');
go();
return () => {
 window.removeEventListener('popstate',onPop);
 if(dialog.open)dialog.close();
 document.documentElement.style.overflow=overflow;
};
}
