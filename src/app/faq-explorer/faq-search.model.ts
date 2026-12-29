export interface FaqEntry {
  category:string;
  id:string;
  question:string;
  label:string;
  answer:string;
}
export const normalizeFaq=(value:string)=>value.normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/[ʼ’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const stop=new Set(['что','такое','как','чем','можно','ли','мне','для','могу','это','когда','почему','в','на','по','и','с','а','о','во','из','у','от','не','що','таке','як','чим','чи','який','яка','яке','де','коли','чому','у','з','та','від','до','про','цей','what','is','are','how','to','do','does','can','i','the','a','an','for','of','in','on','and','or','with','my','which','why','when','where']);
const normalizedIndexes=new WeakMap<readonly FaqEntry[], readonly {entry:FaqEntry;q:string;label:string;body:string;index:number}[]>();
function prepared(entries:readonly FaqEntry[]){
  let value=normalizedIndexes.get(entries);
  if(!value){value=entries.map((entry,index)=>({entry,index,q:normalizeFaq(entry.question),label:normalizeFaq(entry.label),body:normalizeFaq(entry.answer)}));normalizedIndexes.set(entries,value);}
  return value;
}
export function searchFaq(entries:readonly FaqEntry[],query:string,category=''):FaqEntry[]{
  const normalized=normalizeFaq(query);
  const terms=normalized.split(' ').filter(t=>t.length>0&&!stop.has(t));
  const candidates=category?prepared(entries).filter(e=>e.entry.category===category):prepared(entries);
  if(!normalized)return category?candidates.map(e=>e.entry):[];
  if(!terms.length)return [];
  const scored:{entry:FaqEntry;score:number;index:number}[]=[];
  for(const {entry,q,label,body,index} of candidates){
    let score=q.includes(normalized)?24:0;
    let match=true;
    for(const term of terms){
      const variants=term.length>=5?[term,term.slice(0,-1)]:[term];
      const fieldScore=(field:string)=>variants.some((t,i)=>field.includes(t)&&(!i||t.length>=4));
      if(fieldScore(q))score+=12;
      else if(fieldScore(label))score+=8;
      else if(fieldScore(body))score+=2;
      else {match=false;break;}
    }
    if(match)scored.push({entry,score,index});
  }
  return scored.sort((a,b)=>b.score-a.score||a.index-b.index).map(x=>x.entry);
}
export function formatFaqCount(lang:'ru'|'uk'|'en', count:number):string{
  if(lang==='en')return count+' '+(count===1?'question':'questions');
  const n=count%100,m=count%10;
  const form=n>=11&&n<=14?2:m===1?0:m>=2&&m<=4?1:2;
  return count+' '+(lang==='ru'?['вопрос','вопроса','вопросов']:['запитання','запитання','запитань'])[form];
}
