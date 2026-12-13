import { TestBed } from '@angular/core/testing';
import { RouterPreloader } from '@angular/router';
import { EMPTY, Subject, defer, throwError } from 'rxjs';
import { LanguagePreload } from './language-preload';

describe('Language menu preloading', () => {
  const article = ['/ru/freestudying/price-action', '/uk/freestudying/price-action', '/en/freestudying/price-action'];
  let strategy: LanguagePreload;
  let preloader: jasmine.Spy;
  let done: Subject<void>;

  beforeEach(() => {
    done = new Subject<void>();
    preloader = jasmine.createSpy().and.returnValue(done);
    TestBed.configureTestingModule({ providers: [{ provide: RouterPreloader, useValue: { preload: preloader } }] });
    strategy = TestBed.inject(LanguagePreload);
  });

  function wouldLoad(path: string, standalone = false, preloadKey?: string) {
    let loaded = false;
    const route = standalone ? { path, data: { preloadKey }, loadComponent: () => class {} } : { path };
    strategy.preload(route, () => defer(() => {
      loaded = true;
      return EMPTY;
    })).subscribe();
    return loaded;
  }

  it('warms the requested article only while the menu request is active', () => {
    expect(wouldLoad('en')).toBeFalse();
    strategy.prepare(article);
    for (const path of ['uk', 'en', 'ru', 'freestudying', 'price-action']) expect(wouldLoad(path)).toBeTrue();
    for (const path of ['', 'books', 'volume-analysis', 'main']) expect(wouldLoad(path)).toBeFalse();
    expect(wouldLoad('', true)).toBeFalse();
    expect(wouldLoad('', true, 'freestudying/')).toBeFalse();
    strategy.prepare(article);
    expect(preloader).toHaveBeenCalledTimes(1);
    done.complete();
    expect(wouldLoad('price-action')).toBeFalse();
  });

  it('warms the catalogue only for translations of the catalogue', () => {
    strategy.prepare(['/uk/freestudying', '/en/freestudying']);
    expect(wouldLoad('freestudying')).toBeTrue();
    expect(wouldLoad('', true, 'freestudying/')).toBeTrue();
    expect(wouldLoad('', true)).toBeFalse();
    expect(wouldLoad('')).toBeFalse();
  });

  it('distinguishes the Ukrainian home page from the author pages', () => {
    strategy.prepare(['/', '/ru/main', '/en/main']);
    expect(wouldLoad('', true)).toBeTrue();
    expect(wouldLoad('')).toBeFalse();
    expect(wouldLoad('main')).toBeTrue();
    expect(wouldLoad('', true, 'freestudying/')).toBeFalse();
  });

  it('warms the author modules without starting the standalone home page', () => {
    strategy.prepare(['/uk', '/ru', '/en']);
    expect(wouldLoad('', true)).toBeFalse();
    expect(wouldLoad('')).toBeTrue();
  });

  it('leaves navigation alone when data saving or 2G is active', () => {
    strategy.prepare(article, { saveData: true });
    strategy.prepare(article, { effectiveType: 'slow-2g' });
    strategy.prepare(article, { effectiveType: '2g' });
    strategy.prepare([]);
    expect(preloader).not.toHaveBeenCalled();
  });

  it('keeps other translations available if a speculative request fails', () => {
    strategy.prepare(article);
    strategy.preload({ path: 'en' }, () => throwError(() => new Error('offline'))).subscribe();
    expect(wouldLoad('uk')).toBeTrue();
  });
});
