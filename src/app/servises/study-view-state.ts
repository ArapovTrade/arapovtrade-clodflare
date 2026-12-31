type StudyView = {
  url:string; mode:string; y:number;
  open:readonly boolean[]; answers:readonly (string|null)[];
  setting?:string; scale?:string; model?:string;
};

function sameList<T>(previous:unknown, next:readonly T[]):boolean {
  return Array.isArray(previous)&&previous.length===next.length&&next.every((value,index)=>previous[index]===value);
}

/** A repeated click, idle scroll save or pagehide need not rewrite unchanged history. */
export function sameStudyView(previous:unknown,next:StudyView):boolean {
  if(!previous||typeof previous!=='object')return false;
  const old=previous as Partial<StudyView>;
  return old.url===next.url&&old.mode===next.mode&&old.y===next.y&&
    old.setting===next.setting&&old.scale===next.scale&&old.model===next.model&&
    sameList(old.open,next.open)&&sameList(old.answers,next.answers);
}
