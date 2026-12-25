// Independent illustrative model. Inputs are author-stated control levels and
// qualitative context only: no actual historic OHLC, volumes or timestamps.
import type { ReplayCase, ReplayCandle, ReplaySourceCase } from './historical-replay.data';
export const MODEL_INITIAL = 29;
export const MODEL_LAST = 49;
function rng(id:string){
 let a=2166136261;for(let i=0;i<id.length;i++)a=Math.imul(a^id.charCodeAt(i),16777619);
 return ()=>{a+=0x6D2B79F5;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
}
const logMix=(a:number,b:number,t:number)=>Math.exp(Math.log(a)*(1-t)+Math.log(b)*t);
const valid=(p:number)=>Number.isFinite(p)&&p>0;
export function createReplayModel(source:ReplaySourceCase):ReplayCase {
 const random=rng('arapov-educational-scenario-v1:'+source.id);
 const anchors=source.anchors.filter(a=>valid(a.price));
 if(!anchors.length)throw new Error('Missing documented control price: '+source.id);
 const reference=anchors.find(a=>a.kind==='reference')??anchors.find(a=>a.kind==='support'||a.kind==='resistance')??anchors[0];
 const entry=reference.price;
 const unique=[...new Set(anchors.map(a=>a.price))].sort((a,b)=>a-b);
 const nearby=unique.filter(p=>p>=entry*.65&&p<=entry*1.35);
 const fx=/^(?:FX|OANDA):/.test(source.symbol)||source.quoteAsset==='JPY'||/^CME:6/.test(source.symbol);
 const vol=fx ? .0025 : (/^(?:COMEX|CME_MINI|CME|ICEUS|ICEEUR|NYMEX|CAPITALCOM|CURRENCYCOM|CBOT_MINI):/.test(source.symbol) ? .006 : .02);
 const delta=nearby.filter(p=>p!==entry).map(p=>Math.abs(p/entry-1));
 const spread=Math.max(vol*2.5,Math.min(.20,delta.length?Math.min(...delta):vol*5));
 const wobble=Math.min(vol,Math.max(vol*.25,spread/5));
 const low=nearby.filter(p=>p<entry).at(-1),high=nearby.find(p=>p>entry);
 const setup=source.setup==='up'?1:source.setup==='down'?-1:0;
 const initialStart=setup===1?(low??entry*(1-spread)):setup===-1?(high??entry*(1+spread)):entry*(1+(random()-.5)*wobble);
 let direction=source.scenario==='up'?1:source.scenario==='down'?-1:source.scenario==='range'?0:random()<.4?1:random()<.7?-1:0;
 // Some independent teaching scenarios intentionally challenge the initial hypothesis.
 if(direction!==0&&random()<.28)direction=-direction;
 if(direction===0&&random()<.24)direction=random()<.5?1:-1;
 const known=direction>0?high:direction<0?low:undefined;
 const target=direction===0?entry*(1+(random()-.5)*wobble):(known??entry*(1+direction*spread*(.75+random()*.45)));
 const rows:ReplayCandle[]=[];
 const push=(step:number,close:number)=>{
   const prev=rows.at(-1)?.[4]??initialStart;
   const open=prev*(1+(random()-.5)*wobble*.12);
   // Bound each wick by the candle body, with a very small floor for
   // near-doji candles. Volatility alone must not create long needles.
   const mid=(open+close)/2,body=Math.abs(close-open);
   const wickBase=Math.max(body,mid*Math.min(wobble*.025,.00005));
   const wickCap=mid*wobble*.16;
   const upperWick=Math.min(wickCap,wickBase*(.08+random()*.55));
   const lowerWick=Math.min(wickCap,wickBase*(.08+random()*.55));
   const high=Math.max(open,close)+upperWick;
   const low=Math.min(open,close)-lowerWick;
   // Unitless illustrative activity, not market volume.
   const activity=Math.round(18+random()*60+Math.min(22,Math.abs(close/open-1)/Math.max(wobble,1e-9)*10));
   rows.push(['S'+step,open,high,low,close,activity]);
 };
 const wavePhase=random()*Math.PI*2;
 for(let i=0;i<=MODEL_INITIAL;i++){
  const t=i/MODEL_INITIAL;
  const envelope=Math.sin(Math.PI*t);
  const wave=(Math.sin(t*5*Math.PI+wavePhase)*.65+(random()-.5)*.7)*wobble*envelope;
  const close=i===MODEL_INITIAL?entry:logMix(initialStart,entry,t)*(1+wave);
  push(i-MODEL_INITIAL,close);
 }
 for(let i=1;i<=MODEL_LAST-MODEL_INITIAL;i++){
  const t=i/(MODEL_LAST-MODEL_INITIAL);
  const envelope=Math.sin(Math.PI*t);
  const pullback=Math.sin(t*4*Math.PI+wavePhase)*wobble*.85*envelope;
  const noise=(random()-.5)*wobble*.65*envelope;
  const close=i===MODEL_LAST-MODEL_INITIAL?target:logMix(entry,target,t)*(1+pullback+noise);
  push(i,close);
 }
 const future=rows.slice(MODEL_INITIAL+1),end=future.at(-1)!;
 const lowRow=future.reduce((a,b)=>b[3]<a[3]?b:a),highRow=future.reduce((a,b)=>b[2]>a[2]?b:a);
 return {...source,cutoffIndex:MODEL_INITIAL,revealIndex:MODEL_LAST,candles:rows,feedback:source.lesson,
  stats:{initialClose:entry,firstStepClose:future[0][4],endClose:end[4],windowLow:lowRow[3],windowHigh:highRow[2],
   changePct:(end[4]/entry-1)*100,lowDate:lowRow[0],highDate:highRow[0]}};
}
