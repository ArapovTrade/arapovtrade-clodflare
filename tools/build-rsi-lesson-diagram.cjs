// Rebuild the existing localized RSI teaching diagrams from the same closes.
// Optional maintenance tool; needs esbuild and sharp. No downloads, no market data.
const path=require('node:path'),assert=require('node:assert/strict');
const {buildSync}=require('esbuild'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),assets=path.join(root,'public/assets/img');
const code=buildSync({stdin:{contents:"export {rsi} from './signal-lab.model';",resolveDir:path.join(root,'src/app/practice/signal-lab'),loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const moduleResult={exports:{}};new Function('module','exports',code)(moduleResult,moduleResult.exports);
const closes=[100,101,99,100,98,99,101,100,99,100,102,101,100,99,101,100,102,101,100,102,101,103,102,103,104,106,105,109,113,117,116,119,122,124,123,126];
const values=moduleResult.exports.rsi(closes,14);
const rows=closes.slice(21).map((close,i)=>{const j=i+21,open=closes[j-1];return {open,close,high:Math.max(open,close)+.7,low:Math.min(open,close)-.7,rsi:values[j]};});
for(let i=1;i<rows.length;i++){assert.equal(Math.sign(rows[i].close-rows[i-1].close),Math.sign(rows[i].rsi-rows[i-1].rsi));}
const cross=rows.findIndex(x=>x.rsi>70);assert.ok(cross>0&&rows.slice(cross).every(x=>x.rsi>70));assert.ok(rows.slice(cross).some(x=>x.close<x.open));
const copy={
 ru:{file:'rsiindex4-ru.png',w:900,h:675,mobile:900,title:'Учебная схема · условные данные',price:'Цена',rise:'Цена продолжает расти',rsi:'RSI (14)',elevated:'RSI остаётся выше 70',time:'Время',note:'RSI выше 70 сам по себе не сигнал к продаже.',sub:'Сначала оцените структуру цены.'},
 uk:{file:'rsiindex4-uk.png',w:1300,h:1300,mobile:1024,title:'Навчальна схема · умовні дані',price:'Ціна',rise:'Ціна продовжує зростати',rsi:'RSI (14)',elevated:'RSI залишається вище 70',time:'Час',note:'RSI вище 70 сам по собі не сигнал до продажу.',sub:'Спочатку оцініть структуру ціни.'},
 en:{file:'rsiindex4.png',w:1050,h:525,mobile:1024,title:'Teaching diagram · illustrative data',price:'Price',rise:'Price continues to rise',rsi:'RSI (14)',elevated:'RSI remains above 70',time:'Time',note:'RSI above 70 alone is not a sell signal.',sub:'Assess price structure first.'}
};
function svg(c){
 const {w,h}=c,left=Math.round(w*.115),right=Math.round(w*.94),f=Math.round(w*.021),titleF=f+3,top=h*.13,pBottom=h*.48,rTop=h*.57,rBottom=h*.83;
 const span=right-left,step=span/rows.length,x=i=>left+(i+.5)*step;
 const min=97,max=129,py=v=>pBottom-(v-min)/(max-min)*(pBottom-top),ry=v=>rBottom-v/100*(rBottom-rTop);
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
 const t=(x,y,s,size=f,fill='#25465a',anchor='start',fontWeight=400)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" text-anchor="'+anchor+'" font-weight="'+fontWeight+'">'+esc(s)+'</text>';
 const line=(x1,y1,x2,y2,stroke='#cddce5',dash='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" stroke-width="1.5"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
 const zone=x(cross)-step/2;
 let out='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="#fff"/><g font-family="Arial, sans-serif">';
 out+=t(left,h*.062,c.title,titleF,'#12354c','start',700)+t(left,top-f*.55,c.price,f,'#12354c','start',700);
 out+='<rect x="'+zone+'" y="'+top+'" width="'+(right-zone)+'" height="'+(pBottom-top)+'" fill="#e8f4fa"/>';
 for(const v of [100,110,120]){out+=line(left,py(v),right,py(v));out+=t(right+8,py(v)+f*.35,v,f*.83);}
 for(let i=0;i<rows.length;i+=3){out+=line(x(i),top,x(i),pBottom);out+=line(x(i),rTop,x(i),rBottom);}
 for(let i=0;i<rows.length;i++){const r=rows[i],color=r.close>=r.open?'#31836c':'#aa493d',bw=step*.62;
  out+=line(x(i),py(r.high),x(i),py(r.low),color);out+='<rect x="'+(x(i)-bw/2)+'" y="'+Math.min(py(r.open),py(r.close))+'" width="'+bw+'" height="'+Math.max(2,Math.abs(py(r.open)-py(r.close)))+'" rx="1" fill="'+color+'"/>';
 }
 out+=t(right-8,top-f*.55,c.rise,f*.9,'#176992','end',700);
 out+=t(left,rTop-f*.45,c.rsi,f,'#12354c','start',700)+t(right-8,rTop-f*.45,c.elevated,f*.88,'#176992','end',700);
 out+='<rect x="'+left+'" y="'+rTop+'" width="'+span+'" height="'+(ry(70)-rTop)+'" fill="#e8f4fa"/>';
 for(const v of [0,30,50,70,100]){out+=line(left,ry(v),right,ry(v),v===70||v===30?'#4d97b9':'#cddce5',v===70||v===30?'5 4':'');out+=t(right+8,ry(v)+f*.35,v,f*.83);}
 out+=line(zone,rTop,zone,rBottom,'#9bbfce','3 5');
 out+='<polyline data-indicator="RSI-14" points="'+rows.map((r,i)=>x(i).toFixed(2)+','+ry(r.rsi).toFixed(2)).join(' ')+'" fill="none" stroke="#187f9c" stroke-width="'+Math.max(2,f*.16)+'" stroke-linecap="round" stroke-linejoin="round"/>';
 for(let i=0;i<rows.length;i++)out+='<circle cx="'+x(i)+'" cy="'+ry(rows[i].rsi)+'" r="'+Math.max(1.7,f*.105)+'" fill="#187f9c"/>';
 out+=t((left+right)/2,rBottom+f*1.15,c.time,f,'#25465a','middle')+t(left,h*.935,c.note,f,'#12354c','start',700)+t(left,h*.975,c.sub,f*.9,'#25465a')+'</g></svg>';
 return out;
}
(async()=>{for(const c of Object.values(copy)){
 const png=await sharp(Buffer.from(svg(c))).png().toBuffer();
 await sharp(png).toFile(path.join(assets,'content',c.file));
 await sharp(png).webp({lossless:true}).toFile(path.join(assets,'reading','full',c.file+'.webp'));
 await sharp(png).resize({width:c.mobile,withoutEnlargement:true}).webp({quality:90}).toFile(path.join(assets,'reading',String(c.mobile),c.file+'.webp'));
 console.log(c.file,c.w,c.h,'RSI:',rows.map(r=>r.rsi.toFixed(2)).join(', '));
}})().catch(e=>{console.error(e);process.exitCode=1});
