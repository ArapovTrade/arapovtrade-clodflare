// Preserve the two historical candles and their clickable target; give their
// labels a dedicated top lane so neither can conceal any candlestick.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='public/assets/interactive-course/',manifest=JSON.parse(readFileSync(dir+'course-manifest.json','utf8'));
if(manifest.mobileLayout.cleanComparisonLabels){console.log('Comparison labels already separated');process.exit(0)}
const once=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b)};
const labels={ru:'Снижение',uk:'Зниження',en:'Fall'};
for(const lang of ['ru','uk','en']){
 const path=dir+lang+'.html',loc=manifest.locales[lang];let html=readFileSync(path,'utf8');
 const refs=html.match(/data-runtime="([^"]+)"/)[1].split(','),ref=refs[3],old=ref.replace('./','');let s=readFileSync(dir+old,'utf8');
 s=once(s,'top=10,volBot=height-26','top=state.step===5?37:10,volBot=height-26');
 // Keep the same price range; only the two badges occupy their own empty row.
 s=once(s,'courseChartPriceRange(rows,range,bot-top,svgWidth)','courseChartPriceRange(rows,range,bot-10,svgWidth)');
 const start=s.indexOf(' if(ti>=0&&state.step===5){const candidates='),end=s.indexOf('\n\n if(ti>=0&&',start);assert(start>=0&&end>start);
 const comparison=` let comparison=null;
 if(ti>=0&&state.step===5){
  const candidates=rows.map((r,i)=>({r,i})).filter(z=>z.r[4]<z.r[1]&&Math.abs(z.i-ti)>=Math.max(4,Math.ceil(rows.length*.25)));
  const z=candidates.sort((a,b)=>Math.abs(b.r[4]-b.r[1])-Math.abs(a.r[4]-a.r[1]))[0];
  if(z){
   tc.font='bold 12px Lato,Arial,sans-serif';
   const down={x:x(z.i),label:${JSON.stringify(labels[lang])}},up={x:x(ti),label:l.label};
   const items=[up,down].sort((a,b)=>a.x-b.x),min=left+2,max=right-2,gap=6,h=24,ly=5;
   for(const item of items){item.w=Math.max(57,Math.ceil(tc.measureText(item.label).width)+18);item.lx=Math.max(min,Math.min(max-item.w,item.x-item.w/2))}
   if(items[0].lx+items[0].w+gap>items[1].lx){items[0].lx=Math.max(min,Math.min(items[0].lx,items[1].lx-items[0].w-gap));items[1].lx=Math.min(max-items[1].w,Math.max(items[1].lx,items[0].lx+items[0].w+gap))}
   if(items[0].lx+items[0].w+gap>items[1].lx){items[0].lx=min;items[1].lx=max-items[1].w}
   for(const item of items){item.ly=ly;item.h=h;item.anchor=Math.max(item.lx+4,Math.min(item.lx+item.w-4,item.x))}
   comparison={up,down};
   const xx=down.x,a=Math.max(top,y(z.r[2])-4),b=Math.min(bot,y(z.r[3])+4);
   html+='<rect class="compare-decline-frame" x="'+(xx-w/2-3)+'" y="'+a+'" width="'+(w+6)+'" height="'+(b-a)+'" rx="3" stroke="#4f2792" stroke-width="1.5" fill="#f5deda" fill-opacity=".16"/><path d="M'+xx+' '+a+'L'+down.anchor+' '+(ly+h)+'" stroke="#4f2792" fill="none"/><rect class="compare-label decline-label" x="'+down.lx+'" y="'+ly+'" width="'+down.w+'" height="'+h+'" rx="5" fill="#fcf0ee" stroke="#643598"/><text x="'+(down.lx+down.w/2)+'" y="'+(ly+16)+'" font-size="12" font-weight="bold" text-anchor="middle" fill="#4f2792">'+E(down.label)+'</text>';
  }
 }`;
 s=s.slice(0,start)+comparison+s.slice(end);
 s=once(s,'const labelW=Math.max(65,label.length*7+22),labelX=Math.min(right-labelW-1,xx+w/2+11),labelY=Math.max(top+3,Math.min(l.type===\'volume\'?volBot-24:bot-23,yy-12));',
 'const labelW=comparison?comparison.up.w:Math.max(65,label.length*7+22),labelX=comparison?comparison.up.lx:Math.min(right-labelW-1,xx+w/2+11),labelY=comparison?comparison.up.ly:Math.max(top+3,Math.min(l.type===\'volume\'?volBot-24:bot-23,yy-12));');
 const marker="html+='<path d=\"M'+(xx+10)+' '+yy+'L'+labelX+' '+(labelY+12)+'\" stroke=\"'+c+'\" stroke-width=\"1.6\" fill=\"none\"/><g class=\"teach-target\"";
 const changed="html+='<path d=\"'+(comparison?'M'+xx+' '+hitTop+'L'+comparison.up.anchor+' '+(labelY+24):'M'+(xx+10)+' '+yy+'L'+labelX+' '+(labelY+12))+'\" stroke=\"'+c+'\" stroke-width=\"1.6\" fill=\"none\"/><g class=\"teach-target\"";
 s=once(s,marker,changed);
 s=once(s,'<rect class="teach-halo" x="\'+labelX','<rect class="teach-halo\'+(comparison?\' compare-label growth-label\':\'\')+\'" x="\'+labelX');
 const b=Buffer.from(s),file='runtime-'+lang+'-'+createHash('sha256').update(b).digest('hex').slice(0,20)+'.js';if(existsSync(dir+file))assert.deepEqual(readFileSync(dir+file),b);else writeFileSync(dir+file,b);
 html=once(html,'<style id="course-global-navigation">','<style id="course-global-navigation">#rightTheory .v9-values{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 12px;margin-top:8px}#rightTheory .v9-values span{display:block;white-space:nowrap}#rightTheory .v9-values b{display:inline-block;margin-top:2px}'); html=html.replace(ref,'./'+file);loc.uniqueBytes+=b.length-loc.references[old];delete loc.references[old];loc.references[file]=b.length;loc.shellBytes=Buffer.byteLength(html);writeFileSync(path,html);
}
manifest.mobileLayout.cleanComparisonLabels='separate top lane; no labels over candles; 15 language/viewport checks';
manifest.mobileLayout.revision='manual-next-blue-intro-snapshot-clear-comparison';
writeFileSync(dir+'course-manifest.json',JSON.stringify(manifest,null,2)+'\n');
