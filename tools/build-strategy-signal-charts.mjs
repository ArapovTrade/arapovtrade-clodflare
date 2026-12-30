import fs from 'node:fs';
import crypto from 'node:crypto';
const root='src/app/strategy-catalog/',dir='public/assets/strategy-signals/';
const records=JSON.parse(fs.readFileSync(root+'strategy-catalog.data.ts','utf8').match(/STRATEGIES: readonly StrategyRecord\[\] = (\[.*\]);/s)[1]);
const check=process.argv.includes('--check');if(!check)fs.mkdirSync(dir,{recursive:true});
function write(p,s){if(check){if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==s)throw new Error('Stale signal chart '+p);}else fs.writeFileSync(p,s);}
const expected=new Set();
const data=records.map(r=>{
 const result={...r};
 for(const side of ['buy','sell']){
  const original=r[side].svg;
  const alt=original.match(/aria-label="([^"]+)"/)?.[1];
  if(!alt)throw new Error('Missing signal label '+r.id+' '+side);
  const labelText=[...original.matchAll(/<text\b[^>]*>[\s\S]*?<\/text>/g)].map(m=>m[0]).join('');
  const img=original.replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,'').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
  // Retain the exact original SVG text in a tiny overlay to inherit the
  // website's existing font and keep textual signal annotations in the HTML.
  const labels='<svg class="mini" viewBox="0 0 160 160" aria-hidden="true">'+labelText+'</svg>';
  const hash=crypto.createHash('sha256').update(img).digest('hex').slice(0,12);
  const name=r.id+'-'+side+'-'+hash+'.svg';
  expected.add(name);write(dir+name,img);
  result[side]={date:r[side].date,src:'/assets/strategy-signals/'+name,alt,labels};
 }
 return result;
});
write(root+'strategy-catalog-runtime.data.ts',"// Generated from the original strategy catalog by tools/build-strategy-signal-charts.mjs.\nimport type {StrategyRenderRecord} from './strategy-signal.types';\nexport const STRATEGIES:readonly StrategyRenderRecord[]="+JSON.stringify(data)+";\n");
// Older retained JS refers to immutable chart asset names; keep and validate them.
for(const name of fs.readdirSync(dir)){const match=/^[a-z0-9-]+-(?:buy|sell)-([a-f0-9]{12})\.svg$/.exec(name);if(!match||crypto.createHash('sha256').update(fs.readFileSync(dir+name)).digest('hex').slice(0,12)!==match[1])throw Error('Invalid signal asset '+name);}
console.log('Signals:',expected.size);
