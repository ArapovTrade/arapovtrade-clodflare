type Plot={selector:string;markup:string};
type SavedPlot={element:Element;markup:string};

/** Preserve an exact, unchanged plot when controls/table markup is regenerated.
 * The host delegates input events, so the same SVG elements remain usable.
 * Resize or any changed markup invalidates the corresponding plot independently.
 */
export class StablePlotDom {
 private readonly saved=new Map<string,SavedPlot>();
 constructor(private readonly root:ShadowRoot){}
 render(markup:string,plots:readonly Plot[]){
  const unchanged=new Map<string,SavedPlot>();
  for(const plot of plots){
   const prior=this.saved.get(plot.selector);
   if(prior?.markup===plot.markup&&this.root.querySelector(plot.selector)===prior.element)unchanged.set(plot.selector,prior);
  }
  this.root.innerHTML=markup;
  this.saved.clear();
  for(const plot of plots){
   const slot=this.root.querySelector(plot.selector);
   if(!slot)continue;
   const prior=unchanged.get(plot.selector);
   if(prior){slot.replaceWith(prior.element);this.saved.set(plot.selector,prior);}
   else{slot.innerHTML=plot.markup;this.saved.set(plot.selector,{element:slot,markup:plot.markup});}
  }
 }
 update(selector:string,markup:string){
  const slot=this.root.querySelector(selector);if(!slot)return;
  const prior=this.saved.get(selector);
  if(prior?.element===slot&&prior.markup===markup)return;
  slot.innerHTML=markup;this.saved.set(selector,{element:slot,markup});
 }
}
