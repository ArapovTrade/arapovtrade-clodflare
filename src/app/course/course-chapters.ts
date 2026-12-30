/** All lessons remain rendered in HTML. Native details are usable without JS. */
const CHAPTER_SELECTOR = 'details.course-chapter';
const MODULE_SELECTOR = 'details.course-module';

function selectModule(module: HTMLDetailsElement, clearLessons = false): void {
  const article = module.closest('article');
  article?.querySelectorAll<HTMLDetailsElement>(MODULE_SELECTOR).forEach(peer => {
    if (peer !== module) peer.open = false;
  });
  if(clearLessons) article?.querySelectorAll<HTMLDetailsElement>(CHAPTER_SELECTOR).forEach(chapter => chapter.open = false);
  module.open = true;
}
function selectChapter(chapter: HTMLDetailsElement): void {
  const module=chapter.closest<HTMLDetailsElement>(MODULE_SELECTOR);
  if(module) selectModule(module);
  else chapter.closest('article')?.querySelectorAll<HTMLDetailsElement>(MODULE_SELECTOR).forEach(peer=>peer.open=false);
  chapter.closest('article')?.querySelectorAll<HTMLDetailsElement>(CHAPTER_SELECTOR).forEach(peer => {
    if (peer !== chapter) peer.open = false;
  });
  chapter.open = true;
}
function scrollVisible(view:Window,details:HTMLDetailsElement):void {
 view.requestAnimationFrame(()=>{if(!details.isConnected||!details.open)return;const summary=details.querySelector('summary');if(!summary)return;const r=summary.getBoundingClientRect();if(r.top<72||r.bottom>view.innerHeight-12||r.top>view.innerHeight*.64){view.scrollTo({top:Math.max(0,view.scrollY+r.top-82),behavior:'instant'});}});
}
export function openCourseFragment(document:Document,fragment:string):void {
 const view=document.defaultView;if(!view)return;
 view.requestAnimationFrame(()=>{const target=document.getElementById(fragment);if(!target)return;const chapter=target.closest<HTMLDetailsElement>(CHAPTER_SELECTOR);const module=target.closest<HTMLDetailsElement>(MODULE_SELECTOR);if(chapter)selectChapter(chapter);else if(module)selectModule(module);if(target.hasAttribute('data-course-practice-target')){const exercise=target.querySelector<HTMLDetailsElement>('details');if(exercise)exercise.open=true;}view.requestAnimationFrame(()=>{if(target.isConnected)target.scrollIntoView({behavior:'instant',block:'start'});});});
}
function directClick(event:MouseEvent):boolean{return event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey;}
function remember(view:Window,fragment:string){view.history.replaceState(view.history.state,'',view.location.pathname+view.location.search+'#'+fragment);}
/** A rejected lazy import may be cached until a real document reload. */
export function retryCoursePractice(document:Document,fragment:string):void {
 const view=document.defaultView;if(!view)return;remember(view,fragment);view.location.reload();
}
export function toggleCourseChapter(document:Document,fragment:string,event:MouseEvent):void {
 if(!directClick(event))return;const view=document.defaultView,heading=document.getElementById(fragment),chapter=heading?.closest<HTMLDetailsElement>(CHAPTER_SELECTOR);if(!view||!heading||!chapter)return;event.preventDefault();if(chapter.open){chapter.open=false;return;}selectChapter(chapter);remember(view,fragment);scrollVisible(view,chapter);
}
export function toggleCourseModule(document:Document,id:string,event:MouseEvent):void {
 if(!directClick(event))return;const view=document.defaultView,fragment='course-module-'+id,module=document.getElementById(fragment) as HTMLDetailsElement|null;if(!view||!module)return;event.preventDefault();if(module.open){module.open=false;return;}selectModule(module,true);remember(view,fragment);scrollVisible(view,module);
}
