import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
const dir='public/assets/interactive-course/';
for(const lang of ['ru','uk','en']) test(lang+' growth/decline badges occupy a separate lane and price values have separate cells',()=>{
 const html=readFileSync(dir+lang+'.html','utf8'),file=html.match(/data-runtime="([^"]+)"/)[1].split(',')[3].replace('./',''),intro=readFileSync(dir+file,'utf8');
 assert.match(intro,/top=state\.step===5\?37:10/);
 assert.match(intro,/compare-label decline-label/);
 assert.match(intro,/compare-label growth-label/);
 assert.match(intro,/comparison\.up\.lx/);
 assert.match(intro,/courseChartPriceRange\(rows,range,bot-10,svgWidth\)/);
 assert.match(html,/#rightTheory \.v9-values\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
