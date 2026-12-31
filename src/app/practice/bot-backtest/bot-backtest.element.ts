import {coinloreCandles as data} from '../replay/coinlore-candles.data';
import {calculateIndicators,calculateCombinations,INDICATORS,COMBINATIONS,type LabKind} from '../signal-lab/signal-lab.model';
import {COMBINATION_COPY} from '../signal-lab/signal-lab.copy';
import {AI_DECISIONS,AI_TRIALS} from '../ai-trading/ai-trading.data';
import {portfolio,grid,aiTradeSignals,DEFAULTS,type Mode,type Settings,type Result} from './bot-backtest.model';
import {COPY,AI_TAB_COPY,AVERAGING_COPY} from './bot-backtest.copy';
import {STYLE} from './bot-backtest.style';

const N=data.length;
const AI_SIGNALS=aiTradeSignals(AI_DECISIONS);
let definitions:ReturnType<typeof calculateIndicators>&ReturnType<typeof calculateCombinations>|undefined;
const getDefinitions=()=>definitions??=(function(){const d=calculateIndicators(data);return {...d,...calculateCombinations(data,d)};})();
type Lang=keyof typeof COPY;
const esc=(v:string|number)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
class BotBacktestElement extends HTMLElement{
 private root=this.attachShadow({mode:'open'});
 // Start each fresh workshop instance with conditional Long/Short; the shared settings preserve a learner's manual choice across tabs.
 private settings:Settings={...DEFAULTS,mode:'reverse'};
 private rule:LabKind='sma';
 private source:'indicators'|'ai'='indicators';
 private averageMode:'grid'|'martin'='grid';
 private limitMode={grid:true,martin:true};
 private initialized=false;
 private selectedAI:number|null=null;
 private range=365; private start=0; private page=0; private selected:number|null=null;
 private output!:Result; private resultKey?:string; private observer?:ResizeObserver;private frame=0;
 // Stable result panels should not be recreated when selecting a trade or paging.
 private readonly resultMarkup=new WeakMap<HTMLElement,string>();
 private setResultMarkup(node:HTMLElement,markup:string){
  if(this.resultMarkup.get(node)===markup)return;
  node.innerHTML=markup;this.resultMarkup.set(node,markup);
 }
 private readonly renderedPlots=new WeakMap<Element,{result:Result;key:string}>();
 private get locale():Lang{const l=this.getAttribute('lang')??document.documentElement.lang;return l.startsWith('uk')?'uk':l.startsWith('en')?'en':'ru';}
 private get copy(){return COPY[this.locale];}
 private get isAveraging(){return this.getAttribute('mode')==='averaging';}
 private get mode():Mode{return this.isAveraging?this.averageMode:'bot';}
 private get limited(){return !this.isAveraging||this.limitMode[this.averageMode];}
 private get index(){return this.mode==='bot'?0:this.mode==='grid'?1:2;}
 private el<T extends HTMLElement=HTMLElement>(id:string){return this.root.getElementById(id) as T;}
 private formats=new Map<string,Intl.NumberFormat>();
 private fmt(v:number,d=2){const lang=this.locale,key=lang+':'+d;let format=this.formats.get(key);if(!format){format=new Intl.NumberFormat(lang,{minimumFractionDigits:d,maximumFractionDigits:d});this.formats.set(key,format);}return format.format(v);}
 private usd(v:number){return this.fmt(v)+' $';}
 private date(i:number){return data[i][0].split('-').reverse().join('.');}
 static get observedAttributes(){return ['lang','mode','data-rule','data-view'];}
 private applyCatalogueIntent(name:string,value:string|null){
  if(!value)return;
  if(name==='data-rule'&&!this.isAveraging&&([...INDICATORS,...COMBINATIONS] as readonly string[]).includes(value)){
   this.source='indicators';this.rule=value as LabKind;this.settings={...DEFAULTS,mode:'reverse'};
  }else if(name==='data-view'&&!this.isAveraging&&(value==='ai'||value==='indicators')){
   this.source=value;this.settings={...DEFAULTS,mode:'reverse'};
  }else if(name==='data-view'&&this.isAveraging&&['grid-limited','grid-unlimited','martin-limited','martin-unlimited'].includes(value)){
   this.averageMode=value.startsWith('martin')?'martin':'grid';this.limitMode[this.averageMode]=value.endsWith('-limited')&&!value.endsWith('-unlimited');this.settings={...DEFAULTS,mode:'long'};
  }else return;
  this.selected=null;this.selectedAI=null;this.page=0;
 }
 connectedCallback(){if(!this.initialized){if(this.isAveraging)this.settings.mode='long';this.applyCatalogueIntent('data-rule',this.getAttribute('data-rule'));this.applyCatalogueIntent('data-view',this.getAttribute('data-view'));this.initialized=true;}this.mount();}
 disconnectedCallback(){this.observer?.disconnect();cancelAnimationFrame(this.frame);}
 attributeChangedCallback(name:string,_old:string|null,value:string|null){if(this.isConnected){this.applyCatalogueIntent(name,value);this.mount();}}
 private mount(){
  this.observer?.disconnect();cancelAnimationFrame(this.frame);
  const c=this.copy,t=c.table,g=c.chart,ai=AI_TAB_COPY[this.locale],av=AVERAGING_COPY[this.locale];
  this.root.innerHTML=`<style>${STYLE}</style><section class="panel" aria-label="${esc(this.isAveraging?av.title:c.titles[0])}"><div class="strategy-tabs" role="group" aria-label="${esc(this.isAveraging?av.title:c.titles[0])}">${this.isAveraging?`<button class="btn" data-average="grid">${av.grid}</button><button class="btn" data-average="martin">${av.martin}</button>`:`<button class="btn" data-source="indicators">${ai.indicators}</button><button class="btn" data-source="ai">${ai.ai}</button>`}</div>${this.isAveraging?`<div class="strategy-tabs limit-tabs" role="group" aria-label="${esc(av.limitLabel)}"><button class="btn" data-limit="yes">${av.limited}</button><button class="btn" data-limit="no">${av.unlimited}</button></div><p class="note limit-note" id="limit-note"></p>`:``}<div class="rule"><p id="source-intro"></p><p id="rule-copy"></p></div><div id="controls" class="controls"></div><div id="stats" class="stats" aria-live="polite"></div><div class="chart"><div class="chart-head"><b>BTC/USD · 1${this.locale==='en'?'D':'Д'}</b><span id="dates"></span><div class="cluster"><button class="btn" id="left" aria-label="${t[10]}">‹</button><button class="btn" data-range="45">${g[1]}</button><button class="btn" data-range="90">${g[2]}</button><button class="btn" data-range="365">${g[3]}</button><button class="btn" id="right" aria-label="${t[11]}">›</button></div></div><svg id="price" role="img" aria-label="BTC/USD"></svg><div class="chart-head"><b>${g[4]}</b><span>${g[5]}</span></div><svg id="equity" role="img" aria-label="${g[4]}"></svg></div><div class="legend">${[g[6],...(this.mode==='grid'?[]:[g[7]]),g[8],g[9]].map((l,i)=>`<span style="--c:${({'buy':'#378569','short':'#b34f42','exit':'#006e9d','blocked':'#af8030'})[i===0?'buy':l===g[7]?'short':l===g[8]?'exit':'blocked']}">${l}</span>`).join('')}</div><p class="note" id="ai-marks" hidden>${ai.marks}</p><div class="risk ai-explanation" id="ai-explanation" hidden></div><div class="risk" id="risk"></div><div class="risk funding-detail" id="funding-detail" hidden></div><details id="ai-decisions" hidden><summary>${ai.decisions}</summary><div class="ai-points" id="ai-points"></div><p id="ai-point-detail"></p></details><div class="section"><h2>${t[0]}</h2><span id="count"></span></div><div class="table"><table><thead><tr>${t.slice(1,9).map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody id="rows"></tbody></table></div><div class="pagination"><button class="btn" id="prevpage">${t[10]}</button><span id="page"></span><button class="btn" id="nextpage">${t[11]}</button></div><div class="risk" id="detail"></div><details><summary>${c.methodTitle}</summary><p>${c.method[this.index]}</p></details><p class="note">${c.note} <a href="https://www.coinlore.com/" target="_blank" rel="noopener">CoinLore ↗</a> · ${c.foot}</p></section>`;
  this.root.querySelectorAll<HTMLButtonElement>('[data-average]').forEach(b=>b.onclick=()=>{
   const mode=b.dataset['average']==='martin'?'martin':'grid';if(mode===this.averageMode)return;
   this.averageMode=mode;this.selected=null;this.selectedAI=null;this.page=0;this.mount();
  });
  this.root.querySelectorAll<HTMLButtonElement>('[data-limit]').forEach(b=>b.onclick=()=>{
   const enabled=b.dataset['limit']==='yes';if(enabled===this.limited)return;
   this.limitMode[this.averageMode]=enabled;this.selected=null;this.page=0;this.controls();this.render();
  });
  this.root.querySelectorAll<HTMLButtonElement>('[data-source]').forEach(b=>b.onclick=()=>{
   const source=b.dataset['source']==='ai'?'ai':'indicators';if(source===this.source)return;
   this.source=source;this.selected=null;this.selectedAI=null;this.page=0;this.controls();this.render();
  });
  this.el('ai-points').innerHTML=(this.isAveraging?[]:AI_DECISIONS).map(([i,decision],k)=>`<button class="btn ai-point ${decision.toLowerCase()}" data-ai-point="${k}">${this.date(i)} · ${decision}</button>`).join('');
  this.root.querySelectorAll<HTMLButtonElement>('[data-ai-point]').forEach(b=>b.onclick=()=>this.selectAI(Number(b.dataset['aiPoint']),true));
  this.controls();this.el<HTMLButtonElement>('left').onclick=()=>{this.start=Math.max(0,this.start-Math.floor(this.range/2));this.draw();};
  this.el<HTMLButtonElement>('right').onclick=()=>{this.start=Math.min(N-this.range,this.start+Math.floor(this.range/2));this.draw();};
  this.el<HTMLButtonElement>('prevpage').onclick=()=>{--this.page;this.render();};
  this.el<HTMLButtonElement>('nextpage').onclick=()=>{++this.page;this.render();};
  this.root.querySelectorAll<HTMLButtonElement>('[data-range]').forEach(b=>b.onclick=()=>{this.range=Number(b.dataset['range']);this.start=Math.max(0,Math.min(N-this.range,this.selectedAI!==null?AI_DECISIONS[this.selectedAI][0]-15:this.selected===null?N-this.range:this.output.deals[this.selected].start-15));this.draw();});
  this.render();
  this.observer=new ResizeObserver(()=>{cancelAnimationFrame(this.frame);this.frame=requestAnimationFrame(()=>this.draw());});
  this.observer.observe(this.el('price').parentElement!);
 }
 private selectAI(k:number,fromList=false){
  if(k<0||k>=AI_DECISIONS.length)return;
  this.selectedAI=k;this.selected=null;
  if(fromList){this.range=45;this.start=Math.max(0,Math.min(N-this.range,AI_DECISIONS[k][0]-15));}
  this.render();
  this.el('ai-explanation').scrollIntoView({block:'nearest',behavior:'instant'});
 }
 private controls(){
  const c=this.copy,l=c.labels,h=c.hints;
  type Key=Exclude<keyof Settings,'limitSteps'>|'rule';
  const pick=(name:string,key:Key,values:readonly (readonly [string|number,string])[],hint='')=>{
   const current=key==='rule'?this.rule:this.settings[key];
   return `<label>${esc(name)}<select data-key="${key}" aria-label="${esc(name)}">${values.map(([v,txt])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(txt)}</option>`).join('')}</select>${hint?'<small>'+esc(hint)+'</small>':''}</label>`;
  };
  const amounts=(a:number[])=>a.map(v=>[v,this.fmt(v,0)+' USD'] as const);
  const percentages=(a:number[])=>a.map(v=>[v,this.fmt(v,Number.isInteger(v)?0:v===.05?2:1)+'%'] as const);
  const ints=(a:number[])=>a.map(v=>[v,String(v)] as const);
  let html=pick(l[0],'capital',amounts([1000,5000,10000,50000]))+pick(l[1],'fee',percentages([0,.05,.1,.2,.5]),h[0]);
  if(this.mode!=='grid'){if(this.source==='indicators')html+=pick(l[2],'rule',[...INDICATORS,...COMBINATIONS].map(k=>[k,COMBINATION_COPY[this.locale].rules[k][0]] as const));html+=pick(l[3],'mode',[['long',h[1]],['reverse',h[2]]]);}
  if(this.mode==='bot')html+=pick(l[4],'allocation',percentages([10,25,50,90]),h[3]);
  if(this.mode==='grid')html+=pick(l[5],'spacing',percentages([2,3,5,10]),h[4])+pick(l[6],'stake',amounts([100,250,500,1000]))+(this.limited?pick(l[7],'maxBuys',ints([3,5,8,12]),h[5]):'')+pick(l[8],'take',percentages([1,2,3,5]),h[6]);
  if(this.mode==='martin')html+=pick(l[9],'stake',amounts([100,250,500,1000]))+pick(l[10],'multiplier',[1.5,2,3].map(v=>[v,'×'+this.fmt(v,v===1.5?1:0)] as const),h[7])+(this.limited?pick(l[11],'maxSteps',ints([2,3,4,5]),AVERAGING_COPY[this.locale].limitHint):'');
  this.el('controls').innerHTML=html;this.el('controls').classList.toggle('ai-controls',this.source==='ai');
  this.root.querySelectorAll<HTMLSelectElement>('select').forEach(e=>e.onchange=()=>{const key=e.dataset['key'] as Key;if(key==='rule')this.rule=e.value as LabKind;else if(key==='mode')this.settings.mode=e.value==='reverse'?'reverse':'long';else this.settings[key]=Number(e.value);this.page=0;this.selected=null;this.selectedAI=null;this.render();});
 }
 // Navigation and selection do not change the simulated portfolio. Retain only
 // the last result and invalidate on every calculation input, not UI state.
 private calculate(settings:Settings,isAI:boolean):Result{
  const key=JSON.stringify([this.mode,isAI,this.rule,settings]);
  if(this.resultKey!==key){
   this.output=this.mode==='grid'?grid(data,settings):portfolio(data,isAI?AI_SIGNALS:getDefinitions()[this.rule].signals,settings,this.mode==='martin');
   this.resultKey=key;
  }
  return this.output;
 }
 private render(){
  const c=this.copy,t=c.table,s=c.stats,r=c.risk,settings={...this.settings,limitSteps:this.limited};
  const ai=AI_TAB_COPY[this.locale],av=AVERAGING_COPY[this.locale],isAI=!this.isAveraging&&this.source==='ai';
  const a=this.calculate(settings,isAI);
  this.root.querySelectorAll<HTMLButtonElement>('[data-limit]').forEach(b=>{const chosen=(b.dataset['limit']==='yes')===this.limited;b.classList.toggle('on',chosen);b.setAttribute('aria-pressed',String(chosen));});
  if(this.isAveraging)this.el('limit-note').textContent=this.limited?av.limitedNote:av.unlimitedNote;
  this.root.querySelectorAll<HTMLButtonElement>('[data-average]').forEach(b=>{const chosen=b.dataset['average']===this.averageMode;b.classList.toggle('on',chosen);b.setAttribute('aria-pressed',String(chosen));});
  this.root.querySelectorAll<HTMLButtonElement>('[data-source]').forEach(b=>{const chosen=b.dataset['source']===this.source;b.classList.toggle('on',chosen);b.setAttribute('aria-pressed',String(chosen));});
  this.el('source-intro').textContent=this.isAveraging?(this.mode==='grid'?av.gridIntro:av.martinIntro):isAI?ai.method:c.intro[this.index];
  const rule=COMBINATION_COPY[this.locale].rules[this.rule];this.el('rule-copy').textContent=isAI?ai.distinction:'Buy: '+rule[2]+' Sell: '+rule[3];
  this.el('rule-copy').hidden=this.mode==='grid';
  this.el('ai-marks').hidden=!isAI;this.el('ai-decisions').hidden=!isAI;
  const selected=this.selectedAI===null?null:AI_DECISIONS[this.selectedAI];
  this.el('ai-point-detail').textContent=selected?ai.chosen+': '+this.date(selected[0])+' · '+selected[1]:'';
  const explanation=this.el('ai-explanation');explanation.hidden=!isAI||!selected;
  if(isAI&&selected&&this.selectedAI!==null){
   const reason=AI_TRIALS[this.selectedAI].reason[this.locale],next=selected[0]+1;
   const actions=a.marks.filter(m=>m.i===next&&m.kind!=='blocked').map(m=>(m.kind==='exit'?c.chart[8]:m.kind==='buy'?c.chart[6]:c.chart[7])+' '+this.usd(m.price));
   explanation.innerHTML=`<b>${esc(ai.chosen)}: ${esc(this.date(selected[0]))} · ${esc(selected[1])}</b><p lang="${this.locale}">${esc(reason)}</p><small>${esc(this.locale==='ru'?ai.original:ai.translation)} ${esc(ai.reasonNote)}</small><p><b>${esc(ai.nextOpen)}: ${esc(this.usd(data[next][1]))}</b> · ${esc(actions.length?ai.executed+': '+actions.join(' · '):ai.noAction)}</p>`;
  }else explanation.textContent='';
  this.root.querySelectorAll<HTMLButtonElement>('[data-ai-point]').forEach(b=>{const chosen=Number(b.dataset['aiPoint'])===this.selectedAI;b.classList.toggle('on',chosen);b.setAttribute('aria-pressed',String(chosen));});
  const items=[
   [s[0],this.usd(a.final),s[5]+' '+this.usd(a.initial),a.profit>=0?'up':'down'],
   [s[1],(a.returnPct>0?'+':'')+this.fmt(a.returnPct)+'%',s[6],a.profit>=0?'up':'down'],
   [s[2],this.fmt(a.drawdown)+'%',s[7],'down'],
   [s[3],a.deals.length,`${a.wins} ${s[8]} · ${a.losses} ${s[9]}`,''],
   [s[4],this.usd(a.fees),s[10],'']
  ];
  this.setResultMarkup(this.el('stats'),items.map(([l,v,sub,style])=>`<div class="metric"><small>${l}</small><b class="${style}">${v}</b><span>${sub}</span></div>`).join(''));
  const reason=a.stopped==='limit'?r[6]:a.stopped==='capital'?r[7]:r[8];
  this.el('risk').textContent=this.mode==='grid'?`${r[0]}: ${a.maxSteps} · ${r[1]}: ${this.usd(a.maxUsed!)} · ${r[2]}: ${a.blocked}`:this.mode==='martin'?`${r[3]}: ${this.usd(a.stakePeak!)} · ${r[4]}: ${a.maxStreak} · ${a.stopped?r[5]+reason:r[9]}`:r[10]+(a.stopped?' '+r[5]+reason:'');
  const funding=this.el('funding-detail'),refusals=a.fundingRefusals??[];funding.hidden=!this.isAveraging||!refusals.length;
  if(!funding.hidden)this.setResultMarkup(funding,refusals.map(f=>`<p><b>${esc(this.date(f.i))} · ${esc(f.kind==='position'?av.positionRefused:f.kind==='next-cycle'?av.cycleRefused:av.purchaseRefused)}</b><br>${esc(av.required)}: ${esc(this.usd(f.required))} + ${esc(av.commission)} ${esc(this.usd(f.fee))} = ${esc(this.usd(f.required+f.fee))}<br>${esc(av.available)}: ${esc(this.usd(f.available))}.</p>`).join(''));
  else this.setResultMarkup(funding,'');
  const pages=Math.max(1,Math.ceil(a.deals.length/8));this.page=Math.max(0,Math.min(pages-1,this.page));
  this.el('count').textContent=a.deals.length+' · '+s[10];
  const reasonLabel=(k:string)=>k==='opposite'?t[14]:k==='end'?t[15]:k==='target'?t[16]:t[17];
  const dir=(d:Result['deals'][number])=>this.mode==='grid'?'Buy ×'+d.steps:d.dir===1?'Long':'Short';
  this.el('rows').innerHTML=a.deals.slice(this.page*8,this.page*8+8).map((d,k)=>`<tr data-trade="${this.page*8+k}" class="${this.selected===this.page*8+k?'selected':''}"><td><button>${this.date(d.start)}</button></td><td>${this.date(d.end)}</td><td>${dir(d)}</td><td>${this.usd(d.entry)}</td><td>${this.usd(d.exit)}</td><td>${this.usd(d.notional)}</td><td class="${d.pnl>0?'up':d.pnl<0?'down':''}">${this.usd(d.pnl)}</td><td>${reasonLabel(d.reason)}</td></tr>`).join('')||`<tr><td colspan="8">${t[9]}</td></tr>`;
  this.root.querySelectorAll<HTMLTableRowElement>('[data-trade]').forEach(e=>e.onclick=()=>{this.selected=Number(e.dataset['trade']);this.selectedAI=null;const d=a.deals[this.selected];this.range=d.end-d.start>=80?365:90;this.start=Math.max(0,Math.min(N-this.range,d.start-10));this.render();});
  this.el('page').textContent=(this.page+1)+' / '+pages;this.el<HTMLButtonElement>('prevpage').disabled=this.page===0;this.el<HTMLButtonElement>('nextpage').disabled=this.page===pages-1;
  const d=this.selected===null?undefined:a.deals[this.selected];
  this.el('detail').textContent=d?`${t[13]}: ${this.date(d.start)} – ${this.date(d.end)} · ${dir(d)} · ${t[4]}: ${this.usd(d.entry)} · ${t[5]}: ${this.usd(d.exit)} · ${t[6]}: ${this.usd(d.notional)} · ${t[7]}: ${this.usd(d.pnl)} · ${reasonLabel(d.reason)}`:t[12];
  this.draw();
 }
 private draw(){
  const a=this.output;if(!a)return;
  const end=Math.min(N,this.start+this.range),rows=data.slice(this.start,end),eq=a.equity.slice(this.start,end);
  const chart=(id:string,isEq:boolean)=>{
   const svg=this.root.getElementById(id)!;
   const W=Math.max(200,Math.round(svg.getBoundingClientRect().width));
   // Pagination does not change price/equity geometry or the simulated result.
   // A new SVG after mount receives a fresh WeakMap entry.
   const key=JSON.stringify([W,this.locale,this.source,this.start,this.range,this.selected,this.selectedAI]);
   const prior=this.renderedPlots.get(svg);
   if(prior?.result===a&&prior.key===key)return;
   const H=isEq?94:W<480?195:200,L=12,R=W<300?52:62,T=12,B=24,pw=W-L-R,ph=H-T-B,sp=pw/(this.range+Math.max(3,Math.round(this.range*.04)));
   const x=(i:number)=>L+(i-this.start+.5)*sp;
   const v=isEq?eq.map(e=>e.value):rows.flatMap(c=>[c[2],c[3]]);
   if(isEq)v.push(a.initial);let lo=Math.min(...v),hi=Math.max(...v),pad=(hi-lo)*.08||Math.max(Math.abs(hi)*.03,1);lo-=pad;hi+=pad;
   const y=(z:number)=>T+(hi-z)/(hi-lo)*ph,cw=Math.max(.6,Math.min(10,sp*.64));svg.setAttribute('viewBox','0 0 '+W+' '+H);
   let html='';
   for(let j=0;j<=(isEq?2:4);j++){const val=hi-(hi-lo)*j/(isEq?2:4),yy=y(val);html+=`<line class="grid" x1="${L}" x2="${L+pw}" y1="${yy}" y2="${yy}"/><text class="tick" x="${L+pw+4}" y="${yy+4}">${this.fmt(val,0)}</text>`;}
   const n=W<480?3:6;
   for(let j=0;j<=n;j++){const i=this.start+Math.round((rows.length-1)*j/n),xx=x(i);html+=`<line class="grid" x1="${xx}" x2="${xx}" y1="${T}" y2="${T+ph}"/><text class="tick" x="${Math.max(25,xx)}" y="${T+ph+17}" text-anchor="middle">${this.date(i).slice(0,5)}</text>`;}
   if(isEq)html+=`<path d="${eq.map((e,k)=>(k?'L':'M')+x(e.i)+' '+y(e.value)).join(' ')}" fill="none" stroke="#006e9d" stroke-width="1.8"/><line x1="${L}" x2="${L+pw}" y1="${y(a.initial)}" y2="${y(a.initial)}" stroke="#8da8bc" stroke-dasharray="4 3"/>`;
   else{
    rows.forEach((c,j)=>{const xx=x(j+this.start),color=c[4]>=c[1]?'#378569':'#b34f42';html+=`<line x1="${xx}" x2="${xx}" y1="${y(c[2])}" y2="${y(c[3])}" stroke="${color}"/><rect x="${xx-cw/2}" y="${Math.min(y(c[1]),y(c[4]))}" width="${cw}" height="${Math.max(1,Math.abs(y(c[1])-y(c[4])))}" fill="${color}"/>`;});
    for(const m of a.marks){if(m.i<this.start||m.i>=end)continue;const color={buy:'#378569',sell:'#b34f42',exit:'#006e9d',blocked:'#af8030'}[m.kind];html+=`<circle cx="${x(m.i)}" cy="${y(m.price)}" r="${m.kind==='exit'?3.6:4.5}" fill="${color}" stroke="white" stroke-width="1"><title>${this.date(m.i)} ${this.usd(m.price)}</title></circle>`;}
   }
   if(!isEq&&this.source==='ai')for(const [k,[i,decision]] of AI_DECISIONS.entries()){
    if(i<this.start||i>=end)continue;
    const xx=x(i),yy=y(data[i][4]),r=this.range===365?3.5:5,color=decision==='BUY'?'#378569':decision==='SELL'?'#b34f42':'#72889a';
    const label=this.date(i)+' '+decision;
    if(decision==='SKIP')html+=`<circle class="ai-event-marker" data-ai-event="${k}" role="button" tabindex="0" aria-label="${esc(label)}" cx="${xx}" cy="${yy}" r="${r}" fill="#72889a" stroke="white" stroke-width=".7"><title>${label}</title></circle>`;
    else{const side=decision==='BUY'?1:-1;const y0=yy+side*(r+2);html+=`<path class="ai-event-marker" data-ai-event="${k}" role="button" tabindex="0" aria-label="${esc(label)}" d="M ${xx} ${y0-side*r} L ${xx-r} ${y0+side*r} L ${xx+r} ${y0+side*r} Z" fill="${color}" stroke="white" stroke-width=".7"><title>${label}</title></path>`;}
   }
   if(this.source==='ai'&&this.selectedAI!==null){const i=AI_DECISIONS[this.selectedAI][0];if(i>=this.start&&i<end)html+=`<line x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${T+ph}" stroke="#72889a" stroke-dasharray="3 4"/>`;}
   const d=this.selected===null?undefined:a.deals[this.selected];
   if(d)for(const i of [d.start,d.end])if(i>=this.start&&i<end)html+=`<line x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${T+ph}" stroke="#006e9d" stroke-dasharray="3 4"/>`;
   svg.innerHTML=html;
   this.renderedPlots.set(svg,{result:a,key});
   svg.querySelectorAll<SVGElement>('[data-ai-event]').forEach(marker=>{
    const select=()=>this.selectAI(Number(marker.dataset['aiEvent']));
    marker.addEventListener('click',select);
    marker.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});
   });
  };
  chart('price',false);chart('equity',true);
  this.el('dates').textContent=this.date(this.start)+' – '+this.date(end-1);
  this.el<HTMLButtonElement>('left').disabled=this.start<=0;this.el<HTMLButtonElement>('right').disabled=this.start+this.range>=N;
  this.root.querySelectorAll<HTMLButtonElement>('[data-range]').forEach(b=>{let active=Number(b.dataset['range'])===this.range;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active));});
 }
}
if(!customElements.get('app-bot-backtest'))customElements.define('app-bot-backtest',BotBacktestElement);
