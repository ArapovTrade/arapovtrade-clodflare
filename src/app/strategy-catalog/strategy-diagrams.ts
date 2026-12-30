import type {LearningExample,PracticeQuestion,Candle} from './strategy-theory.data';
import type {PatternChart} from './strategy-patterns.data';
import type {CandleChart} from './strategy-candlestick.data';
import type {FibonacciChart} from './strategy-fibonacci.data';

export function scheme(kind:string){let inner=kind==='grid'?'<path d="M15 40H145M15 64H145M15 89H145M15 114H145" stroke="#b7ccda" stroke-dasharray="4 3"/><path stroke="#146d9b" d="M15 34L38 65L57 54L80 91L103 115L125 83L147 46" stroke-width="3" fill="none"/><circle cx="38" cy="65" r="5" fill="#28886b"/><circle cx="80" cy="91" r="5" fill="#28886b"/><circle cx="103" cy="115" r="5" fill="#28886b"/><path d="M32 135H130" stroke="#28886b" stroke-dasharray="3 3"/>':kind==='martin'?'<rect x="19" y="109" width="24" height="23" rx="3" fill="#64acd0"/><rect x="49" y="86" width="24" height="46" rx="3" fill="#3a98c1"/><rect x="79" y="40" width="24" height="92" rx="3" fill="#067daf"/><rect x="109" y="109" width="24" height="23" rx="3" fill="#5aa58a"/><text x="31" y="103" text-anchor="middle" fill="#183c50" font-size="12">1×</text><text x="61" y="80" text-anchor="middle" fill="#183c50" font-size="12">2×</text><text x="91" y="34" text-anchor="middle" fill="#183c50" font-size="12">4×</text><text x="121" y="103" text-anchor="middle" fill="#183c50" font-size="12">1×</text>':kind==='bot'?'<path d="M15 115L45 94L78 50L105 73L145 119" fill="none" stroke="#1782ae" stroke-width="3"/><circle cx="45" cy="94" r="6" fill="#28886b"/><circle cx="105" cy="73" r="6" fill="#ac594b"/><text x="45" y="119" text-anchor="middle" fill="#28886b" font-size="11">BUY</text><text x="105" y="58" text-anchor="middle" fill="#ac594b" font-size="11">SELL</text><path d="M45 100V137H105V79" stroke="#8eacbc" fill="none" stroke-dasharray="4 3"/>':'<rect x="37" y="30" width="86" height="70" rx="16" fill="#d8edf7" stroke="#64aecb" stroke-width="2"/><path d="M80 30V17" stroke="#13789e" stroke-width="3"/><circle cx="80" cy="16" r="4" fill="#13789e"/><circle cx="62" cy="56" r="6" fill="#14749e"/><circle cx="98" cy="56" r="6" fill="#14749e"/><path d="M63 80Q80 89 97 80" fill="none" stroke="#14749e" stroke-width="3"/><rect x="13" y="115" width="41" height="22" rx="4" fill="#28886b"/><rect x="59" y="115" width="41" height="22" rx="4" fill="#aa594b"/><rect x="105" y="115" width="42" height="22" rx="4" fill="#9caeb9"/><text x="34" y="130" fill="white" font-size="10" text-anchor="middle">BUY</text><text x="79" y="130" fill="white" font-size="10" text-anchor="middle">SELL</text><text x="126" y="130" fill="white" font-size="10" text-anchor="middle">SKIP</text>';return '<svg class="flow-svg" viewBox="0 0 160 160" aria-label="Educational scheme">'+inner+'</svg>'}

const green='#24866c',red='#ad5145',line='#9cb4c4';

const start='<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" role="img" class="theory-diagram"><rect width="160" height="160" fill="#f2f6f9"/><path d="M9 30H151M9 65H151M9 100H151M9 135H151" stroke="#d8e5ed" fill="none"/>';

export function theoryDiagram(id:LearningExample['id'],side:'entry'|'exit'):string{
 const price=id==='price',entry=side==='entry';
 const top=115,bottom=95;
 const y=(v:number)=>+(12+(id==='wyckoff'?106:136)*(top-v)/(top-bottom)).toFixed(2);
 const level=(v:number,n:string,color=line,left=false,offset=0)=>'<path d="M8 '+y(v)+'H150" stroke="'+color+'" stroke-dasharray="4 3"/><text x="'+(left?8:153)+'" y="'+(y(v)-3+offset)+'" text-anchor="'+(left?'start':'end')+'" font-size="10" paint-order="stroke" stroke="#f2f6f9" stroke-width="2" fill="#345b70">'+n+'</text>';
 const draw=(candles:readonly Candle[])=>candles.map(([o,h,l,c],i)=>{
  const x=12+i*13.1,col=c>=o?green:red,by=Math.min(y(o),y(c)),height=Math.max(1.5,Math.abs(y(o)-y(c)));
  return '<g class="theory-candle"><path d="M'+x.toFixed(1)+' '+y(h)+'V'+y(l)+'" stroke="'+col+'" stroke-width="1.5"/><rect x="'+(x-3.6).toFixed(1)+'" y="'+by+'" width="7.2" height="'+height.toFixed(2)+'" rx="0.5" fill="'+col+'"/></g>';
 }).join('');
 let art='',candles:readonly Candle[];
 if(id==='smc'){
  candles=[[103,105,100,104],[104,110,103,108],[108,108,100,101],[101,102,98,100.8],[100.8,104,100,103],[103,103.5,100.5,101.5],[101.5,106,101,105],...(entry?[[105,108,104,107] as Candle]:[[105,106,99,100] as Candle,[100,101,97,97.8] as Candle])];
  art=level(110,'110')+level(100,'100')+level(98,'98',red)+draw(candles)+level(100.5,'100.50',line,true,-1);
 }else if(price){
  const structure:readonly Candle[]=[[101,103,100,102],[102,106,101.5,105],[105,110,104,109],[109,109.5,106,106.5],[106.5,107,105,106],[106,107.5,105.5,107],[107,107.2,105.8,106.8]];
  candles=entry?[...structure,[106.8,109,106.5,108.8],[108.8,110,108,109.5]]:[...structure,[106.8,107.3,102,102.5],[102.5,103,98.6,99]];
  art=level(110,'110')+level(105,'105',line,true)+level(100,'100',red)+draw(candles);
  art+='<path d="M69 '+y(107.5)+'H150" stroke="'+green+'" stroke-width="1.6" stroke-dasharray="3 3"/>';

 }else{
  const spring:readonly Candle[]=[[101,106,100,105],[105,110,104,109],[109,110,100,101],[101,102,98,100.8]];
  candles=entry?[...spring,[100.8,105,100,104],[104,104.8,101,102],[102,108,101.5,107],[107,113,106,112],[112,112.5,110,111],[111,114,110.5,113]]:[...spring,[100.8,102,99,99.5],[99.5,100.3,97,97.5]];
  const volumes=entry?[3,4,8,9,5,3,5,8,4,5]:[3,4,8,9,5,7];
  const bars='<path d="M8 123H151" stroke="#b9cdd8"/>'+volumes.map((v,i)=>'<rect class="theory-volume" x="'+(12+i*13.1-3.6).toFixed(1)+'" y="'+(148-v*2.5)+'" width="7.2" height="'+v*2.5+'" fill="#7fa9bf"/>').join('')+'<text x="38.2" y="157" text-anchor="middle" font-size="9" fill="#345b70">A</text>'+(entry?'<text x="77.5" y="157" text-anchor="middle" font-size="9" fill="#345b70">B</text>':'');
  art=level(110,'110')+level(100,'100')+level(98,'98',red,true)+draw(candles)+bars;if(entry)art+=level(101,'101',line,true,-2);
 }
 return start+art+'</svg>';
}

export function practiceDiagram(q:PracticeQuestion):string {
 const [lo,hi]=q.range,chartBottom=q.volumes?118:146,y=(v:number)=>+(10+(chartBottom-10)*(hi-v)/(hi-lo)).toFixed(2);
 const x=(i:number)=>12+i*112/Math.max(1,q.candles.length-1),levels=q.levels.map(([v,n],i)=>'<path d="M8 '+y(v)+'H151" stroke="'+line+'" stroke-dasharray="4 3"/><text x="'+(i%2?8:153)+'" y="'+(y(v)-3)+'" text-anchor="'+(i%2?'start':'end')+'" font-size="10" paint-order="stroke" stroke="#f2f6f9" stroke-width="2" fill="#345b70">'+n+'</text>').join('');
 const bars=q.candles.map(([o,h,l,c],i)=>{const k=x(i),col=c>=o?green:red;return '<g><path d="M'+k.toFixed(1)+' '+y(h)+'V'+y(l)+'" stroke="'+col+'" stroke-width="1.6"/><rect x="'+(k-3.5).toFixed(1)+'" y="'+Math.min(y(o),y(c))+'" width="7" height="'+Math.max(1.5,Math.abs(y(o)-y(c))).toFixed(2)+'" fill="'+col+'"/></g>';}).join('');
 const volume=q.volumes?'<path d="M8 126H151" stroke="#b9cdd8"/>'+q.volumes.map((v,i)=>'<rect x="'+(x(i)-3.5).toFixed(1)+'" y="'+(151-v*2.4)+'" width="7" height="'+v*2.4+'" fill="#7fa9bf"/>').join(''):'';
 return start+levels+bars+volume+'</svg>';
}

export function patternDiagram(c:PatternChart):string{
 const low=Math.min(...c.candles.map(x=>x[2])),high=Math.max(...c.candles.map(x=>x[1])),span=high-low||1,x=(i:number)=>10+i*(c.labels?116:140)/(c.candles.length-1),y=(v:number)=>10+(high-v)/span*136,w=Math.min(8,100/(c.candles.length-1)),green='#24866c',red='#ad5145',edge='#5a839c',f=(v:number)=>v.toFixed(2);
 let s='<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" role="img" class="pattern-diagram"><rect width="160" height="160" fill="#f2f6f9"/><path d="M7 30H153M7 65H153M7 100H153M7 135H153" stroke="#d8e5ed" fill="none"/>';
 for(const [a,v,b,z] of c.edges)s+='<path class="pattern-boundary" d="M'+f(x(a))+' '+f(y(v))+'L'+f(x(b))+' '+f(y(z))+'" fill="none" stroke="'+edge+'" stroke-dasharray="4 3" stroke-width="1.7"/>';
 for(const [i,[o,h,l,cl]] of c.candles.entries()){const col=cl>=o?green:red;s+='<g class="pattern-candle"><path d="M'+f(x(i))+' '+f(y(h))+'V'+f(y(l))+'" stroke="'+col+'" stroke-width="1.3"/><rect x="'+f(x(i)-w/2)+'" y="'+f(Math.min(y(o),y(cl)))+'" width="'+f(w)+'" height="'+f(Math.max(1.5,Math.abs(y(o)-y(cl))))+'" fill="'+col+'"/></g>';}
 const k=x(c.signal),v=y(c.candles[c.signal][3]),buy=c.side==='buy',by=buy?Math.min(149,v+12):Math.max(10,v-12),col=buy?green:red;
 s+='<path class="pattern-confirmation" d="M'+f(k-5)+' '+f(by+(buy?5:-5))+'L'+f(k)+' '+f(by+(buy?-5:5))+'L'+f(k+5)+' '+f(by+(buy?5:-5))+'Z" fill="'+col+'" stroke="white" stroke-width="1"/>';
 for(const p of c.points??[])s+='<text x="'+f(x(p.i))+'" y="'+f(Math.min(157,Math.max(9,y(p.v)+(p.label==='2'?-6:11))))+'" text-anchor="middle" font-size="11" font-weight="bold" fill="#345b70" paint-order="stroke" stroke="#f2f6f9" stroke-width="2">'+p.label+'</text>';
 for(const [level,label] of c.labels??[])s+='<text x="153" y="'+f(y(level)-3)+'" text-anchor="end" font-size="10" fill="#345b70">'+label+'</text>';
 return s+'</svg>';
}

export function candlestickDiagram(c:CandleChart):string{
 const low=Math.min(...c.candles.map(v=>v[2]),...(c.levels??[]).map(v=>v[0])),high=Math.max(...c.candles.map(v=>v[1]),...(c.levels??[]).map(v=>v[0])),span=high-low||1,step=126/(c.candles.length),x=(i:number)=>10+step*(i+.5),y=(v:number)=>10+(high-v)/span*136,w=Math.min(14,step*.58),f=(v:number)=>v.toFixed(2);
 const start=Math.max(7,x(c.shapeStart)-step/2),end=Math.min(153,x(c.candles.length-1)+step/2);
 let s='<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" role="img" class="pattern-diagram"><rect width="160" height="160" fill="#f2f6f9"/><rect class="candlestick-shape" x="'+f(start)+'" y="7" width="'+f(end-start)+'" height="146" rx="4" fill="#e0edf5"/><path d="M7 30H153M7 65H153M7 100H153M7 135H153" stroke="#d6e3eb" fill="none"/>';
 for(const [value,label] of c.levels??[])s+='<path d="M7 '+f(y(value))+'H153" stroke="#66879b" stroke-width="1.3" stroke-dasharray="4 3"/><text x="153" y="'+f(Math.min(157,Math.max(9,y(value)-3)))+'" text-anchor="end" font-size="10" fill="#345b70" paint-order="stroke" stroke="#f2f6f9" stroke-width="2">'+label+'</text>';
 for(const [i,[o,h,l,cl]] of c.candles.entries()){const color=cl===o?'#526978':cl>o?'#24866c':'#ad5145';s+='<g class="pattern-candle"><path d="M'+f(x(i))+' '+f(y(h))+'V'+f(y(l))+'" stroke="'+color+'" stroke-width="1.5"/><rect x="'+f(x(i)-w/2)+'" y="'+f(Math.min(y(o),y(cl)))+'" width="'+f(w)+'" height="'+f(Math.max(1.8,Math.abs(y(o)-y(cl))))+'" fill="'+color+'"/></g>';}
 return s+'</svg>';
}

export function fibonacciDiagram(c:FibonacciChart):string{
 const all=c.levels.map(l=>l.price),low=Math.min(...all,...c.candles.map(v=>v[2])),high=Math.max(...all,...c.candles.map(v=>v[1])),span=high-low||1,x=(i:number)=>12+i*69/Math.max(1,c.candles.length-1),y=(v:number)=>14+(high-v)/span*132,f=(v:number)=>v.toFixed(2);
 let s='<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" role="img" class="fibonacci-diagram" aria-label="Fibonacci"><rect width="160" height="160" fill="#f2f6f9"/>';
 for(const l of c.levels){const pos=y(l.price),col=l.projection?'#166a95':'#819eae';s+='<path class="fib-level" d="M7 '+f(pos)+'H153" stroke="'+col+'" stroke-width="'+(l.projection?1.6:1)+'" stroke-dasharray="4 3" fill="none"/><rect x="89" y="'+f(pos-10)+'" width="65" height="10" fill="#f2f6f9" fill-opacity=".96"/><text x="153" y="'+f(pos-2)+'" text-anchor="end" font-size="8.5" font-weight="600" fill="#345b70">'+l.label+'</text>';}
 for(const [i,[o,h,l,cl]] of c.candles.entries()){const col=cl>=o?'#24866c':'#ad5145';s+='<g class="fib-candle"><path d="M'+f(x(i))+' '+f(y(h))+'V'+f(y(l))+'" stroke="'+col+'" stroke-width="1.3"/><rect x="'+f(x(i)-3)+'" y="'+f(Math.min(y(o),y(cl)))+'" width="6" height="'+f(Math.max(1.5,Math.abs(y(o)-y(cl))))+'" fill="'+col+'"/></g>';}
 return s+'</svg>';
}
