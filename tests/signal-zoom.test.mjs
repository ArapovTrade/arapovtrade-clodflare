import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
const root='src/app';
const ids=(group)=>readdirSync(join(root,group)).filter(x=>x.endsWith('.html')&&/\.(ru|uk|en)\.html$/.test(x));
test('native signal zooms retain one responsive chart and accessible non-network annotations',()=>{
 let owned=0, inline=0, primary=0;
 for (const group of ['indicator-studies','applied-studies']) for(const name of ids(group)){
  const s=readFileSync(join(root,group,name),'utf8');
  assert.doesNotMatch(s,/data-signal-focus/);
  for(const [wrapper] of s.matchAll(/<div class="signal-zoom-graphic"[^>]*>[\s\S]*?<\/div>/g)){
   owned++;
   assert.equal((wrapper.match(/<picture class="terminal-picture">/g)||[]).length,1,group+'/'+name);
   assert.equal((wrapper.match(/<img\b/g)||[]).length,1,group+'/'+name);
   assert.match(wrapper,/<img\b[^>]*alt="[^"]+"[^>]*loading="(?:lazy|eager)"/);
   assert.doesNotMatch(wrapper,/<(?:image|script|foreignObject)\b/);
   for(const [svg] of wrapper.matchAll(/<svg\b[\s\S]*?<\/svg>/g)){
    inline++;
    assert.match(svg,/aria-hidden="true"/);
    assert.match(svg,/class="signal-zoom-overlay signal-zoom-(mobile|desktop)"/);
    assert.doesNotMatch(svg,/(?:src|href)="https?:/);
   }
  }
  primary+=(s.match(/data-signal="(?:BUY|SELL)"/g)||[]).length;
 }
 // 615 previous + 78 independently verified signal placements.
 assert.equal(owned,693);
 assert.equal(inline,1374);
 assert.equal(primary,132);
});
