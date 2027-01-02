// Mobile positioning only. No lesson state, validators, or chart geometry modified.
const CourseJournalArrival=(()=>{
 let previous='',started=0;
 return {show(key,success){
  if(key!==previous){previous=key;started=performance.now()}
  if(success||key.endsWith(':explanation'))return;
  const target=document.querySelector('#chart #authorSchemeT27.author-scheme-target');
  if(!target)return;
  const elapsed=performance.now()-started;
  if(elapsed>=850||target.classList.contains('guide-journal-arriving'))return;
  target.style.animationDelay=-elapsed+'ms';
  target.classList.add('guide-journal-arriving');
 }};
})();
const MobileTaskGuide=(()=>{
 let key=null,current=null,request=0,raf=0,notice=null,questionRetry=0;
 const $=s=>document.querySelector(s);
 let heldHeight=0,layoutDepth=0,layoutAnchor=null,lastManualScroll=0,positionedRequest=-1;
 function beginLayout(){
  if(layoutDepth++!==0)return;layoutAnchor=null;
  heldHeight=mobile()?$('#taskPanel')?.getBoundingClientRect().height||0:0;
  if(!mobile()||modalOpen()||vp().scale>=1.05||window.scrollY<2)return;
  const c=$('#chart');if(!visible(c)||!partlyVisible(c))return;
  layoutAnchor={top:c.getBoundingClientRect().top,y:window.scrollY};
 }
 function endLayout(){
  if(layoutDepth===0||--layoutDepth!==0)return;
  const a=layoutAnchor;layoutAnchor=null;
  // Keep the task slot during transient feedback. Release it on the next action.
  const panel=$('#taskPanel');
  if(panel){
   if(heldHeight&&current?.success&&mobile()&&!modalOpen())panel.style.setProperty('min-height',heldHeight+'px','important');
   else panel.style.removeProperty('min-height');
  }
  if(!a||!mobile()||modalOpen()||editing()||vp().scale>=1.05)return;
  const c=$('#chart');if(!visible(c))return;
  const dy=c.getBoundingClientRect().top-a.top,b=bounds(),target=resolve();
  if(Math.abs(dy)<1)return;
  if(target&&!current?.success){const r=target.getBoundingClientRect();if(r.top-dy<b.top+4||r.bottom-dy>b.bottom-4)return;}
  // Apply the compensation in the render task, before the browser next paints.
  const max=Math.max(0,document.documentElement.scrollHeight-innerHeight),next=Math.max(0,Math.min(max,window.scrollY+dy));
  if(Math.abs(next-window.scrollY)>1)window.scrollTo({top:next,left:0,behavior:'instant'});
  decorate();
 }
 function manualScroll(){lastManualScroll=performance.now();request++;cancelAnimationFrame(raf);clearTimeout(questionRetry)}
 window.addEventListener('touchmove',manualScroll,{passive:true});
 window.addEventListener('wheel',manualScroll,{passive:true});
 
 const mobile=()=>innerWidth<1000;const navButton=()=>{const n=$('#next'),sk=$('#skipQuestion');return n&&!n.disabled?n:sk&&!sk.hidden&&!sk.disabled?sk:null};
 const vp=()=>{const v=window.visualViewport;return {top:v?.offsetTop||0,height:v?.height||innerHeight,scale:v?.scale||1}};
 const editing=()=>{const el=document.activeElement;return !!el?.matches?.('input,textarea,select,[contenteditable=true]')};
 const visible=(el)=>{if(!el||!el.isConnected||!el.getClientRects().length)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0};
 const bounds=()=>{const v=vp();return {top:v.top,bottom:v.top+v.height}};
 function floating(){if(!notice){notice=document.createElement('div');notice.id='mobileTaskGuide';notice.setAttribute('aria-hidden','true');notice.hidden=true;document.body.append(notice)}return notice}
 function resolve(){try{const item=current?.target?.();return visible(item)?item:null}catch{return null}}
 function modalOpen(){return !$('#modal')?.hidden}
 function promptVisible(){const b=bounds(),r=$('#taskPanel .guidePrompt')?.getBoundingClientRect();return !!r&&r.top>=b.top+3&&r.bottom<=b.bottom-3}
 function partlyVisible(el){if(!visible(el))return false;const r=el.getBoundingClientRect(),b=bounds();return r.bottom>b.top+2&&r.top<b.bottom-2}
 function decorate(){
  if(!notice&&!mobile())return;
  const n=floating(),p=$('#taskPanel .guidePrompt'),hint=$('#taskPanel .guideHint'),t=resolve(),v=vp();
  const decisionStep=key==='main:T26:decisionReason'&&!current?.success;if(decisionStep&&!$('#next')?.disabled){n.hidden=true;return}
  const important=(/^main:(T2[0-8]|O0[1-4]|B0[1-6]|T1[3-6]):/.test(key)||key==='main:T10:authorSchemeT10')&&!current?.success&&!key.endsWith(':explanation');
  const decision=(decisionStep&&$('#next')?.disabled)||String(key||'').endsWith(':explanation'),hintVisible=()=>{const b=bounds(),r=hint?.getBoundingClientRect();return !!r&&r.top>=b.top+3&&r.bottom<=b.bottom-3},feedback=!!current?.success&&hint?.classList.contains('guide-success');
  const active=mobile()&&current&&!modalOpen()&&v.scale<1.05&&!editing()&&!(decision||feedback?hintVisible():promptVisible())&&((t&&partlyVisible(t))||current.success&&current.wasVisible);
  n.hidden=!active;
  if(active){n.textContent=(important?[p?.textContent,hint?.textContent].filter(Boolean).join(' · '):((decision||feedback?hint?.textContent:p?.textContent)||'')).trim();n.classList.toggle('decision-context',!!(decision||feedback||important));n.classList.toggle('success',!!hint?.classList.contains('guide-success'));const h=n.offsetHeight||36,r=t?.getBoundingClientRect(),btn=navButton(),br=btn?.getBoundingClientRect();let top=v.top+4;if(r&&r.top<top+h+6){const ceiling=btn&&!btn.disabled&&partlyVisible(btn)?br.top:v.top+v.height;const bottomTop=ceiling-h-6;if(r.bottom+6<bottomTop)top=bottomTop;else if(btn&&!btn.disabled&&partlyVisible(btn)){n.hidden=true;return}}n.style.top=Math.max(4,top)+'px';if(btn&&!btn.disabled&&partlyVisible(btn)){const q=n.getBoundingClientRect();if(q.bottom>br.top&&q.top<br.bottom)n.hidden=true}}
 }
 function scrollTarget(){
  if(!mobile()||!current||current.success||editing()||vp().scale>=1.05)return;
  const t=resolve();if(!t)return;
  const r=t.getBoundingClientRect(),b=bounds(),inModal=!!t.closest('#modal');
  if(inModal){ // fixed modal: scroll within its own panel, never the document.
   const box=t.closest('#modal > div')||t.closest('#modal');
   const z=box?.getBoundingClientRect(),top=Math.max(b.top+10,z?.top??b.top),bottom=Math.min(b.bottom-10,z?.bottom??b.bottom);
   if(r.top<top||r.bottom>bottom)t.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});decorate();return
  }
  if(key==='main:T10:authorSchemeT10'&&t.closest('#chart')&& !partlyVisible(t)){
   const chart=t.closest('#chart'),cr=chart.getBoundingClientRect(),noticeRoom=112,available=b.bottom-b.top-cr.height-12;
   // Position complete diagram rather than merely the clickable upper panel.
   const top=b.top+Math.max(78,Math.min(noticeRoom,available)),dy=cr.top-top;
   if(Math.abs(dy)>1)window.scrollBy({top:dy,left:0,behavior:'instant'});
   current.wasVisible=partlyVisible(t);decorate();return;
  }
  const margin=14,confirmation=navButton(),nr=confirmation?.getBoundingClientRect(),floatingNext=confirmation&&!confirmation.disabled&&getComputedStyle(confirmation).position==='fixed'&&nr.bottom>=b.bottom-18;
  const orderReview=/^main:O0[23]:(marketAverage|limitRest)/.test(key),reviewSkip=orderReview?$('#skipQuestion'):null,reviewSkipRect=reviewSkip&&!reviewSkip.hidden&&getComputedStyle(reviewSkip).position==='fixed'?reviewSkip.getBoundingClientRect():null;const actualBottom=Math.min(b.bottom,floatingNext?nr.top:Infinity,reviewSkipRect&&reviewSkipRect.bottom>=b.bottom-18?reviewSkipRect.top:Infinity);
  // A visible selector alone is insufficient when evidence is under the action buttons.
  if(t.matches('[data-micro-field]')||t.closest('#chart')){
   const p=$('#taskPanel .guidePrompt')?.getBoundingClientRect(),cr=$('#chart')?.getBoundingClientRect();
   if(t.matches('[data-micro-field]')&&p&&cr&&p.top<b.top+5&&cr.bottom-p.top<=b.bottom-b.top-58){
    window.scrollBy({top:p.top-b.top-5,behavior:'instant'});current.wasVisible=partlyVisible(t);decorate();return
   }
   const plot=$('#chart')?.getBoundingClientRect(),title=$('#taskPanel .guidePrompt')?.getBoundingClientRect();
   const foot=[$('#next'),$('#skipQuestion')].filter(e=>visible(e)&&getComputedStyle(e).position==='fixed').map(e=>e.getBoundingClientRect().top);
   const limit=Math.min(b.bottom,...foot)-4;
   if(plot&&title&&foot.length&&plot.bottom>limit&&title.top>b.top+6){
    const dy=Math.min(plot.bottom-limit,title.top-b.top-6);
    if(dy>2){window.scrollBy({top:dy,behavior:'instant'});current.wasVisible=partlyVisible(t);decorate();return}
   }
  }
  // The learner is already looking at the target: avoid chasing a slightly shifted hint or control.
  if(r.top>=b.top+3&&r.bottom<=actualBottom-3){current.wasVisible=true;decorate();return}
  // For observation questions, reveal as much of the same chart as possible while retaining the actual answer field.
  if(t.closest('#chart')&&!current.success){
   const topText=$('#taskPanel .guidePrompt')?.getBoundingClientRect().top;
   if(topText!=null&&topText<b.top+3&&r.bottom-topText<actualBottom-b.top-28){window.scrollBy({top:topText-b.top-8,behavior:'instant'});current.wasVisible=partlyVisible(t);decorate();return}const g=$('#chart').getBoundingClientRect(),p=$('#taskPanel .guidePrompt')?.getBoundingClientRect();if(p&&g.bottom-p.top<actualBottom-b.top-8){if(g.bottom>actualBottom||p.top<b.top)window.scrollBy({top:p.top-b.top-4,behavior:'instant'});current.wasVisible=partlyVisible(t);decorate();return}}
  if(t.closest('#microInput')||t.matches('[data-micro-field]')){
   const pr=$('#taskPanel .guidePrompt')?.getBoundingClientRect();
   if(pr&&r.bottom-pr.top<actualBottom-b.top-16){
     const diff=pr.top-b.top-8;
     if(Math.abs(diff)>2)window.scrollBy({top:diff,behavior:'instant'});
     current.wasVisible=partlyVisible(t);decorate();return
   }
  }
  const context=current.context?.();if(visible(context)&&r.top>=b.top&&r.bottom<=actualBottom){const cr=context.getBoundingClientRect(),need=Math.max(0,cr.bottom-(actualBottom-10)),room=Math.max(0,r.top-b.top-12),dy=Math.min(need,room);if(dy>1)window.scrollBy({top:dy,left:0,behavior:'instant'});current.wasVisible=partlyVisible(t);decorate();return}
  if(r.top>=b.top&&r.bottom<=actualBottom){current.wasVisible=true;decorate();return}
  // A newly offscreen chart point gets room to see neighbouring candles, not just its label.
  const chartRoom=t.closest('#chart')?Math.min(80,Math.round(vp().height*.13)):margin;
  const top=b.top+margin,bottom=Math.min(b.bottom-chartRoom,floatingNext?nr.top-8:Infinity);
  // Only the new task/resume can move the page; a target already visible never does.
  let dy=0;if(r.height<=bottom-top){if(r.bottom>bottom)dy=r.bottom-bottom;else if(r.top<top)dy=r.top-top}
  else if(r.top>=bottom||r.bottom<=top)dy=(r.top+r.bottom)/2-(top+bottom)/2;
  if(Math.abs(dy)>1)window.scrollBy({top:dy,left:0,behavior:'instant'});
  current.wasVisible=partlyVisible(t);decorate()
 }
 function schedule(k,target,success=false,context=null){
  CourseJournalArrival.show(k,success);
  if(!mobile()){current=null;if(notice)notice.hidden=true;return}
  const previous=current,changed=k!==key;key=k;
  current={target,success,context,wasVisible:previous?.wasVisible||false};
  if(!changed||success){decorate();return}
  const mine=++request;cancelAnimationFrame(raf);clearTimeout(questionRetry);
  // Wait for the SVG render and browser layout; if superseded, cancel this positioning.
  raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(()=>{if(mine===request){let y=window.scrollY;scrollTarget();if(Math.abs(window.scrollY-y)>1)positionedRequest=mine}})});
  // A select may appear one frame later. Retry only if no positioning happened and it remains inaccessible.
  questionRetry=setTimeout(()=>{
   if(mine!==request||positionedRequest===mine||!mobile()||!current||current.success||modalOpen()||vp().scale>=1.05||performance.now()-lastManualScroll<250)return;
   const el=resolve();if(!el||!el.matches('select[data-micro-field]')||document.activeElement===el)return;
   const r=el.getBoundingClientRect(),b=bounds();
   if(r.top<b.top+3||r.bottom>b.bottom-3){positionedRequest=mine;scrollTarget();}
  },180);
 }
 function resume(){if(!mobile()||!current)return;const mine=++request;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(()=>{if(mine===request)scrollTarget()})})}
 const update=()=>decorate();
 window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update,{passive:true});
 window.visualViewport?.addEventListener('resize',update,{passive:true});window.visualViewport?.addEventListener('scroll',update,{passive:true});
 window.addEventListener('pagehide',()=>{request++;cancelAnimationFrame(raf);clearTimeout(questionRetry)});window.addEventListener('pageshow',resume);
 document.addEventListener('focusin',update);document.addEventListener('focusout',update);
 return {schedule,resume,update,beginLayout,endLayout}
})();


function courseChartInset(left,right,width){
 const span=Math.max(1,right-left),pad=width<420?Math.min(28,Math.max(9,span*.09)):Math.min(90,Math.max(18,span*.10));
 return right-pad;
}
function courseChartPriceRange(rows,range,height,width){
 const span=Math.max(1e-9,range.hi-range.lo),bodies=rows.map(r=>Math.abs(r[4]-r[1])).sort((a,b)=>a-b),median=bodies[Math.floor(bodies.length/2)]||0,max=Math.max(0,...bodies);
 const useful=Math.max(80,height),wanted=Math.max(span,median*useful/(width<420?22:26),max*useful/(width<420?80:100)),next=Math.min(span*1.75,wanted),mid=(range.lo+range.hi)/2;
 return {lo:Math.max(0,mid-next/2),hi:mid+next/2};
}

const CourseNav=(()=>{
 const KEY='arapov-v11-1-navigation-ru', TOTAL=53;let state={index:null,skips:{},end:false};
 try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Number.isInteger(x.index)&&x.index>=0&&x.index<TOTAL)state={...state,...x,skips:x.skips&&typeof x.skips==='object'?x.skips:{}}}catch{}
 const write=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
 const intro=()=>{try{return JSON.parse(localStorage.getItem('arapov-v11-1-intro-ru'))||{}}catch{return {}}};
 const main=()=>{try{return JSON.parse(localStorage.getItem('arapov-terminal-course-v11-1-ru'))||{}}catch{return {}}};
 const credit=()=>{const a=intro(),b=main(),reviews=new Set(Object.values(b.learningSkips||{}).map(x=>x.topic));return (a.completed||[]).length+Object.keys(b.checked||{}).filter(k=>b.checked[k]&&!reviews.has(k)).length};
 const announce=txt=>{const e=document.getElementById('courseNavStatus');if(e)e.textContent=txt};
 return {get index(){return state.index},get end(){return state.end},get skips(){return state.skips},intro,main,credit,announce,
 move(i){if(!Number.isInteger(i)||i<0||i>=TOTAL)return false;state.index=i;state.end=false;write();announce("Завдання "+(i+1)+" з "+TOTAL);return true},
 skip(i){state.skips[i]=true;write()},unskip(i){if(state.skips[i]){delete state.skips[i];write()}},finish(){state.end=true;write()},reset(){state={index:null,skips:{},end:false};try{localStorage.removeItem(KEY)}catch{}}
 };
})();
function syncCourseNavigation(ready){document.querySelectorAll('[data-course-nav]').forEach(b=>{b.disabled=b.dataset.courseNav==='next'&&!ready})}
function courseAuthorSources(step){const labels={"terminal": "Знайомство з графіком і терміналом", "demoschet": "Навчальний рахунок", "tradingJournal": "Торговий журнал", "ordertypes": "Типи ордерів", "pending-practice-orders": "Відкладені ордери", "micro-practice-direction": "Лонг і шорт"},base="https://arapovtrade.com/uk/freestudying/freeeducation";const raw=Array.isArray(step?.authorSource)?step.authorSource:[];const clean=raw.filter(x=>x&&typeof x==='object'&&typeof x.url==='string'&&x.url&&x.chapterTitle&&x.label);if(clean.length)return clean;
const id=step?.id||'';const ids=raw.filter(x=>typeof x==='string'&&Object.hasOwn(labels,x));if(!ids.length){if(/^B06$/.test(id))ids.push('tradingJournal');else if(/^B0[1-5]$/.test(id))ids.push('demoschet','micro-practice-direction');else if(/^O0/.test(id))ids.push('ordertypes','pending-practice-orders');else ids.push('terminal')}
return [...new Set(ids)].map(a=>({url:base+'#'+a,chapterTitle:labels[a],label:labels[a]}))}
function bindCourseNavigation(handler){document.querySelectorAll('[data-course-nav]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();handler(b.dataset.courseNav)})}
function courseProgressLabel(n){const e=document.getElementById('overall');e.textContent=n+" / 53 виконано";document.getElementById('overallBar').style.width=(n/53*100)+'%'}

function startIntro(onComplete){document.querySelector('.workspace').dataset.intro='true';document.getElementById('originalTheory').onclick=()=>window.open("https://arapovtrade.com/uk/freestudying/freeeducation#terminal",'_blank','noopener,noreferrer');
'use strict';
const $=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)],E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),fmt=(n,d=2)=>Number(n).toLocaleString('uk-UA',{minimumFractionDigits:d,maximumFractionDigits:d}),prec=n=>Number(n).toLocaleString('uk-UA',{minimumFractionDigits:2,maximumFractionDigits:4});
const H=window.getCourseIntroHistory(),KEY='arapov-v11-1-intro-ru';
const LESSONS=[
 {title:"Що таке свічка",prompt:"Натисніть на виділену свічку",hint:"У рамці одна свічка. На графіку D1 вона показує торговий день.",theory:"Свічка показує, як змінювалася ціна за період. На денному графіку кожна свічка відповідає одному торговому дню.",type:'candle',label:"Свічка",feedback:"Ви обрали одну свічку. Зараз познайомимося з її чотирма цінами."},
 {title:"Ціна відкриття",prompt:"Натисніть на позначену ціну відкриття",hint:"Кружечок показує край тіла свічки.",theory:"Ціна відкриття фіксується на початку періоду. Один край тіла свічки показує відкриття, інший показує закриття.",type:'point',field:1,label:"Відкриття",feedback:"Правильно. Це ціна відкриття торгового дня."},
 {title:"Ціна закриття",prompt:"Натисніть на позначену ціну закриття",hint:"Це інший край тіла свічки.",theory:"Ціна закриття фіксується наприкінці періоду. Тіло свічки з'єднує ціни відкриття й закриття.",type:'point',field:4,label:"Закриття",feedback:"Правильно. Ви знайшли обидва краї тіла свічки."},
 {title:'Максимум',prompt:"Натисніть на верхній кінець свічки",hint:"Це найвища точка свічки.",theory:"Верхній кінець показує найвищу ціну за період. Її називають максимумом.",type:'point',field:2,label:'Максимум',feedback:"Правильно. Ви знайшли максимум торгового дня."},
 {title:"Мінімум",prompt:"Натисніть на нижній кінець свічки",hint:"Це найнижча точка свічки.",theory:"Нижній кінець показує найнижчу ціну за період. Її називають мінімумом.",type:'point',field:3,label:"Мінімум",feedback:"Правильно. Мінімумом називають найнижчу ціну за період."},
 {title:"Зростання і зниження",prompt:"Натисніть на свічку зростання",hint:"У свічки зростання закриття вище відкриття. У свічки зниження воно нижче.",theory:"Якщо ціна закриття вища за ціну відкриття, це свічка зростання. Якщо закриття нижче відкриття, це свічка зниження. Колір допомагає їх розрізняти.",type:'candle',label:"Зростання",feedback:"У свічки зростання закриття вище відкриття. У свічки зниження закриття нижче відкриття."},

 {title:"Годинний графік",prompt:"Натисніть H1",hint:"Зараз свічка показує день (D1). Перейдіть на годину (H1).",theory:"На горизонтальній осі графіка показано час. D1 відображає один торговий день, а H1 відповідає одній годині торгової сесії.",type:'control',control:'H1',feedback:"Тепер кожна свічка показує одну годину. Інструмент SPY не змінився."},

 {title:"Обсяг",prompt:"Натисніть на виділений стовпчик обсягу",hint:"Знову D1. Під кожною свічкою показано обсяг за день.",theory:"Обсяг відображає кількість акцій, що брали участь в угодах за період. Тут показано обсяг торгів на майданчику IEX.",type:'volume',label:"Обсяг",feedback:"Ви знайшли обсяг обраного торгового дня. Початкові завдання виконано."}
];
let state;try{state=JSON.parse(localStorage.getItem(KEY))}catch{}if(!state||!Number.isInteger(state.step)||state.step<0||state.step>=LESSONS.length||(state.introOrder!==2&&!state.finished)){state={step:0,done:false,finished:false,tf:'D1',mode:'candles',completed:[],targetDate:null,small:innerWidth<1000,introOrder:2}}else state.introOrder=2
if(CourseNav.index!==null&&CourseNav.index<8){
 const oldStep=state.step;state.step=CourseNav.index;
 state.done=!!state.completed.includes(state.step)||(oldStep===state.step&&!!state.done);
 state.tf=state.step===6&&state.done?'H1':'D1';state.mode='candles';
}
const day=state.small?'2025-10-23':'2025-10-23',cutoff=H.frames.D1.find(b=>b.row[0]===day).end,defaultZoom=innerWidth>=1200?60:innerWidth>=1000?45:innerWidth>=375?24:20;
let view=[],meta={},wrong='',working=false,autoTimer=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
const lesson=()=>LESSONS[state.step];
function ensureTarget(rows){
 if(rows.some(r=>r[0]==='2025-10-14')){state.targetDate='2025-10-14';return}
 if(state.targetDate&&rows.some(r=>r[0]===state.targetDate))return;
 const lo=Math.min(...rows.map(r=>r[3])),hi=Math.max(...rows.map(r=>r[2])),span=Math.max(.001,hi-lo);
 const scores=rows.map((r,i)=>{const body=Math.abs(r[4]-r[1]),upper=r[2]-Math.max(r[1],r[4]),lower=Math.min(r[1],r[4])-r[3],score=Math.min(body,upper,lower)*.55+body*.45;return {i,score:score/span}});
 // Choose one visually clear candle in the already-visible interval; never use future bars.
 const pool=scores.slice(Math.max(0,rows.length-18),Math.max(1,rows.length-1)),up=pool.filter(z=>rows[z.i][4]>rows[z.i][1]);let best=(up.length?up:pool).sort((a,b)=>b.score-a.score)[0]||scores[0];state.targetDate=rows[best.i][0];save()
}
function selectedDaily(){return H.frames.D1.find(b=>b.row[0]===state.targetDate)?.row}
function onAction(type,value){if(state.done||state.completed.includes(state.step))return;if(lesson().type!==type||(type==='control'&&lesson().control!==value)){wrong="Натисніть на помаранчеву підказку.";renderInstruction();return}

 if(type==='control'){if(value==='bars'||value==='candles')state.mode=value;else state.tf=value}
 state.done=true;wrong='';save();render();}
function renderInstruction(){creditIntro();syncCourseNavigation(state.done||state.completed.includes(state.step));const l=lesson();const contextNote=document.querySelector("#contextPanel p");if(contextNote)contextNote.textContent=l.type==="barScheme"?"Авторська схема. Після схеми повернемося до тієї самої свічки.":"У робочому вікні історичний графік SPY з IEX.";$('taskPanel').querySelector('h2').id='guideHeading';$('guideHeading').textContent="Ваша дія";
 let hint=wrong|| (state.done?l.feedback:l.hint);const dayRow=selectedDaily();if(state.done&&innerWidth<1000&&dayRow&&l.type==='point')hint+=' '+prec(dayRow[l.field])+' USD.';if(state.done&&dayRow&&l.type==='volume')hint+=' '+fmt(dayRow[5],0)+" акцій.";
 $('task').innerHTML='<div class="taskGuide"><strong class="guidePrompt">'+E(state.done?"Чудово!":l.prompt)+'</strong><span class="guideHint '+(state.done?'guide-success':'')+'" aria-live="polite">'+E(hint)+'</span></div>';
 document.querySelector('.workspace').dataset.lessonDone=String(state.done);const total=state.completed.length;courseProgressLabel(CourseNav.credit());$('stepTotal').textContent='';
 $('crumb').textContent="Початок навчання";$('title').textContent="Знайомство з графіком";$('phaseLabel').textContent="Вступ "+(state.step+1)+" з "+LESSONS.length+' · '+l.title;
 $('modules').innerHTML="<section class=\"module\"><div class=\"module-status\"><span>Графік і термінал</span><small>"+total+'/'+LESSONS.length+'</small></div>'+LESSONS.map((x,i)=>state.completed.includes(i)||CourseNav.skips[i]||i===state.step?'<div class="chapter '+(i===state.step?'cur':'')+'">'+E(x.title)+(state.completed.includes(i)?' ✓':CourseNav.skips[i]?' · пропущено':'')+'</div>':'').join('')+'</section>';
 $('subtitle').textContent=l.title;
 let extra='',r=selectedDaily();
 if(state.done&&r){if(state.step===1)extra="<div class=\"v9-values\"><span>Відкриття<br><b>"+prec(r[1])+'</b></span></div>';if(state.step===2||state.step===5)extra="<div class=\"v9-values\"><span>Відкриття<br><b>"+prec(r[1])+"</b></span><span>Закриття<br><b>"+prec(r[4])+'</b></span></div>';
 if(state.step===3)extra='<div class="v9-values"><span>Максимум<br><b>'+prec(r[2])+'</b></span></div>';
 if(state.step===4)extra="<div class=\"v9-values\"><span>Відкриття<br><b>"+prec(r[1])+'</b></span><span>Максимум<br><b>'+prec(r[2])+"</b></span><span>Мінімум<br><b>"+prec(r[3])+"</b></span><span>Закриття<br><b>"+prec(r[4])+'</b></span></div>';
 }
 $('theoryBody').innerHTML='<p>'+E(l.theory)+'</p>'+(state.done?"<div class=\"v9-feedback\"><strong>Правильно!</strong>"+E(l.feedback)+extra+'</div>':'');
 if($('lessonStatus'))$('lessonStatus').textContent=state.finished?"Перше знайомство з графіком завершено":state.done?"Дію виконано":"Виконайте виділену дію";
 $('next').textContent=state.finished?"Вступ пройдено ✓":state.done?"✓ Правильно":"Виконайте виділену дію";$('next').setAttribute('aria-disabled','true');$('next').disabled=true;$('next').classList.toggle('auto-success',state.done);
}
// Magnification redraws the same row, not a synthetic candle or a new question.
function introDetail(r,l,px,py,pw,ph){
 const green=r[4]>=r[1],color=green?'#328461':'#b65345',edge=state.done?'#25834f':'#ad6b04',halo=state.done?'#e7f5e9':'#fff2d4';
 const label=l.label||"Свічка",compact=ph<125,cx=compact?px+70:px+pw/2,hi=r[2],lo=r[3],top=compact?py+27:py+29,bottom=compact?py+ph-15:py+ph-43,sy=p=>bottom-(p-lo)/Math.max(hi-lo,1e-9)*(bottom-top),bw=compact?32:Math.min(45,pw*.40),oy=sy(r[1]),cy=sy(r[4]),by=Math.min(oy,cy),bh=Math.max(1.3,Math.abs(cy-oy)),point=l.type==='point',fy=point?sy(r[l.field]):null,fx=point&&l.field===1?cx-bw/2:point&&l.field===4?cx+bw/2:cx;
 const value=point?fmt(r[l.field])+' USD':'', activeAttr='id="introDetailTarget" class="teach-target" role="button" tabindex="'+(state.done?-1:0)+'" aria-label="'+E("Крупним планом: "+label+(value?' '+value:''))+'"';
 const labelX=compact?px+125:px+8,labelY=compact?py+33:bottom+11,labelW=compact?pw-137:pw-16,labelCX=labelX+labelW/2,labelH=compact?46:(point?28:22);
 let d='<g id="introDetailPanel" class="intro-detail-panel"><rect x="'+px+'" y="'+py+'" width="'+pw+'" height="'+ph+'" rx="8" fill="#f8fbfd" stroke="#bbd8e7" stroke-width="1.2"/><text x="'+(px+pw/2)+'" y="'+(py+(compact?13:17))+"\" font-size=\"12\" text-anchor=\"middle\" font-weight=\"bold\" fill=\"#264d64\">Та сама свічка крупним планом</text>";
 d+='<path d="M'+cx+' '+top+'V'+bottom+'" stroke="'+color+'" stroke-width="3"/><rect x="'+(cx-bw/2)+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="'+color+'"/>';
 d+='<g '+activeAttr+'>';
 if(point){d+='<circle cx="'+fx+'" cy="'+fy+'" r="10" fill="'+halo+'" stroke="'+edge+'" stroke-width="2.5"/><circle cx="'+fx+'" cy="'+fy+'" r="3" fill="'+edge+'"/><circle cx="'+fx+'" cy="'+fy+'" r="21" fill="transparent" pointer-events="all"/>'}
 else {d+='<rect x="'+(cx-bw/2-7)+'" y="'+(top-6)+'" width="'+(bw+14)+'" height="'+(bottom-top+12)+'" rx="5" stroke="'+edge+'" stroke-width="2.5" fill="none"/><rect x="'+(cx-bw/2-9)+'" y="'+(top-8)+'" width="'+(bw+18)+'" height="'+(bottom-top+16)+'" rx="5" fill="transparent" pointer-events="all"/>'}
 d+='<rect x="'+labelX+'" y="'+labelY+'" width="'+labelW+'" height="'+labelH+'" rx="5" fill="'+halo+'" stroke="'+edge+'"/><text x="'+labelCX+'" y="'+(compact?labelY+(point?18:28):bottom+(point?22:26))+'" font-size="12" font-weight="bold" fill="'+edge+'" text-anchor="middle">'+E(label)+'</text>'+(point?'<text x="'+labelCX+'" y="'+(compact?labelY+34:bottom+34)+'" font-size="11" fill="'+edge+'" text-anchor="middle">'+E(value)+'</text>':'')+'</g></g>';
 return d;
}
function renderChart(){
 view=Core.framePrefixWindow(H,state.tf,cutoff,defaultZoom);const rows=view.map(b=>b.row);if(state.tf==='D1')ensureTarget(rows);
 const chart=$('chart'),detailEnabled=state.step<6&&state.mode==='candles',desktop=innerWidth>=1000,workspace=document.querySelector('.workspace');
 workspace.dataset.introDetail=String(detailEnabled);
 let mobileDetail=$('introDetailMobile');
 if(!mobileDetail){mobileDetail=document.createElementNS('http://www.w3.org/2000/svg','svg');mobileDetail.id='introDetailMobile';mobileDetail.setAttribute('role','img');mobileDetail.setAttribute('aria-label',"Збільшене зображення тієї самої історичної свічки")}
 if(desktop){if(mobileDetail.parentElement!==$('rightTheory'))$('rightTheory').append(mobileDetail)}else if(mobileDetail.nextElementSibling!==chart.closest('.chartbox'))chart.closest('.chartbox').before(mobileDetail);
 mobileDetail.style.display=detailEnabled?'block':'none';mobileDetail.setAttribute('viewBox',desktop?'0 0 236 158':'0 0 320 98');
 const rect=chart.getBoundingClientRect(),svgWidth=Math.max(240,Math.round(rect.width||640)),height=Math.max(190,Math.round(rect.height||330)),g=Core.chartGeometry(svgWidth),{left,right}=g,candleRight=courseChartInset(left,right,svgWidth),dx=(candleRight-left)/rows.length,x=i=>left+(i+.5)*dx;
 const range=Core.chartRange(rows,[],Core.emptyAttempt(),undefined,[],true,true),top=state.step===5?37:10,volBot=height-26,volTop=volBot-Math.max(24,Math.min(43,Math.round(height*.13))),bot=volTop-4,{lo,hi}=courseChartPriceRange(rows,range,bot-10,svgWidth),y=p=>bot-(p-lo)/(hi-lo)*(bot-top),maxV=Math.max(1,...rows.map(r=>r[5])),w=Math.min(svgWidth<420?11:16,dx*(dx<10?.73:dx<30?.67:.59));
 let html='<rect width="'+svgWidth+'" height="'+height+'" fill="white"/>';
 for(let k=0;k<5;k++){let p=lo+(hi-lo)*k/4,yy=y(p);html+='<path d="M'+left+' '+yy+'H'+right+'" stroke="#dce8ee"/><text x="'+(right+4)+'" y="'+(yy+4)+'" font-size="12" fill="#53768b">'+fmt(p)+'</text>'}
 const dateText=i=>rows[i][0].slice(5,10)+(state.tf==='D1'?'':' '+rows[i][0].slice(11)),tc=document.createElement('canvas').getContext('2d');tc.font='11px Lato,Arial,sans-serif';
 const ticks=n=>Array.from({length:n},(_,j)=>{const i=Math.round((rows.length-1)*j/Math.max(1,n-1)),xx=x(i),label=dateText(i),ww=tc.measureText(label).width+2,anchor=j===0?'start':j===n-1?'end':'middle',l=anchor==='start'?xx:anchor==='end'?xx-ww:xx-ww/2;return {i,xx,label,anchor,l,r:l+ww}});
 let ts=ticks(Math.min(4,rows.length));while(ts.length>2&&ts.some((t,i)=>i>0&&t.l<ts[i-1].r+8))ts=ticks(ts.length-1);
 for(const t of ts)html+='<path d="M'+t.xx+' '+top+'V'+volBot+'" stroke="#e0ebf0"/><text class="date-tick" x="'+t.xx+'" y="'+(volBot+13)+'" text-anchor="'+t.anchor+'" font-size="11" fill="#58788b">'+E(t.label)+'</text>';
 const ti=rows.findIndex(r=>r[0]===state.targetDate),l=lesson();
 if(ti>=0&&(l.type==='candle'||l.type==='point'||l.type==='volume'))html+='<rect x="'+(x(ti)-Math.max(13,dx*.65))+'" y="'+top+'" width="'+(2*Math.max(13,dx*.65))+'" height="'+(volBot-top)+'" fill="'+(state.done?'#dcefe1':'#fff1cf')+'" opacity=".56"/>';
 rows.forEach((r,i)=>{const xx=x(i),color=r[4]>=r[1]?'#328461':'#b65345';
 html+='<path d="M'+xx+' '+y(r[2])+'V'+y(r[3])+'" stroke="'+color+'" stroke-width="'+(w>9?1.85:1.22)+'"/>';
 if(state.mode==='bars')html+='<path d="M'+(xx-w/2)+' '+y(r[1])+'H'+xx+'M'+xx+' '+y(r[4])+'H'+(xx+w/2)+'" stroke="'+color+'" stroke-width="1.8"/>';
 else html+='<rect stroke-width="0" x="'+(xx-w/2)+'" y="'+Math.min(y(r[1]),y(r[4]))+'" width="'+w+'" height="'+Math.max(.01,Math.abs(y(r[1])-y(r[4])))+'" fill="'+color+'"/>';
 html+='<rect x="'+(xx-w/2)+'" y="'+(volBot-r[5]/maxV*(volBot-volTop))+'" width="'+w+'" height="'+(r[5]/maxV*(volBot-volTop))+'" fill="'+color+'" opacity=".48"/>';
 });
 let target=null;
 let comparison=null;
 if(ti>=0&&state.step===5){
  const candidates=rows.map((r,i)=>({r,i})).filter(z=>z.r[4]<z.r[1]&&Math.abs(z.i-ti)>=Math.max(4,Math.ceil(rows.length*.25)));
  const z=candidates.sort((a,b)=>Math.abs(b.r[4]-b.r[1])-Math.abs(a.r[4]-a.r[1]))[0];
  if(z){
   tc.font='bold 12px Lato,Arial,sans-serif';
   const down={x:x(z.i),label:"Зниження"},up={x:x(ti),label:l.label};
   const items=[up,down].sort((a,b)=>a.x-b.x),min=left+2,max=right-2,gap=6,h=24,ly=5;
   for(const item of items){item.w=Math.max(57,Math.ceil(tc.measureText(item.label).width)+18);item.lx=Math.max(min,Math.min(max-item.w,item.x-item.w/2))}
   if(items[0].lx+items[0].w+gap>items[1].lx){items[0].lx=Math.max(min,Math.min(items[0].lx,items[1].lx-items[0].w-gap));items[1].lx=Math.min(max-items[1].w,Math.max(items[1].lx,items[0].lx+items[0].w+gap))}
   if(items[0].lx+items[0].w+gap>items[1].lx){items[0].lx=min;items[1].lx=max-items[1].w}
   for(const item of items){item.ly=ly;item.h=h;item.anchor=Math.max(item.lx+4,Math.min(item.lx+item.w-4,item.x))}
   comparison={up,down};
   const xx=down.x,a=Math.max(top,y(z.r[2])-4),b=Math.min(bot,y(z.r[3])+4);
   html+='<rect class="compare-decline-frame" x="'+(xx-w/2-3)+'" y="'+a+'" width="'+(w+6)+'" height="'+(b-a)+'" rx="3" stroke="#4f2792" stroke-width="1.5" fill="#f5deda" fill-opacity=".16"/><path d="M'+xx+' '+a+'L'+down.anchor+' '+(ly+h)+'" stroke="#4f2792" fill="none"/><rect class="compare-label decline-label" x="'+down.lx+'" y="'+ly+'" width="'+down.w+'" height="'+h+'" rx="5" fill="#fcf0ee" stroke="#643598"/><text x="'+(down.lx+down.w/2)+'" y="'+(ly+16)+'" font-size="12" font-weight="bold" text-anchor="middle" fill="#4f2792">'+E(down.label)+'</text>';
  }
 }

 if(ti>=0&&['candle','point','volume'].includes(l.type)){
  const r=rows[ti],baseX=x(ti),xx=baseX+(l.type==='point'&&state.mode==='bars'?(l.field===1?-w/2:l.field===4?w/2:0):0),c=state.done?'#153eab':'#ad6b04',bg=state.done?'#eff5ff':'#fff2d4',label=l.label;
  let hitTop=null,hitBottom=null;let yy=l.type==='candle'?(y(r[2])+y(r[3]))/2:l.type==='volume'?volBot-r[5]/maxV*(volBot-volTop)/2:y(r[l.field]);
  const labelW=comparison?comparison.up.w:Math.max(65,label.length*7+22),labelX=comparison?comparison.up.lx:Math.min(right-labelW-1,xx+w/2+11),labelY=comparison?comparison.up.ly:Math.max(top+3,Math.min(l.type==='volume'?volBot-24:bot-23,yy-12));
  if(l.type==='candle'){
   let a=Math.max(top,y(r[2])-5),b=Math.min(bot,y(r[3])+5),th=Math.max(26,b-a);
   if(th>b-a){a=Math.max(top,yy-th/2);b=Math.min(bot,yy+th/2)}hitTop=a;hitBottom=b;
   html+='<rect x="'+(xx-Math.max(11,w/2+5))+'" y="'+a+'" width="'+(2*Math.max(11,w/2+5))+'" height="'+(b-a)+'" rx="3" stroke="'+c+'" stroke-width="2.4" fill="none"/>';
  }else if(l.type==='volume'){
   let vh=Math.max(8,r[5]/maxV*(volBot-volTop)),a=volBot-vh-3;
   html+='<rect x="'+(xx-Math.max(9,w/2+4))+'" y="'+a+'" width="'+(2*Math.max(9,w/2+4))+'" height="'+(vh+5)+'" rx="3" stroke="'+c+'" stroke-width="2.3" fill="none"/>';
  }else html+='<circle cx="'+xx+'" cy="'+yy+'" r="9" fill="'+bg+'" fill-opacity=".82" stroke="'+c+'" stroke-width="2.3"/><circle cx="'+xx+'" cy="'+yy+'" r="3" fill="'+c+'"/>';
  // Label and large tap target are both live hit areas, mapped to exact point.
  html+='<path d="'+(comparison?'M'+xx+' '+hitTop+'L'+comparison.up.anchor+' '+(labelY+24):'M'+(xx+10)+' '+yy+'L'+labelX+' '+(labelY+12))+'" stroke="'+c+'" stroke-width="1.6" fill="none"/><g class="teach-target" role="button" tabindex="'+(state.done?-1:0)+'" aria-label="'+E(label)+'" id="teachTarget"><rect class="teach-halo'+(comparison?' compare-label growth-label':'')+'" x="'+labelX+'" y="'+labelY+'" width="'+labelW+'" height="24" rx="5" fill="'+bg+'" stroke="'+c+'" stroke-width="1.6"/><text x="'+(labelX+labelW/2)+'" y="'+(labelY+16)+'" text-anchor="middle" font-size="12" font-weight="bold" fill="'+c+'">'+E(label)+'</text>'+(hitTop!==null?'<rect x="'+(xx-15)+'" y="'+hitTop+'" width="30" height="'+(hitBottom-hitTop)+'" fill="transparent" pointer-events="all"/>':'<circle cx="'+xx+'" cy="'+yy+'" r="17" fill="transparent" pointer-events="all"/>')+'</g>';
  target={index:ti,x:xx,y:yy,labelX,labelY,labelW,type:l.type,field:l.field??null,price:l.field?r[l.field]:null};
 }
 mobileDetail.innerHTML=detailEnabled&&ti>=0?introDetail(rows[ti],l,2,2,desktop?232:316,desktop?154:94):'';
chart.dataset.dates=JSON.stringify(rows.map(r=>r[0]));
 chart.setAttribute('viewBox','0 0 '+svgWidth+' '+height);chart.setAttribute('preserveAspectRatio','none');chart.innerHTML=html;
 if(l.type==='barScheme'){const spec=studyPlates.T02,hot=spec.hotspot,vb=innerWidth<1000?[170,70,720,697]:spec.viewBox;chart.setAttribute('viewBox',vb.join(' '));chart.setAttribute('preserveAspectRatio','xMidYMid meet');chart.innerHTML='<defs><clipPath id="introBarCrop"><rect x="'+vb[0]+'" y="'+vb[1]+'" width="'+vb[2]+'" height="'+vb[3]+'"/></clipPath></defs><image clip-path="url(#introBarCrop)" href="'+E(spec.src)+'" x="0" y="0" width="'+spec.width+'" height="'+spec.height+"\"/><g id=\"introBarSchemeTarget\" role=\"button\" tabindex=\"0\" aria-label=\"Натисніть на синій бар\" class=\"teach-target\"><rect x=\""+hot.x+'" y="'+hot.y+'" width="'+hot.w+'" height="'+hot.h+'" rx="8" stroke="#ad6b04" stroke-width="5" fill="#fff0c8" fill-opacity=".15"/><rect x="'+hot.x+'" y="'+hot.y+'" width="'+hot.w+'" height="'+hot.h+'" fill="transparent" pointer-events="all"/></g>';$('introBarSchemeTarget').onclick=e=>{e.stopPropagation();onAction('barScheme')};$('introBarSchemeTarget').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onAction('barScheme')}}}
 if($('introDetailTarget')&&!state.done){$('introDetailTarget').onclick=e=>{e.stopPropagation();onAction(l.type)};$('introDetailTarget').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onAction(l.type)}}}
 if($('teachTarget')&&!state.done){$('teachTarget').onclick=e=>{e.stopPropagation();onAction(l.type)};$('teachTarget').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onAction(l.type)}}}
 meta={svgWidth,height,left,right,plotWidth:right-left,last:x(rows.length-1),gap:(right-x(rows.length-1))/(right-left),target,tf:state.tf,count:rows.length,range:[lo,hi],cutoff:rows.at(-1)[0]};
 $('frames').innerHTML=['M5','M15','H1','D1'].map(t=>'<button data-tf="'+t+'" '+(!state.done&&l.control===t?'class="teach-action"':'disabled')+' '+(state.tf===t?'aria-current="true"':'')+'>'+t+'</button>').join('');
 $$('[data-tf]').forEach(b=>b.onclick=()=>onAction('control',b.dataset.tf));
 $('bars').disabled=state.done||l.control!=='bars';$('bars').classList.toggle('teach-action',!state.done&&l.control==='bars');$('bars').onclick=()=>onAction('control','bars');
 $('candles').disabled=state.done||l.control!=='candles';$('candles').classList.toggle('teach-action',!state.done&&l.control==='candles');$('candles').onclick=()=>onAction('control','candles');$('candles').classList.toggle('active',state.mode==='candles');$('bars').classList.toggle('active',state.mode==='bars');
 $('symbol').textContent='SPY · '+state.tf+' · IEX';
 const r=ti>=0?rows[ti]:rows.at(-1);$('ohlc').textContent=(state.mode==='bars'?"Барів: ":"Свічок: ")+rows.length+" · Історичний графік";if(l.type==='barScheme'){$('symbol').textContent="Авторська схема · навчання";$('ohlc').textContent="Авторська схема."}
 $('next1').textContent=state.tf==='D1'?'+1 день':"+1 свічка";$('next7').textContent=state.tf==='D1'?"+7 днів":"+7 свічок";
 $('account').innerHTML="<div>Баланс<strong>10 000,00 USD</strong></div><div>Кошти<strong>10 000,00 USD</strong></div><div>Відкритий P/L<strong>0,00 USD</strong></div>";
 $('positions').innerHTML='<div class="position empty"></div>'.repeat(4)
}
function placeMobileNext(){const w=document.querySelector('.workspace'),slot=$('lessonNextSlot'),term=$('terminalMain');if(!slot||!term)return;const r=slot.getBoundingClientRect(),t=term.getBoundingClientRect(),h=window.visualViewport?.height||innerHeight,off=(r.bottom>h-5||r.top<0);w.dataset.floatNext=String(false);w.style.setProperty('--lesson-next-left',Math.max(8,t.left+8)+'px');w.style.setProperty('--lesson-next-width',Math.max(120,t.width-16)+'px')}
function render(){if(working)return;working=true;MobileTaskGuide.beginLayout();try{renderChart();renderInstruction();save();placeMobileNext();MobileTaskGuide.schedule('intro:'+state.step+(state.done?':done':''),()=>state.done?null:document.querySelector('#introBarSchemeTarget,#teachTarget,.teach-action'),state.done)}finally{working=false;MobileTaskGuide.endLayout()}}
window.addEventListener('scroll',placeMobileNext,{passive:true});window.addEventListener('resize',placeMobileNext,{passive:true});window.visualViewport?.addEventListener('resize',placeMobileNext,{passive:true});
const introChartClick=e=>{if(state.done||lesson().type==='control')return;const t=meta.target;if(!t)return;const r=$('chart').getBoundingClientRect(),px=(e.clientX-r.left)*meta.svgWidth/r.width,py=(e.clientY-r.top)*meta.height/r.height;if(Math.hypot(px-t.x,py-t.y)<20)onAction(lesson().type);else {wrong="Натисніть на помаранчеву підказку.";renderInstruction()}}; $('chart').addEventListener('click',introChartClick);
function creditIntro(){if(state.done&&!state.completed.includes(state.step)){state.completed.push(state.step);CourseNav.unskip(state.step);save()}}
let introTransitionPending=false;
function moveIntro(i){if(introTransitionPending)return false;cancelIntroTimer();creditIntro();if(i<0){CourseNav.announce("Це перше завдання");render();return false}
 if(i>=LESSONS.length){if(!window.courseSPYReady()){introTransitionPending=true;window.loadCourseSPYForNavigation().then(ok=>{introTransitionPending=false;if(ok)moveIntro(i);else render()},()=>{introTransitionPending=false;render()});return true}state.finished=true;save();CourseNav.move(8);cleanup();onComplete();return true}
 CourseNav.move(i);state.step=i;state.done=state.completed.includes(i);state.tf=i===6&&state.done?'H1':'D1';state.mode='candles';state.finished=false;wrong='';save();render();if(innerWidth>=1000)window.scrollTo(0,0);return true}
function advanceIntro(){/* Navigation is handled only by the explicit course button. */}
bindCourseNavigation(action=>{creditIntro();if(action==='next'&&!state.completed.includes(state.step))return;if(action==='skip'&&!state.completed.includes(state.step))CourseNav.skip(state.step);moveIntro(state.step+(action==='back'?-1:1))});
function scheduleIntro(){/* Feedback stays until the learner chooses Next. */}
$('next').onclick=null;
function cancelIntroTimer(){clearTimeout(autoTimer);autoTimer=null}
window.addEventListener('pagehide',cancelIntroTimer);window.addEventListener('pageshow',scheduleIntro);
$('menu').onclick=()=>$('sidebar').classList.toggle('show');
$('resetProgress').onclick=()=>{if(confirm("Почати знайомство з графіком заново?")){clearTimeout(autoTimer);localStorage.setItem('arapov-course-v11-1-fresh','1');localStorage.removeItem(KEY);localStorage.removeItem('arapov-terminal-course-v11-1-ru');CourseNav.reset();location.reload()}};
for(const id of ['buy','sell','close','zoom15','zoom30','zoomOriginal','zoomIn','zoomOut','fx','undo','exactMark','candles','next1','next7','journalBtn'])if($(id))$(id).disabled=true;
$$('[data-mark]').forEach(b=>b.disabled=true);$('answerDock').hidden=true;$('roadmap').hidden=$('trainerExtra').hidden=$('finalTask').hidden=true;
document.querySelector('.footerActions').hidden=true;document.querySelector('.workspace').dataset.tab='practice';document.querySelector('.workspace').dataset.scene='terminal';
render();
let last='',timer=null;const introObserver=new ResizeObserver(()=>{let r=$('chart').getBoundingClientRect(),s=Math.round(r.width)+'x'+Math.round(r.height);if(s!==last&&r.width>0&&r.height>0){last=s;clearTimeout(timer);timer=setTimeout(render,30)}});introObserver.observe($('chart'));
function cleanup(){$('introDetailMobile')?.remove();delete document.querySelector('.workspace').dataset.introDetail;cancelIntroTimer();window.removeEventListener('pagehide',cancelIntroTimer);window.removeEventListener('pageshow',scheduleIntro);$('next').classList.remove('auto-success');document.querySelector('.workspace').dataset.intro='false';introObserver.disconnect();clearTimeout(timer);$('chart').removeEventListener('click',introChartClick);window.removeEventListener('scroll',placeMobileNext);window.removeEventListener('resize',placeMobileNext);window.visualViewport?.removeEventListener('resize',placeMobileNext);for(const e of document.querySelectorAll('#terminalMain button,#next,#menu,#resetProgress')){e.onclick=null;e.disabled=false;e.classList.remove('teach-action');e.removeAttribute('aria-disabled')}document.querySelector('.workspace').dataset.floatNext='false';document.querySelector('.footerActions').hidden=false;}


if(state.finished&&CourseNav.index===null){cleanup();onComplete()}
}
function introFinished(){if(CourseNav.index!==null)return CourseNav.index>=8;try{
  let x=localStorage.getItem('arapov-v11-1-intro-ru');

  return !!JSON.parse(x)?.finished
 }catch{return false}}
