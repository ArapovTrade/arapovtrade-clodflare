import { isLibraryPath } from './library-scope';

describe('Library runtime scope', () => {
  it('enables learning enhancements only in localized library routes', () => {
    for (const lang of ['ru','uk','en']) {
      for (const path of [`/${lang}/freestudying`, `/${lang}/freestudying/`, `/${lang}/freestudying/freeeducation`, `/${lang}/freestudying/library-knowledge-map`, `/${lang}/freestudying/trading-practice`, `/${lang}/freestudying/stop-loss-bid-ask`]) expect(isLibraryPath(path)).toBeTrue();
      for (const path of [`/${lang}/main`, `/${lang}/about`, `/${lang}/freestudying-other`, `/${lang}/books`]) expect(isLibraryPath(path)).toBeFalse();
    }
    expect(isLibraryPath('/')).toBeFalse();
  });
});
