import { routeEntryMaterial, shouldAlignRouteEntry } from './route-entry-scroll';

describe('entry into an educational route article', () => {
  const q = '?learningRoute=beginner&learningFrom=route';
  it('identifies route material without replacing its native URL', () => {
    for (const lang of ['ru','uk','en']) {
      expect(routeEntryMaterial('/'+lang+'/freestudying/trading-for-beginners', q, '')).toEqual({lang,slug:'trading-for-beginners'});
    }
    expect(routeEntryMaterial('/ru/freestudying/how-to-place-stop-loss','?learningRoute=risk&learningFrom=route-research','')?.slug).toBe('how-to-place-stop-loss');
    expect(routeEntryMaterial('/ru/freestudying/how-to-place-stop-loss','?learningRoute=risk&learningFrom=practice','')?.slug).toBe('how-to-place-stop-loss');
    for(const lang of ['ru','uk','en']){
      expect(routeEntryMaterial('/'+lang+'/freestudying/how-to-place-stop-loss','','#learning-context?learningRoute=risk&learningFrom=route-research')).toEqual({lang,slug:'how-to-place-stop-loss'});
      expect(routeEntryMaterial('/'+lang+'/freestudying/how-to-place-stop-loss','','#learning-context?learningRoute=risk&learningFrom=practice')).toEqual({lang,slug:'how-to-place-stop-loss'});
    }
  });
  it('does not move an ordinary article, an explicit subsection, catalogue or course chapter', () => {
    for (const [path,query,hash] of [
      ['/ru/freestudying/trading-for-beginners','',''],
      ['/ru/freestudying/trading-for-beginners',q,'#topic-01'],
      ['/ru/freestudying/freeeducation',q,'#start'],
      ['/ru/freestudying/freeeducation',q,''],
      ['/ru/freestudying/library-knowledge-map',q,''],
      ['/ru/freestudying/trading-for-beginners','?learningRoute=wrong&learningFrom=route',''],
      ['/ru/freestudying/trading-for-beginners','?learningRoute=beginner&learningFrom=unknown',''],
    ]) expect(routeEntryMaterial(path,query,hash)).toBeNull();
  });
  it('respects reload, Back/Forward and a user who already scrolled', () => {
    expect(shouldAlignRouteEntry('imperative',true,'navigate',0)).toBeTrue();
    expect(shouldAlignRouteEntry('imperative',false,'reload',0)).toBeTrue();
    expect(shouldAlignRouteEntry('imperative',true,'reload',0)).toBeFalse();
    expect(shouldAlignRouteEntry('imperative',true,'back_forward',0)).toBeFalse();
    expect(shouldAlignRouteEntry('imperative',true,'navigate',150)).toBeFalse();
    expect(shouldAlignRouteEntry('popstate',false)).toBeFalse();
    expect(shouldAlignRouteEntry('hashchange',false)).toBeFalse();
  });
});
