export type JournalReview={status:'followed'|'violation'|'unreviewed';note:string};
export const JOURNAL_REVIEW_PREFIX='arapov-trade-journal-review-v1:';
function parseReview(raw:string|null):JournalReview|null{
 try{
  const x=JSON.parse(raw??'null');
  if(x&&['followed','violation','unreviewed'].includes(x.status)&&typeof x.note==='string')return {status:x.status,note:x.note.slice(0,1000)};
 }catch{}
 return null;
}
export function readJournalReviews(store:Pick<Storage,'length'|'key'|'getItem'>):Record<string,JournalReview>{
 const reviews:Record<string,JournalReview>={};
 for(let i=0;i<store.length;i++){
  const key=store.key(i);if(!key?.startsWith(JOURNAL_REVIEW_PREFIX))continue;
  try{const review=parseReview(store.getItem(key));if(review)reviews[key.slice(JOURNAL_REVIEW_PREFIX.length)]=review;}catch{}
 }
 return reviews;
}
/** Read only the changed review from current storage, not the possibly stale
 * event payload. Other review records and unsaved local notes stay intact.
 */
export function updateJournalReview(store:Pick<Storage,'getItem'>,key:string,reviews:Record<string,JournalReview>):Record<string,JournalReview>{
 if(!key.startsWith(JOURNAL_REVIEW_PREFIX))return reviews;
 const id=key.slice(JOURNAL_REVIEW_PREFIX.length),next=parseReview(store.getItem(key)),previous=reviews[id];
 if(next){
  if(previous?.status===next.status&&previous.note===next.note)return reviews;
  return {...reviews,[id]:next};
 }
 if(!Object.prototype.hasOwnProperty.call(reviews,id))return reviews;
 const result={...reviews};delete result[id];return result;
}
