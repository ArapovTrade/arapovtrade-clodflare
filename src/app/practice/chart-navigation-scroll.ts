/** Preserve the actual price plot's viewport position when case content above
 * it changes height. The short correction window yields immediately to reader
 * input and works inside the trainer's fullscreen scroller as well as the page. */
export function preserveChartViewport(host:HTMLElement,selector:string,fullscreenSelector:string|null,change:()=>void):AbortController|undefined{
 const view=host.ownerDocument.defaultView,anchor=host.querySelector<HTMLElement>(selector);
 const scroller=fullscreenSelector?host.querySelector<HTMLElement>(fullscreenSelector):null;
 if(!view||!anchor||!anchor.getClientRects().length||(fullscreenSelector&&!scroller)){change();return undefined;}
 const screenTop=(el:HTMLElement)=>el.getBoundingClientRect().top-(view.visualViewport?.offsetTop??0);
 const top=screenTop(anchor),abort=new AbortController();let frame=0,remaining=4;
 const stop=()=>abort.abort();
 for(const type of ['wheel','touchstart','pointerdown','keydown','hashchange','resize'])view.addEventListener(type,stop,{passive:true,signal:abort.signal});
 abort.signal.addEventListener('abort',()=>view.cancelAnimationFrame(frame),{once:true});
 change();
 const align=()=>{
  if(abort.signal.aborted||!host.isConnected||!host.getClientRects().length)return stop();
  const current=host.querySelector<HTMLElement>(selector);if(!current||!current.getClientRects().length)return stop();
  const delta=screenTop(current)-top;
  if(Math.abs(delta)>.5){
   if(scroller)scroller.scrollTo({top:Math.max(0,scroller.scrollTop+delta),behavior:'instant'});
   else view.scrollTo({top:Math.max(0,view.scrollY+delta),behavior:'instant'});
  }
  if(--remaining>0)frame=view.requestAnimationFrame(align);else stop();
 };
 frame=view.requestAnimationFrame(align);
 return abort;
}
