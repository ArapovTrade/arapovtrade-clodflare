import {StablePlotDom} from '../stable-plot-dom';
import {cachedNumberFormat} from '../../servises/cached-number-format';
import {coinloreCandles as DATA} from '../replay/coinlore-candles.data';
import {AiDecision,AiFilter,AiHorizon,AiLanguage,AI_HORIZONS,PRIMARY_HORIZON,createAiStatisticsCache,evaluateTrial,normalization,validateTrials} from './ai-trading.model';
import {AI_COPY} from './ai-trading.copy';
import {AI_TRIALS as TRIALS} from './ai-trading.data';
declare const AI_CSS:string;
validateTrials(DATA,TRIALS);
const N=DATA.length,STORAGE='arapovtrade.ai-trading.v1',PAGE_SIZE=8,FILTERS:readonly AiFilter[]=['all','BUY','SELL','SKIP'];
const escape=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const integer=(x:unknown):x is number=>typeof x==='number'&&Number.isInteger(x);
const color=(d:AiDecision)=>d==='BUY'?'#378569':d==='SELL'?'#b34f42':'#72889a';
const tone=(x:number|null)=>x===null||x===0?'':x>0?'pos':'neg';
const round=(x:number)=>Number(x.toFixed(2));
type Unit='norm'|'usd';
type State={chosen:number;h:AiHorizon;reveal:number;unit:Unit;filter:AiFilter;page:number};
const initial=():State=>{const chosen=Math.max(0,TRIALS.findIndex(t=>t.decision==='BUY'));return {chosen,h:PRIMARY_HORIZON,reveal:0,unit:'norm',filter:'all',page:Math.floor(chosen/PAGE_SIZE)};};
function filtered(filter:AiFilter){return TRIALS.filter(t=>filter==='all'||t.decision===filter);}
function restore(raw:unknown):State{
 const d=initial();if(!raw||typeof raw!=='object')return d;const s=raw as Partial<State>;
 const chosen=integer(s.chosen)?clamp(s.chosen,0,TRIALS.length-1):d.chosen,h=s.h&&AI_HORIZONS.includes(s.h)?s.h:d.h;
 const filter=s.filter&&FILTERS.includes(s.filter)?s.filter:d.filter,unit=s.unit==='usd'?'usd':'norm';
 const page=integer(s.page)?clamp(s.page,0,Math.max(0,Math.ceil(filtered(filter).length/PAGE_SIZE)-1)):0;
 return {chosen,h,unit,filter,page,reveal:integer(s.reveal)?clamp(s.reveal,0,h):0};
}
const button=(text:string,data:string,active=false,disabled=false,title='',primary=false)=>'<button type="button" class="btn'+(active?' active':'')+(primary?' primary':'')+'" '+data+' aria-pressed="'+active+'"'+(disabled?' disabled':'')+(title?' title="'+escape(title)+'" aria-label="'+escape(title)+'"':'')+'>'+escape(text)+'</button>';
class AiTradingElement extends HTMLElement{
 static observedAttributes=['lang'];
 private root=this.attachShadow({mode:'open'});
 private readonly plotDom=new StablePlotDom(this.root);
 private s:State=initial();
 private W=760;
 private initialized=false;
 private loaded=false;
 private observer?:ResizeObserver;
 private frame=0;
 private methodOpen=false;
 private readonly statistics=createAiStatisticsCache(DATA,TRIALS);
 get language():AiLanguage{const l=this.getAttribute('lang');return l==='uk'||l==='en'?l:'ru';}
 get t(){return AI_COPY[this.language];}
 get locale(){return this.language==='uk'?'uk-UA':this.language==='en'?'en-US':'ru-RU';}
 get selected(){return TRIALS[this.s.chosen];}
 get evaluation(){return evaluateTrial(DATA,this.selected,this.s.h);}
 number(x:number|null,digits=2){return x===null?'—':cachedNumberFormat(this.locale,{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(x);}
 price(x:number|null){return x===null?'—':this.number(x)+' $';}
 pct(x:number|null){return x===null?'—':(x>0?'+':'')+this.number(x)+'%';}
 date(i:number,short=false){const str=DATA[i]?.[0];if(!str)return '—';const [y,m,d]=str.split('-');return short?(this.language==='en'?m+'/'+d:d+'.'+m):this.language==='en'?y+'-'+m+'-'+d:d+'.'+m+'.'+y;}
 label(d:AiDecision){return d==='SKIP'?this.t.skip:d==='BUY'?'Buy':'Sell';}
 connectedCallback(){
  if(!this.initialized){
   try{const raw=localStorage.getItem(STORAGE);if(raw)this.s=restore(JSON.parse(raw));}catch{}
   this.W=Math.max(220,Math.round(this.getBoundingClientRect().width||760)-26);
   this.root.addEventListener('click',this.handleClick);this.root.addEventListener('keydown',this.handleKey);this.root.addEventListener('toggle',this.handleToggle,true);
   this.initialized=true;
  }
  this.loaded=true;this.render();window.addEventListener('resize',this.schedule);
  if(typeof ResizeObserver!=='undefined'){this.observer?.disconnect();this.observer=new ResizeObserver(entries=>{const width=Math.round(entries[0]?.contentRect.width??0);if(width>0){const next=Math.max(220,width-(innerWidth<=650?18:26));if(next!==this.W){this.W=next;this.schedule();}}});this.observer.observe(this);}
 }
 disconnectedCallback(){this.loaded=false;this.observer?.disconnect();window.removeEventListener('resize',this.schedule);if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;}
 attributeChangedCallback(){if(this.loaded)this.render();}
 private schedule=()=>{if(this.frame)cancelAnimationFrame(this.frame);this.frame=requestAnimationFrame(()=>{this.frame=0;if(this.loaded)this.drawOnly();});};
 private handleToggle=(e:Event)=>{const el=e.target;if(el instanceof HTMLDetailsElement&&el.classList.contains('method'))this.methodOpen=el.open;};
 private update(next:Partial<State>){this.s={...this.s,...next};try{localStorage.setItem(STORAGE,JSON.stringify(this.s));}catch{}this.render();}
 private choose(k:number,focus=false){
  if(!integer(k)||k<0||k>=TRIALS.length)return;
  const included=filtered(this.s.filter),idx=included.findIndex(t=>t.k===k);
  this.update({chosen:k,reveal:0,filter:idx>=0?this.s.filter:'all',page:Math.floor((idx>=0?idx:k)/PAGE_SIZE)});
  if(focus)this.root.querySelector('.detail-anchor')?.scrollIntoView({block:'start',behavior:'instant'});
 }
 private handleKey=(event:Event)=>{const e=event as KeyboardEvent,el=(e.target as Element)?.closest('[data-marker]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();this.choose(Number(el.getAttribute('data-marker')),true);}};
 private handleClick=(event:Event)=>{
  const target=(event as MouseEvent).target as Element;if(!target.closest)return;
  const el=target.closest<HTMLElement>('[data-h],[data-unit],[data-filter],[data-marker],[data-row],[data-rowbutton],[data-control]');if(!el)return;const d=el.dataset;
  if(d['h']){const h=Number(d['h']) as AiHorizon;if(AI_HORIZONS.includes(h))this.update({h,reveal:0});return;}
  if(d['unit']==='norm'||d['unit']==='usd'){this.update({unit:d['unit']});return;}
  if(d['filter']){const filter=d['filter'] as AiFilter;if(FILTERS.includes(filter))this.update({filter,page:0});return;}
  const k=d['marker']??d['rowbutton']??d['row'];if(k!==undefined){this.choose(Number(k),true);return;}
  switch(d['control']){
   case 'prev':this.choose(this.s.chosen-1);break;
   case 'next':this.choose(this.s.chosen+1);break;
   case 'hide':this.update({reveal:0});break;
   case 'step':this.update({reveal:clamp(this.s.reveal+1,0,this.s.h)});break;
   case 'show':this.update({reveal:this.s.h});break;
   case 'prevpage':this.update({page:Math.max(0,this.s.page-1)});break;
   case 'nextpage':this.update({page:Math.min(Math.max(0,Math.ceil(filtered(this.s.filter).length/PAGE_SIZE)-1),this.s.page+1)});break;
  }
 };
 // Only the selected marker, viewport width and locale affect the overview.
 private overviewCache?:{key:string,html:string};
 private detailCache?:{key:string,html:string};
 private draw(year:boolean){
  const s=this.s,key=year?[this.language,this.W,s.chosen].join(':'):[this.language,this.W,innerHeight<=760,s.chosen,s.h,s.reveal,s.unit].join(':');
  const cached=year?this.overviewCache:this.detailCache;
  if(cached?.key===key)return cached.html;
  const html=this.buildPlot(year);
  if(year)this.overviewCache={key,html};else this.detailCache={key,html};
  return html;
 }
 private buildPlot(year:boolean){
  const s=this.s,p=this.selected,t=this.t,W=this.W,mobile=W<480,short=!mobile&&innerHeight<=760,H=year?(mobile?225:230):(mobile?260:short?220:270),L=13,R=mobile?54:62,T=16,B=26,PW=W-L-R,PH=H-T-B;
  const {first,base,avgVolume}=normalization(DATA,p.i);
  const lo=year?0:first,hi=year?N-1:p.i+s.h,visible=year?hi:p.i+s.reveal,sp=PW/(hi-lo+1+(year?12:3)),x=(i:number)=>L+(i-lo+.5)*sp;
  const normalized=!year&&s.unit==='norm',norm=(v:number)=>normalized?round(v/base*100):v,vol=(v:number)=>normalized?round(v/avgVolume):v;
  const vals=DATA.slice(lo,visible+1).flatMap(r=>[norm(r[2]),norm(r[3])]),low=Math.min(...vals),high=Math.max(...vals),pad=(high-low)*.09||1,mn=low-pad,mx=high+pad,y=(v:number)=>T+(mx-v)/(mx-mn)*PH,cw=Math.max(.8,Math.min(12,sp*.62));
  let out='<svg class="chartsvg '+(year?'overview':'detail-chart')+'" viewBox="0 0 '+W+' '+H+'" role="'+(year?'group':'img')+'" aria-label="'+escape(year?t.yearChart:t.visibleChart)+'">';
  for(let j=0;j<=5;j++){const v=mx-(mx-mn)*j/5,yy=y(v);out+='<line class="grid" x1="'+L+'" x2="'+(L+PW)+'" y1="'+yy+'" y2="'+yy+'"/><text class="tick" x="'+(L+PW+4)+'" y="'+(yy+4)+'">'+this.number(v,normalized?1:0)+'</text>';}
  const nt=mobile?4:7;for(let j=0;j<nt;j++){const i=lo+Math.round((hi-lo)*j/(nt-1)),xx=x(i);out+='<line class="grid" x1="'+xx+'" x2="'+xx+'" y1="'+T+'" y2="'+(T+PH)+'"/><text class="tick" x="'+xx+'" y="'+(T+PH+17)+'" text-anchor="middle">'+this.date(i,true)+'</text>';}
  const boundary=x(p.i)+sp/2;
  if(!year){out+='<rect x="'+boundary+'" y="'+T+'" width="'+Math.max(0,L+PW-boundary)+'" height="'+PH+'" fill="#dfeaf2" opacity=".65"/><line x1="'+boundary+'" x2="'+boundary+'" y1="'+T+'" y2="'+(T+PH)+'" stroke="#086a93" stroke-dasharray="4 4"/>';
   if(!mobile)out+='<text class="tick" x="'+(boundary+4)+'" y="'+(T+13)+'">'+escape(t.future)+'</text>';
  }
  for(let i=lo;i<=visible;i++){const [,o,h,l,c]=DATA[i],xx=x(i),fill=c>=o?'#378569':'#b34f42';out+='<line x1="'+xx+'" x2="'+xx+'" y1="'+y(norm(h))+'" y2="'+y(norm(l))+'" stroke="'+fill+'"/><rect class="candle" data-i="'+i+'" x="'+(xx-cw/2)+'" y="'+Math.min(y(norm(o)),y(norm(c)))+'" width="'+cw+'" height="'+Math.max(1,Math.abs(y(norm(o))-y(norm(c))))+'" fill="'+fill+'"><title>'+this.date(i)+' · '+(normalized?this.number(norm(c)):this.price(c))+'</title></rect>';}
  if(year){for(const [k,e] of TRIALS.entries()){
   const xx=x(e.i),yy=y(DATA[e.i][4]);
   // Partition the plot by midpoints between neighboring control dates.
   // Full-height, nonoverlapping touch zones select the closest date by X.
   const left=k===0?L:(x(TRIALS[k-1].i)+xx)/2,right=k===TRIALS.length-1?L+PW:(x(TRIALS[k+1].i)+xx)/2;
   out+='<g class="marker" data-marker="'+e.k+'" role="button" tabindex="0" aria-label="'+this.date(e.i)+' '+escape(this.label(e.decision))+'"><rect class="marker-hit" x="'+left+'" y="'+T+'" width="'+Math.max(0,right-left)+'" height="'+PH+'" fill="transparent"/><circle pointer-events="none" cx="'+xx+'" cy="'+yy+'" r="'+(e.k===s.chosen?7:mobile?3.5:4.5)+'" fill="'+color(e.decision)+'" stroke="'+(e.k===s.chosen?'#006e9d':'white')+'" stroke-width="'+(e.k===s.chosen?2.5:1.2)+'"/><title>'+this.date(e.i)+' · '+escape(this.label(e.decision))+'</title></g>';
  }}
  else{
   out+='<circle cx="'+x(p.i)+'" cy="'+y(norm(DATA[p.i][4]))+'" r="5" fill="'+color(p.decision)+'" stroke="white" stroke-width="1.5"/>';
   const e=this.evaluation;
   if(p.decision!=='SKIP'&&s.reveal>=1&&e.referencePrice!==null){
    const ex=x(e.reference),ey=y(norm(e.referencePrice));
    if(s.reveal>=s.h&&e.endPrice!==null&&e.directionalMovement!==null){const xx=x(e.end),yy=y(norm(e.endPrice));out+='<line class="evaluation" x1="'+ex+'" y1="'+ey+'" x2="'+xx+'" y2="'+yy+'"/><circle class="evaluation-point" cx="'+xx+'" cy="'+yy+'" r="5" fill="'+(e.directionalMovement>0?'#378569':e.directionalMovement<0?'#b34f42':'#72889a')+'" stroke="#fff" stroke-width="2"/>';}
    out+='<circle class="reference-point" cx="'+ex+'" cy="'+ey+'" r="5" fill="#087fb2" stroke="#fff" stroke-width="2"/>';
   }
  }
  out+='</svg>';
  if(!year){
   const vH=mobile?74:short?58:68,vTop=9,vBottom=12,max=Math.max(1,...DATA.slice(lo,visible+1).map(c=>vol(c[5])))*1.08,vy=(v:number)=>vH-vBottom-v/max*(vH-vTop-vBottom);
   out+='<div class="volume-title">'+escape(normalized?t.relativeVolume:t.actualVolume)+'</div><svg class="volume-chart" viewBox="0 0 '+W+' '+vH+'" role="img" aria-label="'+escape(normalized?t.relativeVolume:t.actualVolume)+'">';
   if(normalized)out+='<line class="threshold" x1="'+L+'" x2="'+(L+PW)+'" y1="'+vy(1)+'" y2="'+vy(1)+'"/><text class="tick" x="'+(L+PW+4)+'" y="'+(vy(1)+4)+'">1</text>';
   out+='<rect x="'+boundary+'" y="'+vTop+'" width="'+Math.max(0,L+PW-boundary)+'" height="'+(vH-vTop-vBottom)+'" fill="#dfeaf2" opacity=".65"/>';
   for(let i=lo;i<=visible;i++){const r=DATA[i],v=vol(r[5]),yy=vy(v);out+='<rect class="volume" data-vol="'+i+'" x="'+(x(i)-cw/2)+'" y="'+yy+'" width="'+cw+'" height="'+Math.max(1,vH-vBottom-yy)+'" fill="'+(r[4]>=r[1]?'#87bba6':'#d5a397')+'"><title>'+this.number(v,normalized?2:0)+'</title></rect>';}
   out+='</svg>';
  }
  return out;
 }
 private drawOnly(){this.plotDom.update('.overview-plots',this.draw(true));this.plotDom.update('.detail-plots',this.draw(false));}
 private render(){
  const s=this.s,t=this.t,p=this.selected,e=this.evaluation,stats=this.statistics(s.h),results=filtered(s.filter),pages=Math.max(1,Math.ceil(results.length/PAGE_SIZE)),rows=results.slice(s.page*PAGE_SIZE,(s.page+1)*PAGE_SIZE);
  const focus=this.root.activeElement as HTMLElement|null,attrs=['data-h','data-unit','data-filter','data-control','data-marker','data-rowbutton'],a=focus?attrs.find(k=>focus.hasAttribute(k)):undefined,selector=a?'['+a+'="'+CSS.escape(focus!.getAttribute(a)!)+'"]':null;
  const metric=(label:string,value:string|number,note:string,cls='')=>'<div class="metric '+cls+'"><small>'+escape(label)+'</small><b>'+escape(value)+'</b><span>'+escape(note)+'</span></div>';
  const badge=(d:AiDecision)=>'<span class="badge '+d+'">'+escape(this.label(d))+'</span>';
  let html='<style>'+AI_CSS+'</style><section class="panel" aria-label="'+escape(t.title)+'"><p class="intro">'+escape(t.intro)+'</p><div class="protocol"><b>'+escape(t.protocol)+'</b><p>'+escape(t.protocolFlow)+'</p><p>'+escape(t.protocolText)+'</p></div>';
  html+='<div class="section"><h3>'+escape(t.statistics)+'</h3></div><div class="group horizons"><span>'+escape(t.horizon)+'</span>'+AI_HORIZONS.map((h,i)=>button(h===PRIMARY_HORIZON?t.primaryButton:t.days[i],'data-h="'+h+'"',s.h===h,false,h===PRIMARY_HORIZON?t.primary:t.secondary)).join('')+'</div><p class="note horizon-note">'+escape(s.h===PRIMARY_HORIZON?t.primary:t.secondary)+'</p>';
  html+='<div class="stats">'+metric(t.decisions,stats.total,t.points)+metric(t.signals,stats.buy+' / '+stats.sell,t.evaluated+' '+stats.evaluated)+metric(t.skip,stats.skip,t.excluded)+metric(t.accuracy,stats.evaluated?this.number(stats.correct/stats.evaluated*100)+'%':'—',t.correct+': '+stats.correct+' '+t.of+' '+stats.evaluated+' · '+t.wrong+' '+stats.wrong+' · '+t.flat+' '+stats.flat,'green')+metric(t.average,this.pct(stats.average),t.aligned+' · '+t.days[AI_HORIZONS.indexOf(s.h)],(stats.average??0)>0?'green':(stats.average??0)<0?'red':'')+'</div>';
  html+='<div class="section"><h3>'+escape(t.overview)+'</h3><span class="label">'+escape(t.marker)+'</span></div><div class="chart"><div class="chart-head"><b>BTC/USD · '+t.day+'</b><span>'+escape(t.overviewCount)+'</span><span>'+this.date(0)+' – '+this.date(N-1)+'</span></div><div class="overview-plots"></div></div><div class="key"><span style="--c:#378569">Buy</span><span style="--c:#b34f42">Sell</span><span style="--c:#72889a">'+escape(t.skip)+'</span><span style="--c:#006e9d">'+escape(t.chosen)+'</span></div>';
  html+='<div class="section detail-anchor"><h3>'+escape(t.detail)+'</h3><div class="group">'+button('‹','data-control="prev"',false,s.chosen===0,t.previous)+'<span>'+(s.chosen+1)+' / '+TRIALS.length+'</span>'+button('›','data-control="next"',false,s.chosen===TRIALS.length-1,t.next)+'</div></div><div class="chart"><div class="chart-head"><b>'+this.date(p.i)+' · '+escape(t.closed)+'</b><div class="group">'+button(t.aiView,'data-unit="norm"',s.unit==='norm')+button(t.usdView,'data-unit="usd"',s.unit==='usd')+'</div></div><div class="detail-plots"></div><div class="chart-foot"><span>'+escape(s.unit==='norm'?t.normalized:t.actual)+'</span><span>'+escape(t.revealed)+' '+s.reveal+' '+escape(t.of)+' '+s.h+' '+escape(t.candles)+'</span></div></div>';
  html+='<div class="decision '+p.decision.toLowerCase()+'"><div class="ai-notice"><span class="ai-icon">✦</span><div><h4>'+escape(t.aiDecision)+' · '+badge(p.decision)+'</h4><p class="verbatim" lang="'+this.language+'">'+escape(p.reason[this.language])+'</p><p class="note">'+escape(this.language==='ru'?t.original:t.translation)+'</p></div></div></div>';
  html+='<div class="actionbar">'+button(t.hide,'data-control="hide"',false,s.reveal===0)+button(t.step,'data-control="step"',false,s.reveal>=s.h,'',true)+button(t.show,'data-control="show"',false,s.reveal>=s.h,'',true)+'</div><div class="result" aria-live="polite">';
  if(s.reveal<s.h)html+='<b class="small-value">'+escape(t.hidden)+'</b><p>'+escape(t.hiddenText)+'</p>';
  else if(p.decision==='SKIP')html+='<b class="small-value">'+escape(t.skipResult)+'</b><p>'+escape(t.skipText)+' '+this.pct(e.marketMovement)+'. '+escape(t.skipExcluded)+'</p>';
  else{const text=e.directionalMovement===null?'—':e.directionalMovement>0?t.correctResult:e.directionalMovement<0?t.wrongResult:t.flatResult;html+='<div class="result-heading"><b class="'+tone(e.directionalMovement)+'">'+this.pct(e.directionalMovement)+'</b><strong>'+escape(text)+'</strong></div><p>'+escape(t.reference)+' '+this.date(e.reference)+': '+this.price(e.referencePrice)+' → '+escape(t.end)+' '+this.date(e.end)+': '+this.price(e.endPrice)+'.</p>';}
  html+='</div><div class="section"><h3>'+escape(t.history)+'</h3><div class="group"><span>'+escape(t.filter)+'</span>'+FILTERS.map(f=>button(f==='all'?t.all:this.label(f),'data-filter="'+f+'"',s.filter===f)).join('')+'</div></div><div class="table"><table><thead><tr>'+t.heads.map(h=>'<th>'+escape(h)+'</th>').join('')+'</tr></thead><tbody>';
  html+=rows.length?rows.map(row=>{const v=evaluateTrial(DATA,row,s.h);return '<tr data-row="'+row.k+'" class="'+(row.k===s.chosen?'selected':'')+'"><td><button type="button" data-rowbutton="'+row.k+'">'+this.date(row.i)+'</button></td><td>'+badge(row.decision)+'</td><td>'+this.price(row.decision==='SKIP'?null:v.referencePrice)+'</td><td>'+this.price(row.decision==='SKIP'?null:v.endPrice)+'</td><td class="'+tone(v.directionalMovement)+'">'+this.pct(v.directionalMovement)+'</td></tr>';}).join(''):'<tr><td colspan="5">'+escape(t.noRows)+'</td></tr>';
  html+='</tbody></table></div><div class="pagination">'+button(t.pageBack,'data-control="prevpage"',false,s.page===0)+'<span>'+(s.page+1)+' / '+pages+'</span>'+button(t.pageNext,'data-control="nextpage"',false,s.page+1>=pages)+'</div><details class="method"'+(this.methodOpen?' open':'')+'><summary>'+escape(t.method)+'</summary><p>'+escape(t.method1)+'</p><p>'+escape(t.method2)+'</p><p>'+escape(t.method3)+'</p></details><p class="note">'+escape(t.source)+' <a href="https://www.coinlore.com/" target="_blank" rel="noopener noreferrer">CoinLore ↗</a> · '+escape(t.sourceNote)+'</p></section>';
  this.plotDom.render(html,[{selector:'.overview-plots',markup:this.draw(true)},{selector:'.detail-plots',markup:this.draw(false)}]);if(selector){const f=this.root.querySelector<HTMLElement>(selector);if(f&&!f.matches(':disabled'))f.focus({preventScroll:true});}
 }
}
if(!customElements.get('app-ai-trading'))customElements.define('app-ai-trading',AiTradingElement);
