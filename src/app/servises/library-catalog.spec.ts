import { readLibraryPosition } from './library-catalog';
import { restoreCatalogueHistoryAnchor } from './target-scroll';

describe('Catalogue history state', () => {
  it('restores the exact query, visible suggestions and scroll position', () => {
    const snapshot = { page: 2, top: 422, query: 'СТОП-ЛОСС', searchOpen: true };
    expect(readLibraryPosition(snapshot)).toEqual(snapshot);
  });
  it('preserves old history entries and a closed search panel', () => {
    expect(readLibraryPosition({ page: 0, top: 12 })).toEqual({ page: 0, top: 12, query: '', searchOpen: false });
    expect(readLibraryPosition({ page: 0, top: 12, query: 'ATR', searchOpen: false })?.searchOpen).toBeFalse();
  });
  it('rejects invalid scroll and pagination state', () => {
    for (const value of [undefined, null, {}, { page: -1, top: 0 }, { page: 0.5, top: 5 }, {page: 0, top: Infinity}, {page: 0, top: -1}]) {
      expect(readLibraryPosition(value)).toBeUndefined();
    }
  });
});

describe('Category anchor versus history position', () => {
  it('suppresses only a category scroll when restoring a saved catalogue history entry', () => {
    const position = { page: 0, top: 1200, query: 'ATR', searchOpen: true };
    expect(restoreCatalogueHistoryAnchor('/ru/freestudying', 'group-technical-analysis', 'popstate', position)).toBeTrue();
    expect(restoreCatalogueHistoryAnchor('/uk/freestudying', 'group-technical-analysis', 'imperative', position)).toBeFalse();
    expect(restoreCatalogueHistoryAnchor('/en/freestudying/rsi-indicator', 'group-technical-analysis', 'popstate', position)).toBeFalse();
    expect(restoreCatalogueHistoryAnchor('/ru/freestudying', 'scrollToTop', 'popstate', position)).toBeFalse();
    expect(restoreCatalogueHistoryAnchor('/ru/freestudying', 'group-technical-analysis', 'popstate', null)).toBeFalse();
  });
});
