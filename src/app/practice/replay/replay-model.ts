// Independent illustrative model from individually reviewed video swing landmarks.
// No imported market OHLC or actual traded volumes. Both publication boundaries are visible author chart labels.
import type { ReplayCase, ReplayCandle, ReplaySourceCase } from './historical-replay.data';
export const MODEL_INITIAL = 49;
export const MODEL_LAST = 69;
function rng(id:string){
 let a=2166136261;for(let i=0;i<id.length;i++)a=Math.imul(a^id.charCodeAt(i),16777619);
 return ()=>{a+=0x6D2B79F5;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
}
const logMix=(a:number,b:number,t:number)=>Math.exp(Math.log(a)*(1-t)+Math.log(b)*t);
const valid=(p:number)=>Number.isFinite(p)&&p>0;
export function createReplayModel(source:ReplaySourceCase):ReplayCase {
 const random=rng('arapov-educational-scenario-video-v2:'+source.id);
 const visual=source.visual;
 if(!visual||!Number.isFinite(visual.sourceSecond)||visual.sourceSecond<0||
    visual.observed.length<4||visual.observed.length>MODEL_INITIAL+1||
    visual.continuation.length<2||visual.continuation.length>MODEL_LAST-MODEL_INITIAL||
    ![...visual.observed,...visual.continuation].every(valid)||visual.activity.length<4||!visual.activity.every(a=>Number.isFinite(a)&&a>0&&a<=100))
   throw new Error('Missing reviewed video context: '+source.id);
 const entry=visual.observed.at(-1)!;
 const initialStart=visual.observed[0];
 const median=(values:number[])=>{const sorted=values.sort((a,b)=>a-b);return sorted[Math.floor(sorted.length/2)]||0;};
 const changes=visual.observed.slice(1).map((p,i)=>Math.abs(Math.log(p/visual.observed[i])));
 const scale=Math.max(.0001,median(changes));
 const rows:ReplayCandle[]=[];
 const push=(step:number,close:number)=>{
   const prev=rows.at(-1)?.[4]??initialStart;
   const open=prev*(1+(random()-.5)*Math.min(scale*.025,.001));
   const mid=(open+close)/2,body=Math.abs(close-open);
   const wickBase=Math.max(body,mid*.00004);
   const wickCap=mid*Math.min(scale*.13,.008);
   const upperWick=Math.min(wickCap,wickBase*(.08+random()*.48));
   const lowerWick=Math.min(wickCap,wickBase*(.08+random()*.48));
   const high=Math.max(open,close)+upperWick;
   const low=Math.min(open,close)-lowerWick;
   // Illustrative activity responds to the movement, rather than uniform bars.
   const impulse=Math.min(1,Math.abs(Math.log(close/open))/Math.max(scale*.45,1e-8));
   let activity:number;
   if(step<=0){
     const t=(step+MODEL_INITIAL)/MODEL_INITIAL*(visual.activity.length-1);
     const i=Math.floor(t),j=Math.min(i+1,visual.activity.length-1);
     const baseline=visual.activity[i]+(visual.activity[j]-visual.activity[i])*(t-i);
     // Preserve the relative volume profile sampled from the original visible chart.
     void random();activity=Math.round(Math.max(4,Math.min(100,baseline)));
   }else{
     activity=Math.round(10+random()*30+impulse*46);
   }
   const reviewed=step<=0?visual.verifiedBars?.find(b=>b.index===step+MODEL_INITIAL):undefined;
   if(reviewed){
     const [o,h,l,c]=reviewed.ohlc;
     if(![o,h,l,c].every(valid)||h<Math.max(o,c)||l>Math.min(o,c)||c!==close||!reviewed.reference)throw new Error('Invalid source bar: '+source.id+' '+step);
     rows.push(['S'+step,o,h,l,c,activity]);
   }else rows.push(['S'+step,open,high,low,close,activity]);
 };
 // Each case has its own reviewed turning points. No generic trend from a
 // historic support to an arbitrary entry and no randomly reversed scenario.
 // The point at the publication boundary is the chart's observed price area.
 const paint=(knots:readonly number[],steps:number,offset:number,skipFirst=false)=>{
   const positions=knots.map((_,i)=>Math.round(i*steps/(knots.length-1)));
   let leg=0;
   for(let i=skipFirst?1:0;i<=steps;i++){
     while(leg<positions.length-2&&i>positions[leg+1])leg++;
     const a=knots[leg],b=knots[leg+1];
     if(i===positions[leg]){push(offset+i,a);continue;}
     if(i===positions[leg+1]){push(offset+i,b);continue;}
     const t=(i-positions[leg])/(positions[leg+1]-positions[leg]);
     const span=Math.abs(Math.log(b/a));
     const micro=(random()-.5)*Math.min(span*1.05,scale*.48)*Math.sin(Math.PI*t);
     push(offset+i,logMix(a,b,t)*Math.exp(micro));
   }
 };
 paint(visual.observed,MODEL_INITIAL,-MODEL_INITIAL);
 paint([entry,...visual.continuation],MODEL_LAST-MODEL_INITIAL,0,true);
 const future=rows.slice(MODEL_INITIAL+1),end=future.at(-1)!;
 const lowRow=future.reduce((a,b)=>b[3]<a[3]?b:a),highRow=future.reduce((a,b)=>b[2]>a[2]?b:a);
 return {...source,cutoffIndex:MODEL_INITIAL,revealIndex:MODEL_LAST,candles:rows,feedback:source.lesson,
  stats:{initialClose:entry,firstStepClose:future[0][4],endClose:end[4],windowLow:lowRow[3],windowHigh:highRow[2],
   changePct:(end[4]/entry-1)*100,lowDate:lowRow[0],highDate:highRow[0]}};
}
