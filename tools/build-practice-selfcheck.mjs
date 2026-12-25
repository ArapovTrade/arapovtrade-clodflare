// Generate the self-check bank from the existing course, never from invented answers.
import fs from 'node:fs';
import { parse } from 'parse5';
const data=fs.readFileSync('src/app/learning/learning-routes.data.ts','utf8');
const titles=JSON.parse(data.match(/export const courseChapterTitles: Readonly<Record<string, LocalizedText>> = ([\s\S]*?);\nexport function unitKey/)[1]);
const walk=(n,f)=>{f(n);for(const x of n.childNodes||[])walk(x,f)};
const attrs=n=>Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]));
const text=n=>n.nodeName==='#text'?n.value:(n.childNodes||[]).map(text).join('');
const tidy=n=>text(n).replace(/\s+/g,' ').trim();
const all={};
for(const l of ['ru','uk','en']){
 const file=`src/app/${l}-module/${l}-home/${l}-trading/fourty-five-${l}-artickle/home-${l}-fourty-five/home-${l}-fourty-five.component.html`;
 let current='',counts={};
 walk(parse(fs.readFileSync(file,'utf8')),n=>{
  if(n.tagName==='h2'&&(titles[attrs(n).id]||attrs(n).id==='roadmap'))current=attrs(n).id;
  if(!(attrs(n).class||'').split(' ').includes('course-selfcheck-question'))return;
  if(!current)throw Error('Self-check outside a course chapter');
  const question=n.childNodes.find(x=>x.tagName==='p'),details=n.childNodes.find(x=>x.tagName==='details');
  const answer=details?.childNodes.filter(x=>x.tagName==='p').map(tidy).join(' ');
  if(!question||!answer)throw Error('Invalid question '+current+' '+l);
  const i=counts[current]=(counts[current]||0)+1,id=`self-${current}-${i}`;
  all[id]??={id,chapter:current,question:{},answer:{}};
  all[id].question[l]=tidy(question);all[id].answer[l]=answer;
 });
 if(Object.keys(counts).length!==32||Object.values(counts).some(x=>x!==2))throw Error('Expected 64 questions '+l);
}
fs.writeFileSync('src/app/practice/selfcheck.data.ts',"import { LocalizedText } from '../learning/learning-routes.data';\nexport interface SelfCheck { id: string; chapter: string; question: LocalizedText; answer: LocalizedText; }\n// Generated from the existing course chapters and roadmap. Regenerate with tools/build-practice-selfcheck.mjs.\nexport const selfChecks: readonly SelfCheck[] = "+JSON.stringify(Object.values(all),null,2)+';\n');
console.log('64 original self-checks across 31 course chapters and the roadmap, all three languages');
