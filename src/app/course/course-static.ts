import { afterNextRender, DestroyRef, ElementRef, inject, NgZone } from '@angular/core';
import { courseStaticAssets } from './course-static-assets';
import { openCourseFragment } from './course-chapters';
import { normalizeLinkTargets } from '../servises/link-targets';
type Locale=keyof typeof courseStaticAssets;
export type CourseStaticData=Readonly<Record<string,string>>;

/** Only build-generated, allowlisted native HTML from the original authored template.
 * The generated wrapper already carries Angular's emulated style scope. */
export function fillCourseStatic(root: ParentNode, lang:Locale, fragments:CourseStaticData) {
 const wrappers=Array.from(root.querySelectorAll<HTMLElement>('[data-course-static]'));
 const expected=Object.keys(fragments);
 const keys=wrappers.map(w=>w.getAttribute('data-course-static')??'');
 if(keys.length!==expected.length||new Set(keys).size!==keys.length||keys.some(k=>!k.startsWith(lang+':')||typeof fragments[k.slice(lang.length+1)]!=='string'))
  throw new Error('Course static fragments do not match the rendered course');
 for(const wrapper of wrappers){
  const id=wrapper.getAttribute('data-course-static')!.slice(lang.length+1);
  wrapper.innerHTML=fragments[id];
  const scope=Array.from(wrapper.attributes).map(a=>a.name).filter(a=>a.startsWith('_ngcontent-'));
  if(scope.length)for(const el of Array.from(wrapper.querySelectorAll('*')))for(const a of scope)el.setAttribute(a,'');
  normalizeLinkTargets(wrapper);
 }
}

/** Direct HTTP already contains all prose; only an in-app course visit loads it.
 * Do not scroll after a learner interaction, or after leaving the course. */
export function injectCourseStatic(lang:Locale){
 const host=inject<ElementRef<HTMLElement>>(ElementRef);
 const destroy=inject(DestroyRef),zone=inject(NgZone);
 afterNextRender(()=>zone.runOutsideAngular(async()=>{
  const root=host.nativeElement,doc=root.ownerDocument,view=doc.defaultView;
  if(!view)return;
  const wrappers=Array.from(root.querySelectorAll<HTMLElement>('[data-course-static]'));
  if(!wrappers.length||wrappers.every(w=>w.children.length))return;
  const abort=new AbortController();destroy.onDestroy(()=>abort.abort());
  const fragment=view.location.hash.slice(1);let interacted=false;
  const note=()=>{interacted=true};
  for(const name of ['wheel','touchstart','pointerdown','keydown','hashchange'])view.addEventListener(name,note,{passive:true,signal:abort.signal});
  try{
   const response=await view.fetch(courseStaticAssets[lang],{signal:abort.signal});
   if(!response.ok)throw new Error('Course content HTTP '+response.status);
   const fragments=await response.json() as CourseStaticData;
   if(!root.isConnected||abort.signal.aborted)return;
   fillCourseStatic(root,lang,fragments);
   if(!interacted&&fragment&&view.location.hash==='#'+fragment)openCourseFragment(doc,fragment);
  }catch(e){
   if(!root.isConnected||abort.signal.aborted)return;
   const retry=doc.createElement('a');retry.href=view.location.href;
   retry.textContent={ru:'Открыть полный курс',uk:'Відкрити повний курс',en:'Open the complete course'}[lang];
   retry.onclick=event=>{event.preventDefault();view.location.reload()};
   wrappers[0]?.appendChild(retry);
  }finally{for(const name of ['wheel','touchstart','pointerdown','keydown','hashchange'])view.removeEventListener(name,note);}
 }));
}
