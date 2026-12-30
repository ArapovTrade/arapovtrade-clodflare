export interface FaqEntry {
  category:string;
  id:string;
  question:string;
  label:string;
  answer:string;
  topic:string;
  links:readonly {href:string;text:string}[];
}
export const normalizeFaq=(value:string)=>value.normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/[ʼ’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();

// Keep spelling, punctuation, character case and common market terminology independent of the index language.
const synonyms:readonly [RegExp,string][]=[
 [/\bsmart money concepts\b|\bsmartmoney\b|\bsmc\b|(?<![\p{L}\p{N}])(?:смарт\s*ман[иі]|умные деньги|розумні гроші)(?![\p{L}\p{N}])/gu,'smart money'],
 [/\bstop\s*loss\b|(?<![\p{L}\p{N}])стоп\s*лос{1,2}(?:а|у|ом|е|і|ів|ы)?(?![\p{L}\p{N}])/gu,'stop loss'],
 [/\btake\s*profit\b|(?<![\p{L}\p{N}])тейк\s*проф[иі]т(?:а|у|ом|е|і)?(?![\p{L}\p{N}])/gu,'take profit'],
 [/(?<![\p{L}\p{N}])стоп(?![\p{L}\p{N}])/gu,'stop'],
 [/(?<![\p{L}\p{N}])атр(?![\p{L}\p{N}])/gu,'atr'],
 [/(?<![\p{L}\p{N}])рси(?![\p{L}\p{N}])/gu,'rsi'],
 [/(?<![\p{L}\p{N}])макд(?![\p{L}\p{N}])/gu,'macd'],
 [/\bwyckoff\b|(?<![\p{L}\p{N}])вайкоф{1,2}(?:а|у|ом)?(?![\p{L}\p{N}])/gu,'wyckoff'],
 [/\bforex\b|(?<![\p{L}\p{N}])форекс(?:а|е|і|ом)?(?![\p{L}\p{N}])/gu,'forex'],
 [/\bdemo account\b|(?<![\p{L}\p{N}])демо\s*(?:счет|рахунок)(?:а|у|ом|е|і)?(?![\p{L}\p{N}])/gu,'demo account']
];
function replaceSynonyms(normalized:string){return synonyms.reduce((s,[pattern,word])=>s.replace(pattern,word),normalized);}
export function normalizeSearch(value:string){return replaceSynonyms(normalizeFaq(value));}
const stop=new Set(['что','такое','как','чем','можно','ли','мне','для','могу','это','когда','почему','в','на','по','и','с','а','о','во','из','у','от','не','що','таке','як','чим','чи','який','яка','яке','де','коли','чому','у','з','та','від','до','про','цей','what','is','are','how','to','do','does','can','i','the','a','an','for','of','in','on','and','or','with','my','which','why','when','where']);
function words(value:string){return value.split(' ').filter(t=>t.length>=2&&!stop.has(t));}
export function searchTokens(value:string):string[]{const base=normalizeFaq(value);return [...new Set([...words(base),...words(replaceSynonyms(base))])].sort();}
// All token lists use JavaScript's lexicographic string ordering. A prefix,
// if present, begins at its lower bound; no full vocabulary scan is needed.
function lowerBound(tokens:readonly string[],value:string){
  let low=0,high=tokens.length;
  while(low<high){const mid=(low+high)>>>1;if(tokens[mid]<value)low=mid+1;else high=mid;}
  return low;
}
function quality(tokens:readonly string[],term:string){
  const index=lowerBound(tokens,term);
  if(tokens[index]===term)return 3;
  if(tokens[index]?.startsWith(term))return 2;
  // Same modest inflection fallback as before, only for longer words.
  if(term.length>=5){const prefix=term.slice(0,-1);if(tokens[lowerBound(tokens,prefix)]?.startsWith(prefix))return 1;}
  return 0;
}
function phrase(haystack:string,needle:string){return (' '+haystack+' ').includes(' '+needle+' ');}
const normalizedIndexes=new WeakMap<readonly FaqEntry[], readonly {entry:FaqEntry;q:string;title:string[];label:string[];body:string[];index:number}[]>();
function prepared(entries:readonly FaqEntry[]){
  let value=normalizedIndexes.get(entries);
  if(!value){value=entries.map((entry,index)=>({entry,index,q:normalizeSearch(entry.question),title:searchTokens(entry.question),label:searchTokens(entry.label),body:searchTokens(entry.answer)}));normalizedIndexes.set(entries,value);}
  return value;
}
export function searchFaq(entries:readonly FaqEntry[],query:string,category=''):FaqEntry[]{
  const normalized=normalizeSearch(query), terms=words(normalized);
  const candidates=category?prepared(entries).filter(e=>e.entry.category===category):prepared(entries);
  if(!normalized)return category?candidates.map(e=>e.entry):[];
  if(!terms.length)return [];
  const scored:{entry:FaqEntry;score:number;index:number}[]=[];
  for(const {entry,q,title,label,body,index} of candidates){
    let score=phrase(q,normalized)?30:0, matched=true;
    for(const term of terms){
      const strength=quality(title,term);
      if(strength){score+=14+strength*3;continue;}
      const topic=quality(label,term);
      if(topic){score+=9+topic*2;continue;}
      const context=term.length>=3?quality(body,term):0;
      if(context)score+=context;
      else {matched=false;break;}
    }
    if(matched)scored.push({entry,score,index});
  }
  return scored.sort((a,b)=>b.score-a.score||a.index-b.index).map(x=>x.entry);
}
export interface LibrarySearchEntry {
  readonly slug:string;readonly title:string;readonly description:string;readonly categories:readonly string[];
  readonly study:boolean;readonly headings:string;readonly body:string|readonly string[];
}
// v2 is a lossless lexical dictionary with base-36 deltas. Decode directly
// to sorted token arrays; the search model no longer needs to split or sort them.
export function decodeLibrarySearch(value: unknown):readonly LibrarySearchEntry[]{
  const data=value as {version?:number;dictionary?:unknown;articles?:unknown};
  if(!data||!Array.isArray(data.articles))throw Error('Library index');
  if(data.version===1)return data.articles as LibrarySearchEntry[];
  if(data.version!==2||!Array.isArray(data.dictionary))throw Error('Library index version');
  const dictionary=data.dictionary as unknown[];
  if(dictionary.some((word,i)=>typeof word!=='string'||!word||(i>0&&String(dictionary[i-1])>=word)))throw Error('Library dictionary');
  return (data.articles as Array<LibrarySearchEntry>).map(entry=>{
    if(!entry||typeof entry.body!=='string')throw Error('Library document');
    let index=0;
    const body=entry.body?entry.body.split(' ').map((part,i)=>{
      if(!/^[0-9a-z]+$/.test(part))throw Error('Library token');
      const delta=parseInt(part,36);
      if(!Number.isSafeInteger(delta)||(i>0&&delta===0))throw Error('Library delta');
      index+=delta;
      if(index>=dictionary.length)throw Error('Library token index');
      return dictionary[index] as string;
    }):[];
    return {...entry,body};
  });
}
const articleIndexes=new WeakMap<readonly LibrarySearchEntry[],readonly {entry:LibrarySearchEntry;index:number;title:string[];description:string[];headings:string[];body:readonly string[];phrase:string}[]>();
function preparedArticles(entries:readonly LibrarySearchEntry[]){
  let value=articleIndexes.get(entries);
  if(!value){value=entries.map((entry,index)=>({entry,index,title:searchTokens(entry.title),description:searchTokens(entry.description),headings:searchTokens(entry.headings),body:typeof entry.body==='string'?entry.body.split(' ').sort():entry.body,phrase:normalizeSearch(entry.title)}));articleIndexes.set(entries,value)}
  return value;
}
export function searchLibrary(entries:readonly LibrarySearchEntry[],query:string,category=''):LibrarySearchEntry[]{
  const normalized=normalizeSearch(query),terms=words(normalized);
  const prepared=preparedArticles(entries),list=category?prepared.filter(x=>x.entry.categories.includes(category)):prepared;
  if(!normalized)return category?list.map(x=>x.entry):[];
  if(!terms.length)return [];
  const result:{entry:LibrarySearchEntry;score:number;index:number}[]=[];
  for(const {entry,index,title,description,headings,body,phrase:headline} of list){
    let score=phrase(headline,normalized)?90:0,matched=true;
    for(const term of terms){
      const t=quality(title,term);
      if(t){score+=28+t*4;continue;}
      if(term.length<3){matched=false;break;}
      const h=quality(headings,term);
      if(h){score+=14+h*3;continue;}
      const d=quality(description,term);
      if(d){score+=8+d*2;continue;}
      const b=quality(body,term);
      if(b)score+=b;
      else {matched=false;break;}
    }
    if(matched)result.push({entry,score,index});
  }
  return result.sort((a,b)=>b.score-a.score||a.index-b.index).map(x=>x.entry);
}
export function formatFaqCount(lang:'ru'|'uk'|'en', count:number):string{
  if(lang==='en')return count+' '+(count===1?'question':'questions');
  const n=count%100,m=count%10;
  const form=n>=11&&n<=14?2:m===1?0:m>=2&&m<=4?1:2;
  return count+' '+(lang==='ru'?['вопрос','вопроса','вопросов']:['запитання','запитання','запитань'])[form];
}
