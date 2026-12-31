import { Injector, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

export function isLibraryPath(path: string): boolean {
  // These exact pages have their own interactive controls but no learning
  // progress, reading-resume card, or course markers. Do not start the
  // progress service or load its route/lesson inventory on their first visit.
  return /^\/(ru|uk|en)\/freestudying(?:\/|$)/.test(path) &&
    !/^\/(ru|uk|en)\/freestudying\/(about|trading-faq|trading-strategies|arapov-tradingview-ideas-6-years)\/?$/.test(path);
}

// Only the library needs progress storage, reading input listeners and controls.
// A navigation that leaves the library while its chunk is loading must not
// activate those handlers on the destination page.
export function installLibraryScope(document: Document, router: Router, injector: Injector, zone: NgZone): () => void {
  const view = document.defaultView;
  if (!view) return () => {};
  let disposed = false;
  let loading = false;
  let stop: (() => void) | undefined;
  const inLibrary = () => isLibraryPath(view.location.pathname);
  const sync = () => {
    if (disposed || !inLibrary()) {
      stop?.();
      stop = undefined;
      return;
    }
    if (stop || loading) return;
    loading = true;
    void import('./library-runtime').then(module => {
      loading = false;
      if (!disposed && inLibrary()) stop = module.activateLibrary(document, router, injector, zone);
      else module.suspendLibrary(injector, zone);
    }).catch(error => {
      loading = false;
      console.error('Unable to initialize library controls', error);
    });
  };
  // Router events are emitted in Angular's zone even when subscribed outside.
  // Register native reading/scroll listeners outside it on every route entry,
  // not only on the initial prerendered page.
  const nav = router.events.subscribe(event => { if (event instanceof NavigationEnd) zone.runOutsideAngular(sync); });
  zone.runOutsideAngular(sync);
  return () => { disposed = true; nav.unsubscribe(); stop?.(); };
}
