import { isLibraryPath } from './library-scope';
import {articleUnitSlugs,researchTopicSlugs} from './learning-runtime-index.data';

describe('Library runtime scope', () => {
  it('enables learning enhancements only in localized library routes', () => {
    for (const lang of ['ru','uk','en']) {
      for (const path of [`/${lang}/freestudying`, `/${lang}/freestudying/`, `/${lang}/freestudying/freeeducation`, `/${lang}/freestudying/library-knowledge-map`, `/${lang}/freestudying/trading-practice`, `/${lang}/freestudying/stop-loss-bid-ask`]) expect(isLibraryPath(path)).toBeTrue();
      for (const path of [`/${lang}/main`, `/${lang}/about`, `/${lang}/freestudying-other`, `/${lang}/books`]) expect(isLibraryPath(path)).toBeFalse();
    }
    expect(isLibraryPath('/')).toBeFalse();
  });

  it('avoids loading the progress runtime on exact standalone library pages',()=>{
    const standalone=['about','trading-faq','trading-strategies','arapov-tradingview-ideas-6-years'];
    for(const lang of ['ru','uk','en'])for(const slug of standalone){
      expect(articleUnitSlugs.has(slug)).toBeFalse();
      expect(researchTopicSlugs.has(slug)).toBeFalse();
      expect(isLibraryPath('/'+lang+'/freestudying/'+slug)).toBeFalse();
      expect(isLibraryPath('/'+lang+'/freestudying/'+slug+'/')).toBeFalse();
      // An actual new lesson with a similar prefix must still activate.
      expect(isLibraryPath('/'+lang+'/freestudying/'+slug+'-lesson')).toBeTrue();
    }
  });
  it('keeps every existing theory and research lesson in scope in all languages',()=>{
    for(const lang of ['ru','uk','en'])for(const slug of [...articleUnitSlugs,...researchTopicSlugs]){
      expect(isLibraryPath('/'+lang+'/freestudying/'+slug)).toBeTrue();
    }
  });
});
