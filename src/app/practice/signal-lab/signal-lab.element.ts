import {StablePlotDom} from '../stable-plot-dom';
import {cachedNumberFormat} from '../../servises/cached-number-format';
import {coinloreCandles as DATA} from '../replay/coinlore-candles.data';
import {COMBINATIONS,EvaluatedSignal,Filter,HORIZONS,Horizon,INDICATORS,Indicator,LabKind,OscillatorPanel,Values,calculateCombinations,calculateIndicators,evaluateSignals,createSignalEvaluationCache} from './signal-lab.model';
import {LAB_COPY,COMBINATION_COPY} from './signal-lab.copy';
declare const LAB_CSS:string;
type Lang='ru'|'uk'|'en';
type WindowSize=45|90|365;
const N=DATA.length,SINGLES=calculateIndicators(DATA),DEFS={...SINGLES,...calculateCombinations(DATA,SINGLES)};
const KINDS:readonly LabKind[]=[...INDICATORS,...COMBINATIONS],FILTERS:readonly Filter[]=['all',1,-1],WINDOWS:readonly WindowSize[]=[45,90,365];
const STORAGE='arapovtrade.signal-lab.v1',PAGE_SIZE=8;
const localizedCopy={ru:{...LAB_COPY.ru,...COMBINATION_COPY.ru},uk:{...LAB_COPY.uk,...COMBINATION_COPY.uk},en:{...LAB_COPY.en,...COMBINATION_COPY.en}};
type State={kind:LabKind;horizon:Horizon;filter:Filter;window:WindowSize;start:number;selected:number|null;page:number};
const initial=(window:WindowSize):State=>({kind:'rsi',horizon:5,filter:'all',window,start:N-window,selected:DEFS.rsi.signals.at(-1)?.i??null,page:0});
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const range=(a:number,b:number)=>Array.from({length:b-a},(_,i)=>a+i);
const escape=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const bounded=(vs:readonly number[],fallback:readonly [number,number],pct=.09):readonly [number,number]=>{
 if(!vs.length)return fallback;const lo=Math.min(...vs),hi=Math.max(...vs),pad=(hi-lo)*pct||Math.max(Math.abs(lo)*pct,1);return [lo-pad,hi+pad];
};
const scale=(v:number,lo:number,hi:number,top:number,height:number)=>top+(hi-v)/(hi-lo)*height;
function restore(raw:unknown,window:WindowSize):State{
 const a=initial(window);if(!raw||typeof raw!=='object')return a;
 const s=raw as Partial<State>,kind=s.kind&&KINDS.includes(s.kind)?s.kind:a.kind,horizon=s.horizon&&HORIZONS.includes(s.horizon)?s.horizon:a.horizon;
 const filter=s.filter!==undefined&&FILTERS.includes(s.filter)?s.filter:a.filter,w=s.window&&WINDOWS.includes(s.window)?s.window:a.window;
 const start=finite(s.start)?clamp(Math.round(s.start),0,N-w):N-w;
 const signals=evaluateSignals(DATA,DEFS[kind].signals,horizon,filter),selected=finite(s.selected)&&signals.some(x=>x.i===s.selected)?s.selected:null;
 const page=finite(s.page)?clamp(Math.round(s.page),0,Math.max(0,Math.ceil(signals.length/PAGE_SIZE)-1)):0;
 return {kind,horizon,filter,window:w,start,selected,page};
}
function pathFor(a:Values,begin:number,end:number,x:(i:number)=>number,y:(v:number)=>number):string{
 let d='',active=false;for(let i=begin;i<end;i++){const v=a[i];if(v===null){active=false;continue;}d+=(active?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2)+' ';active=true;}return d;
}
function makeButton(label:string,data:string,active=false,disabled=false,cls='btn',title=''){
 return '<button type="button" class="'+cls+(active?' active':'')+'" '+data+(active?' aria-pressed="true"':' aria-pressed="false"')+(disabled?' disabled':'')+(title?' title="'+escape(title)+'" aria-label="'+escape(title)+'"':'')+'>'+escape(label)+'</button>';
}
class SignalLabElement extends HTMLElement{
 static observedAttributes=['lang','data-rule'];
 private root=this.attachShadow({mode:'open'});
 private readonly plotDom=new StablePlotDom(this.root);
 private s:State=initial(90);
 private W=760;
 private quoteIndex:number|null=null;
 private observer?:ResizeObserver;
 private drawFrame=0;
 private initialized=false;
 private loaded=false;
 private activeMethod=false;
 private readonly evaluation=createSignalEvaluationCache(DATA,DEFS);
 get language():Lang{const v=this.getAttribute('lang');return v==='uk'||v==='en'?v:'ru';}
 get t(){return localizedCopy[this.language];}
 get locale(){return this.language==='uk'?'uk-UA':this.language==='en'?'en-US':'ru-RU';}
 get combined(){return !INDICATORS.includes(this.s.kind as Indicator);}
 get kinds():readonly LabKind[]{return this.combined?COMBINATIONS:INDICATORS;}
 get def(){return DEFS[this.s.kind];}
 get panels():readonly OscillatorPanel[]{const d=this.def;return d.panels??(d.oscillator.length?[{name:this.s.kind,lines:d.oscillator,levels:d.levels,bounds:d.bounds}]:[]);}
 get legend(){return [...this.def.price,...this.panels.flatMap(p=>p.lines)];}
 get start(){return this.s.start;}
 get end(){return this.s.start+this.s.window;}
 format(v:number|null,digits=2){return v===null?'—':cachedNumberFormat(this.locale,{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(v);}
 number(v:number){return cachedNumberFormat(this.locale,{maximumFractionDigits:0}).format(v);}
 price(v:number|null){return v===null?'—':this.format(v)+' $';}
 percent(v:number|null){return v===null?'—':(v>0?'+':'')+this.format(v)+'%';}
 share(v:number,total:number){return total?this.format(v/total*100)+'%':'—';}
 date(i:number,short=false){const str=DATA[i]?.[0];if(!str)return '—';const [y,m,d]=str.split('-');return short?(this.language==='en'?m+'/'+d:d+'.'+m):this.language==='en'?y+'-'+m+'-'+d:d+'.'+m+'.'+y;}
 label(id:string){return (this.t.labels as Record<string,string>)[id]??id;}
 direction(dir:number){return dir===1?'Buy':'Sell';}
 status(result:number|null){return this.t.status[result===null?3:result>0?0:result<0?1:2];}
 connectedCallback(){
  if(!this.initialized){
   const defaultWindow:WindowSize=innerWidth<650?90:365;
   try{const raw=localStorage.getItem(STORAGE);this.s=raw?restore(JSON.parse(raw),defaultWindow):initial(defaultWindow);}catch{this.s=initial(defaultWindow);}
   this.applyCatalogueRule(this.getAttribute('data-rule'));
   this.W=Math.max(220,Math.round(this.getBoundingClientRect().width||760)-28);
   this.root.addEventListener('click',this.handleClick);
   this.root.addEventListener('change',this.change);
   this.root.addEventListener('keydown',this.key);
   this.root.addEventListener('toggle',this.toggle,true);
   this.initialized=true;
  }
  this.loaded=true;this.render();
  window.addEventListener('resize',this.scheduleDraw);
  if(typeof ResizeObserver!=='undefined'){
   this.observer?.disconnect();
   this.observer=new ResizeObserver(entries=>{const width=Math.round(entries[0]?.contentRect.width??0);if(width>0){const pad=innerWidth<=650?18:28;const next=Math.max(220,width-pad);if(next!==this.W){this.W=next;this.scheduleDraw();}}});
   this.observer.observe(this);
  }
 }
 disconnectedCallback(){window.removeEventListener('resize',this.scheduleDraw);this.observer?.disconnect();if(this.drawFrame)cancelAnimationFrame(this.drawFrame);this.drawFrame=0;this.loaded=false;}
 private scheduleDraw=()=>{if(this.drawFrame)cancelAnimationFrame(this.drawFrame);this.drawFrame=requestAnimationFrame(()=>{this.drawFrame=0;if(this.loaded)this.drawOnly();});};
 private applyCatalogueRule(value:string|null){if(value&&KINDS.includes(value as LabKind)){this.s={...this.s,kind:value as LabKind,horizon:5,filter:'all',selected:null,page:0};this.quoteIndex=null;}}
 attributeChangedCallback(name:string,_old:string|null,value:string|null){if(this.loaded){if(name==='data-rule')this.applyCatalogueRule(value);this.render();}}
 private change=(event:Event)=>{const el=event.target as HTMLSelectElement;if(el.dataset['control']==='indicator'&&KINDS.includes(el.value as LabKind))this.choose(el.value as LabKind);};
 private toggle=(event:Event)=>{const el=event.target;if(el instanceof HTMLDetailsElement&&el.classList.contains('method'))this.activeMethod=el.open;};
 private key=(event:Event)=>{const e=event as KeyboardEvent,el=(e.target as Element)?.closest('[data-signal]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();this.pick(Number(el.getAttribute('data-signal')));}};
 private handleClick=(event:Event)=>{
  const e=event as MouseEvent,target=e.target as Element;if(!target.closest)return;
  // Transparent marker hit circles overlap in dense views. Pointer intent must
  // follow the nearest actual marker, not the last overlapping SVG element.
  if(target.closest('.plot')&&(e.detail!==0||e.clientX!==0||e.clientY!==0)){
   const marker=this.nearestMarker(e);if(marker!==null)this.pick(marker);else this.quote(e);return;
  }
  const el=target.closest<HTMLElement>('[data-mode],[data-kind],[data-h],[data-f],[data-w],[data-signal],[data-rowbutton],[data-row],[data-compare-button],[data-control]');
  if(el){
   const d=el.dataset;
   if(d['mode']){const combined=d['mode']==='combined';if(combined!==this.combined)this.choose(combined?'ema-rsi':'rsi');return;}
   if(d['kind']){const kind=d['kind'] as LabKind;if(KINDS.includes(kind))this.choose(kind);return;}
   if(d['compareButton']){const kind=d['compareButton'] as LabKind;if(KINDS.includes(kind)){this.choose(kind);this.scrollIntoView({block:'start',behavior:'instant'});}return;}
   if(d['h']){const h=Number(d['h']) as Horizon;if(HORIZONS.includes(h))this.update({horizon:h});return;}
   if(d['f']){const f=(d['f']==='all'?'all':Number(d['f'])) as Filter;if(FILTERS.includes(f))this.update({filter:f,selected:null,page:0});return;}
   if(d['w']){const window=Number(d['w']) as WindowSize;if(WINDOWS.includes(window))this.update({window,start:clamp(this.s.selected===null?N-window:this.s.selected-Math.floor(window*.4),0,N-window)},true);return;}
   const picked=d['signal']??d['rowbutton']??d['row'];if(picked!==undefined){this.pick(Number(picked));return;}
   const ctl=d['control'];
   if(ctl==='before'||ctl==='after'){this.update({start:clamp(this.start+(ctl==='before'?-1:1)*Math.floor(this.s.window/2),0,N-this.s.window)},true);return;}
   if(ctl==='prevpage'||ctl==='nextpage'){const pages=Math.max(1,Math.ceil(this.signals().length/PAGE_SIZE));this.update({page:clamp(this.s.page+(ctl==='prevpage'?-1:1),0,pages-1)});return;}
   if(ctl==='plot')this.quote(e);
  }
 };
 private signals(){return this.evaluation(this.s.kind,this.s.horizon,this.s.filter).signals;}
 private update(next:Partial<State>,clearQuote=false){this.s={...this.s,...next};if(clearQuote)this.quoteIndex=null;try{localStorage.setItem(STORAGE,JSON.stringify(this.s));}catch{}this.render();}
 private choose(kind:LabKind){if(kind!==this.s.kind)this.update({kind,selected:null,page:0},true);else{try{localStorage.setItem(STORAGE,JSON.stringify(this.s));}catch{}}}
 private pick(i:number){const ix=[...this.signals()].reverse().findIndex(x=>x.i===i);if(ix>=0)this.update({selected:i,page:Math.floor(ix/PAGE_SIZE),window:45,start:clamp(i-18,0,N-45)},true);}
 private geometry(){
  const W=this.W,compact=this.W>=480&&innerWidth>760,short=compact&&innerHeight<=760,panels=this.panels.length;
  const H=W<480?260:compact?(short?(panels>=3?195:panels>=2?225:260):(panels>=3?250:280)):345;
  const L=14,R=W<480?56:64,T=compact?15:18,B=compact?24:28,PW=W-L-R,PH=H-T-B,space=PW/(this.s.window+Math.max(3,Math.round(this.s.window*.06)));
  return {W,H,L,T,PW,PH,space,x:(i:number)=>L+(i-this.start+.5)*space,cw:Math.max(.8,Math.min(11,space*.64))};
 }
 private nearestMarker(e:MouseEvent):number|null{
  const svg=this.root.querySelector<SVGSVGElement>('.plot'),ctm=svg?.getScreenCTM();if(!svg||!ctm)return null;
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const v=p.matrixTransform(ctm.inverse());
  let nearest:number|null=null,distance=Infinity;
  for(const marker of svg.querySelectorAll<SVGGElement>('g.signal[data-signal]')){
   const c=marker.querySelector('circle');if(!c)continue;
   const dx=v.x-c.cx.baseVal.value,dy=v.y-c.cy.baseVal.value,d=dx*dx+dy*dy;
   if(d<=c.r.baseVal.value**2&&d<distance){nearest=Number(marker.dataset['signal']);distance=d;}
  }
  return nearest;
 }
 private quote(e:MouseEvent){
  const svg=this.root.querySelector<SVGSVGElement>('.plot'),ctm=svg?.getScreenCTM();if(!svg||!ctm)return;
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const v=p.matrixTransform(ctm.inverse()),g=this.geometry();
  if(v.x<g.L||v.x>=g.L+g.PW||v.y<g.T||v.y>g.T+g.PH)return;
  const i=this.start+Math.floor((v.x-g.L)/g.space);
  if(i>=this.start&&i<this.end){this.quoteIndex=i;const el=this.root.querySelector('.quote');if(el)el.textContent=this.quoteText();}
 }
 private quoteText(){const c=DATA[this.quoteIndex??this.end-1];return this.quoteIndex===null?this.t.quote+': '+this.price(c[4]):this.date(this.quoteIndex)+' · O '+this.price(c[1])+' · H '+this.format(c[2])+' · L '+this.format(c[3])+' · C '+this.format(c[4]);}
 // Page navigation and repeated controls need not generate identical SVG strings.
 private plotCache?:{key:string,signals:readonly EvaluatedSignal[],html:string};
 private draw(signals:readonly EvaluatedSignal[]){
  const compact=this.W>=480&&innerWidth>760,short=compact&&innerHeight<=760;
  const key=[this.language,this.W,compact,short,this.s.kind,this.start,this.end,this.s.selected].join(':');
  if(this.plotCache?.key===key&&this.plotCache.signals===signals)return this.plotCache.html;
  const html=this.buildPlot(signals);
  this.plotCache={key,signals,html};
  return html;
 }
 private buildPlot(signals:readonly EvaluatedSignal[]){
  const g=this.geometry(),{W,H,L,T,PW,PH,x,cw}=g,start=this.start,end=this.end,rows=DATA.slice(start,end),def=this.def;
  const vals=rows.flatMap(c=>[c[2],c[3]]);for(const line of def.price)vals.push(...line.values.slice(start,end).flatMap(v=>v===null?[]:[v]));
  const [lo,hi]=bounded(vals,[0,100]),y=(v:number)=>scale(v,lo,hi,T,PH);
  let out='<svg class="plot" data-control="plot" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="'+escape(this.t.chart)+'">';
  for(let j=0;j<6;j++){const v=hi-(hi-lo)*j/5,yy=y(v);out+='<line class="grid" x1="'+L+'" x2="'+(L+PW)+'" y1="'+yy+'" y2="'+yy+'"/><text class="plot-label" x="'+(L+PW+4)+'" y="'+(yy+4)+'">'+escape(this.number(v))+'</text>';}
  const n=W<460?4:7;for(let k=0;k<n;k++){const i=start+Math.round((rows.length-1)*k/(n-1)),xx=x(i);out+='<line class="grid" x1="'+xx+'" x2="'+xx+'" y1="'+T+'" y2="'+(T+PH)+'"/><text class="plot-label" x="'+xx+'" y="'+(T+PH+17)+'" text-anchor="middle">'+this.date(i,true)+'</text>';}
  if(def.cloud){const [a,b]=def.cloud;for(let i=start+1;i<end;i++)if(a[i]!==null&&a[i-1]!==null&&b[i]!==null&&b[i-1]!==null){
   const pts=[[x(i-1),y(a[i-1]!)],[x(i),y(a[i]!)],[x(i),y(b[i]!)],[x(i-1),y(b[i-1]!)]].map(p=>p.join(',')).join(' ');
   out+='<polygon points="'+pts+'" fill="'+(a[i]!>=b[i]!?'#378569':'#b34f42')+'" opacity=".16"/>';
  }}
  rows.forEach((c,j)=>{const i=start+j,xx=x(i);out+='<g class="'+(c[4]>=c[1]?'up':'down')+'"><line class="wick" x1="'+xx+'" x2="'+xx+'" y1="'+y(c[2])+'" y2="'+y(c[3])+'"/><rect class="candle" data-i="'+i+'" x="'+(xx-cw/2)+'" y="'+Math.min(y(c[1]),y(c[4]))+'" width="'+cw+'" height="'+Math.max(1,Math.abs(y(c[1])-y(c[4])))+'"><title>'+this.date(i)+' · '+this.price(c[4])+'</title></rect></g>';});
  for(const line of def.price){
   if(line.style==='dots'){for(let i=start;i<end;i++){const v=line.values[i];if(v!==null)out+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(this.s.window===365?1.3:2.3)+'" fill="'+line.color+'"/>';}}
   else out+='<path class="overlay" stroke="'+line.color+'" d="'+pathFor(line.values,start,end,x,y)+'"/>';
  }
  for(const s of signals){if(s.i<start||s.i>=end)continue;const xx=x(s.i),yy=y(s.dir===1?DATA[s.i][3]:DATA[s.i][2])+s.dir*8,size=W<480?4.8:6;
   out+='<g class="signal'+(this.s.selected===s.i?' chosen':'')+'" data-signal="'+s.i+'" tabindex="0" role="button" aria-label="'+this.date(s.i)+' '+this.direction(s.dir)+'"><circle cx="'+xx+'" cy="'+yy+'" r="11" fill="transparent" stroke="none"/><path fill="'+(s.dir===1?'#187b54':'#b3483d')+'" d="M'+xx+' '+(yy-s.dir*size)+' L'+(xx-size)+' '+(yy+s.dir*size)+' L'+(xx+size)+' '+(yy+s.dir*size)+' Z"/><title>'+this.date(s.i)+' · '+this.direction(s.dir)+' · '+this.percent(s.result)+'</title></g>';
  }
  const sel=signals.find(s=>s.i===this.s.selected);
  if(sel&&sel.entryPrice!==null&&sel.entry>=start&&sel.entry<end){const ex=x(sel.entry),ey=y(sel.entryPrice);
   if(sel.endPrice!==null&&sel.result!==null&&sel.end>=start&&sel.end<end){const xx=x(sel.end),yy=y(sel.endPrice);out+='<line class="evaluation" x1="'+ex+'" y1="'+ey+'" x2="'+xx+'" y2="'+yy+'"/><circle class="exit-point" cx="'+xx+'" cy="'+yy+'" r="5" fill="'+(sel.result>0?'#378569':sel.result<0?'#b34f42':'#607c8e')+'"/>';}
   out+='<circle class="entry-point" cx="'+ex+'" cy="'+ey+'" r="5"/>';
  }
  out+='</svg>';
  for(const panel of this.panels){
   const compact=W>=480&&innerWidth>760,short=compact&&innerHeight<=760,H=compact?(short?(this.panels.length>=3?66:72):88):112,T=compact?9:12,B=compact?9:17,vals=panel.lines.flatMap(l=>l.values.slice(start,end).flatMap(x=>x===null?[]:[x])).concat(...panel.levels),[mn,mx]=panel.bounds??bounded(vals,[-1,1],.08),sy=(v:number)=>scale(v,mn,mx,T,H-T-B);
   if(this.combined)out+='<div class="panel-title">'+escape(this.t.rules[panel.name as LabKind][0])+'</div>';
   out+='<svg class="subplot" data-control="subplot" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+escape(this.t.oscillator)+'">';
   for(const v of panel.levels){out+='<line class="threshold" x1="'+L+'" x2="'+(L+PW)+'" y1="'+sy(v)+'" y2="'+sy(v)+'"/><text class="plot-label" x="'+(L+PW+4)+'" y="'+(sy(v)+4)+'">'+this.number(v)+'</text>';}
   for(const l of panel.lines){if(l.style==='hist'){for(let i=start;i<end;i++){const v=l.values[i];if(v!==null)out+='<rect x="'+(x(i)-cw/2)+'" y="'+Math.min(sy(0),sy(v))+'" width="'+cw+'" height="'+Math.max(1,Math.abs(sy(0)-sy(v)))+'" fill="'+(v>=0?'#9ac8b5':'#daa59e')+'"/>';}}else out+='<path class="overlay" stroke="'+l.color+'" d="'+pathFor(l.values,start,end,x,sy)+'"/>';}
   out+='</svg>';
  }
  return out;
 }
 private drawOnly(){this.plotDom.update('.plots',this.draw(this.signals()));}
 private render(){
  const t=this.t,s=this.s,rule=t.rules[s.kind],signals=this.signals(),stats=this.evaluation(s.kind,s.horizon,s.filter).stats,pages=Math.max(1,Math.ceil(signals.length/PAGE_SIZE)),sel=signals.find(r=>r.i===s.selected),rows=[...signals].reverse().slice(s.page*PAGE_SIZE,(s.page+1)*PAGE_SIZE);
  const focus=this.root.activeElement as HTMLElement|null,attrs=['data-mode','data-kind','data-h','data-f','data-w','data-control','data-signal','data-rowbutton','data-compare-button'];const focusAttr=focus?attrs.find(a=>focus.hasAttribute(a)):undefined;
  const focusSelector=focusAttr?'['+focusAttr+'="'+CSS.escape(focus!.getAttribute(focusAttr)!)+'"]':null;
  const comparisonScroll=this.root.querySelector('.compare-box')?.scrollLeft??0;
  const b=(label:string,data:string,active=false,disabled=false,title='')=>makeButton(label,data,active,disabled,'btn',title);
  const title=(text:string,tag:string)=>'<div class="section-title"><h3>'+escape(text)+'</h3><span class="tag">'+escape(tag)+'</span></div>';
  const metric=(name:string,value:string|number,foot:string,cls='')=>'<div class="metric '+cls+'"><small>'+escape(name)+'</small><b>'+escape(value)+'</b><span>'+escape(foot)+'</span></div>';
  const color=(r:number|null)=>r===null?'':r>0?'green':r<0?'red':'';
  let html='<style>'+LAB_CSS+'</style><section class="lab" aria-label="'+escape(t.title)+'"><p class="lab-intro">'+escape(t.intro)+'</p><p class="lab-intro lab-context">'+escape(t.context)+'</p>';
  html+='<div class="lab-tabs" role="group">'+makeButton(t.single,'data-mode="single"',!this.combined,false,'')+makeButton(t.combined,'data-mode="combined"',this.combined,false,'')+'</div>';
  if(this.combined)html+='<p class="lab-intro">'+escape(t.comboNote)+'</p>';
  html+='<div class="selectors" role="group" aria-label="'+escape(t.indicator)+'">'+this.kinds.map(k=>'<button type="button" class="selector'+(s.kind===k?' active':'')+'" data-kind="'+k+'" aria-pressed="'+(s.kind===k)+'"><b>'+escape(t.rules[k][0])+'</b><small>'+escape(t.rules[k][1])+'</small></button>').join('')+'</div>';
  html+='<label class="mobile-selector">'+escape(t.indicator)+'<select data-control="indicator">'+this.kinds.map(k=>'<option value="'+k+'"'+(k===s.kind?' selected':'')+'>'+escape(t.rules[k][0])+'</option>').join('')+'</select></label>';
  html+='<div class="rule"><h3>'+escape(rule[1])+'</h3><p><b class="green">Buy:</b> '+escape(rule[2])+' <b class="red">Sell:</b> '+escape(rule[3])+' '+escape(rule[4])+'</p></div><h3 class="evaluation-title">'+escape(t.evaluationTitle)+'</h3>';
  const controls='<div class="controls"><div class="group horizons" role="group" aria-label="'+escape(t.horizon)+'" aria-describedby="lab-horizon-hint"><span class="control-question">'+escape(t.horizon)+'</span>'+HORIZONS.map((h,i)=>b(t.days[i],'data-h="'+h+'"',s.horizon===h)).join('')+'</div><div class="group filters"><span>'+escape(t.filter)+'</span>'+FILTERS.map(f=>b(f==='all'?t.all:this.direction(f),'data-f="'+f+'"',s.filter===f)).join('')+'</div></div>';
  html+='<section class="direction-guide" aria-label="'+escape(t.evaluationTitle)+'"><div class="direction-flow"><div class="flow-card"><b>'+escape(t.flowSignal)+'</b></div><span class="flow-arrow" aria-hidden="true">→</span><div class="flow-card"><b>'+escape(t.flowBase)+'</b><small>'+escape(t.flowBaseNote)+'</small></div><span class="flow-arrow" aria-hidden="true">→</span><div class="flow-card"><b>'+escape(t.flowEnd)+'</b><small>'+escape(t.flowAfter)+' '+escape(t.days[HORIZONS.indexOf(s.horizon)])+' · '+escape(t.flowEndNote)+'</small></div></div><p id="lab-horizon-hint" class="control-hint">'+escape(t.horizonHint)+'</p><div class="direction-examples"><div class="direction-example"><b class="badge">Buy</b><span class="green">↑ '+escape(t.buyCorrect)+'</span><span class="red">↓ '+escape(t.buyWrong)+'</span></div><div class="direction-example"><b class="badge sell">Sell</b><span class="green">↓ '+escape(t.sellCorrect)+'</span><span class="red">↑ '+escape(t.sellWrong)+'</span></div></div><p class="control-hint">'+escape(t.flowFlat)+'</p><p class="control-hint">'+escape(t.flowIndependent)+'</p></section>';
  html+=controls;
  html+='<figure class="chart"><figcaption class="chart-head"><div class="chart-symbol"><b>BTC/USD · '+t.chartDay+'</b><span>'+this.date(this.start)+' – '+this.date(this.end-1)+'</span></div><div class="group windows" role="group" aria-label="'+escape(t.windowTitle)+'" aria-describedby="lab-window-hint"><span class="control-question">'+escape(t.windowTitle)+'</span>'+b('‹','data-control="before"',false,this.start===0,t.before)+WINDOWS.map((w,i)=>b(t.windowDays[i],'data-w="'+w+'"',s.window===w)).join('')+b('›','data-control="after"',false,this.end===N,t.after)+'<p id="lab-window-hint" class="control-hint">'+escape(t.windowHint)+'</p></div></figcaption><div class="plots"></div><div class="chart-foot"><span class="quote">'+escape(this.quoteText())+'</span><span>'+escape(signals.length===0?(this.combined?t.zero:t.empty):signals.some(v=>v.i>=this.start&&v.i<this.end)?t.click:t.noVisibleSignals)+'</span></div></figure>';
  html+='<div class="legend"><span style="--c:#187b54">Buy</span><span style="--c:#b3483d">Sell</span>'+this.legend.map(l=>'<span style="--c:'+l.color+'">'+escape(this.label(l.id))+'</span>').join('')+'</div>';
  html+=title(t.statistics,t.independent)+'<div class="stats">'+metric(t.total,stats.total,t.evaluated+' '+stats.evaluated+' · '+t.pending+' '+stats.pending)+metric(t.positive,this.share(stats.positive,stats.evaluated),t.alignedPositive+': '+stats.positive+' '+t.of+' '+stats.evaluated,'up')+metric(t.negative,this.share(stats.negative,stats.evaluated),stats.negative+' '+t.of+' '+stats.evaluated+' · '+t.flat+' '+stats.flat,'down')+metric(t.average,this.percent(stats.average),t.aligned+' · '+t.days[HORIZONS.indexOf(s.horizon)],stats.average!==null&&stats.average>0?'up':stats.average!==null&&stats.average<0?'down':'')+'</div>';
  html+=title(t.details,sel?this.date(sel.i)+' · '+this.direction(sel.dir):signals.length?t.choose:t.empty)+'<div class="detail" aria-live="polite">';
  if(sel){html+='<h4>'+escape(sel.dir===1?t.rise:t.fall)+'</h4><p class="signal-values">'+this.legend.flatMap(l=>{const v=l.values[sel.i],prev=l.values[sel.i-1];return v===null?[]:['<span>'+escape(this.label(l.id))+': '+this.format(v)+(prev!==null?' ('+escape(t.previous)+' '+this.format(prev)+')':'')+'</span>'];}).join('')+'</p><p>'+escape(t.signal)+' '+this.date(sel.i)+' · '+escape(t.entry)+' '+this.date(sel.entry)+': '+this.price(sel.entryPrice)+'</p>';
   html+=sel.result!==null?'<p>'+escape(t.end)+' '+this.date(sel.end)+': '+this.price(sel.endPrice)+' · <b class="value '+color(sel.result)+'">'+this.percent(sel.result)+'</b></p>':'<p>'+escape(t.insufficient)+'</p>';
  }else html+='<p>'+escape(signals.length===0?(this.combined?t.zero:t.empty):t.noSelection)+'</p>';
  html+='</div>'+title(t.list,String(stats.total))+'<div class="table-box"><table class="signals-table"><thead><tr>'+t.heads.map(h=>'<th>'+escape(h)+'</th>').join('')+'</tr></thead><tbody>';
  html+=rows.length?rows.map(r=>'<tr data-row="'+r.i+'" class="'+(s.selected===r.i?'selected':'')+'"><td><button type="button" data-rowbutton="'+r.i+'">'+this.date(r.i)+'</button></td><td><span class="badge'+(r.dir===-1?' sell':'')+'">'+this.direction(r.dir)+'</span></td><td>'+this.price(r.entryPrice)+'</td><td>'+this.price(r.endPrice)+'</td><td class="'+color(r.result)+'">'+this.percent(r.result)+'</td><td>'+escape(this.status(r.result))+'</td></tr>').join(''):'<tr><td colspan="6">'+escape(this.combined?t.zero:t.empty)+'</td></tr>';
  html+='</tbody></table></div><div class="pagination">'+b(t.prev,'data-control="prevpage"',false,s.page===0)+'<span>'+(s.page+1)+' / '+pages+'</span>'+b(t.next,'data-control="nextpage"',false,s.page+1>=pages)+'</div>';
  html+=title(this.combined?t.compare:t.comparison,t.days[HORIZONS.indexOf(s.horizon)])+'<p class="note">'+escape(t.comparisonNote)+'</p><div class="table-box compare-box"><table class="compare-table"><thead><tr>'+t.comparisonHeads.map(h=>'<th>'+escape(h)+'</th>').join('')+'</tr></thead><tbody>';
  html+=this.kinds.map(kind=>{const v=this.evaluation(kind,s.horizon,s.filter).stats;return '<tr data-compare="'+kind+'" class="'+(s.kind===kind?'selected':'')+'"><td><button type="button" data-compare-button="'+kind+'">'+escape(t.rules[kind][0])+'</button></td><td data-label="'+escape(t.comparisonHeads[1])+'">'+v.total+'</td><td data-label="'+escape(t.comparisonHeads[2])+'">'+v.evaluated+'</td><td data-label="'+escape(t.comparisonHeads[3])+'">'+v.positive+'</td><td data-label="'+escape(t.comparisonHeads[4])+'">'+v.negative+'</td><td data-label="'+escape(t.comparisonHeads[5])+'" class="'+color(v.average)+'">'+this.percent(v.average)+'</td></tr>';}).join('');
  html+='</tbody></table></div><details class="method"'+(this.activeMethod?' open':'')+'><summary>'+escape(t.method)+'</summary><p>'+escape(t.method1)+'</p><p>'+escape(t.method2)+'</p><p>'+escape(t.method3)+'</p><p>'+escape(t.sarNote)+'</p></details><p class="note">'+escape(t.source)+' <a href="https://www.coinlore.com/" target="_blank" rel="noopener noreferrer">CoinLore ↗</a> · '+escape(t.sourceNote)+'</p></section>';
  this.plotDom.render(html,[{selector:'.plots',markup:this.draw(signals)}]);
  const box=this.root.querySelector('.compare-box');if(box)box.scrollLeft=comparisonScroll;
  if(focusSelector){const focus=this.root.querySelector<HTMLElement>(focusSelector);if(focus&&!focus.matches(':disabled'))focus.focus({preventScroll:true});}
 }
}
if(!customElements.get('app-signal-lab'))customElements.define('app-signal-lab',SignalLabElement);
